#!/usr/bin/env node
// Write the "Sponsored by" banner under the README title from sponsors.json.
//
// Up to three main sponsors share the top of the README: the entries in sponsors.json
// whose "placement" is "readme-banner", in order of their "since" date. One sponsor is
// shown as a full-width banner; two or three are shown side by side at equal width. A
// line under the logos says how many of the three places are open. Changing sponsors is
// then one data edit and one command, instead of hand edits in several places.
//
// Also written from sponsors.json by this script:
//   - a text row under the logos, for sponsors whose placement is "readme-text"
//   - the price table in SPONSORS.md and web/sponsor.html (between sponsor-prices markers)
//   - mcp-remote/src/sponsor-links.js, the list of addresses the hosted Worker may
//     redirect to from /go/<id>. A sponsor with "track": true is linked through that
//     address so clicks can be counted; the rest are linked directly.
//
//   node scripts/build-sponsor-block.mjs --release-line   print the line for release notes
//
//   node scripts/build-sponsor-block.mjs           rewrite the banner block in README.md
//   node scripts/build-sponsor-block.mjs --check   exit 1 if README.md does not match sponsors.json
//
// --check also warns (without failing) when the sponsor's "until" date has passed, and
// when SPONSORS.md or the README's sponsor section does not name the current sponsor.
// The block's markup is fixed: label, link, light and dark images. No dependencies.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// The link keeps its own "&" separators, as sponsors supply them; only quotes and angle brackets are escaped.
const escUrl = (s) => String(s).replace(/"/g, '%22').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s/g, '%20');

export const MAX_MAIN = 3;

// Every main sponsor, earliest first. More than MAX_MAIN is a data error, reported by the caller.
export function mainSponsors(sponsors) {
  return (sponsors || []).filter((s) => s && s.placement === 'readme-banner' && s.banner)
    .sort((a, b) => String(a.since || '').localeCompare(String(b.since || '')));
}

export function current(sponsors) {
  return mainSponsors(sponsors)[0] || null;
}

export const MAX_TEXT = 4;
export const GO_BASE = 'https://pm-skills-mcp.pm-claude-skills.workers.dev/go/';
export const slug = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Sponsors named in a text row under the logos, earliest first.
export function textSponsors(sponsors) {
  return (sponsors || []).filter((s) => s && s.placement === 'readme-text' && s.name && s.url)
    .sort((a, b) => String(a.since || '').localeCompare(String(b.since || '')));
}

export function validateText(s) {
  const problems = [];
  if (!/^https:\/\//.test(String(s.url || ''))) problems.push('url must be an https address');
  const words = String(s.text || '').trim().split(/\s+/).filter(Boolean).length;
  if (!words) problems.push('text is required');
  if (words > 20) problems.push(`text is ${words} words; the text row allows 20`);
  if (s.until != null && !/^\d{4}-\d{2}-\d{2}$/.test(String(s.until))) problems.push('until must be YYYY-MM-DD or null');
  return problems;
}

// Where a sponsor's link points: through the click counter when "track" is true.
export const linkFor = (s, direct) => (s.track === true ? `${GO_BASE}${slug(s.name)}` : direct);

export function textRow(list) {
  const items = (list || []).slice(0, MAX_TEXT);
  if (!items.length) return '';
  return `<p align="center"><sub>Also supported by: ${items.map((s) => `<a href="${escUrl(linkFor(s, s.url))}">${esc(s.name)}</a>, ${esc(String(s.text).trim())}`).join(' · ')}</sub></p>`;
}

// Every address the Worker may redirect to, keyed by sponsor id. Nothing else is allowed,
// so /go/ cannot be used as an open redirect.
export function linksModule(sponsors) {
  const map = {};
  for (const s of mainSponsors(sponsors)) map[slug(s.name)] = s.banner.href;
  for (const s of textSponsors(sponsors)) map[slug(s.name)] = s.url;
  const body = Object.keys(map).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(map[k])},`).join('\n');
  return `// Written by scripts/build-sponsor-block.mjs from sponsors.json. Do not edit by hand.\n// The only addresses GET /go/<id> may redirect to.\nexport const SPONSOR_LINKS = {\n${body}\n};\n`;
}

export const PRICE_START = '<!-- sponsor-prices:start (written by scripts/build-sponsor-block.mjs from sponsors.json) -->';
export const PRICE_END = '<!-- sponsor-prices:end -->';
export function priceTable(placements, html = false) {
  const rows = (placements || []).map((p) => [p.name, p.term || '', p.price || 'on request']);
  if (html) return `<table><thead><tr><th>Placement</th><th>Term</th><th>Price</th></tr></thead><tbody>\n${rows.map((r) => `      <tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('\n')}\n    </tbody></table>`;
  return ['| Placement | Term | Price |', '|---|---|---|', ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
}
export function replacePrices(text, table) {
  const i = text.indexOf(PRICE_START); const j = text.indexOf(PRICE_END);
  if (i < 0 || j < 0) return text;
  return `${text.slice(0, i + PRICE_START.length)}\n${table}\n${text.slice(j)}`;
}

export function releaseLine(sponsors) {
  const all = [...mainSponsors(sponsors).map((s) => [s.name, s.banner.href]), ...textSponsors(sponsors).map((s) => [s.name, s.url])];
  if (!all.length) return '';
  return `This release is supported by ${all.map(([n, u]) => `[${n}](${u})`).join(', ')}.`;
}

export function slotsLine(taken) {
  const open = Math.max(0, MAX_MAIN - taken);
  const state = open ? `${taken} of ${MAX_MAIN} places taken, ${open} open` : `all ${MAX_MAIN} places taken`;
  return `<p align="center"><sub>Main sponsors: ${state} · <a href="#-sponsor-this-project">Sponsor this project</a>: who you reach, what you can book and the terms</sub></p>`;
}

export function validate(s) {
  const b = s.banner || {};
  const problems = [];
  if (!/^https:\/\//.test(String(b.href || ''))) problems.push('banner.href must be an https address');
  for (const k of ['light', 'dark']) {
    if (!/^assets\/sponsors\/[A-Za-z0-9._-]+\.(png|jpg|jpeg|webp|svg)$/.test(String(b[k] || ''))) problems.push(`banner.${k} must be an image under assets/sponsors/`);
    else if (!existsSync(join(ROOT, b[k]))) problems.push(`banner.${k} (${b[k]}) does not exist`);
  }
  if (!String(b.alt || '').trim()) problems.push('banner.alt is required');
  if (!Number.isInteger(b.width) || b.width < 100 || b.width > 1200) problems.push('banner.width must be a whole number between 100 and 1200');
  if (s.until != null && !/^\d{4}-\d{2}-\d{2}$/.test(String(s.until))) problems.push('until must be YYYY-MM-DD or null');
  return problems;
}

// Width of each logo when the row is shared, so two or three fit side by side on GitHub.
const SHARED_WIDTH = { 2: 400, 3: 260 };

// Accepts one sponsor or a list. One is drawn at its own banner width; several share the row.
// opts.text is the list of text-row sponsors, drawn under the logos.
export function render(input, opts = {}) {
  const list = (Array.isArray(input) ? input : [input]).filter(Boolean).slice(0, MAX_MAIN);
  if (!list.length) return '';
  const logo = (s) => {
    const b = s.banner;
    const width = list.length === 1 ? b.width : SHARED_WIDTH[list.length];
    return [
      `  <a href="${escUrl(linkFor(s, b.href))}">`,
      '    <picture>',
      `      <source media="(prefers-color-scheme: dark)" srcset="${esc(b.dark)}">`,
      `      <img src="${esc(b.light)}" alt="${esc(b.alt)}" width="${width}">`,
      '    </picture>',
      '  </a>',
    ].join('\n');
  };
  return [
    '<p align="center"><sub>Sponsored by</sub></p>',
    '<p align="center">',
    list.map(logo).join('\n  &nbsp;&nbsp;\n'),
    '</p>',
    textRow(opts.text),
    slotsLine(list.length),
  ].filter(Boolean).join('\n');
}

const BLOCK = /<p align="center"><sub>Sponsored by<\/sub><\/p>\n<p align="center">\n[\s\S]*?\n<\/p>(?:\n<p align="center"><sub>Also supported by: [^\n]*<\/sub><\/p>)?(?:\n<p align="center"><sub>Main sponsors: [^\n]*<\/sub><\/p>)?/;

// Replace the existing banner, or place a new one directly under the first heading.
export function apply(readme, block) {
  if (BLOCK.test(readme)) return block ? readme.replace(BLOCK, () => block) : readme.replace(new RegExp(`${BLOCK.source}\\n\\n?`), '');
  if (!block) return readme;
  const m = readme.match(/^# .*\n/m);
  if (!m) throw new Error('README.md has no title heading to place the banner under.');
  const at = m.index + m[0].length;
  return `${readme.slice(0, at)}\n${block}\n${readme.slice(at)}`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const data = JSON.parse(readFileSync(join(ROOT, 'sponsors.json'), 'utf8'));
  const list = mainSponsors(data.sponsors);
  if (list.length > MAX_MAIN) { console.error(`  ✗ sponsors.json has ${list.length} main sponsors; the top of the README holds at most ${MAX_MAIN}.`); process.exit(1); }
  for (const s of list) {
    const problems = validate(s);
    if (problems.length) { console.error(problems.map((p) => `  ✗ ${s.name}: ${p}`).join('\n')); process.exit(1); }
  }
  const text = textSponsors(data.sponsors);
  if (text.length > MAX_TEXT) { console.error(`  ✗ sponsors.json has ${text.length} text-row sponsors; the row holds at most ${MAX_TEXT}.`); process.exit(1); }
  for (const s of text) {
    const problems = validateText(s);
    if (problems.length) { console.error(problems.map((p) => `  ✗ ${s.name}: ${p}`).join('\n')); process.exit(1); }
  }
  if (process.argv.includes('--release-line')) { console.log(releaseLine(data.sponsors)); process.exit(0); }
  const names = [...list, ...text].map((s) => s.name).join(', ');
  // The other files this script owns: the Worker's redirect list and the two price tables.
  const owned = [
    ['mcp-remote/src/sponsor-links.js', () => linksModule(data.sponsors)],
    ['SPONSORS.md', (old) => replacePrices(old, priceTable(data.placements))],
    ['web/sponsor.html', (old) => replacePrices(old, priceTable(data.placements, true))],
  ].map(([f, fn]) => { const full = join(ROOT, f); const old = existsSync(full) ? readFileSync(full, 'utf8') : ''; return [f, full, old, fn(old)]; });
  const path = join(ROOT, 'README.md');
  const readme = readFileSync(path, 'utf8');
  const next = apply(readme, render(list, { text }));
  if (process.argv.includes('--check')) {
    if (next !== readme) { console.error('The README sponsor banner does not match sponsors.json. Run: node scripts/build-sponsor-block.mjs'); process.exit(1); }
    const stale = owned.filter(([, , old, now]) => old !== now).map(([f]) => f);
    if (stale.length) { console.error(`Out of date with sponsors.json: ${stale.join(', ')}. Run: node scripts/build-sponsor-block.mjs`); process.exit(1); }
    const today = new Date().toISOString().slice(0, 10);
    for (const s of list) {
      if (s.until && s.until < today) console.log(`  ! ${s.name}'s term ended on ${s.until}. Renew it or change the sponsor in sponsors.json.`);
      for (const f of ['SPONSORS.md', 'README.md']) {
        const text = readFileSync(join(ROOT, f), 'utf8');
        if (!text.includes(`**${s.name}**`) && !text.includes(`[${s.name}]`)) console.log(`  ! ${f} does not name ${s.name} as a current sponsor.`);
      }
    }
    console.log(`Main sponsors: ${list.length ? `${names} (${list.length} of ${MAX_MAIN}), matches sponsors.json` : 'none'}. ✓`);
    process.exit(0);
  }
  for (const [f, full, old, now] of owned) if (old !== now) { writeFileSync(full, now); console.log(`${f} updated.`); }
  if (next !== readme) { writeFileSync(path, next); console.log(`README sponsor row updated: ${names || 'removed'}.`); }
  else console.log('README banner already matches sponsors.json.');
}
