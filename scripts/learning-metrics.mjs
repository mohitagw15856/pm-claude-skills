#!/usr/bin/env node
// Learning metrics for the public page (web/learning-metrics.html), from a GoatCounter export.
//
// The site sends anonymous event counts with no user identifier (see docs/OPERATIONS.md).
// This turns an export of those events into weekly totals: challenges completed, how many of
// those were on a streak of two days or more, review outcomes, quizzes and placements done.
//
//   1. In GoatCounter: Settings -> Export -> Start export, then download the CSV.
//   2. node scripts/learning-metrics.mjs path/to/export.csv
//   3. Commit web/learning-metrics.json.
//
//   node scripts/learning-metrics.mjs --selftest
//
// These are counts of events, not of people: one person completing five challenges is five.
// The page says so. Nothing here estimates retention.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'web', 'learning-metrics.json');
const EVENTS = { 'daily/done': 'done', 'daily/done-returning': 'returning', 'daily/review-good': 'review_good', 'daily/review-hard': 'review_hard', 'placement/done': 'placement_done' };

// A small CSV reader: quoted fields, doubled quotes and newlines inside quotes.
export function parseCsv(text) {
  const rows = []; let row = []; let field = ''; let quoted = false;
  const s = String(text).replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') { field += '"'; i++; } else if (c === '"') quoted = false; else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// Monday of the week a date falls in, as YYYY-MM-DD (UTC).
export function weekOf(iso) {
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

export function summarise(rows) {
  if (!rows.length) throw new Error('the file is empty');
  // GoatCounter prefixes the first header with a format version digit ("2Path").
  const header = rows[0].map((h, i) => (i === 0 ? h.replace(/^\d+/, '') : h).trim().toLowerCase());
  const col = (name) => header.indexOf(name);
  const iPath = col('path'); const iDate = col('date'); const iBot = col('bot');
  if (iPath < 0 || iDate < 0) throw new Error('this does not look like a GoatCounter export: it needs "Path" and "Date" columns');
  const weeks = new Map(); let used = 0; let latest = null;
  for (const r of rows.slice(1)) {
    const path = String(r[iPath] || '').replace(/^\//, '');
    const key = EVENTS[path] || (/^quiz\/[a-z0-9-]+\/done$/.test(path) ? 'quiz_done' : null);
    if (!key) continue;
    if (iBot >= 0 && r[iBot] && r[iBot] !== '0' && r[iBot].toLowerCase() !== 'false') continue;
    const week = weekOf(r[iDate]);
    if (!week) continue;
    if (!weeks.has(week)) weeks.set(week, { week, done: 0, returning: 0, review_good: 0, review_hard: 0, quiz_done: 0, placement_done: 0 });
    weeks.get(week)[key]++; used++;
    const day = String(r[iDate]).slice(0, 10);
    if (!latest || day > latest) latest = day;
  }
  return { events: used, latest, weeks: [...weeks.values()].sort((a, b) => a.week.localeCompare(b.week)) };
}

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };
  eq('quoted fields, doubled quotes and newlines inside quotes', parseCsv('a,b\r\n"x, y","he said ""hi""\nthere"\n'), [['a', 'b'], ['x, y', 'he said "hi"\nthere']]);
  eq('a week starts on Monday', [weekOf('2026-11-30T10:00:00Z'), weekOf('2026-12-06'), weekOf('2026-12-07'), weekOf('nonsense')], ['2026-11-30', '2026-11-30', '2026-12-07', null]);
  const csv = ['2Path,Title,Event,Bot,Date',
    'daily/done,,true,0,2026-12-01T09:00:00Z', 'daily/done,,true,0,2026-12-02T09:00:00Z', 'daily/done-returning,,true,0,2026-12-02T09:00:00Z',
    'daily/review-good,,true,0,2026-12-03T09:00:00Z', 'quiz/concepts-1/done,,true,0,2026-12-03T09:00:00Z', '/placement/done,,true,0,2026-12-08T09:00:00Z',
    'daily/done,,true,5,2026-12-01T09:00:00Z', 'index.html,,false,0,2026-12-01T09:00:00Z', 'daily/done,,true,0,not-a-date'].join('\n');
  const s = summarise(parseCsv(csv));
  eq('events are counted by week; bots, page views and bad dates are left out', s, { events: 6, latest: '2026-12-08', weeks: [
    { week: '2026-11-30', done: 2, returning: 1, review_good: 1, review_hard: 0, quiz_done: 1, placement_done: 0 },
    { week: '2026-12-07', done: 0, returning: 0, review_good: 0, review_hard: 0, quiz_done: 0, placement_done: 1 }] });
  let threw = false; try { summarise(parseCsv('a,b\n1,2\n')); } catch { threw = true; }
  eq('a file that is not an export is refused', threw, true);
  eq('an export with no learning events gives no weeks', summarise(parseCsv('1Path,Date\nindex.html,2026-12-01\n')).weeks, []);
  console.log(fails ? `learning-metrics selftest: ${fails} failure(s)` : 'learning-metrics selftest: 5 passed ✓');
  return fails ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest());
  const file = argv.find((a) => !a.startsWith('--'));
  if (!file) { console.error('Give the GoatCounter export: node scripts/learning-metrics.mjs export.csv'); process.exit(2); }
  let summary;
  try { summary = summarise(parseCsv(readFileSync(file, 'utf8'))); } catch (e) { console.error(`Could not read ${file}: ${e.message}`); process.exit(1); }
  const out = { _comment: 'Written by scripts/learning-metrics.mjs from a GoatCounter export. Counts of anonymous events, not of people.', asOf: summary.latest, events: summary.events, weeks: summary.weeks };
  writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  console.log(`Wrote web/learning-metrics.json: ${summary.events} event(s) across ${summary.weeks.length} week(s)${summary.latest ? `, up to ${summary.latest}` : ''}.`);
}
