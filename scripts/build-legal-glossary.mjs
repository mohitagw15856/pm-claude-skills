#!/usr/bin/env node
// The open bilingual legal glossary (data/legal-glossary.json) as a page and a CSV.
//
//   node scripts/build-legal-glossary.mjs            write docs/law/GLOSSARY.md and data/legal-glossary.csv
//   node scripts/build-legal-glossary.mjs --check    validate the data and fail if either file is out of date
//
// The CSV opens in Excel, WPS and Feishu (it starts with a byte-order mark so
// Chinese shows correctly) and is the file to publish as a dataset.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const AREAS = { arbitration: 'Arbitration', construction: 'Construction', investment: 'Investment', finance: 'Finance', compliance: 'Compliance', bilingual: 'Bilingual drafting', general: 'General' };

export function validate(doc) {
  const errs = [];
  if (doc.reviewed !== true && doc.reviewed !== false) errs.push('reviewed must be true or false');
  if (doc.reviewed && !doc.reviewed_by) errs.push('reviewed is true but reviewed_by is empty: name who read it');
  const seen = new Set();
  for (const [n, t] of (doc.terms || []).entries()) {
    const at = `terms[${n}] ${t.en || '?'}`;
    if (!t.en || !t.zh) errs.push(`${at}: en and zh are required`);
    if (!AREAS[t.area]) errs.push(`${at}: area must be one of ${Object.keys(AREAS).join(', ')}`);
    if (/[\u4e00-\u9fff]/.test(t.en || '')) errs.push(`${at}: en contains Chinese`);
    if (!/[\u4e00-\u9fff]/.test(t.zh || '')) errs.push(`${at}: zh contains no Chinese`);
    const k = (t.en || '').toLowerCase();
    if (seen.has(k)) errs.push(`${at}: listed twice`);
    seen.add(k);
  }
  return errs;
}

const cell = (s) => String(s || '').replace(/\|/g, '/').replace(/\r?\n/g, ' ');
const csvCell = (s) => { const v = String(s || ''); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };

export function build(doc) {
  const rows = [...doc.terms].sort((a, b) => a.en.localeCompare(b.en));
  const md = [
    '# Bilingual legal glossary: English and Chinese',
    '',
    '<!-- Written by scripts/build-legal-glossary.mjs from data/legal-glossary.json. Do not edit by hand. -->',
    '',
    `${rows.length} terms for cross-border construction, arbitration and investment work, with a note wherever a standard form, mainland practice and Hong Kong use different words.`,
    '',
    doc.reviewed ? `**Reviewed by ${doc.reviewed_by}.**` : '**Not reviewed.** This list was drafted by an AI assistant. No lawyer or legal translator has read it yet. Treat every row as a suggestion to check, and tell us what is wrong: open an issue or use the review form linked from [the guide for law firms](../LAW-FIRMS.md#review-one).',
    '',
    'A term in a contract means what that contract defines it to mean. Use this as the starting point for a matter glossary (the `law-matter-glossary` skill builds one from your own papers), not as an authority.',
    '',
    'Download: [CSV](../../data/legal-glossary.csv) · [JSON](../../data/legal-glossary.json). Licence: CC BY 4.0.',
    '',
    ...Object.entries(AREAS).flatMap(([id, label]) => {
      const r = rows.filter((t) => t.area === id);
      if (!r.length) return [];
      return [`## ${label}`, '', '| English | 中文 | Note |', '|---|---|---|', ...r.map((t) => `| ${cell(t.en)} | ${cell(t.zh)} | ${cell(t.note)} |`), ''];
    }),
  ].join('\n');
  const csv = '\ufeff' + [['english', 'chinese_simplified', 'area', 'note'], ...rows.map((t) => [t.en, t.zh, t.area, t.note || ''])].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
  return { md, csv };
}

if (process.argv[1] && process.argv[1].endsWith('build-legal-glossary.mjs')) {
  const doc = JSON.parse(readFileSync(join(root, 'data', 'legal-glossary.json'), 'utf8'));
  const errs = validate(doc);
  if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
  const { md, csv } = build(doc);
  const mf = join(root, 'docs', 'law', 'GLOSSARY.md'); const cf = join(root, 'data', 'legal-glossary.csv');
  if (process.argv.includes('--check')) {
    const stale = [[mf, md], [cf, csv]].filter(([f, want]) => !existsSync(f) || readFileSync(f, 'utf8') !== want).map(([f]) => f);
    if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/build-legal-glossary.mjs`); process.exit(1); }
    console.log(`legal glossary: ${doc.terms.length} terms, up to date ✓`);
  } else {
    mkdirSync(dirname(mf), { recursive: true });
    writeFileSync(mf, md); writeFileSync(cf, csv);
    console.log(`legal glossary: ${doc.terms.length} terms written to ${mf} and ${cf}`);
  }
}
