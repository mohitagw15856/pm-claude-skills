#!/usr/bin/env node
// The action class on the duet block (docs/duet/README.md): every skill with a
// duet block says whether it only reads and reports (read) or produces or gates
// something that leaves the conversation (act). An act skill must name the
// actions that need a yes and must not default to anything but draft or ask.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = join(root, 'skills');
// LTS skills are frozen (docs/LTS.md: no additions during the line), so one without
// the field is counted and skipped, not failed; it gets the field when the line ends.
const lts = new Set((JSON.parse(readFileSync(join(root, 'data', 'lts.json'), 'utf8')).skills || []).map((s) => s.name));
const errors = [];
let n = 0, acts = 0, frozen = 0;
for (const name of readdirSync(dir)) {
  const file = join(dir, name, 'SKILL.md');
  if (!existsSync(file)) continue;
  const fm = (readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
  const block = (fm.match(/^duet:\r?\n((?:[ \t]+.*\r?\n?)*)/m) || [])[1];
  if (block === undefined) continue;
  n++;
  const get = (k) => ((block.match(new RegExp(`^[ \\t]+${k}:[ \\t]*(.*?)[ \\t]*(?:#.*)?$`, 'm')) || [])[1] || '').trim();
  const cls = get('action_class');
  if (!cls && lts.has(name)) { frozen++; continue; }
  if (!['read', 'act'].includes(cls)) { errors.push(`${name}: duet.action_class must be read or act (found "${cls}")`); continue; }
  if (cls === 'act') {
    acts++;
    if (!get('requires_approval')) errors.push(`${name}: an act skill must list requires_approval`);
    if (!['draft', 'ask'].includes(get('default_action'))) errors.push(`${name}: an act skill defaults to draft or ask, not "${get('default_action')}"`);
  }
}
if (!n) errors.push('no skills with a duet block found');
if (errors.length) { errors.forEach((e) => console.error('✗ ' + e)); process.exit(1); }
console.log(`Action class: ${n} skills with a duet block, ${acts} act, ${n - acts - frozen} read${frozen ? `, ${frozen} frozen by LTS and not yet classed` : ''}. ✓`);
