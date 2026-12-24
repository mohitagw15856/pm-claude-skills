#!/usr/bin/env node
// An approval inbox for agents that work on a schedule. A standing order (see
// `npx pm-claude-skills subscribe` and `nightwatch`) can prepare a draft at 6am,
// but it should not send, file or pay anything while you are asleep. It puts the
// draft here instead; you read it and say yes or no; only then does anything act.
//
//   node scripts/approval-inbox.mjs add --title "Weekly update to the board" --action "send email to board@firm.example" --from draft.md
//   node scripts/approval-inbox.mjs list
//   node scripts/approval-inbox.mjs show <id>
//   node scripts/approval-inbox.mjs approve <id> --by "A. Person"
//   node scripts/approval-inbox.mjs reject  <id> --by "A. Person" --reason "wrong figures"
//   node scripts/approval-inbox.mjs --selftest
//
//   --inbox <folder>   where the inbox lives (default ./.pm-skills/inbox)
//
// This tool never carries out the action. `approve` records who approved what and
// prints the path of the approved draft; the agent or the person then acts on that
// file. An item is refused at approval if its draft was changed after it was added,
// so what you approve is what you read. Items are plain JSON files you can inspect.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, renameSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const ID = /^\d{8}-[0-9a-f]{8}$/;
const sha = (x) => createHash('sha256').update(x).digest('hex');
const one = (s) => String(s || '').replace(/[\r\n]+/g, ' ').trim();

function dirs(inbox) {
  const d = { pending: join(inbox, 'pending'), approved: join(inbox, 'approved'), rejected: join(inbox, 'rejected') };
  for (const p of Object.values(d)) mkdirSync(p, { recursive: true });
  return d;
}

export function add(inbox, { title, action, content, now = new Date() }) {
  if (!one(title)) throw new Error('--title is required: say what this is in a line.');
  if (!one(action)) throw new Error('--action is required: say exactly what would happen on a yes, for example "send email to x@firm.example".');
  if (!content || !String(content).trim()) throw new Error('The draft is empty.');
  const d = dirs(inbox);
  const hash = sha(String(content));
  const id = now.toISOString().slice(0, 10).replace(/-/g, '') + '-' + sha(hash + one(title) + one(action)).slice(0, 8);
  const file = join(d.pending, id + '.json');
  if (['pending', 'approved', 'rejected'].some((k) => existsSync(join(d[k], id + '.json')))) throw new Error(`The same draft for the same action is already in the inbox today (${id}).`);
  writeFileSync(file, JSON.stringify({ id, title: one(title), action: one(action), added: now.toISOString(), content_sha256: hash, content: String(content) }, null, 2) + '\n');
  return id;
}

function load(inbox, id) {
  if (!ID.test(id || '')) throw new Error('Give the id as shown by `list`, for example 20270104-1a2b3c4d.');
  const d = dirs(inbox);
  const file = join(d.pending, id + '.json');
  if (!existsSync(file)) throw new Error(`No pending item ${id}. It may already be approved or rejected.`);
  return { d, file, item: JSON.parse(readFileSync(file, 'utf8')) };
}

export function decide(inbox, id, verdict, { by, reason, now = new Date() }) {
  if (!one(by)) throw new Error('--by is required: an approval with no name is not an approval.');
  if (verdict === 'rejected' && !one(reason)) throw new Error('--reason is required when rejecting, so the next draft can be better.');
  const { d, file, item } = load(inbox, id);
  if (sha(item.content) !== item.content_sha256) throw new Error(`Item ${id} was changed after it was added. It was not ${verdict}. Add it again and read the new draft.`);
  const done = { ...item, verdict, by: one(by), decided: now.toISOString(), ...(verdict === 'rejected' ? { reason: one(reason) } : {}) };
  const dest = join(d[verdict], id + '.json');
  writeFileSync(file, JSON.stringify(done, null, 2) + '\n');
  renameSync(file, dest);
  return dest;
}

export function list(inbox) {
  const d = dirs(inbox);
  return readdirSync(d.pending).filter((f) => f.endsWith('.json')).sort().map((f) => { const i = JSON.parse(readFileSync(join(d.pending, f), 'utf8')); return { id: i.id, title: i.title, action: i.action, added: i.added }; });
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'inbox-'));
  try {
    const t = new Date('2027-01-04T06:00:00Z');
    const id = add(tmp, { title: 'Weekly update', action: 'send email to board@firm.example', content: 'Draft text', now: t });
    const id2 = add(tmp, { title: 'Invoice', action: 'pay USD 40 to Acme', content: 'Invoice 12', now: t });
    const fails = (fn) => { try { fn(); return false; } catch { return true; } };
    const ok = [
      ID.test(id) && list(tmp).length === 2,
      fails(() => add(tmp, { title: 'Weekly update', action: 'send email to board@firm.example', content: 'Draft text', now: t })),
      fails(() => add(tmp, { title: '', action: 'x', content: 'y' })) && fails(() => add(tmp, { title: 'x', action: '', content: 'y' })) && fails(() => add(tmp, { title: 'x', action: 'y', content: '  ' })),
      fails(() => decide(tmp, id, 'approved', { by: '' })),
      fails(() => decide(tmp, '../../etc/passwd', 'approved', { by: 'A' })),
      fails(() => decide(tmp, id2, 'rejected', { by: 'A' })),
      (() => { const dest = decide(tmp, id, 'approved', { by: 'A. Person', now: t }); const j = JSON.parse(readFileSync(dest, 'utf8')); return j.verdict === 'approved' && j.by === 'A. Person' && dest.includes('approved'); })(),
      fails(() => decide(tmp, id, 'approved', { by: 'A. Person' })),
      (() => { const f = join(tmp, 'pending', id2 + '.json'); const j = JSON.parse(readFileSync(f, 'utf8')); j.content = 'Invoice 12, now for USD 4,000'; writeFileSync(f, JSON.stringify(j)); return fails(() => decide(tmp, id2, 'approved', { by: 'A. Person' })) && existsSync(f); })(),
      list(tmp).length === 1,
      add(tmp, { title: 'Line\nbreak', action: 'send\nemail', content: 'x', now: t }) && list(tmp).some((i) => i.title === 'Line break' && i.action === 'send email'),
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`approval-inbox selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`approval-inbox selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('approval-inbox.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  const inbox = resolve(arg('inbox') || join('.pm-skills', 'inbox'));
  try {
    if (argv.includes('--selftest')) selftest();
    else if (argv[0] === 'add') {
      const from = arg('from');
      if (!from || !existsSync(from)) throw new Error('--from <file> is required: the draft to be approved.');
      const id = add(inbox, { title: arg('title'), action: arg('action'), content: readFileSync(from, 'utf8') });
      console.log(`Waiting for a yes: ${id}`);
    } else if (argv[0] === 'list') {
      const items = list(inbox);
      if (!items.length) console.log('Nothing is waiting.');
      for (const i of items) console.log(`${i.id}  ${i.title}\n  on a yes: ${i.action}\n  added ${i.added}`);
    } else if (argv[0] === 'show') {
      const { item } = load(inbox, argv[1]);
      console.log(`${item.title}\nOn a yes: ${item.action}\nAdded: ${item.added}\n\n${item.content}`);
    } else if (argv[0] === 'approve' || argv[0] === 'reject') {
      const verdict = argv[0] === 'approve' ? 'approved' : 'rejected';
      const dest = decide(inbox, argv[1], verdict, { by: arg('by'), reason: arg('reason') });
      console.log(verdict === 'approved' ? `Approved. Nothing has been done yet: act on ${dest}` : `Rejected and recorded in ${dest}`);
    } else { console.error('Usage: approval-inbox.mjs add --title … --action … --from <file> | list | show <id> | approve <id> --by … | reject <id> --by … --reason … | --selftest'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(2); }
}
