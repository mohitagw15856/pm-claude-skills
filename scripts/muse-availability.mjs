#!/usr/bin/env node
// Meta Muse availability, from data/muse-availability.json: countries, surfaces and
// features, each cell with the date it was read, the source and how sure it is.
//
//   node scripts/muse-availability.mjs            print the three lists
//   node scripts/muse-availability.mjs --md       print them as Markdown tables (docs/MUSE.md)
//   node scripts/muse-availability.mjs --due      list cells older than reverify_days (exit 0)
//   node scripts/muse-availability.mjs --check    validate the file's shape (used in tests/checks)
//
// --due is a reminder, not a gate: a cell going stale must never fail a build.
// --today YYYY-MM-DD overrides the clock. No dependencies, no network.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const d = JSON.parse(readFileSync(join(root, 'data', 'muse-availability.json'), 'utf8'));
const args = process.argv.slice(2);
const ti = args.indexOf('--today');
const today = ti >= 0 ? args[ti + 1] : new Date().toISOString().slice(0, 10);
const GROUPS = [['countries', 'country', 'Country'], ['surfaces', 'surface', 'Surface'], ['features', 'feature', 'Feature']];
const STATUS = ['available', 'not available', 'announced', 'unknown'];
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
const age = (s) => Math.round((Date.parse(today + 'T00:00:00Z') - Date.parse(s + 'T00:00:00Z')) / 86400000);

if (args.includes('--check')) {
  const errors = [];
  if (!Number.isInteger(d.reverify_days) || d.reverify_days < 1) errors.push('reverify_days must be a whole number of days');
  for (const [key, field] of GROUPS) {
    const seen = new Set();
    if (!Array.isArray(d[key]) || !d[key].length) { errors.push(`${key}: empty`); continue; }
    for (const c of d[key]) {
      const id = c[field] || '?';
      if (!c[field]) errors.push(`${key}: a cell has no ${field}`);
      if (seen.has(id)) errors.push(`${id}: listed twice`); seen.add(id);
      if (!STATUS.includes(c.status)) errors.push(`${id}: status must be one of ${STATUS.join(', ')}`);
      if (!Object.keys(d.confidence_scale).includes(c.confidence)) errors.push(`${id}: unknown confidence "${c.confidence}"`);
      if (!isDate(c.checked)) errors.push(`${id}: checked must be YYYY-MM-DD`);
      if (c.since !== null && !/^\d{4}-\d{2}(-\d{2})?$/.test(c.since)) errors.push(`${id}: since must be a date, a month or null`);
      if (c.status !== 'unknown' && !/^https:\/\//.test(c.source || '')) errors.push(`${id}: a cell that claims a status needs an https source`);
      if (c.confidence === 'conflicting' && !c.note) errors.push(`${id}: a conflicting cell must say how the sources disagree`);
      if (c.confidence === 'official' && !/meta\.(com|ai)\//.test(c.source || '')) errors.push(`${id}: official means a Meta page`);
    }
  }
  if (errors.length) { errors.forEach((e) => console.error('✗ ' + e)); process.exit(1); }
  console.log(`Muse availability: ${GROUPS.map(([k]) => `${d[k].length} ${k}`).join(', ')}; every claimed status has a source and a date. ✓`);
  process.exit(0);
}

if (args.includes('--due')) {
  const due = GROUPS.flatMap(([key, field]) => d[key].filter((c) => age(c.checked) > d.reverify_days).map((c) => `${c[field]}: checked ${c.checked} (${age(c.checked)} days ago), ${c.confidence}`));
  console.log(due.length ? `${due.length} cell(s) due for re-checking (older than ${d.reverify_days} days):\n${due.map((x) => '  ' + x).join('\n')}` : `Nothing due. Every cell was checked within ${d.reverify_days} days of ${today}.`);
  process.exit(0);
}

const md = args.includes('--md');
for (const [key, field, label] of GROUPS) {
  if (md) {
    console.log(`| ${label} | Status | Since | How sure | Checked | Note |\n|---|---|---|---|---|---|`);
    for (const c of d[key]) console.log(`| ${c[field]} | ${c.status} | ${c.since || 'not found'} | ${c.confidence} | ${c.checked} | ${c.note || ''} |`);
    console.log('');
  } else {
    console.log(`${label}:`);
    for (const c of d[key]) console.log(`  ${c[field].padEnd(48)} ${c.status.padEnd(14)} ${(c.since || '-').padEnd(11)} ${c.confidence.padEnd(12)} checked ${c.checked}`);
    console.log('');
  }
}
