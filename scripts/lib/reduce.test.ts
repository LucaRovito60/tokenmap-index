import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reduceReport, repoSlug, ReportError } from './reduce.ts';

function fakeReport(overrides: Record<string, unknown> = {}) {
  const files = Array.from({ length: 40 }, (_, i) => ({
    path: `src/f${i}.ts`,
    tokens: 1000 + i,
    bytes: 4000 + i,
    share: (1000 + i) / 100000,
    ...(i === 39 ? { noise: 'lockfile' } : {}),
  }));
  const folders = Array.from({ length: 23 }, (_, i) => ({ name: `d${i}`, tokens: i * 10, files: 1, share: 0.01 }));
  return {
    schemaVersion: 1,
    tool: 'repo-tokenmap',
    version: '1.1.0',
    estimated: true,
    tokenizer: 'o200k_base (via gpt-tokenizer)',
    generatedAt: '2026-12-18T09:44:08.491Z',
    root: '/secret/local/path',
    excluded: [],
    totals: { tokens: 100000, bytes: 400000, files: 40, skippedFiles: 2 },
    contextWindows: [{ label: '200K', tokens: 200000, share: 0.5 }],
    folders,
    files,
    insights: {
      largeFiles: { thresholdTokens: 20000, count: 0, tokens: 0, share: 0 },
      noise: { tokens: 1039, files: 1, share: 0.01, kinds: [{ kind: 'lockfile', tokens: 1039, files: 1, share: 0.01 }] },
    },
    skipped: [{ path: 'a.png', bytes: 1, reason: 'binary' }],
    futureField: { anything: true },
    ...overrides,
  };
}

const meta = { repo: 'pallets/flask', category: 'framework' as const, commit: 'abc123' };

test('keeps the 25 heaviest files, heaviest first, with noise tags', () => {
  const s = reduceReport(fakeReport(), meta);
  assert.equal(s.files.length, 25);
  assert.equal(s.files[0].path, 'src/f39.ts');
  assert.equal(s.files[0].noise, 'lockfile');
  assert.equal(s.files[1].noise, undefined);
  assert.ok(s.files.every((f, i, a) => i === 0 || a[i - 1].tokens >= f.tokens));
});

test('copies numbers without recounting', () => {
  const s = reduceReport(fakeReport(), meta);
  assert.deepEqual(s.totals, { tokens: 100000, bytes: 400000, files: 40, skippedFiles: 2 });
  assert.equal(s.insights.noise.share, 0.01);
  assert.equal(s.toolVersion, '1.1.0');
  assert.equal(s.scannedAt, '2026-12-18T09:44:08.491Z');
  assert.equal(s.commit, 'abc123');
});

test('caps folders and counts the rest', () => {
  const s = reduceReport(fakeReport(), meta);
  assert.equal(s.folders.length, 20);
  assert.equal(s.foldersOmitted, 3);
  assert.equal(s.folders[0].name, 'd22');
});

test('drops local paths, skipped list and unknown fields', () => {
  const json = JSON.stringify(reduceReport(fakeReport(), meta));
  assert.ok(!json.includes('/secret/local/path'));
  assert.ok(!json.includes('futureField'));
  assert.ok(!json.includes('a.png'));
});

test('fails loudly on another schemaVersion', () => {
  assert.throws(() => reduceReport(fakeReport({ schemaVersion: 2 }), meta), ReportError);
  assert.throws(() => reduceReport(null, meta), ReportError);
  assert.throws(() => reduceReport(fakeReport({ files: undefined }), meta), ReportError);
});

test('repoSlug', () => {
  assert.equal(repoSlug('vercel/next.js'), 'vercel__next.js');
  assert.throws(() => repoSlug('../etc'));
  assert.throws(() => repoSlug('a/b/c'));
});
