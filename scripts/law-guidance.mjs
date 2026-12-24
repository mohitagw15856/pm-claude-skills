#!/usr/bin/env node
// The bar guidance crosswalk: data/law-guidance.json says which line in the legal
// skills answers which thing professional bodies ask of lawyers using generative AI.
// This script checks the half that a machine can check, and writes the page.
//
//   node scripts/law-guidance.mjs            write docs/law/BAR-GUIDANCE-CROSSWALK.md
//   node scripts/law-guidance.mjs --check    fail if a quoted guard line is missing from any
//                                            law-* skill, or the page is out of date
//
// It does not check what the guidance documents say. Each source is marked
// unverified until a person has read it; the page says so beside each one.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export function lawSkills() {
  return readdirSync(join(root, 'skills')).filter((n) => n.startsWith('law-') && existsSync(join(root, 'skills', n, 'SKILL.md'))).sort();
}

export function check(doc, texts) {
  const errs = [];
  const ids = new Set(doc.sources.map((s) => s.id));
  for (const s of doc.sources) {
    if (s.verified && (!s.url || !s.checked_on)) errs.push(`source ${s.id}: verified needs url and checked_on`);
    if (s.url !== null && !/^https:\/\//.test(s.url || '')) errs.push(`source ${s.id}: url must start https:// or be null`);
  }
  for (const t of doc.themes) {
    for (const a of t.asked_by) if (!ids.has(a)) errs.push(`theme ${t.id}: unknown source ${a}`);
    for (const g of t.guards) {
      const missing = Object.entries(texts).filter(([, text]) => !text.includes(g)).map(([n]) => n);
      if (missing.length) errs.push(`theme ${t.id}: guard line missing from ${missing.length} skill(s), for example ${missing.slice(0, 3).join(', ')}: "${g.slice(0, 70)}…"`);
    }
  }
  return errs;
}

export function page(doc, count) {
  const src = Object.fromEntries(doc.sources.map((s) => [s.id, s]));
  const label = (s) => `${s.body}${s.document ? `, *${s.document}*` : ''}${s.year ? ` (${s.year})` : ''}`;
  return [
    '# Bar guidance crosswalk for the legal skills',
    '',
    '<!-- Written by scripts/law-guidance.mjs from data/law-guidance.json. Do not edit by hand. -->',
    '',
    'A risk committee will ask how these skills sit with what the profession\'s own bodies say about generative AI. This page sets the two side by side.',
    '',
    '**Read this first.** The summaries of the guidance were written without the documents open, and no lawyer has checked them. Each source below is marked unverified. What *is* checked, by script on every change, is the right-hand column: each quoted line is present, word for word, in every one of the legal skills. Read the guidance itself before you rely on any row.',
    '',
    '## What the guidance asks, and what the skills do about it',
    '',
    ...doc.themes.flatMap((t) => [
      `### ${t.theme}`,
      '',
      t.asked_by.length ? `Raised by: ${t.asked_by.map((a) => src[a].body.split(',')[0].split(' (')[0]).join('; ')}.` : 'Not raised directly by the guidance listed here.',
      '',
      ...(t.guards.length
        ? [`In every legal skill (${count} checked):`, '', ...t.guards.map((g) => `> ${g.replace(/^- \[ \] /, '')}`).flatMap((g) => [g, '']),]
        : ['**No line in the skills covers this.**', '']),
      t.evidence,
      '',
    ]),
    '## Sources',
    '',
    '| Body | Document | Year | Checked |',
    '|---|---|---|---|',
    ...doc.sources.map((s) => `| ${s.body} | ${s.document || 'None identified'} | ${s.year || ''} | ${s.verified ? `Read on ${s.checked_on}: [link](${s.url})` : 'Not verified'} |`),
    '',
    ...doc.sources.filter((s) => s.gap).map((s) => `**${s.body.split(' (')[0]}:** ${s.gap}`),
    '',
    '## How to correct this page',
    '',
    'Edit `data/law-guidance.json`: add the address of the document you read, the date you read it, and set `verified` to true. If a summary is wrong, change it there. Then run `node scripts/law-guidance.mjs`.',
    '',
  ].join('\n');
}

if (process.argv[1] && process.argv[1].endsWith('law-guidance.mjs')) {
  const doc = JSON.parse(readFileSync(join(root, 'data', 'law-guidance.json'), 'utf8'));
  const names = lawSkills();
  const texts = Object.fromEntries(names.map((n) => [n, readFileSync(join(root, 'skills', n, 'SKILL.md'), 'utf8')]));
  const errs = check(doc, texts);
  if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
  const md = page(doc, names.length);
  const out = join(root, 'docs', 'law', 'BAR-GUIDANCE-CROSSWALK.md');
  if (process.argv.includes('--check')) {
    if (!existsSync(out) || readFileSync(out, 'utf8') !== md) { console.error(`Out of date: ${out}. Run: node scripts/law-guidance.mjs`); process.exit(1); }
    console.log(`bar guidance crosswalk: every guard line is in all ${names.length} legal skills, page up to date ✓`);
  } else {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
    console.log(`Wrote ${out} (${names.length} legal skills checked)`);
  }
}
