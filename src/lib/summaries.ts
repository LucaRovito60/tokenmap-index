/** Load the committed summaries at build time. */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Category, Summary } from './types.ts';

const modules = import.meta.glob<Summary>('../../data/summaries/*.json', { eager: true, import: 'default' });

/** All summaries, heaviest first. */
export const summaries: Summary[] = Object.values(modules).sort((a, b) => b.totals.tokens - a.totals.tokens);

export function slugOf(repo: string): string {
  return repo.replace('/', '__');
}

export function splitRepo(repo: string): { owner: string; name: string } {
  const [owner, name] = repo.split('/');
  return { owner, name };
}

/** Path inside the site, with the configured base. */
export function href(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

/** Absolute URL, for badges and snippets used outside the site. */
export function absolute(path: string, site: URL | undefined): string {
  return new URL(href(path), site ?? 'https://example.com').toString();
}

export function repoPagePath(repo: string): string {
  const { owner, name } = splitRepo(repo);
  return `repo/${owner}/${name}/`;
}

/** Treemaps are produced by the scan, not committed; they may be missing locally. */
export function hasTreemap(repo: string): boolean {
  return existsSync(join(process.cwd(), 'public', 'treemaps', `${slugOf(repo)}.html`));
}

export const categoryLabels: Record<Category, string> = {
  framework: 'Framework',
  tooling: 'Tooling',
  runtime: 'Runtime',
  ai: 'AI',
  app: 'App',
};

const noiseLabels: Record<string, string> = {
  lockfile: 'Lockfiles',
  svg: 'SVG images',
  minified: 'Minified files',
  generated: 'Generated files',
  sourcemap: 'Source maps',
  snapshot: 'Test snapshots',
};

export function noiseLabel(kind: string): string {
  return noiseLabels[kind] ?? kind.charAt(0).toUpperCase() + kind.slice(1);
}

/** The window used in tables: 200K. Falls back to the first one listed. */
export function window200k(s: Summary) {
  return s.contextWindows.find((w) => w.label === '200K') ?? s.contextWindows[0];
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const v = [...values].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

export function latestScan(list: Summary[]): string | undefined {
  return list.map((s) => s.scannedAt).sort().at(-1);
}
