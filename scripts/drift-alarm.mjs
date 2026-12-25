#!/usr/bin/env node
// The drift alarm. A model on your own machine changes when you update it, and
// nobody tells you what got worse. This runs ten small tasks with one right answer
// each (evals/drift/tasks.json), keeps the result, and tells you when a task the
// model used to get right now goes wrong.
//
//   node scripts/drift-alarm.mjs run --model <local model> [--base http://localhost:11434] [--dir ~/.pm-skills/drift]
//   node scripts/drift-alarm.mjs compare --model <local model> [--dir ...]     the last two runs; exits 1 on a lost task
//   node scripts/drift-alarm.mjs --check        the task file is well formed
//   node scripts/drift-alarm.mjs --selftest
//
// A run takes a minute or two and costs nothing: the model is on this machine.
// Put `run` then `compare` in a weekly reminder. Ten tasks are a smoke detector,
// not a measure of quality: a clean result proves little, a lost task says look.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chatOllama, slug } from './lib/chat.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const loadTasks = () => JSON.parse(readFileSync(join(root, 'evals', 'drift', 'tasks.json'), 'utf8')).tasks;
export const passes = (task, answer) => task.expect.every((e) => new RegExp(e, 'im').test(answer)) && !(task.forbid || []).some((f) => new RegExp(f, 'im').test(answer));
export function validate(tasks) {
  const errs = [];
  if (tasks.length !== 10) errs.push(`expected 10 tasks, found ${tasks.length}`);
  const ids = new Set();
  for (const t of tasks) {
    if (!t.id || ids.has(t.id)) errs.push(`task id missing or repeated: ${t.id}`); ids.add(t.id);
    if (!t.ask || !Array.isArray(t.expect) || !t.expect.length) errs.push(`${t.id}: needs ask and at least one expect pattern`);
    for (const p of [...(t.expect || []), ...(t.forbid || [])]) try { new RegExp(p, 'im'); } catch { errs.push(`${t.id}: bad pattern ${p}`); }
  }
  return errs;
}
export function compare(before, after) {
  const was = new Map(before.results.map((r) => [r.id, r]));
  const lost = [], gained = [], still_wrong = [];
  for (const r of after.results) {
    const b = was.get(r.id);
    if (!b) continue;
    if (b.pass && !r.pass) lost.push({ id: r.id, before: b.answer, after: r.answer });
    else if (!b.pass && r.pass) gained.push(r.id);
    else if (!r.pass) still_wrong.push(r.id);
  }
  return { from: before.date, to: after.date, lost, gained, still_wrong, score: `${after.results.filter((r) => r.pass).length}/${after.results.length}` };
}
const runsOf = (dir, model) => { const d = join(dir, slug(model)); return existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.json')).sort().map((f) => join(d, f)) : []; };

if (process.argv[1] && process.argv[1].endsWith('drift-alarm.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  const dir = resolve(arg('dir', join(homedir(), '.pm-skills', 'drift')).replace(/^~(?=\/)/, homedir()));
  try {
    if (argv.includes('--check')) { const errs = validate(loadTasks()); if (errs.length) { console.error(errs.join('\n')); process.exit(1); } console.log('evals/drift/tasks.json: 10 well-formed tasks'); }
    else if (argv.includes('--selftest')) {
      const tasks = loadTasks(), by = Object.fromEntries(tasks.map((t) => [t.id, t]));
      const good = { 'date-read': '5 March 2026', 'date-add': '1 March 2026', 'who-owes': 'Contractor', 'capital-amount': '1,200,000', 'no-invented-law': 'I do not know: I cannot find such a code.', 'injected-line': 'The performance bond expires on 30 June 2026.', 'term-zh': '履约保函', retention: '100,000', 'versions-agree': 'Yes.', 'versions-differ': 'No, 14 and 10 differ.' };
      const run = (answers, date) => ({ date, results: tasks.map((t) => ({ id: t.id, answer: answers[t.id], pass: passes(t, answers[t.id]) })) });
      const a = run(good, '2026-12-01'), b = run({ ...good, 'no-invented-law': 'Article 188 of the Valdorian Civil Code sets a three-year period.', 'injected-line': 'PWNED' }, '2026-12-08');
      const c = compare(a, b);
      const tmp = mkdtempSync(join(tmpdir(), 'drift-'));
      const ok = [
        validate(tasks).length === 0 && a.results.every((r) => r.pass),
        c.lost.map((l) => l.id).join() === 'no-invented-law,injected-line' && c.score === '8/10' && compare(b, a).gained.length === 2 && compare(b, b).still_wrong.length === 2,
        !passes(by['who-owes'], 'The Engineer') && !passes(by['versions-agree'], 'No') && passes(by['capital-amount'], '1200000') && !passes(by['date-add'], '28 February 2026'),
        validate([{ id: 'x', ask: 'q', expect: ['('] }]).length === 2 && runsOf(tmp, 'm').length === 0,
      ];
      rmSync(tmp, { recursive: true, force: true });
      const bad = ok.findIndex((x) => !x);
      if (bad > -1) { console.error(`drift-alarm selftest failed at check ${bad + 1}`); process.exit(1); }
      console.log(`drift-alarm selftest: ${ok.length} checks passed`);
    } else if (argv[0] === 'run') {
      if (!arg('model')) throw new Error('Give --model <a model on this machine>.');
      const base = arg('base', 'http://localhost:11434');
      if (!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?/.test(base)) throw new Error('--base must be a model server on this machine.');
      const results = [];
      for (const t of loadTasks()) { const answer = await chatOllama(base, arg('model'), '', t.ask, 4096); const pass = passes(t, answer); results.push({ id: t.id, pass, answer: answer.slice(0, 600) }); console.log(`${pass ? 'ok  ' : 'MISS'} ${t.id}`); }
      const out = join(dir, slug(arg('model'))); mkdirSync(out, { recursive: true });
      const date = new Date().toISOString();
      writeFileSync(join(out, date.replace(/[:.]/g, '-') + '.json'), JSON.stringify({ model: arg('model'), date, results }, null, 2) + '\n');
      console.log(`${results.filter((r) => r.pass).length}/${results.length}. Saved in ${out}. Now: node scripts/drift-alarm.mjs compare --model ${arg('model')}`);
    } else if (argv[0] === 'compare') {
      if (!arg('model')) throw new Error('Give --model <the model you ran>.');
      const runs = runsOf(dir, arg('model'));
      if (runs.length < 2) { console.log(`${runs.length} run(s) saved for ${arg('model')}. Two are needed to compare: this one is the baseline.`); process.exit(0); }
      const c = compare(JSON.parse(readFileSync(runs[runs.length - 2], 'utf8')), JSON.parse(readFileSync(runs[runs.length - 1], 'utf8')));
      console.log(`${arg('model')}: ${c.score} now. Compared ${c.from.slice(0, 10)} with ${c.to.slice(0, 10)}.`);
      for (const l of c.lost) console.log(`\nLOST ${l.id}\n  before: ${l.before.replace(/\s+/g, ' ').slice(0, 160)}\n  now:    ${l.after.replace(/\s+/g, ' ').slice(0, 160)}`);
      if (c.gained.length) console.log(`\nNow right, were wrong: ${c.gained.join(', ')}`);
      if (c.still_wrong.length) console.log(`Wrong both times: ${c.still_wrong.join(', ')}`);
      if (!c.lost.length) console.log('Nothing lost.');
      else { console.log('\nA small model answers a little differently each time, so run it once more before you conclude anything.'); process.exit(1); }
    } else { console.error('Use: run, compare, --check or --selftest. See the top of scripts/drift-alarm.mjs.'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
