import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatShare, formatTokens, formatWindows, formatDate } from './format.ts';

test('formatTokens', () => {
  assert.equal(formatTokens(950), '950');
  assert.equal(formatTokens(9_800), '9.8K');
  assert.equal(formatTokens(10_000), '10K');
  assert.equal(formatTokens(405_088), '405K');
  assert.equal(formatTokens(999_600), '1M');
  assert.equal(formatTokens(1_234_567), '1.2M');
  assert.equal(formatTokens(34_400_000), '34.4M');
  assert.equal(formatTokens(224_782_734), '225M');
  assert.equal(formatTokens(1_500_000_000), '1.5B');
  assert.equal(formatTokens(-1), '?');
});

test('formatShare', () => {
  assert.equal(formatShare(0.336), '34%');
  assert.equal(formatShare(0.004), '<1%');
  assert.equal(formatShare(0), '0%');
});

test('formatWindows', () => {
  assert.equal(formatWindows(405_088, 200_000), '2×');
  assert.equal(formatWindows(81_000, 200_000), '0.4×');
  assert.equal(formatWindows(34_000_000, 200_000), '170×');
});

test('formatDate', () => {
  assert.equal(formatDate('2026-12-18T09:44:08.491Z'), '18 Dec 2026');
});
