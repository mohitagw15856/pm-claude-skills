#!/usr/bin/env node
// Every pack and skill the "Where to start" page can recommend really exists.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const html = readFileSync(join(root, 'web', 'placement.html'), 'utf8');
let fails = 0; let n = 0;
const bad = (m) => { fails++; console.error(`  ✗ ${m}`); };
const works = [...html.matchAll(/name="work" value="([a-z]+)"/g)].map((m) => m[1]);
for (const [, key, pack, skills] of html.matchAll(/^\s+([a-z]+): \{ pack: '([a-z0-9-]+)', name: '[^']+', skills: \[([^\]]+)\] \}/gm)) {
  n++;
  if (!works.includes(key)) bad(`"${key}" has a recommendation but no answer option`);
  if (!existsSync(join(root, 'plugins', pack, '.claude-plugin', 'plugin.json'))) bad(`${key}: there is no bundle called ${pack}`);
  for (const s of skills.split(',').map((x) => x.trim().replace(/'/g, ''))) if (!existsSync(join(root, 'skills', s, 'SKILL.md'))) bad(`${key}: there is no skill called ${s}`);
}
if (n !== works.length) bad(`${works.length} answer options but ${n} recommendations`);
console.log(fails ? `placement-data: ${fails} problem(s)` : `placement-data: ${n} recommendations point at real packs and skills ✓`);
process.exit(fails ? 1 : 0);
