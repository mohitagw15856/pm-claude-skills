#!/usr/bin/env node
// The yearly time capsule: the same hundred tasks, run again every year, so that
// in five years there is an honest answer to "how much better did models get at
// real work, and how much of that was the skill?". A capsule freezes three things
// on the day it is made: the task list, the exact text of each skill the tasks
// use, and whatever scores exist. Later capsules are compared with it.
//
//   node scripts/time-capsule.mjs freeze --year 2026                 write evals/time-capsule/2026.json (refuses to replace one)
//   node scripts/time-capsule.mjs record --year 2026 --results skillbench/results-day-one.json
//                                                                    add each model's mean scores from a finished run
//   node scripts/time-capsule.mjs compare --from 2026 --to 2027      what changed between two capsules
//   node scripts/time-capsule.mjs --check                            every capsule is valid, and the task list still has the hash the first one recorded
//   node scripts/time-capsule.mjs --selftest
//
// A capsule with no scores is still worth making: it fixes the tasks and the skill
// text before anyone knows the results. No model is called here.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(root, 'evals', 'time-capsule');
const TASKS = join(root, 'evals', 'day-one', 'tasks.json');
const sha = (x) => createHash('sha256').update(x).digest('hex');
const YEAR = /^20\d\d$/;

export function freeze({ year, date, version, tasksText, skillText }) {
  const tasks = JSON.parse(tasksText).tasks;
  const skills = {};
  for (const t of tasks) { const text = skillText(t.skill); skills[t.skill] = text === null ? null : sha(text); }
  return { schema: 'pm-skills/time-capsule/1', year, frozen_on: date, library_version: version, tasks_file: 'evals/day-one/tasks.json', tasks_sha256: sha(tasksText), task_count: tasks.length, skills, scores: {} };
}

export function record(capsule, runs) {
  const scores = { ...capsule.scores };
  for (const r of runs) {
    const t = (r.tasks || []).filter((x) => Number.isFinite(x.bare) && Number.isFinite(x.skilled));
    if (!r.model || !t.length) continue;
    const mean = (k) => Math.round((t.reduce((a, x) => a + x[k], 0) / t.length) * 100) / 100;
    scores[r.model] = { run_on: r.date || null, judge: r.judge || null, tasks_scored: t.length, with_skill: mean('skilled'), without: mean('bare') };
  }
  return { ...capsule, scores };
}

export function compare(a, b) {
  const lines = [];
  lines.push(a.tasks_sha256 === b.tasks_sha256 ? `Same ${a.task_count} tasks in both years.` : 'The task lists differ: the two years cannot be compared score for score.');
  const changed = Object.keys(a.skills).filter((s) => a.skills[s] !== b.skills[s]);
  lines.push(`${changed.length} of ${Object.keys(a.skills).length} skills changed their text between ${a.year} and ${b.year}.`);
  const best = (c) => Object.entries(c.scores).sort((x, y) => y[1].with_skill - x[1].with_skill)[0];
  const ba = best(a); const bb = best(b);
  if (!ba || !bb) lines.push(`Scores: ${a.year} has ${Object.keys(a.scores).length} model(s), ${b.year} has ${Object.keys(b.scores).length}. Both need at least one to compare.`);
  else {
    const d = (x) => (x >= 0 ? '+' : '') + x.toFixed(2);
    lines.push(`Best model with the skill: ${ba[0]} at ${ba[1].with_skill} in ${a.year}, ${bb[0]} at ${bb[1].with_skill} in ${b.year} (${d(bb[1].with_skill - ba[1].with_skill)}).`);
    lines.push(`The same models with no skill: ${ba[1].without} then ${bb[1].without} (${d(bb[1].without - ba[1].without)}).`);
    lines.push(`What the skill added: ${d(ba[1].with_skill - ba[1].without)} in ${a.year}, ${d(bb[1].with_skill - bb[1].without)} in ${b.year}.`);
  }
  return lines;
}

export function validate(c) {
  const errs = [];
  if (c.schema !== 'pm-skills/time-capsule/1') errs.push('schema');
  if (!YEAR.test(String(c.year))) errs.push('year');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.frozen_on || '')) errs.push('frozen_on');
  if (!/^[0-9a-f]{64}$/.test(c.tasks_sha256 || '')) errs.push('tasks_sha256');
  if (c.task_count !== Object.keys(c.skills || {}).length) errs.push('task_count does not match the skills recorded');
  for (const [m, s] of Object.entries(c.scores || {})) for (const k of ['with_skill', 'without']) if (!(s[k] >= 1 && s[k] <= 5)) errs.push(`scores.${m}.${k} must be from 1 to 5`);
  return errs;
}

function selftest() {
  const tasksText = JSON.stringify({ tasks: [{ id: 'a', skill: 'a' }, { id: 'b', skill: 'b' }] });
  const c1 = freeze({ year: 2026, date: '2026-12-24', version: '92.0.0', tasksText, skillText: (s) => (s === 'b' ? null : 'text of ' + s) });
  const c1s = record(c1, [{ model: 'm1', date: '2026-12-30', judge: 'j', tasks: [{ bare: 3, skilled: 4 }, { bare: 4, skilled: 4 }, { bare: NaN, skilled: 5 }] }, { model: 'empty', tasks: [] }]);
  const c2 = record(freeze({ year: 2027, date: '2027-12-24', version: '120.0.0', tasksText, skillText: (s) => 'new text of ' + s }), [{ model: 'm2', tasks: [{ bare: 4.5, skilled: 4.5 }] }]);
  const cmp = compare(c1s, c2).join('\n');
  const ok = [
    validate(c1).length === 0 && c1.task_count === 2 && c1.skills.b === null && c1.skills.a === sha('text of a'),
    c1s.scores.m1.with_skill === 4 && c1s.scores.m1.without === 3.5 && c1s.scores.m1.tasks_scored === 2 && !c1s.scores.empty,
    Object.keys(c1.scores).length === 0,
    cmp.includes('Same 2 tasks') && cmp.includes('2 of 2 skills changed') && cmp.includes('m2 at 4.5') && cmp.includes('+0.50') && cmp.includes('+0.00 in 2027'),
    compare(c1, c2).join('\n').includes('Both need at least one'),
    compare(c1, { ...c2, tasks_sha256: sha('x') })[0].includes('cannot be compared'),
    validate({ ...c1s, scores: { m: { with_skill: 6, without: 0 } } }).length === 2,
    validate({ ...c1, task_count: 5 }).length === 1,
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`time-capsule selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`time-capsule selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('time-capsule.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  const file = (y) => { if (!YEAR.test(y)) { console.error('Give the year as four digits.'); process.exit(2); } return join(DIR, y + '.json'); };
  const load = (y) => { const f = file(y); if (!existsSync(f)) { console.error(`No capsule for ${y}.`); process.exit(2); } return JSON.parse(readFileSync(f, 'utf8')); };
  const save = (c) => { mkdirSync(DIR, { recursive: true }); writeFileSync(file(String(c.year)), JSON.stringify(c, null, 1) + '\n'); };
  if (argv.includes('--selftest')) selftest();
  else if (argv[0] === 'freeze') {
    const y = arg('year');
    if (existsSync(file(y))) { console.error(`The ${y} capsule already exists. A capsule is never replaced; that is the point of it.`); process.exit(2); }
    const c = freeze({ year: Number(y), date: arg('date') || new Date().toISOString().slice(0, 10), version: JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version, tasksText: readFileSync(TASKS, 'utf8'), skillText: (s) => { const f = join(root, 'skills', s, 'SKILL.md'); return existsSync(f) ? readFileSync(f, 'utf8') : null; } });
    save(c);
    console.log(`Froze ${c.task_count} tasks and the text of ${Object.values(c.skills).filter(Boolean).length} skills into evals/time-capsule/${y}.json. No scores yet.`);
  } else if (argv[0] === 'record') {
    const c = load(arg('year')); const rf = arg('results');
    if (!rf || !existsSync(rf)) { console.error('--results <a finished SkillBench results file> is required.'); process.exit(2); }
    if (sha(readFileSync(TASKS, 'utf8')) !== c.tasks_sha256) { console.error('The task list has changed since this capsule was frozen. Scores from it do not belong in this capsule.'); process.exit(2); }
    const next = record(c, JSON.parse(readFileSync(rf, 'utf8')).runs || []);
    save(next);
    console.log(`Recorded ${Object.keys(next.scores).length} model(s) in the ${c.year} capsule.`);
  } else if (argv[0] === 'compare') console.log(compare(load(arg('from')), load(arg('to'))).join('\n'));
  else if (argv.includes('--check')) {
    const years = existsSync(DIR) ? readdirSync(DIR).filter((f) => /^20\d\d\.json$/.test(f)).sort() : [];
    const errs = [];
    for (const f of years) for (const e of validate(JSON.parse(readFileSync(join(DIR, f), 'utf8')))) errs.push(`${f}: ${e}`);
    if (years.length) {
      const first = JSON.parse(readFileSync(join(DIR, years[0]), 'utf8'));
      if (sha(readFileSync(TASKS, 'utf8')) !== first.tasks_sha256) errs.push(`evals/day-one/tasks.json no longer matches the hash the ${first.year} capsule recorded. The task list is fixed; restore it.`);
    }
    if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
    console.log(`time capsules: ${years.length} valid, task list unchanged since ${years[0] ? years[0].slice(0, 4) : 'n/a'} ✓`);
  } else { console.error('Usage: time-capsule.mjs freeze --year <y> | record --year <y> --results <file> | compare --from <y> --to <y> | --check | --selftest'); process.exit(2); }
}
