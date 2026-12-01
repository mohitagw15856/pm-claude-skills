#!/usr/bin/env node
// The uplift ledger: a public record of with-skill versus without-skill measurements.
//
// As models improve, a skill has to keep earning its place. `pm-claude-skills prove`
// already measures one skill on and off, on the caller's own API key, and writes a
// receipt pinned to the skill's exact text. This script collects those receipts so the
// results are public, comparable and tied to the version of the skill they measured.
//
// The repository never runs these measurements itself: they cost API credit. Anyone can
// run `prove` on their own key and submit the receipt.
//
//   node scripts/uplift-ledger.mjs add prove-receipt.json --by <github-handle>
//   node scripts/uplift-ledger.mjs build        write web/uplift.json for the site
//   node scripts/uplift-ledger.mjs --check      validate the ledger and the built file
//   node scripts/uplift-ledger.mjs --selftest
//
// A receipt is "current" while the skill's text still has the fingerprint it was measured
// on, and "stale" once the skill has been edited. No dependencies.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEDGER = join(ROOT, 'data', 'uplift-ledger.json');
const BUILT = join(ROOT, 'web', 'uplift.json');
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HANDLE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const num = (v) => typeof v === 'number' && Number.isFinite(v);

export function fingerprint(root, skill, variant = 'full') {
  const f = join(root, 'skills', skill, variant === 'slim' ? 'SLIM.md' : 'SKILL.md');
  return existsSync(f) ? createHash('sha256').update(readFileSync(f, 'utf8')).digest('hex').slice(0, 16) : null;
}

// Reduce a prove receipt to the fields the ledger keeps. Throws on anything malformed.
export function toEntry(receipt, by) {
  if (!receipt || receipt.tool !== 'pm-claude-skills prove' || receipt.version !== 1) throw new Error('not a receipt written by "pm-claude-skills prove" (version 1)');
  const name = receipt.skill && receipt.skill.name;
  if (typeof name !== 'string' || !NAME.test(name)) throw new Error('the receipt has no valid skill name');
  const sha = receipt.skill.sha256_16;
  if (typeof sha !== 'string' || !/^[0-9a-f]{16}$/.test(sha)) throw new Error('the receipt has no skill fingerprint');
  const c = receipt.config || {}; const s = receipt.summary || {};
  if (typeof c.model !== 'string' || !/^[\w.:-]{1,80}$/.test(c.model)) throw new Error('the receipt has no model id');
  if (!Number.isInteger(c.tasks) || c.tasks < 1 || !Number.isInteger(c.runs) || c.runs < 1) throw new Error('the receipt needs at least one task and one run');
  if (!num(s.median_output_delta_pct) || !num(s.median_skill_input_overhead_tokens)) throw new Error('the receipt summary is missing its measured figures');
  const date = String(receipt.date || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('the receipt has no date');
  if (by !== undefined && by !== null && !HANDLE.test(String(by))) throw new Error('--by must be a GitHub handle');
  const variant = receipt.skill.variant === undefined ? 'full' : receipt.skill.variant;
  if (variant !== 'full' && variant !== 'slim') throw new Error('the receipt names a variant that is not full or slim');
  const judgeModel = c.judge_model === undefined || c.judge_model === null ? null : c.judge_model;
  if (judgeModel !== null && (typeof judgeModel !== 'string' || !/^[\w.:-]{1,80}$/.test(judgeModel))) throw new Error('the receipt has a malformed judge model id');
  let judge = null;
  if (s.judge) {
    const j = s.judge;
    if (![j.skill_wins, j.skill_losses, j.ties].every((n) => Number.isInteger(n) && n >= 0)) throw new Error('the judge result is malformed');
    judge = { wins: j.skill_wins, losses: j.skill_losses, ties: j.ties };
  }
  return {
    skill: name, variant, sha256_16: sha, date, model: c.model, judge_model: s.judge ? judgeModel || c.model : null, tasks: c.tasks, runs: c.runs,
    output_delta_pct: s.median_output_delta_pct, skill_input_overhead_tokens: s.median_skill_input_overhead_tokens,
    judge, submitted_by: by ? String(by) : null,
  };
}

export function addEntry(ledger, entry) {
  const same = (e) => e.skill === entry.skill && e.sha256_16 === entry.sha256_16 && e.date === entry.date && e.model === entry.model && (e.judge_model || null) === (entry.judge_model || null);
  if (ledger.entries.some(same)) return false;
  ledger.entries.push(entry);
  ledger.entries.sort((a, b) => a.skill.localeCompare(b.skill) || a.date.localeCompare(b.date) || a.model.localeCompare(b.model));
  return true;
}

export function build(ledger, root) {
  const entries = ledger.entries.map((e) => ({ ...e, variant: e.variant || 'full', current: fingerprint(root, e.skill, e.variant || 'full') === e.sha256_16 }));
  return { _comment: 'Built by scripts/uplift-ledger.mjs from data/uplift-ledger.json. Do not edit by hand.', count: entries.length, skills: new Set(entries.map((e) => e.skill)).size, verdicts: verdicts(entries), entries };
}

// The retirement rule (docs/RETIREMENT-POLICY.md). For each skill and variant, look only at
// current, judged measurements with at least six comparisons, one per model (the latest).
// "under review": on three or more models the skill was not preferred more often than not.
// "earning its place": on three or more models it was preferred more often than not.
// Anything else is "not enough data". A verdict is a prompt for a person, never an automatic removal.
export const VERDICT_MODELS = 3;
export const VERDICT_MIN_COMPARISONS = 6;
export function verdicts(entries) {
  const groups = new Map();
  for (const e of entries) {
    if (!e.current || !e.judge) continue;
    const n = e.judge.wins + e.judge.losses + e.judge.ties;
    if (n < VERDICT_MIN_COMPARISONS) continue;
    const key = `${e.skill}\u0000${e.variant || 'full'}`;
    if (!groups.has(key)) groups.set(key, new Map());
    const byModel = groups.get(key);
    const prev = byModel.get(e.model);
    if (!prev || prev.date <= e.date) byModel.set(e.model, e);
  }
  return [...groups.entries()].map(([key, byModel]) => {
    const [skill, variant] = key.split('\u0000');
    const rows = [...byModel.values()];
    const ahead = rows.filter((e) => e.judge.wins > e.judge.losses).length;
    const notAhead = rows.length - ahead;
    const verdict = notAhead >= VERDICT_MODELS ? 'under-review' : ahead >= VERDICT_MODELS ? 'earning-its-place' : 'not-enough-data';
    return { skill, variant, models: rows.length, ahead, not_ahead: notAhead, verdict };
  }).sort((a, b) => a.skill.localeCompare(b.skill) || a.variant.localeCompare(b.variant));
}

const load = () => (existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : { _comment: 'With-skill versus without-skill receipts from "pm-claude-skills prove", added by scripts/uplift-ledger.mjs. Measurements are run by contributors on their own keys.', entries: [] });

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };
  const throws = (label, fn) => { try { fn(); fails++; console.error(`  ✗ ${label}: did not throw`); } catch { /* expected */ } };
  const receipt = { tool: 'pm-claude-skills prove', version: 1, date: '2026-11-29T10:00:00.000Z', skill: { name: 'meeting-notes', sha256_16: '0123456789abcdef' }, config: { model: 'some-model-1', runs: 2, tasks: 5, judge: true }, summary: { median_output_delta_tokens: 0, median_output_delta_pct: 0, median_skill_input_overhead_tokens: 900, judge: { skill_wins: 4, skill_losses: 0, ties: 1 } } };
  const entry = toEntry(receipt, 'octocat');
  eq('a receipt becomes a compact entry, and a zero delta is kept', [entry.skill, entry.date, entry.output_delta_pct, entry.judge, entry.submitted_by], ['meeting-notes', '2026-11-29', 0, { wins: 4, losses: 0, ties: 1 }, 'octocat']);
  eq('a receipt with no judge is accepted', toEntry({ ...receipt, summary: { ...receipt.summary, judge: null } }).judge, null);
  const ledger = { entries: [] };
  eq('first add is recorded', addEntry(ledger, entry), true);
  eq('the same receipt is not recorded twice', [addEntry(ledger, toEntry(receipt, 'someone-else')), ledger.entries.length], [false, 1]);
  eq('an edited skill makes its receipt stale', build(ledger, ROOT).entries[0].current, false);
  eq('older receipts with no variant or judge model read as full, judged by the same model', [entry.variant, entry.judge_model], ['full', 'some-model-1']);
  const slim = toEntry({ ...receipt, skill: { ...receipt.skill, variant: 'slim' }, config: { ...receipt.config, judge_model: 'other-model' } });
  eq('a slim receipt with a separate judge is recorded as such, and is a different entry', [slim.variant, slim.judge_model, addEntry(ledger, slim)], ['slim', 'other-model', true]);
  const row = (model, wins, losses, extra = {}) => ({ skill: 'x', variant: 'full', model, date: '2026-12-01', current: true, judge: { wins, losses, ties: 0 }, ...extra });
  eq('three models where the skill is not ahead put it under review', verdicts([row('a', 3, 3), row('b', 2, 4), row('c', 1, 5)])[0].verdict, 'under-review');
  eq('three models where it is ahead mean it is earning its place', verdicts([row('a', 4, 2), row('b', 5, 1), row('c', 6, 0)])[0].verdict, 'earning-its-place');
  eq('two models are not enough either way', verdicts([row('a', 0, 6), row('b', 0, 6)])[0].verdict, 'not-enough-data');
  eq('stale, unjudged and too-small measurements are ignored, and only the latest per model counts', verdicts([row('a', 0, 6, { current: false }), row('b', 0, 6, { judge: null }), row('c', 0, 3), row('d', 0, 6, { date: '2026-11-01' }), row('d', 6, 0)]), [{ skill: 'x', variant: 'full', models: 1, ahead: 1, not_ahead: 0, verdict: 'not-enough-data' }]);
  for (const [label, bad] of [
    ['wrong tool', { ...receipt, tool: 'something else' }],
    ['a path as the skill name', { ...receipt, skill: { name: '../../etc', sha256_16: '0123456789abcdef' } }],
    ['a short fingerprint', { ...receipt, skill: { name: 'meeting-notes', sha256_16: 'abc' } }],
    ['no tasks', { ...receipt, config: { ...receipt.config, tasks: 0 } }],
    ['a figure that is not a number', { ...receipt, summary: { ...receipt.summary, median_output_delta_pct: 'lots' } }],
    ['markup in the model id', { ...receipt, config: { ...receipt.config, model: '<script>' } }],
    ['negative judge counts', { ...receipt, summary: { ...receipt.summary, judge: { skill_wins: -1, skill_losses: 0, ties: 0 } } }],
  ]) throws(`${label} is refused`, () => toEntry(bad));
  throws('a handle with markup is refused', () => toEntry(receipt, '<b>x</b>'));
  throws('an unknown variant is refused', () => toEntry({ ...receipt, skill: { ...receipt.skill, variant: '../x' } }));
  console.log(fails ? `uplift-ledger selftest: ${fails} failure(s)` : 'uplift-ledger selftest: 20 passed ✓');
  return fails ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest());
  const ledger = load();
  if (argv[0] === 'add') {
    const file = argv[1];
    const by = argv.includes('--by') ? argv[argv.indexOf('--by') + 1] : undefined;
    if (!file) { console.error('Give the receipt file: node scripts/uplift-ledger.mjs add prove-receipt.json --by <handle>'); process.exit(2); }
    let entry;
    try { entry = toEntry(JSON.parse(readFileSync(file, 'utf8')), by); } catch (e) { console.error(`Not added: ${e.message}`); process.exit(1); }
    if (!existsSync(join(ROOT, 'skills', entry.skill, 'SKILL.md'))) { console.error(`Not added: there is no skill called ${entry.skill} in this library.`); process.exit(1); }
    if (!addEntry(ledger, entry)) { console.log('That receipt is already in the ledger.'); process.exit(0); }
    writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + '\n');
    writeFileSync(BUILT, JSON.stringify(build(ledger, ROOT), null, 2) + '\n');
    const current = fingerprint(ROOT, entry.skill, entry.variant) === entry.sha256_16;
    console.log(`Added ${entry.skill} (${entry.model}, ${entry.tasks} tasks × ${entry.runs} runs). ${current ? 'It measures the current text of the skill.' : 'Note: the skill has been edited since this was measured, so it is recorded as stale.'}`);
    process.exit(0);
  }
  const built = JSON.stringify(build(ledger, ROOT), null, 2) + '\n';
  if (argv.includes('--check')) {
    try { for (const e of ledger.entries) if (!NAME.test(e.skill) || !/^[0-9a-f]{16}$/.test(e.sha256_16)) throw new Error(`malformed entry for ${e.skill}`); } catch (e) { console.error(e.message); process.exit(1); }
    if (!existsSync(BUILT) || readFileSync(BUILT, 'utf8') !== built) { console.error('web/uplift.json is out of date. Run: node scripts/uplift-ledger.mjs build'); process.exit(1); }
    console.log(`Uplift ledger: ${ledger.entries.length} receipt(s), built file up to date. ✓`);
    process.exit(0);
  }
  if (!existsSync(LEDGER)) writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + '\n');
  writeFileSync(BUILT, built);
  console.log(`Wrote web/uplift.json: ${ledger.entries.length} receipt(s).`);
}
