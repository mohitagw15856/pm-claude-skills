#!/usr/bin/env node
// Verify a skill before an agent loads it. The site publishes the SHA-256 of
// every SKILL.md in /.well-known/agent-skills.json (scripts/build-well-known.mjs).
// This is the other half: given a skill folder on disk, is its text exactly what
// the library published?
//
//   node scripts/verify-skill.mjs ~/.claude/skills/lease-decoder          one skill
//   node scripts/verify-skill.mjs ~/.claude/skills --all                  every skill in a folder
//   node scripts/verify-skill.mjs <folder> --manifest agent-skills.json   against a manifest file you fetched and trust
//   node scripts/verify-skill.mjs <folder> --online                       against the manifest on the live site
//   node scripts/verify-skill.mjs --selftest
//
// With no --manifest and no --online it compares with the skills in this checkout
// or package. Answers per skill: match, differs (edited, out of date or tampered
// with), or unknown (not a skill of this library). Exit 1 if any differs. An agent
// harness can run this as a pre-load step and refuse a skill that does not match;
// pair it with scripts/recalls.mjs, which says whether a matching old copy has
// since been recalled. A hash proves the text is the published text. It does not
// prove the published text is right.
import { existsSync, readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, basename, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HASH = /^[0-9a-f]{64}$/;
const ONLINE = 'https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json';
const sha = (x) => createHash('sha256').update(x).digest('hex');

export function fromManifest(doc) {
  const map = {};
  for (const s of doc.skills || []) if (NAME.test(s.name || '') && HASH.test(s.sha256 || '')) map[s.name] = s.sha256;
  return map;
}

export function fromCheckout(skillsDir) {
  const map = {};
  if (!existsSync(skillsDir)) return map;
  for (const n of readdirSync(skillsDir)) {
    const f = join(skillsDir, n, 'SKILL.md');
    if (NAME.test(n) && existsSync(f)) map[n] = sha(readFileSync(f));
  }
  return map;
}

export function verify(folders, expected) {
  return folders.map((dir) => {
    const name = basename(dir);
    const f = join(dir, 'SKILL.md');
    if (!existsSync(f)) return { name, state: 'no-skill-file' };
    if (!Object.prototype.hasOwnProperty.call(expected, name)) return { name, state: 'unknown' };
    return { name, state: sha(readFileSync(f)) === expected[name] ? 'match' : 'differs' };
  });
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'verify-'));
  try {
    for (const [n, t] of [['good', 'A'], ['edited', 'B'], ['stranger', 'C']]) { mkdirSync(join(tmp, n)); writeFileSync(join(tmp, n, 'SKILL.md'), t); }
    mkdirSync(join(tmp, 'empty'));
    const expected = fromManifest({ skills: [{ name: 'good', sha256: sha('A') }, { name: 'edited', sha256: sha('original') }, { name: 'Bad Name', sha256: sha('x') }, { name: 'nohash', sha256: 'zz' }] });
    const r = Object.fromEntries(verify(['good', 'edited', 'stranger', 'empty'].map((n) => join(tmp, n)), expected).map((x) => [x.name, x.state]));
    const ok = [r.good === 'match', r.edited === 'differs', r.stranger === 'unknown', r.empty === 'no-skill-file', Object.keys(expected).length === 2, fromCheckout(tmp).good === sha('A') && Object.keys(fromCheckout(join(tmp, 'nope'))).length === 0];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`verify-skill selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`verify-skill selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) return selftest();
  const target = argv.find((a) => !a.startsWith('--') && argv[argv.indexOf(a) - 1] !== '--manifest');
  if (!target) { console.error('Usage: verify-skill.mjs <skill folder> | <skills folder> --all   [--manifest <file> | --online]   or   --selftest'); process.exit(2); }
  const dir = resolve(target);
  const folders = argv.includes('--all') ? readdirSync(dir).filter((n) => existsSync(join(dir, n, 'SKILL.md'))).sort().map((n) => join(dir, n)) : [dir];
  let expected; let source;
  const mi = argv.indexOf('--manifest');
  if (mi > -1 && argv[mi + 1]) { expected = fromManifest(JSON.parse(readFileSync(argv[mi + 1], 'utf8'))); source = argv[mi + 1]; }
  else if (argv.includes('--online')) {
    const res = await fetch(ONLINE, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) { console.error(`Could not fetch the published manifest (${res.status}). Nothing was verified.`); process.exit(2); }
    expected = fromManifest(await res.json()); source = ONLINE;
  } else { expected = fromCheckout(join(root, 'skills')); source = 'the skills in this checkout'; }
  if (!Object.keys(expected).length) { console.error(`No hashes found in ${source}. Nothing was verified.`); process.exit(2); }
  const results = verify(folders, expected);
  const n = (s) => results.filter((r) => r.state === s).length;
  for (const r of results.filter((x) => x.state !== 'match')) console.log(`${r.state === 'differs' ? '✗ differs ' : r.state === 'unknown' ? '? unknown ' : '? no file '} ${r.name}`);
  console.log(`${n('match')} match, ${n('differs')} differ, ${n('unknown')} not from this library, against ${source}.`);
  if (n('differs')) process.exit(1);
}

if (process.argv[1] && process.argv[1].endsWith('verify-skill.mjs')) main().catch((e) => { console.error(e.message); process.exit(2); });
