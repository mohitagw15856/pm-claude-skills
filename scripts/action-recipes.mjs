#!/usr/bin/env node
// Action recipes: the step between "the skill wrote a draft" and "something
// happened in the world". A recipe names a skill, the action its output is for,
// and the checks a person makes first. It never acts. `queue` puts the draft in
// the approval inbox and says what the owner's authority limits allow.
//
//   node scripts/action-recipes.mjs list [--skill <name>]
//   node scripts/action-recipes.mjs queue <recipe-id> --from draft.md [--limits my-limits.json] [--to someone@firm.example] [--amount 40] [--inbox <folder>]
//   node scripts/action-recipes.mjs --check       the recipe file is valid and every skill in it exists
//   node scripts/action-recipes.mjs --selftest
//
// With --limits, a recipe whose action the limits deny is refused and nothing is
// queued. "allow" still goes to the inbox: a recipe is for work a person reads
// before it leaves. The limits file covers spend, send, sign, share and delete;
// for any other kind it answers "ask". Exit codes: 0 queued, 4 denied, 2 bad input.
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { add, list as inboxList } from './approval-inbox.mjs';
import { decide, validate as validateLimits } from './authority-check.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(root, 'data', 'action-recipes.json');
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validate(doc, skillExists = () => true) {
  const errs = []; const seen = new Set();
  if (!Array.isArray(doc.kinds) || !doc.kinds.length) errs.push('kinds: a list of action kinds is required');
  for (const r of doc.recipes || []) {
    const at = r.id || '(no id)';
    if (!ID.test(r.id || '')) errs.push(`${at}: id must be lower-case words joined by hyphens`);
    if (seen.has(r.id)) errs.push(`${at}: listed twice`);
    seen.add(r.id);
    if (!ID.test(r.skill || '') || !skillExists(r.skill)) errs.push(`${at}: no skill named "${r.skill}"`);
    if (!(doc.kinds || []).includes(r.kind)) errs.push(`${at}: kind "${r.kind}" is not one of ${(doc.kinds || []).join(', ')}`);
    if (!r.action || r.action.length > 160) errs.push(`${at}: action is required, 160 characters at most`);
    if (!Array.isArray(r.steps) || !r.steps.length) errs.push(`${at}: at least one step a person checks first`);
    if (/^law-/.test(r.skill || '') && !(r.needs || []).includes('responsible_lawyer')) errs.push(`${at}: a recipe for a legal skill must need a responsible_lawyer`);
    for (const k of Object.keys(r)) if (!['id', 'skill', 'kind', 'action', 'needs', 'steps'].includes(k)) errs.push(`${at}: unknown field "${k}"`);
  }
  return errs;
}

export function queue(doc, id, { content, inbox, limits, to, amount, today }) {
  const r = (doc.recipes || []).find((x) => x.id === id);
  if (!r) return { status: 'unknown' };
  let verdict = null;
  if (limits) {
    verdict = decide(limits, { type: r.kind, ...(to ? { to: [to] } : {}), ...(amount !== undefined ? { amount } : {}) }, today);
    if (verdict.verdict === 'deny') return { status: 'denied', recipe: r, verdict };
  }
  const body = `${content.trimEnd()}\n\n---\nBefore this is acted on:\n${r.steps.map((s) => `- [ ] ${s}`).join('\n')}\n`;
  const itemId = add(inbox, { title: `${r.skill}: ${r.id}`, action: r.action + (to ? ` (${to})` : ''), content: body });
  return { status: 'queued', recipe: r, verdict, id: itemId };
}

function selftest() {
  const doc = { kinds: ['send', 'sign'], recipes: [{ id: 'a-b', skill: 's', kind: 'send', action: 'send it', steps: ['read it'] }, { id: 'sig', skill: 's', kind: 'sign', action: 'sign it', steps: ['x'] }] };
  const limits = { version: 1, principal: 'P', expires: '2099-01-01', limits: { send: { default: 'allow', internal_domains: ['firm.example'], external: 'ask' }, sign: { default: 'deny' } } };
  const inbox = mkdtempSync(join(tmpdir(), 'recipes-'));
  try {
    const q = queue(doc, 'a-b', { content: 'Draft text', inbox, limits, to: 'x@other.example', today: '2026-12-24' });
    const d = queue(doc, 'sig', { content: 'Draft', inbox, limits, today: '2026-12-24' });
    const n = queue(doc, 'a-b', { content: 'Draft two', inbox });
    const ok = [
      validate(doc).length === 0 && validateLimits(limits).length === 0,
      validate({ kinds: ['send'], recipes: [{ id: 'Bad', skill: 's', kind: 'pay', action: '', steps: [], extra: 1 }] }).length === 5,
      validate({ kinds: ['send'], recipes: [{ id: 'l', skill: 'law-x', kind: 'send', action: 'a', steps: ['s'] }] }).length === 1,
      validate(doc, () => false).length === 2,
      validate({ kinds: ['send'], recipes: [doc.recipes[0], doc.recipes[0]] }).length === 1,
      q.status === 'queued' && q.verdict.verdict === 'ask' && /^\d{8}-[0-9a-f]{8}$/.test(q.id) && inboxList(inbox).length === 2,
      d.status === 'denied' && d.verdict.verdict === 'deny',
      n.status === 'queued' && n.verdict === null,
      queue(doc, 'nope', { content: 'x', inbox }).status === 'unknown',
      inboxList(inbox).every((i) => i.title.startsWith('s: a-b')),
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`action-recipes selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`action-recipes selftest: ${ok.length} checks passed`);
  } finally { rmSync(inbox, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('action-recipes.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  const die = (m, c = 2) => { console.error(m); process.exit(c); };
  if (argv.includes('--selftest')) selftest();
  else {
    const doc = JSON.parse(readFileSync(FILE, 'utf8'));
    if (argv.includes('--check')) {
      const errs = validate(doc, (s) => existsSync(join(root, 'skills', s, 'SKILL.md')));
      if (errs.length) die(errs.map((e) => '✗ ' + e).join('\n'), 1);
      console.log(`action recipes: ${doc.recipes.length} valid ✓`);
    } else if (argv[0] === 'list') {
      const only = arg('skill');
      for (const r of doc.recipes.filter((x) => !only || x.skill === only)) console.log(`${r.id}  [${r.kind}]  ${r.skill}: ${r.action}`);
    } else if (argv[0] === 'queue') {
      const from = arg('from');
      if (!argv[1] || !from || !existsSync(from)) die('Usage: action-recipes.mjs queue <recipe-id> --from <draft file> [--limits <file>] [--to <address>] [--amount <n>]');
      let limits = null;
      if (arg('limits')) { limits = JSON.parse(readFileSync(arg('limits'), 'utf8')); const e = validateLimits(limits); if (e.length) die(`The limits file is not valid:\n${e.join('\n')}`); }
      const amount = arg('amount') === '' ? undefined : Number(arg('amount'));
      const r = queue(doc, argv[1], { content: readFileSync(from, 'utf8'), inbox: arg('inbox') || join(process.cwd(), '.pm-skills', 'inbox'), limits, to: arg('to') || undefined, amount, today: new Date().toISOString().slice(0, 10) });
      if (r.status === 'unknown') die(`No recipe named "${argv[1]}". Run: action-recipes.mjs list`);
      if (r.status === 'denied') die(`Not queued. Your authority limits deny this: ${r.verdict.reason}`, 4);
      console.log(`Queued for approval as ${r.id}: ${r.recipe.action}.${r.verdict ? ` Your limits say: ${r.verdict.verdict}. ${r.verdict.reason}` : ''}\nNothing has been sent or changed. Read it with: node scripts/approval-inbox.mjs show ${r.id}`);
    } else die('Usage: action-recipes.mjs list | queue <id> --from <file> | --check | --selftest');
  }
}
