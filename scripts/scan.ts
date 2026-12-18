/**
 * Scan repositories with repo-tokenmap and write the small summaries.
 *
 *   npm run scan -- pallets/flask [owner/name ...]   scan some repos
 *   npm run scan:all                                 scan repos.config.ts
 *
 * Options: --keep (keep the clones in .cache/), --concurrency <n> (default 2),
 *          --timeout <minutes> per repo (default 15).
 *
 * For each repo: shallow clone into .cache/repos/, run repo-tokenmap, keep the
 * full JSON in data/full/ and the treemap in public/treemaps/ (both gitignored),
 * write data/summaries/<owner>__<name>.json. A failing repo is logged and its
 * previous summary is left untouched; the run goes on.
 */
import { execFile } from 'node:child_process';
import { appendFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { repos as configured } from '../repos.config.ts';
import type { Category } from '../src/lib/types.ts';
import { reduceReport, repoSlug } from './lib/reduce.ts';

const run = promisify(execFile);
const ROOT = resolve(import.meta.dirname, '..');
const CLONES = join(ROOT, '.cache', 'repos');
const FULL = join(ROOT, 'data', 'full');
const SUMMARIES = join(ROOT, 'data', 'summaries');
const TREEMAPS = join(ROOT, 'public', 'treemaps');
const TOOL = join(ROOT, 'node_modules', '.bin', 'repo-tokenmap');

interface Job {
  repo: string;
  category?: Category;
}

interface Outcome {
  repo: string;
  ok: boolean;
  seconds: number;
  tokens?: number;
  error?: string;
}

function parseArgs(argv: string[]) {
  const opts = { all: false, keep: false, concurrency: 2, timeoutMin: 15, repos: [] as string[] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') opts.all = true;
    else if (a === '--keep') opts.keep = true;
    else if (a === '--concurrency') opts.concurrency = Math.max(1, Number(argv[++i]) || 1);
    else if (a === '--timeout') opts.timeoutMin = Math.max(1, Number(argv[++i]) || 15);
    else if (a.startsWith('-')) throw new Error(`unknown option ${a}`);
    else opts.repos.push(a);
  }
  if (!opts.all && opts.repos.length === 0) {
    throw new Error('usage: npm run scan -- <owner/name> [...]   or   npm run scan:all');
  }
  return opts;
}

async function githubMeta(repo: string): Promise<{ description?: string; stars?: number }> {
  const headers: Record<string, string> = {
    accept: 'application/vnd.github+json',
    'user-agent': 'tokenmap-index',
  };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, { headers, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return {};
    const data = (await res.json()) as { description?: string | null; stargazers_count?: number };
    return {
      ...(data.description ? { description: data.description } : {}),
      ...(typeof data.stargazers_count === 'number' ? { stars: data.stargazers_count } : {}),
    };
  } catch {
    return {}; // stars and description are optional
  }
}

async function scanOne(job: Job, opts: { keep: boolean; timeoutMs: number }): Promise<Outcome> {
  const started = Date.now();
  const slug = repoSlug(job.repo);
  // Clone into .../<slug>/<name> so the treemap is titled with the repo name.
  const box = join(CLONES, slug);
  const dir = join(box, job.repo.split('/')[1]);
  const deadline = started + opts.timeoutMs;
  const left = () => Math.max(1000, deadline - Date.now());
  const log = (msg: string) => console.log(`[${job.repo}] ${msg}`);

  try {
    await rm(box, { recursive: true, force: true });
    log('cloning (shallow)');
    await run('git', ['clone', '--depth', '1', '--single-branch', '--no-tags', '--quiet',
      `https://github.com/${job.repo}.git`, dir], { timeout: left(), maxBuffer: 16 << 20 });
    const commit = (await run('git', ['-C', dir, 'rev-parse', 'HEAD'])).stdout.trim();

    log(`scanning ${commit.slice(0, 7)}`);
    const jsonPath = join(FULL, `${slug}.json`);
    await run(TOOL, [dir, '--json', jsonPath, '--out', join(TREEMAPS, `${slug}.html`), '--no-open'], {
      timeout: left(),
      maxBuffer: 64 << 20,
      env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=6144' },
    });

    const raw = JSON.parse(await readFile(jsonPath, 'utf8'));
    const meta = await githubMeta(job.repo);
    const summary = reduceReport(raw, { repo: job.repo, category: job.category, commit, ...meta });
    await writeFile(join(SUMMARIES, `${slug}.json`), JSON.stringify(summary, null, 2) + '\n');

    const seconds = Math.round((Date.now() - started) / 1000);
    log(`done: ~${summary.totals.tokens.toLocaleString('en-US')} tokens in ${seconds}s`);
    return { repo: job.repo, ok: true, seconds, tokens: summary.totals.tokens };
  } catch (err) {
    const e = err as Error & { killed?: boolean; stderr?: string };
    const reason = e.killed ? `timed out after ${opts.timeoutMs / 60_000} min` : (e.stderr?.trim() || e.message);
    log(`FAILED, previous summary kept: ${reason.split('\n').slice(-3).join(' | ')}`);
    return { repo: job.repo, ok: false, seconds: Math.round((Date.now() - started) / 1000), error: reason };
  } finally {
    if (!opts.keep) await rm(box, { recursive: true, force: true }).catch(() => {});
  }
}

async function pool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

async function writeStepSummary(outcomes: Outcome[]) {
  const file = process.env.GITHUB_STEP_SUMMARY;
  if (!file) return;
  const rows = outcomes.map((o) =>
    `| ${o.repo} | ${o.ok ? 'ok' : 'failed'} | ${o.tokens?.toLocaleString('en-US') ?? ''} | ${o.seconds}s | ${(o.error ?? '').split('\n')[0].slice(0, 120).replace(/\|/g, '/')} |`);
  await appendFile(file, ['## Scan', '', '| Repo | Status | Tokens | Time | Error |', '|---|---|---|---|---|', ...rows, ''].join('\n'));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const byRepo = new Map(configured.map((r) => [r.repo.toLowerCase(), r]));
  const jobs: Job[] = opts.all
    ? configured.map((r) => ({ repo: r.repo, category: r.category }))
    : opts.repos.map((repo) => byRepo.get(repo.toLowerCase()) ?? { repo });

  await Promise.all([CLONES, FULL, SUMMARIES, TREEMAPS].map((d) => mkdir(d, { recursive: true })));

  const outcomes = await pool(jobs, opts.concurrency, (job) =>
    scanOne(job, { keep: opts.keep, timeoutMs: opts.timeoutMin * 60_000 }));

  const failed = outcomes.filter((o) => !o.ok);
  console.log(`\n${outcomes.length - failed.length}/${outcomes.length} repos scanned.`);
  for (const f of failed) console.log(`  failed: ${f.repo}`);
  await writeStepSummary(outcomes);

  // Only a run where nothing worked is an error; single failures are expected.
  if (failed.length === outcomes.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
