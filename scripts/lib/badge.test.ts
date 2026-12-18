import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderBadge, renderTokenBadge } from './badge.ts';

test('token badge shows an estimate with ~', () => {
  const svg = renderTokenBadge(405088);
  assert.match(svg, /^<svg /);
  assert.ok(svg.includes('aria-label="tokens: ~405K"'));
  assert.ok(svg.includes('>~405K</text>'));
});

test('escapes text', () => {
  const svg = renderBadge('a<b', '"x"&');
  assert.ok(!svg.includes('a<b'));
  assert.ok(svg.includes('a&lt;b'));
  assert.ok(svg.includes('&quot;x&quot;&amp;'));
});

test('wider value gives a wider badge', () => {
  const w = (s: string) => Number(/width="(\d+(?:\.\d+)?)"/.exec(s)![1]);
  assert.ok(w(renderBadge('tokens', '~1.2M')) < w(renderBadge('tokens', '~1,234,567')));
});
