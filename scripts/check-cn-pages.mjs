#!/usr/bin/env node
// Checks the data behind the two Chinese guide pages: web/cn-seasons.json (what to use
// at this time of year) and web/cn-paths.json (skills in order, by role). Every skill
// named must exist and not be retired, months must be 1 to 12, ids must be unique.
//   node scripts/check-cn-pages.mjs
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const problems = [];
const live = (n) => {
  const p = join(root, 'skills', String(n), 'SKILL.md');
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(n)) && existsSync(p) && !/^deprecated:\s*true/m.test(readFileSync(p, 'utf8').split(/^---$/m)[1] || '');
};
const unique = (list, what) => { const seen = new Set(); for (const x of list) { if (seen.has(x)) problems.push(`${what}: ${x} appears twice`); seen.add(x); } };

const { windows } = read('web/cn-seasons.json');
unique(windows.map((w) => w.id), 'season id');
const covered = new Set();
for (const w of windows) {
  if (!w.name || !Array.isArray(w.months) || !w.months.length) problems.push(`season ${w.id}: needs a name and months`);
  for (const m of w.months || []) { if (!Number.isInteger(m) || m < 1 || m > 12) problems.push(`season ${w.id}: month ${m} is not 1 to 12`); else covered.add(m); }
  if (!Array.isArray(w.skills) || !w.skills.length) problems.push(`season ${w.id}: lists no skills`);
  for (const s of w.skills || []) if (!live(s)) problems.push(`season ${w.id}: no live skill named ${s}`);
  unique(w.skills || [], `season ${w.id} skill`);
}
for (let m = 1; m <= 12; m++) if (!covered.has(m)) problems.push(`no season covers month ${m}, so the page and the daily push would be empty then`);

const { paths } = read('web/cn-paths.json');
unique(paths.map((p) => p.id), 'path id');
for (const p of paths) {
  if (!p.name || !p.who) problems.push(`path ${p.id}: needs a name and who it is for`);
  if (!Array.isArray(p.steps) || p.steps.length < 3) problems.push(`path ${p.id}: needs at least three steps`);
  for (const step of p.steps || []) {
    if (!Array.isArray(step) || step.length !== 2 || !String(step[1]).trim()) { problems.push(`path ${p.id}: each step is [skill, reason]`); continue; }
    if (!live(step[0])) problems.push(`path ${p.id}: no live skill named ${step[0]}`);
  }
  unique((p.steps || []).map((s) => s[0]), `path ${p.id} skill`);
}

if (problems.length) {
  console.error(`${problems.length} problem(s) in the Chinese guide pages' data:`);
  for (const p of problems) console.error('  ✗ ' + p);
  process.exit(1);
}
console.log(`cn pages: ${windows.length} seasons and ${paths.length} paths, every skill exists ✓`);
