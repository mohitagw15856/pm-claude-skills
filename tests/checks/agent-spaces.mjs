#!/usr/bin/env node
// Space specs (data/agent-spaces.json), the chat-sized card option and the Muse
// availability file: every spec has fields, rules that keep the agent from acting
// on its own, and a review; the setup prompt asks for a yes before starting; a
// --chat card carries the length rule; and the availability file is well formed.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cli = join(root, 'bin', 'cli.mjs');
const run = (...a) => { const r = spawnSync(process.execPath, a, { cwd: root, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
const errors = [];
const specs = JSON.parse(readFileSync(join(root, 'data', 'agent-spaces.json'), 'utf8')).spaces || [];
const ids = new Set();
for (const s of specs) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id || '')) errors.push(`${s.id}: id must be kebab-case`);
  if (ids.has(s.id)) errors.push(`${s.id}: duplicate id`); ids.add(s.id);
  if (!s.title || !s.for || !s.review) errors.push(`${s.id}: needs a title, who it is for and a review`);
  if (!Array.isArray(s.fields) || s.fields.length < 4 || s.fields.length > 9) errors.push(`${s.id}: four to nine fields`);
  for (const f of s.fields || []) if (!f.name || !['text', 'choice', 'date', 'link', 'number'].includes(f.type)) errors.push(`${s.id}: field "${f.name}" needs a name and a known type`);
  if (!(s.fields || []).some((f) => f.type === 'date')) errors.push(`${s.id}: needs a date field, so rows can go stale visibly`);
  if (!Array.isArray(s.update_rules) || s.update_rules.length < 3) errors.push(`${s.id}: at least three update rules`);
  if (!(s.update_rules || []).some((r) => /\b(Do not|Never)\b/.test(r))) errors.push(`${s.id}: at least one rule must say what the agent does not do`);
  if (!Array.isArray(s.views) || !s.views.length) errors.push(`${s.id}: at least one view`);
  const r = run(cli, 'muse', 'space', s.id);
  if (r.code !== 0 || !/wait for my yes/.test(r.out) || !/without asking me first/.test(r.out)) errors.push(`${s.id}: the setup prompt must ask for a yes and forbid acting unasked`);
}
if (specs.length < 3) errors.push('at least three space specs');
if (run(cli, 'muse', 'space', '../etc').code !== 2) errors.push('muse space must reject an unknown id');
const plain = run(cli, 'muse', 'card', 'action-receipt').out, chat = run(cli, 'muse', 'card', 'action-receipt', '--chat').out;
if (/at most 120 words a message/.test(plain) || !/at most 120 words a message/.test(chat)) errors.push('only a --chat card carries the chat-sized rule');
if (!/in a message of its own/.test(chat)) errors.push('a --chat card must keep approvals in their own message');
const style = readFileSync(join(root, 'output-styles', 'chat-sized.md'), 'utf8');
if (!/120 words/.test(style) || !/No tables/.test(style)) errors.push('output-styles/chat-sized.md must state the cap and the no-tables rule');
const av = run(join(root, 'scripts', 'muse-availability.mjs'), '--check');
if (av.code !== 0) errors.push('data/muse-availability.json failed its own check:\n' + av.out);
if (run(join(root, 'scripts', 'muse-availability.mjs'), '--due', '--today', '2030-01-01').code !== 0) errors.push('--due must exit 0 however stale the file is');
if (errors.length) { errors.forEach((e) => console.error('✗ ' + e)); process.exit(1); }
console.log(`Space specs: ${specs.length}, each with a yes-first setup prompt; chat-sized cards and the availability file hold. ✓`);
