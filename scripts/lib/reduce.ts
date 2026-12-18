/**
 * Turn a full repo-tokenmap report into the small committed summary.
 * Pure: no fs, no network. Numbers are copied, never recomputed.
 */
import {
  REPORT_SCHEMA_VERSION,
  SUMMARY_SCHEMA_VERSION,
  TOP_FILES,
  TOP_FOLDERS,
  type Category,
  type FileEntry,
  type Report,
  type Summary,
} from '../../src/lib/types.ts';

export interface ReduceMeta {
  repo: string;
  category?: Category;
  commit: string;
  description?: string;
  stars?: number;
}

export class ReportError extends Error {}

/** Check the parts of the report we rely on. Throws ReportError. */
export function validateReport(raw: unknown): Report {
  if (!raw || typeof raw !== 'object') throw new ReportError('report is not an object');
  const r = raw as Record<string, unknown>;
  if (r.schemaVersion !== REPORT_SCHEMA_VERSION) {
    throw new ReportError(
      `unsupported repo-tokenmap schemaVersion ${JSON.stringify(r.schemaVersion)}, expected ${REPORT_SCHEMA_VERSION}`,
    );
  }
  for (const key of ['version', 'tokenizer', 'generatedAt'] as const) {
    if (typeof r[key] !== 'string') throw new ReportError(`missing string field "${key}"`);
  }
  for (const key of ['totals', 'insights'] as const) {
    if (!r[key] || typeof r[key] !== 'object') throw new ReportError(`missing object field "${key}"`);
  }
  for (const key of ['files', 'folders', 'contextWindows'] as const) {
    if (!Array.isArray(r[key])) throw new ReportError(`missing array field "${key}"`);
  }
  const totals = r.totals as Record<string, unknown>;
  if (typeof totals.tokens !== 'number') throw new ReportError('missing totals.tokens');
  return raw as Report;
}

export function reduceReport(raw: unknown, meta: ReduceMeta): Summary {
  const report = validateReport(raw);

  const files: FileEntry[] = [...report.files]
    .sort((a, b) => b.tokens - a.tokens)
    .slice(0, TOP_FILES)
    .map((f) => {
      const entry: FileEntry = { path: f.path, tokens: f.tokens, share: f.share };
      if (typeof f.bytes === 'number') entry.bytes = f.bytes;
      if (f.noise) entry.noise = f.noise;
      return entry;
    });

  const folders = [...report.folders].sort((a, b) => b.tokens - a.tokens);

  const summary: Summary = {
    summarySchema: SUMMARY_SCHEMA_VERSION,
    repo: meta.repo,
    ...(meta.category ? { category: meta.category } : {}),
    ...(meta.description ? { description: meta.description } : {}),
    ...(typeof meta.stars === 'number' ? { stars: meta.stars } : {}),
    commit: meta.commit,
    scannedAt: report.generatedAt,
    toolVersion: report.version,
    tokenizer: report.tokenizer,
    totals: {
      tokens: report.totals.tokens,
      bytes: report.totals.bytes,
      files: report.totals.files,
      skippedFiles: report.totals.skippedFiles,
    },
    contextWindows: report.contextWindows.map(({ label, tokens, share }) => ({ label, tokens, share })),
    folders: folders.slice(0, TOP_FOLDERS).map(({ name, tokens, files, share }) => ({ name, tokens, files, share })),
    foldersOmitted: Math.max(0, folders.length - TOP_FOLDERS),
    insights: {
      largeFiles: { ...report.insights.largeFiles },
      noise: {
        tokens: report.insights.noise.tokens,
        files: report.insights.noise.files,
        share: report.insights.noise.share,
        kinds: report.insights.noise.kinds.map(({ kind, tokens, files, share }) => ({ kind, tokens, files, share })),
      },
    },
    files,
  };
  return summary;
}

/** "facebook/react" -> "facebook__react" (file-name safe, reversible). */
export function repoSlug(repo: string): string {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || repo.split("/").some((p) => /^\.+$/.test(p))) throw new Error(`invalid repo "${repo}", expected owner/name`);
  return repo.replace('/', '__');
}
