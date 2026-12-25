#!/usr/bin/env node
// Which skills are meant to be used together, and which are alternatives to choose
// between. Research on skill retrieval finds that a relevant shortlist is not
// enough: the skills in it also have to be compatible. This collects what the
// library already declares into one file a router can read:
//
//   after        a skill that says it reads another's output first ("readsFirst")
//   choose_one   pairs the maintainers have declared as near neighbours
//
//   node scripts/build-compat.mjs            write data/skill-compat.json
//   node scripts/build-compat.mjs --check
//   node scripts/build-compat.mjs --selftest
//
// It records declarations, not tests. No pair has been run together to see that it
// works, and most skills declare nothing, so absence from this file means nothing.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './lib/skill-corpus.mjs';

export function compat(index, allow) {
  const names = new Set(index.map((s) => s.name));
  const after = {};
  for (const s of index) {
    const r = [].concat(s.readsFirst || []).filter((n) => names.has(n) && n !== s.name).sort();
    if (r.length) after[s.name] = r;
  }
  const pairs = new Set();
  const walk = (v) => {
    if (Array.isArray(v)) { const n = v.filter((x) => typeof x === 'string' && names.has(x)); if (n.length >= 2 && n.length === v.length) for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) pairs.add([n[i], n[j]].sort().join(' | ')); else v.forEach(walk); }
    else if (v && typeof v === 'object') { if (typeof v.a === 'string' && typeof v.b === 'string') { if (names.has(v.a) && names.has(v.b)) pairs.add([v.a, v.b].sort().join(' | ')); } else Object.values(v).forEach(walk); }
  };
  walk(allow);
  const choose = [...pairs].sort().map((p) => p.split(' | '));
  return { schema: 'pm-skills/compat/1', after, choose_one: choose, counts: { skills_with_a_declared_predecessor: Object.keys(after).length, choose_one_pairs: choose.length } };
}
export function conflictsIn(shortlist, c) { const s = new Set(shortlist); return c.choose_one.filter(([a, b]) => s.has(a) && s.has(b)); }

function selftest() {
  const index = [{ name: 'a', readsFirst: 'b' }, { name: 'b' }, { name: 'c', readsFirst: ['a', 'zzz'] }, { name: 'd' }];
  const c = compat(index, { pairs: [{ a: 'd', b: 'a', reason: 'x' }, { a: 'b', b: 'nope' }], note: 'x' });
  const t = [
    ['a reads b first; c reads a first; an unknown name is dropped', c.after.a.join() === 'b' && c.after.c.join() === 'a' && !c.after.b],
    ['a declared neighbour pair is a choose-one; a pair with an unknown name is not', c.choose_one.length === 1 && c.choose_one[0].join() === 'a,d'],
    ['a shortlist holding both neighbours is flagged', conflictsIn(['a', 'd', 'b'], c).length === 1 && conflictsIn(['a', 'b'], c).length === 0],
    ['the output is stable', JSON.stringify(compat(index, {})) === JSON.stringify(compat(index, {}))],
  ];
  let fail = 0;
  for (const [name, ok] of t) { console.log(`${ok ? '  ✓' : '  ✗'} ${name}`); if (!ok) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`);
  process.exit(fail ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--selftest')) selftest();
  const j = JSON.parse(readFileSync(join(ROOT, 'web', 'skills.json'), 'utf8'));
  const index = Array.isArray(j) ? j : j.skills;
  const allowFile = join(ROOT, 'skill-dupes-allow.json');
  const c = compat(index, existsSync(allowFile) ? JSON.parse(readFileSync(allowFile, 'utf8')) : {});
  const json = JSON.stringify(c, null, 1) + '\n', f = join(ROOT, 'data', 'skill-compat.json');
  if (process.argv.includes('--check')) { const stale = !existsSync(f) || readFileSync(f, 'utf8') !== json; if (stale) console.error('data/skill-compat.json is out of date: run node scripts/build-compat.mjs'); process.exit(stale ? 1 : 0); }
  writeFileSync(f, json);
  console.log(`${c.counts.skills_with_a_declared_predecessor} skills declare a predecessor; ${c.counts.choose_one_pairs} choose-one pairs.`);
}
