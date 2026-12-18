/**
 * Static README badge, shields.io "flat" look. Pure: returns the SVG string.
 * One neutral colour for every repo: the badge reports a size, not a grade.
 */
import { formatShare, formatTokens } from '../../src/lib/format.ts';

const LABEL_BG = '#555';
const VALUE_BG = '#3b6fd8';
const H = 20;
const PAD = 6;

/** Rough Verdana 11px advance widths, good enough for short ASCII strings. */
function textWidth(s: string): number {
  let w = 0;
  for (const ch of s) {
    if ('iljI.,:;|!·\''.includes(ch)) w += 3.2;
    else if ('frt '.includes(ch)) w += 4.4;
    else if ('mwMW'.includes(ch)) w += 10;
    else if (/[A-Z~%]/.test(ch)) w += 7.6;
    else w += 6.8;
  }
  return Math.ceil(w);
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderBadge(label: string, value: string): string {
  const lw = textWidth(label) + PAD * 2;
  const vw = textWidth(value) + PAD * 2;
  const w = lw + vw;
  const title = `${label}: ${value}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient>
<clipPath id="r"><rect width="${w}" height="${H}" rx="3" fill="#fff"/></clipPath>
<g clip-path="url(#r)"><rect width="${lw}" height="${H}" fill="${LABEL_BG}"/><rect x="${lw}" width="${vw}" height="${H}" fill="${VALUE_BG}"/><rect width="${w}" height="${H}" fill="url(#s)"/></g>
<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
<text x="${lw / 2}" y="15" fill="#010101" fill-opacity=".3">${esc(label)}</text><text x="${lw / 2}" y="14">${esc(label)}</text>
<text x="${lw + vw / 2}" y="15" fill="#010101" fill-opacity=".3">${esc(value)}</text><text x="${lw + vw / 2}" y="14">${esc(value)}</text>
</g>
</svg>
`;
}

/** The badge for an indexed repo: "tokens | ~10.6M · 29% noise". */
export function renderTokenBadge(tokens: number, noiseShare: number): string {
  return renderBadge('tokens', `~${formatTokens(tokens)} · ${formatShare(noiseShare)} noise`);
}
