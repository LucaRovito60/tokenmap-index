/** Display helpers shared by the site and the badge generator. Pure. */

/** Compact token count: 950, 9.8K, 405K, 1.2M, 34.8M, 225M. No "~": callers add it. */
export function formatTokens(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '?';
  if (n < 1000) return String(Math.round(n));
  if (n < 10_000) return trimZero((n / 1000).toFixed(1)) + 'K';
  if (n < 999_500) return Math.round(n / 1000) + 'K';
  if (n < 99_950_000) return trimZero((n / 1_000_000).toFixed(1)) + 'M';
  if (n < 999_500_000) return Math.round(n / 1_000_000) + 'M';
  return trimZero((n / 1_000_000_000).toFixed(1)) + 'B';
}

/** A 0..1 share as a percentage: "34%", "<1%", "0%". */
export function formatShare(share: number): string {
  if (!Number.isFinite(share) || share <= 0) return '0%';
  const pct = share * 100;
  if (pct < 1) return '<1%';
  return Math.round(pct) + '%';
}

/** Thousands separators, for exact counts like file numbers. */
export function formatInt(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

/** "2026-12-18T09:44:08.491Z" -> "18 Dec 2026". */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** How many windows of `windowTokens` the repo fills: "0.4×", "2×", "170×". */
export function formatWindows(tokens: number, windowTokens: number): string {
  const r = tokens / windowTokens;
  if (r < 10) return trimZero(r.toFixed(1)) + '×';
  return formatInt(r) + '×';
}

function trimZero(s: string): string {
  return s.endsWith('.0') ? s.slice(0, -2) : s;
}
