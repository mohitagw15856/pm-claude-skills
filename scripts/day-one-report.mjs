#!/usr/bin/env node
// The day-one report: when a new model is released, how does it do on one hundred
// real work tasks, with and without the matching skill? The task list is fixed in
// advance (evals/day-one/tasks.json) so nobody can pick tasks to suit a model, and
// the same list is what the yearly time capsule freezes (scripts/time-capsule.mjs).
//
//   node scripts/day-one-report.mjs --build-tasks            choose the hundred tasks (once; refuses to replace them without --force)
//   node scripts/day-one-report.mjs --check                  the task file is valid and every skill in it still exists
//   node scripts/day-one-report.mjs --plan --model <id>      print the two commands for a run: a free dry run, then the real one
//   node scripts/day-one-report.mjs --report --model <id> [--results skillbench/results-day-one.json]
//                                                            write docs/model-reports/<model>.md from a finished run
//   node scripts/day-one-report.mjs --selftest
//
// The run itself is SkillBench (skillbench/run-skillbench.mjs --tasks …), which
// calls the model's API on the caller's own key and costs money. This script never
// starts one: it prints the command. Tasks are drawn from evals/cases.json by the
// hash of the skill's name, which no one chose and which does not favour any model.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TASKS = join(root, 'evals', 'day-one', 'tasks.json');
const N = 100;
const sha = (x) => createHash('sha256').update(x).digest('hex');
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function choose(cases, index, n) {
  const meta = Object.fromEntries(index.map((s) => [s.name, s]));
  const seen = new Set();
  return cases
    .filter((c) => c.skill && c.input && meta[c.skill] && !meta[c.skill].deprecated)
    .filter((c) => (seen.has(c.skill) ? false : (seen.add(c.skill), true)))
    .map((c) => ({ id: c.skill, domain: meta[c.skill].plugin || 'general', skill: c.skill, input: c.input, order: sha(c.skill) }))
    .sort((a, b) => (a.order < b.order ? -1 : 1))
    .slice(0, n)
    .map(({ order, ...t }) => t)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function report(model, run, taskCount) {
  const tasks = (run.tasks || []).filter((t) => Number.isFinite(t.bare) && Number.isFinite(t.skilled));
  const mean = (k) => (tasks.length ? tasks.reduce((a, t) => a + t[k], 0) / tasks.length : NaN);
  const f = (x) => (Number.isFinite(x) ? x.toFixed(2) : 'n/a');
  const better = tasks.filter((t) => t.skilled > t.bare).length; const worse = tasks.filter((t) => t.skilled < t.bare).length;
  const rows = [...tasks].sort((a, b) => (b.skilled - b.bare) - (a.skilled - a.bare));
  return [
    `# Day-one report: ${model}`,
    '',
    '<!-- Written by scripts/day-one-report.mjs --report. Do not edit by hand. -->',
    '',
    `Run on ${run.date || 'an unrecorded date'}, judged by \`${run.judge || 'unrecorded'}\`, on the fixed day-one task list (${taskCount} tasks; ${tasks.length} scored).`,
    '',
    '| | Mean score, 1 to 5 |',
    '|---|---|',
    `| With the matching skill | ${f(mean('skilled'))} |`,
    `| With no skill | ${f(mean('bare'))} |`,
    `| Difference | ${f(mean('skilled') - mean('bare'))} |`,
    '',
    `The skill helped on ${better} task(s), made no difference on ${tasks.length - better - worse}, and hurt on ${worse}.`,
    '',
    '## Where the skill helped most and least',
    '',
    '| Task | With | Without | Difference |',
    '|---|---|---|---|',
    ...[...rows.slice(0, 5), ...rows.slice(-5)].map((t) => `| \`${t.task}\` | ${f(t.skilled)} | ${f(t.bare)} | ${f(t.skilled - t.bare)} |`),
    '',
    '## Read this with care',
    '',
    '- One run, one judge model. A judge has its own preferences; a different judge would give different numbers.',
    '- A lower score with the skill is a real result and is reported as such.',
    '- The tasks are short. They say little about long, multi-step work.',
    '',
  ].join('\n');
}

function selftest() {
  const index = ['a', 'b', 'c', 'd'].map((n) => ({ name: n, plugin: 'p-' + n, deprecated: n === 'd' }));
  const cases = [{ skill: 'b', input: '1' }, { skill: 'a', input: '2' }, { skill: 'a', input: '3' }, { skill: 'd', input: '4' }, { skill: 'zz', input: '5' }, { skill: 'c', input: '' }];
  const t = choose(cases, index, 5);
  const again = choose([...cases].reverse(), index, 5);
  const r = report('m-1', { date: '2027-01-01', judge: 'j', tasks: [{ task: 'a', bare: 3, skilled: 4 }, { task: 'b', bare: 4, skilled: 3.5 }, { task: 'c', bare: NaN, skilled: 4 }] }, 100);
  const ok = [
    t.length === 2 && t[0].id === 'a' && t[1].id === 'b' && t[0].domain === 'p-a',
    JSON.stringify(t.map((x) => x.id)) === JSON.stringify(again.map((x) => x.id)),
    choose(cases, index, 1).length === 1,
    r.includes('| With the matching skill | 3.75 |') && r.includes('helped on 1 task(s)') && r.includes('hurt on 1') && r.includes('2 scored'),
    report('m', { tasks: [] }, 100).includes('n/a'),
    slug('claude-fable-5-2') === 'claude-fable-5-2' && slug('Qwen/Max 3') === 'qwen-max-3',
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`day-one-report selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`day-one-report selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('day-one-report.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  if (argv.includes('--selftest')) selftest();
  else if (argv.includes('--build-tasks')) {
    if (existsSync(TASKS) && !argv.includes('--force')) { console.error(`${TASKS} already exists. The list is fixed so that runs can be compared; replacing it breaks every earlier comparison. Pass --force only to start a new series.`); process.exit(2); }
    const cases = JSON.parse(readFileSync(join(root, 'evals', 'cases.json'), 'utf8'));
    const index = JSON.parse(readFileSync(join(root, 'web', 'skills-index.json'), 'utf8'));
    const tasks = choose(cases.cases || cases, index.skills || index, N);
    mkdirSync(dirname(TASKS), { recursive: true });
    writeFileSync(TASKS, JSON.stringify({ _comment: 'The fixed day-one task list: one hundred tasks drawn from evals/cases.json by the hash of the skill name. Do not edit: scripts/time-capsule.mjs records this file\'s hash and fails if it changes.', version: 1, tasks }, null, 1) + '\n');
    console.log(`Chose ${tasks.length} tasks across ${new Set(tasks.map((t) => t.domain)).size} bundles into ${TASKS}`);
  } else if (argv.includes('--check')) {
    const doc = JSON.parse(readFileSync(TASKS, 'utf8'));
    const errs = [];
    if (doc.tasks.length !== N) errs.push(`expected ${N} tasks, found ${doc.tasks.length}`);
    const ids = new Set();
    for (const t of doc.tasks) {
      if (ids.has(t.id)) errs.push(`${t.id}: listed twice`);
      ids.add(t.id);
      if (!t.input || !t.skill || !t.domain) errs.push(`${t.id}: needs skill, domain and input`);
    }
    const gone = doc.tasks.filter((t) => !existsSync(join(root, 'skills', t.skill, 'SKILL.md'))).map((t) => t.skill);
    if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
    console.log(`day-one tasks: ${doc.tasks.length} tasks valid ✓${gone.length ? ` (${gone.length} skill(s) since removed: ${gone.join(', ')}; they stay in the list and are skipped at run time)` : ''}`);
  } else if (argv.includes('--plan')) {
    const model = arg('model');
    if (!model) { console.error('Name the model: --model <id>.'); process.exit(2); }
    const out = `skillbench/results-day-one.json`;
    console.log(`Day-one run for ${model}, on the fixed list of ${N} tasks.\n`);
    console.log('1. Free: the plan and a cost estimate, with no API call\n');
    console.log(`   node skillbench/run-skillbench.mjs --models ${model} --tasks evals/day-one/tasks.json --out ${out} --dry-run\n`);
    console.log('2. The real run. This calls the model and the judge on your own key and costs money: read the estimate first\n');
    console.log(`   node skillbench/run-skillbench.mjs --models ${model} --tasks evals/day-one/tasks.json --out ${out}\n`);
    console.log(`3. Write the report\n\n   node scripts/day-one-report.mjs --report --model ${model} --results ${out}`);
  } else if (argv.includes('--report')) {
    const model = arg('model'); const file = arg('results') || join(root, 'skillbench', 'results-day-one.json');
    if (!model || !existsSync(file)) { console.error('Give --model <id> and a finished --results file.'); process.exit(2); }
    const run = (JSON.parse(readFileSync(file, 'utf8')).runs || []).find((r) => r.model === model);
    if (!run) { console.error(`No run for ${model} in ${file}.`); process.exit(2); }
    const out = join(root, 'docs', 'model-reports', slug(model) + '.md');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, report(model, run, JSON.parse(readFileSync(TASKS, 'utf8')).tasks.length));
    console.log(`Wrote ${out}`);
  } else { console.error('Usage: day-one-report.mjs --build-tasks | --check | --plan --model <id> | --report --model <id> [--results <file>] | --selftest'); process.exit(2); }
}
