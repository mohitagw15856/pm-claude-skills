#!/usr/bin/env node
// Measure skills with and without, on models on your own machine, and add the results to the
// uplift ledger. Free: nothing is sent off the machine and no API key is used. Start it before
// bed and it works through the queue; stop it at any time and run it again, and it carries on,
// because anything already in the ledger for the same skill text, model and judge is skipped.
//
//   node scripts/measure-local.mjs --model llama3.1:8b --judge-model gemma3:12b
//   node scripts/measure-local.mjs --skills meeting-notes,prd-template --variants full,slim --model llama3.1:8b --judge-model gemma3:12b
//   node scripts/measure-local.mjs --plan            show the queue and what would be skipped; run nothing
//   node scripts/measure-local.mjs --selftest
//
//   --skills     comma-separated names (default: every skill that has a tasks file in evals/prove-tasks/)
//   --variants   full, slim or both (default: both; slim is skipped where a skill has no SLIM.md)
//   --model      the model that writes the answers (required)
//   --judge-model  a different model that compares them blind (strongly recommended)
//   --runs       repeats per task (default 2)
//   --max        stop after this many measurements in one sitting
//   --by         GitHub handle recorded with each result
//   --keep       a folder to keep each full receipt in, including the judge's reason for every comparison
//   --local      server address (default http://localhost:11434/v1, which is Ollama)
//
// Tasks come from evals/prove-tasks/<skill>.txt, one task per line. To reproduce the published
// results, run the same command with the same models: see docs/research/reproduce.md.
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run as prove, localBase } from '../bin/prove.mjs';
import { toEntry, addEntry, build, fingerprint } from './uplift-ledger.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEDGER = join(ROOT, 'data', 'uplift-ledger.json');
const TASKS = join(ROOT, 'evals', 'prove-tasks');
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MODEL = /^[\w.:-]{1,70}$/;

// The queue: one job per skill and variant that exists, marked done if the ledger already
// holds a result for exactly this skill text, model and judge. Pure, so it can be tested.
export function plan({ skills, variants, model, judgeModel, ledger, has, sha }) {
  const jobs = [];
  for (const skill of skills) {
    for (const variant of variants) {
      if (!has(skill, variant)) continue;
      const fp = sha(skill, variant);
      const judge = `local:${judgeModel || model}`;
      const done = ledger.entries.some((e) => e.skill === skill && (e.variant || 'full') === variant && e.sha256_16 === fp && e.model === `local:${model}` && (e.judge_model || e.model) === judge);
      jobs.push({ skill, variant, done });
    }
  }
  return jobs;
}

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };
  const has = (s, v) => v === 'full' || s === 'a';
  const sha = (s, v) => `${s}-${v}`;
  const base = { skills: ['a', 'b'], variants: ['full', 'slim'], model: 'm', judgeModel: 'j', has, sha };
  eq('one job per variant that exists', plan({ ...base, ledger: { entries: [] } }).map((j) => `${j.skill}/${j.variant}/${j.done}`), ['a/full/false', 'a/slim/false', 'b/full/false']);
  const entry = { skill: 'a', variant: 'slim', sha256_16: 'a-slim', model: 'local:m', judge_model: 'local:j' };
  eq('a result already in the ledger is skipped', plan({ ...base, ledger: { entries: [entry] } }).find((j) => j.variant === 'slim').done, true);
  eq('an edited skill is measured again', plan({ ...base, ledger: { entries: [{ ...entry, sha256_16: 'old' }] } }).find((j) => j.variant === 'slim').done, false);
  eq('a different judge is a different measurement', plan({ ...base, judgeModel: 'k', ledger: { entries: [entry] } }).find((j) => j.variant === 'slim').done, false);
  eq('an older entry with no variant or judge counts as full, self-judged', plan({ ...base, judgeModel: undefined, ledger: { entries: [{ skill: 'b', sha256_16: 'b-full', model: 'local:m' }] } }).find((j) => j.skill === 'b').done, true);
  console.log(fails ? `measure-local selftest: ${fails} failure(s)` : 'measure-local selftest: 5 passed ✓');
  return fails ? 1 : 0;
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) return selftest();
  const arg = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : undefined; };
  const model = arg('model'); const judgeModel = arg('judge-model');
  if (!model || !MODEL.test(model)) { console.error('Give the model that writes the answers: --model llama3.1:8b'); return 2; }
  if (judgeModel && !MODEL.test(judgeModel)) { console.error('--judge-model is not a valid model name'); return 2; }
  let base;
  try { base = localBase(arg('local')); } catch (e) { console.error(e.message); return 2; }
  const available = existsSync(TASKS) ? readdirSync(TASKS).filter((f) => f.endsWith('.txt')).map((f) => f.slice(0, -4)) : [];
  const skills = (arg('skills') ? arg('skills').split(',') : available).map((s) => s.trim()).filter(Boolean);
  for (const s of skills) {
    if (!NAME.test(s) || !existsSync(join(ROOT, 'skills', s, 'SKILL.md'))) { console.error(`There is no skill called "${s}".`); return 2; }
    if (!existsSync(join(TASKS, `${s}.txt`))) { console.error(`No tasks for ${s}. Add evals/prove-tasks/${s}.txt with one task per line.`); return 2; }
  }
  const variants = (arg('variants') || 'full,slim').split(',').map((v) => v.trim());
  if (!variants.length || variants.some((v) => v !== 'full' && v !== 'slim')) { console.error('--variants takes full, slim or full,slim'); return 2; }
  const runs = Math.max(1, parseInt(arg('runs') || '2', 10) || 2);
  const max = arg('max') ? Math.max(1, parseInt(arg('max'), 10) || 1) : Infinity;
  const fileOf = (s, v) => join(ROOT, 'skills', s, v === 'slim' ? 'SLIM.md' : 'SKILL.md');
  const ledger = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : { entries: [] };
  const jobs = plan({ skills, variants, model, judgeModel, ledger, has: (s, v) => existsSync(fileOf(s, v)), sha: (s, v) => fingerprint(ROOT, s, v) });
  const todo = jobs.filter((j) => !j.done);
  console.log(`Queue: ${jobs.length} measurement(s), ${jobs.length - todo.length} already in the ledger, ${todo.length} to run on ${model}${judgeModel ? `, judged by ${judgeModel}` : ' (judging its own answers: add --judge-model)'}.`);
  for (const j of jobs) console.log(`  ${j.done ? 'done' : 'run '}  ${j.skill} (${j.variant})`);
  if (argv.includes('--plan') || !todo.length) return 0;
  try { const r = await fetch(`${base}/models`); if (!r.ok) throw new Error(String(r.status)); } catch { console.error(`\nNothing is answering at ${base}. Start the model server first (for Ollama: "ollama serve").`); return 1; }

  const tmp = mkdtempSync(join(tmpdir(), 'measure-local-'));
  let ran = 0; let failed = 0;
  try {
    for (const j of todo) {
      if (ran >= max) { console.log(`\nStopped after ${max} measurement(s), as asked. Run again to continue.`); break; }
      console.log(`\n== ${j.skill} (${j.variant}) ==`);
      const receipt = join(tmp, `${j.skill}-${j.variant}.json`);
      const args = ['--skill', fileOf(j.skill, j.variant), '--tasks', join(TASKS, `${j.skill}.txt`), '--local', base, '--model', model, '--runs', String(runs), '--judge', '--max-tokens', '1200', '--out', receipt, '--yes'];
      if (judgeModel) args.push('--judge-model', judgeModel);
      let code;
      try { code = await prove(args); } catch (e) { console.error(`Failed: ${e.message}`); code = 1; }
      if (code !== 0 || !existsSync(receipt)) { failed++; continue; }
      // Save after every measurement, so stopping part-way loses nothing.
      const entry = toEntry(JSON.parse(readFileSync(receipt, 'utf8')), arg('by'));
      if (arg('keep')) { mkdirSync(arg('keep'), { recursive: true }); copyFileSync(receipt, join(arg('keep'), `${j.skill}-${j.variant}-${model.replace(/[^\w.-]/g, '_')}.json`)); }
      if (addEntry(ledger, entry)) {
        writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + '\n');
        writeFileSync(join(ROOT, 'web', 'uplift.json'), JSON.stringify(build(ledger, ROOT), null, 2) + '\n');
      }
      ran++;
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  console.log(`\nAdded ${ran} measurement(s) to data/uplift-ledger.json${failed ? `; ${failed} failed and can be retried by running this again` : ''}.`);
  return failed ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(await main());
