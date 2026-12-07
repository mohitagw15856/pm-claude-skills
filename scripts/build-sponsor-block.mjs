#!/usr/bin/env node
// Write the "Sponsored by" banner under the README title from sponsors.json.
//
// Up to three main sponsors share the top of the README: the entries in sponsors.json
// whose "placement" is "readme-banner", in order of their "since" date. One sponsor is
// shown as a full-width banner; two or three are shown side by side at equal width. A
// line under the logos says how many of the three places are open. Changing sponsors is
// then one data edit and one command, instead of hand edits in several places.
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
export function render(input) {
  const list = (Array.isArray(input) ? input : [input]).filter(Boolean).slice(0, MAX_MAIN);
  if (!list.length) return '';
  const logo = (s) => {
    const b = s.banner;
    const width = list.length === 1 ? b.width : SHARED_WIDTH[list.length];
    return [
      `  <a href="${escUrl(b.href)}">`,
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
    slotsLine(list.length),
  ].join('\n');
}

const BLOCK = /<p align="center"><sub>Sponsored by<\/sub><\/p>\n<p align="center">\n[\s\S]*?\n<\/p>(?:\n<p align="center"><sub>Main sponsors: [^\n]*<\/sub><\/p>)?/;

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
  const names = list.map((s) => s.name).join(', ');
  const path = join(ROOT, 'README.md');
  const readme = readFileSync(path, 'utf8');
  const next = apply(readme, render(list));
  if (process.argv.includes('--check')) {
    if (next !== readme) { console.error('The README sponsor banner does not match sponsors.json. Run: node scripts/build-sponsor-block.mjs'); process.exit(1); }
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
  if (next !== readme) { writeFileSync(path, next); console.log(`README sponsor row updated: ${names || 'removed'}.`); }
  else console.log('README banner already matches sponsors.json.');
}
