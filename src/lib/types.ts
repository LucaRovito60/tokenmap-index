/**
 * Shapes shared by the scan scripts and the site.
 *
 * `Report*` mirror the parts of repo-tokenmap's JSON (`schemaVersion: 1`)
 * that this project reads. Unknown fields are ignored on purpose.
 * `Summary` is the small file committed to data/summaries/.
 */

export const REPORT_SCHEMA_VERSION = 1;
export const SUMMARY_SCHEMA_VERSION = 1;

/** How many files and folders a summary keeps. */
export const TOP_FILES = 25;
export const TOP_FOLDERS = 20;

export interface ReportTotals {
  tokens: number;
  bytes: number;
  files: number;
  skippedFiles: number;
}

export interface ContextWindow {
  label: string;
  tokens: number;
  /** Repo tokens divided by the window size (can exceed 1). */
  share: number;
}

export interface FolderEntry {
  name: string;
  tokens: number;
  files: number;
  share: number;
}

export interface FileEntry {
  path: string;
  tokens: number;
  bytes?: number;
  share: number;
  /** Set by repo-tokenmap when the file is noise: "lockfile", "svg", ... */
  noise?: string;
}

export interface NoiseKind {
  kind: string;
  tokens: number;
  files: number;
  share: number;
}

export interface Insights {
  largeFiles: {
    thresholdTokens: number;
    count: number;
    tokens: number;
    share: number;
  };
  noise: {
    tokens: number;
    files: number;
    share: number;
    kinds: NoiseKind[];
  };
}

export interface Report {
  schemaVersion: number;
  tool: string;
  version: string;
  estimated: boolean;
  tokenizer: string;
  generatedAt: string;
  totals: ReportTotals;
  contextWindows: ContextWindow[];
  folders: FolderEntry[];
  files: FileEntry[];
  insights: Insights;
}

export type Category = 'framework' | 'tooling' | 'runtime' | 'ai' | 'app';

export interface Summary {
  summarySchema: number;
  /** GitHub "owner/name". */
  repo: string;
  category?: Category;
  description?: string;
  stars?: number;
  /** Full SHA of the scanned commit. */
  commit: string;
  /** ISO date of the scan. */
  scannedAt: string;
  toolVersion: string;
  tokenizer: string;
  totals: ReportTotals;
  contextWindows: ContextWindow[];
  folders: FolderEntry[];
  /** Folders beyond TOP_FOLDERS, not listed. */
  foldersOmitted: number;
  insights: Insights;
  /** The TOP_FILES heaviest files, heaviest first. */
  files: FileEntry[];
}
