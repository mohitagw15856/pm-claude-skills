#!/usr/bin/env node
// Skill recalls. When a skill is found to be wrong in a way that matters, fixing
// it in the repository does nothing for copies people installed last month. A
// recall is a dated notice in data/recalls.json naming the skill, what was wrong
// and the hash of the corrected text; this script tells the owner of an installed
// copy whether theirs is affected.
//
//   node scripts/recalls.mjs check [--dir ~/.claude/skills]   compare installed skills with the recall list
//   node scripts/recalls.mjs check --online                   use the current list from the repository, not the one shipped here
//   node scripts/recalls.mjs list                             print the recalls
//   node scripts/recalls.mjs --check                          validate data/recalls.json (no network)
//   node scripts/recalls.mjs --selftest
//
// An installed copy is recalled when its SKILL.md is not the corrected text and,
// if the notice lists the affected versions' hashes, is one of those. A copy you
// edited yourself is reported as "changed by you, compare by hand". Exit code 1
// from `check` means at least one installed skill is under recall. Nothing is
// changed on disk: update with `npx pm-claude-skills update`.
import { readFileSync, existsSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIST = join(root, 'data', 'recalls.json');
const ONLINE = 'https://raw.githubusercontent.com/mohitagw15856/pm-claude-skills/main/data/recalls.json';
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HASH = /^[0-9a-f]{64}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const sha = (x) => createHash('sha256').update(x).digest('hex');

export function validate(doc) {
  const errs = [];
  const ids = new Set();
  if (!Array.isArray(doc.recalls)) return ['recalls must be a list'];
  for (const r of doc.recalls) {
    const at = `recall ${r.id || '?'}`;
    if (!/^R-\d{4}-\d{3}$/.test(r.id || '')) errs.push(`${at}: id must look like R-2027-001`);
    if (ids.has(r.id)) errs.push(`${at}: id used twice`);
    ids.add(r.id);
    if (!NAME.test(r.skill || '')) errs.push(`${at}: skill must be a skill name`);
    if (!DATE.test(r.issued_on || '')) errs.push(`${at}: issued_on must be YYYY-MM-DD`);
    if (!['stop', 'update', 'read-note'].includes(r.severity)) errs.push(`${at}: severity must be stop, update or read-note`);
    for (const k of ['what_was_wrong', 'what_to_do']) if (!r[k] || r[k].length < 20) errs.push(`${at}: ${k} must say it in a full sentence`);
    if (r.fixed_sha256 !== null && !HASH.test(r.fixed_sha256 || '')) errs.push(`${at}: fixed_sha256 must be a SHA-256 or null (null when the skill was withdrawn)`);
    if (!Array.isArray(r.affected_sha256) || r.affected_sha256.some((h) => !HASH.test(h))) errs.push(`${at}: affected_sha256 must be a list of SHA-256 hashes (empty means every earlier version)`);
    if (r.fixed_sha256 && (r.affected_sha256 || []).includes(r.fixed_sha256)) errs.push(`${at}: the corrected text is listed as affected`);
  }
  return errs;
}

// installed: { skillName: sha256 of the installed SKILL.md }
export function affected(doc, installed) {
  const hits = [];
  for (const r of doc.recalls) {
    const h = installed[r.skill];
    if (!h) continue;
    if (r.fixed_sha256 && h === r.fixed_sha256) continue;
    if (r.affected_sha256.length && !r.affected_sha256.includes(h)) hits.push({ ...r, state: 'changed-by-you' });
    else hits.push({ ...r, state: 'recalled' });
  }
  return hits;
}

function readInstalled(dir) {
  const out = {};
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    const f = join(dir, n, 'SKILL.md');
    if (NAME.test(n) && existsSync(f)) out[n] = sha(readFileSync(f));
  }
  return out;
}

function selftest() {
  const A = sha('old'); const B = sha('fixed'); const C = sha('mine');
  const r = { id: 'R-2027-001', skill: 'lease-decoder', issued_on: '2027-01-05', severity: 'update', what_was_wrong: 'It gave a notice period as a fixed number of days.', what_to_do: 'Update the skill and reread any lease decoded with it.', fixed_sha256: B, affected_sha256: [A] };
  const doc = { recalls: [r] };
  const tmp = mkdtempSync(join(tmpdir(), 'recalls-'));
  try {
    mkdirSync(join(tmp, 'lease-decoder')); writeFileSync(join(tmp, 'lease-decoder', 'SKILL.md'), 'old');
    mkdirSync(join(tmp, 'Not A Skill'));
    const ok = [
      validate(doc).length === 0,
      validate({ recalls: [{ ...r, id: 'x' }] }).length === 1,
      validate({ recalls: [{ ...r, affected_sha256: [B] }] }).length === 1,
      validate({ recalls: [{ ...r, what_to_do: 'Update.' }] }).length === 1,
      validate({ recalls: [{ ...r, fixed_sha256: null, affected_sha256: [] }] }).length === 0,
      affected(doc, { 'lease-decoder': A })[0].state === 'recalled',
      affected(doc, { 'lease-decoder': B }).length === 0,
      affected(doc, { 'lease-decoder': C })[0].state === 'changed-by-you',
      affected({ recalls: [{ ...r, affected_sha256: [] }] }, { 'lease-decoder': C })[0].state === 'recalled',
      affected(doc, { 'prd-template': A }).length === 0,
      readInstalled(tmp)['lease-decoder'] === A && Object.keys(readInstalled(tmp)).length === 1,
      Object.keys(readInstalled(join(tmp, 'missing'))).length === 0,
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`recalls selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`recalls selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) return selftest();
  let doc = JSON.parse(readFileSync(LIST, 'utf8'));
  if (argv.includes('--check')) {
    const errs = validate(doc);
    if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
    console.log(`recalls: ${doc.recalls.length} notice(s), file is valid ✓`);
    return;
  }
  if (argv.includes('--online')) {
    const res = await fetch(ONLINE, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) { console.error(`Could not fetch the current list (${res.status}). Using the one shipped here would hide a newer recall, so stopping.`); process.exit(2); }
    doc = await res.json();
    const errs = validate(doc);
    if (errs.length) { console.error('The fetched list is not valid; not using it.'); process.exit(2); }
  }
  if (argv[0] === 'list') {
    if (!doc.recalls.length) console.log('No skill has been recalled.');
    for (const r of doc.recalls) console.log(`${r.id}  ${r.issued_on}  ${r.skill}  [${r.severity}]\n  ${r.what_was_wrong}\n  ${r.what_to_do}`);
    return;
  }
  if (argv[0] === 'check') {
    const i = argv.indexOf('--dir');
    const dir = i > -1 && argv[i + 1] ? argv[i + 1] : join(homedir(), '.claude', 'skills');
    const installed = readInstalled(dir);
    const hits = affected(doc, installed);
    console.log(`${Object.keys(installed).length} installed skill(s) in ${dir}, ${doc.recalls.length} recall notice(s)${argv.includes('--online') ? ' (current list)' : ' (the list shipped with this version; add --online for the current one)'}.`);
    for (const h of hits) console.log(`\n${h.state === 'recalled' ? '✗ RECALLED' : '! changed by you, compare by hand'}  ${h.skill}  (${h.id}, ${h.issued_on}, ${h.severity})\n  ${h.what_was_wrong}\n  ${h.what_to_do}`);
    if (!hits.length) console.log('None of them is under recall.');
    if (hits.some((h) => h.state === 'recalled')) process.exit(1);
    return;
  }
  console.error('Usage: recalls.mjs check [--dir <skills folder>] [--online] | list | --check | --selftest');
  process.exit(2);
}

if (process.argv[1] && process.argv[1].endsWith('recalls.mjs')) main().catch((e) => { console.error(e.message); process.exit(2); });
