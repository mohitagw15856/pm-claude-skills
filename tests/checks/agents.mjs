#!/usr/bin/env node
// The agent registry and everything built on it: every fact has a source, a date
// and a confidence; ids resolve; cards carry the safety rule in English and
// Chinese; pocket cards fit; starter packs name real skills; the hosted server and
// the CLI build cards from the same module; generated pages are current.
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cli = join(root, 'bin', 'cli.mjs');
const run = (...a) => { const r = spawnSync(process.execPath, a, { cwd: root, encoding: 'utf8' }); return { code: r.status, out: r.stdout || '', err: r.stderr || '' }; };
const json = (rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'));
const errors = [];
const reg = json('data/agents.json');
const ids = new Set();
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
for (const a of reg.agents) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.id || '')) errors.push(`${a.id}: id must be kebab-case`);
  if (ids.has(a.id)) errors.push(`${a.id}: duplicate id`); ids.add(a.id);
  for (const k of ['name', 'maker', 'kind', 'acts']) if (!a[k]) errors.push(`${a.id}: missing ${k}`);
  if (typeof a.routes?.paste !== 'boolean' || !['yes', 'reported', 'unknown'].includes(a.routes?.connector)) errors.push(`${a.id}: routes need paste (true or false) and connector (yes, reported, unknown)`);
  if (a.hub && !existsSync(join(root, a.hub))) errors.push(`${a.id}: hub ${a.hub} does not exist`);
  if (!Array.isArray(a.facts) || !a.facts.length) errors.push(`${a.id}: at least one fact`);
  for (const f of [...(a.facts || [])]) {
    if (!Object.keys(reg.confidence_scale).includes(f.confidence)) errors.push(`${a.id}: unknown confidence "${f.confidence}"`);
    if (!isDate(f.checked)) errors.push(`${a.id}: checked must be YYYY-MM-DD`);
    if (f.confidence === 'repo' ? !existsSync(join(root, f.source)) : !/^https:\/\//.test(f.source || '')) errors.push(`${a.id}: a fact needs an https source, or a repository path when its confidence is "repo"`);
    if (f.confidence === 'official' && !/^https:\/\//.test(f.source)) errors.push(`${a.id}: official needs the vendor's page`);
  }
}
if (reg.agents.length < 10) errors.push('the registry should hold at least ten agents');

const watch = json('data/agent-watch.json').items;
for (const w of watch) if (!w.id || !w.what || !w.why || !isDate(w.recheck) || !/^https:\/\//.test(w.source || '')) errors.push(`watch item ${w.id}: needs what, why, a recheck date and an https source`);
if (run(cli, 'agents', 'watch', '--due', '--today', '2031-01-01').code !== 0) errors.push('agents watch --due must exit 0 however stale the list is');
if (!/Nothing due/.test(run(cli, 'agents', 'watch', '--due', '--today', '2026-12-07').out)) errors.push('nothing should be due on the day the list was written');

const packs = json('data/agent-packs.json').packs;
for (const p of packs) {
  if (!p.id || !p.title || !p.for || !Array.isArray(p.skills) || p.skills.length < 3 || p.skills.length > 4) errors.push(`pack ${p.id}: needs a title, who it is for and three or four skills`);
  for (const s of p.skills || []) if (!existsSync(join(root, 'skills', s, 'SKILL.md'))) errors.push(`pack ${p.id}: no skill ${s}`);
}

// Cards: the safety rule is always present; styles apply; bad input is refused.
const en = run(cli, 'agents', 'card', 'action-receipt', '--for', 'dots');
if (en.code !== 0 || !/never authorises you to send, post, pay/.test(en.out) || /120 words/.test(en.out)) errors.push('a card for dots must carry the safety rule and no chat rules');
if (!/at most 120 words a message/.test(run(cli, 'agents', 'card', 'action-receipt', '--for', 'poke').out)) errors.push('a card for a text-thread agent must carry the chat rules');
if (!/Open phone to approve/.test(run(cli, 'agents', 'card', 'action-receipt', '--glance').out)) errors.push('--glance must forbid approvals at a glance');
if (!/when I am parked/.test(run(cli, 'agents', 'card', 'action-receipt', '--drive').out)) errors.push('--drive must hold approvals until parked');
const zh = run(cli, 'agents', 'card', 'prd-template', '--for', 'xiaodou').out;
if (!/不授权你自行发送/.test(zh) || !/验证码/.test(zh) || !/120 个汉字/.test(zh)) errors.push('a card for a Chinese assistant must carry the Chinese safety rule, the verification-code rule and the 微信长度 rules');
const pk = run(cli, 'agents', 'card', 'long-task-handoff', '--pocket').out.trim();
if (pk.length > 1500 || !/never authorises/.test(pk) || !/^Ask me for: /m.test(pk)) errors.push('a pocket card must be under 1,500 characters and keep the safety rule and the inputs');
if (run(cli, 'agents', 'card', '../etc/passwd').code !== 2) errors.push('a path is not a skill name');
if (run(cli, 'agents', 'card', 'action-receipt', '--for', 'nobody').code !== 2) errors.push('an unknown agent must be refused');
if (run(cli, 'agents', 'card', 'action-receipt', '--for', 'agent-365').code !== 2) errors.push('an agent with no paste route must be refused');
if (run(cli, 'agents', 'cards', '../x').code !== 2) errors.push('agents cards must refuse a path');
if (run(cli, 'agents', 'pack', 'china', '--pocket').code !== 0 || run(cli, 'agents', 'pack', 'nope').code !== 2) errors.push('agents pack: a known pack prints, an unknown one is refused');
if (run(cli, 'agents', 'show', 'gemini-tasks').code !== 0 || run(cli, 'agents', 'show', 'nope').code !== 2) errors.push('agents show: a known agent prints, an unknown one is refused');

// The hosted server builds cards from the same module, and lists the tool as read-only.
const worker = readFileSync(join(root, 'mcp-remote', 'src', 'index.js'), 'utf8');
if (!/from '\.\.\/\.\.\/bin\/lib\/card\.mjs'/.test(worker) || !/name: 'get_card'/.test(worker)) errors.push('mcp-remote must import bin/lib/card.mjs and expose get_card');
const kit = json('integrations/muse-connector/connector.json');
if (!kit.tools.some((t) => t.name === 'get_card' && t.class === 'read')) errors.push('the connector kit must list get_card as a read tool');

for (const style of ['glance-sized', 'drive-safe', 'weixin-sized']) if (!existsSync(join(root, 'output-styles', style + '.md'))) errors.push(`missing output-styles/${style}.md`);
for (const [script, args] of [['scripts/build-cards.mjs', ['--check']], ['scripts/build-agents-page.mjs', ['--check']], ['scripts/card-coverage.mjs', ['--check']]]) {
  const r = run(join(root, script), ...args);
  if (r.code !== 0) errors.push(`${script} ${args.join(' ')} failed:\n${r.out}${r.err}`);
}
const tested = json('data/tested-on.json').reports;
for (const r of tested) if (!ids.has(r.agent_id) || !r.skill || !/^https:\/\/github\.com\/.+\/issues\/\d+$/.test(r.issue || '')) errors.push('a tester report needs a known agent_id, a skill and a link to its issue');
const parallel = readFileSync(join(root, 'integrations', 'mcp-parallel', 'parallel.mjs'), 'utf8');
if (!/Promise\.allSettled/.test(parallel) || /tools\/call[^\n]*(delete|send|write)/i.test(parallel)) errors.push('the parallel script must use allSettled and call read-only tools');

if (errors.length) { errors.forEach((e) => console.error('✗ ' + e)); process.exit(1); }
console.log(`Agents: ${reg.agents.length} in the registry, ${packs.length} starter packs, ${watch.length} watch items; cards, styles, pages and the hosted tool hold. ✓`);
