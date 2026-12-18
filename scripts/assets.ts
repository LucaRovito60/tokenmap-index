/**
 * Build-time assets from the committed summaries: one badge SVG per repo
 * in public/badges/<owner>__<name>.svg. Runs before `astro build`.
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { Summary } from '../src/lib/types.ts';
import { renderTokenBadge } from './lib/badge.ts';
import { repoSlug } from './lib/reduce.ts';

const ROOT = resolve(import.meta.dirname, '..');
const SUMMARIES = join(ROOT, 'data', 'summaries');
const BADGES = join(ROOT, 'public', 'badges');

await mkdir(BADGES, { recursive: true });
const names = (await readdir(SUMMARIES)).filter((f) => f.endsWith('.json'));
for (const name of names) {
  const s = JSON.parse(await readFile(join(SUMMARIES, name), 'utf8')) as Summary;
  await writeFile(join(BADGES, `${repoSlug(s.repo)}.svg`), renderTokenBadge(s.totals.tokens, s.insights.noise.share));
}
console.log(`${names.length} badges written to public/badges/`);
