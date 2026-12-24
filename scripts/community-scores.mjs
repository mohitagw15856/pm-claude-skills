#!/usr/bin/env node
// Federated scoring: anyone can run a skill on their own model, on their own
// machine and money, and send in the result as one small file. This checks each
// submission and merges them into one table, so the library's scores stop
// depending on what one maintainer can afford to run.
//
//   node scripts/community-scores.mjs --check        every file in evals/community-scores/submissions/ is valid; summary.json is up to date
//   node scripts/community-scores.mjs                rewrite evals/community-scores/summary.json
//   node scripts/community-scores.mjs --selftest
//
// A submission is evals/community-scores/submissions/<handle>-<anything>.json:
//   { "submitted_by": "github-handle", "date": "2027-01-15", "model": "qwen2.5:7b",
//     "judge": "how it was scored: a model's name, or 'human'", "tasks_file": "evals/day-one/tasks.json",
//     "scores": [ { "skill": "meeting-notes", "with_skill": 4.5, "without": 3.5 } ] }
// Scores are 1 to 5. Nothing here can prove a submission is honest. So the summary
// shows how many people reported each pair, takes the median and not the mean (one
// wild number cannot move it), and marks any figure that rests on a single person.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(root, 'evals', 'community-scores');
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HANDLE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

export function validate(s, file, skillExists = () => true) {
  const errs = []; const at = (m) => errs.push(`${file}: ${m}`);
  if (!HANDLE.test(s.submitted_by || '')) at('submitted_by must be a GitHub handle');
  else if (!file.toLowerCase().startsWith(s.submitted_by.toLowerCase() + '-')) at('the file name must start with the submitter\'s handle and a hyphen');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date || '')) at('date must be YYYY-MM-DD');
  if (!s.model || s.model.length > 80) at('model is required');
  if (!s.judge || s.judge.length > 80) at('judge is required: say how the answers were scored');
  if (!Array.isArray(s.scores) || !s.scores.length) at('scores must hold at least one entry');
  const seen = new Set();
  for (const x of s.scores || []) {
    if (!NAME.test(x.skill || '') || !skillExists(x.skill)) at(`no skill named "${x.skill}"`);
    if (seen.has(x.skill)) at(`${x.skill} is scored twice`);
    seen.add(x.skill);
    for (const k of ['with_skill', 'without']) if (!(typeof x[k] === 'number' && x[k] >= 1 && x[k] <= 5)) at(`${x.skill}.${k} must be a number from 1 to 5`);
  }
  return errs;
}

const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round(((s[m - 1] + s[m]) / 2) * 100) / 100; };

export function merge(subs) {
  const pairs = {};
  for (const s of subs) for (const x of s.scores) {
    const k = `${x.skill}\u0000${s.model}`;
    // One person, one voice per pair: a later file from the same person replaces their earlier one.
    (pairs[k] = pairs[k] || {})[s.submitted_by.toLowerCase()] = { date: s.date, with_skill: x.with_skill, without: x.without };
  }
  const rows = Object.entries(pairs).map(([k, by]) => {
    const [skill, model] = k.split('\u0000'); const v = Object.values(by);
    return { skill, model, reporters: v.length, with_skill: median(v.map((x) => x.with_skill)), without: median(v.map((x) => x.without)), single_source: v.length === 1 };
  }).sort((a, b) => a.skill.localeCompare(b.skill) || a.model.localeCompare(b.model));
  return { _note: 'Written by scripts/community-scores.mjs from submissions/. Medians of what people reported; not verified by the maintainers.', submissions: subs.length, people: new Set(subs.map((s) => s.submitted_by.toLowerCase())).size, rows };
}

function selftest() {
  const sub = (by, model, w, wo, date = '2027-01-01') => ({ submitted_by: by, date, model, judge: 'human', scores: [{ skill: 'a', with_skill: w, without: wo }] });
  const m = merge([sub('ann', 'm1', 4, 3), sub('bob', 'm1', 5, 3), sub('cy', 'm1', 1, 5), sub('ann', 'm2', 4, 4), sub('Ann', 'm1', 4.5, 3, '2027-02-01')]);
  const r = m.rows.find((x) => x.model === 'm1');
  const ok = [
    validate(sub('ann', 'm', 4, 3), 'ann-1.json').length === 0,
    validate(sub('ann', 'm', 6, 0), 'ann-1.json').length === 2,
    validate(sub('ann', 'm', 4, 3), 'bob-1.json').length === 1,
    validate({ submitted_by: 'a b', scores: [] }, 'x.json').length === 5,
    validate(sub('ann', 'm', 4, 3), 'ann-1.json', () => false).length === 1,
    validate({ ...sub('ann', 'm', 4, 3), scores: [{ skill: 'a', with_skill: 4, without: 3 }, { skill: 'a', with_skill: 4, without: 3 }] }, 'ann-1.json').length === 1,
    r.reporters === 3 && r.with_skill === 4.5 && r.without === 3 && !r.single_source,
    m.rows.find((x) => x.model === 'm2').single_source && m.people === 3 && m.submissions === 5,
    merge([]).rows.length === 0,
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`community-scores selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`community-scores selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('community-scores.mjs')) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const sd = join(DIR, 'submissions');
    const files = existsSync(sd) ? readdirSync(sd).filter((f) => f.endsWith('.json')).sort() : [];
    const subs = []; const errs = [];
    for (const f of files) {
      let s; try { s = JSON.parse(readFileSync(join(sd, f), 'utf8')); } catch (e) { errs.push(`${f}: not valid JSON`); continue; }
      const e = validate(s, f, (n) => existsSync(join(root, 'skills', n, 'SKILL.md')));
      if (e.length) errs.push(...e); else subs.push(s);
    }
    if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
    const out = JSON.stringify(merge(subs), null, 1) + '\n'; const of = join(DIR, 'summary.json');
    if (process.argv.includes('--check')) {
      if (!existsSync(of) || readFileSync(of, 'utf8') !== out) { console.error('evals/community-scores/summary.json is out of date. Run: node scripts/community-scores.mjs'); process.exit(1); }
      console.log(`community scores: ${subs.length} submission(s) valid, summary up to date ✓`);
    } else { writeFileSync(of, out); console.log(`community scores: merged ${subs.length} submission(s) into evals/community-scores/summary.json`); }
  }
}
