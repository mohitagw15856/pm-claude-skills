#!/usr/bin/env node
// Matter memory: what an assistant should still know the next time it opens a
// matter, kept as one plain file in the matter's own folder (memory.json) where a
// supervisor can read it. Nothing is ever deleted: an entry that is no longer true
// is superseded by a new one and stays on the record.
//
//   node scripts/matter-memory.mjs add --matter <folder> --kind position --text "We say time ran from 3 March" --source 02-correspondence.md --by "A. Person"
//   node scripts/matter-memory.mjs list --matter <folder> [--all]
//   node scripts/matter-memory.mjs supersede <id> --matter <folder> --text "..." --by "A. Person"
//   node scripts/matter-memory.mjs close <id> --matter <folder> --by "A. Person"      an open point that is settled
//   node scripts/matter-memory.mjs context --matter <folder>                          the block to put before a request
//   node scripts/matter-memory.mjs --selftest
//
// Kinds: party, position, open-point, decision, instruction, date.
// `node scripts/run-matter.mjs --memory` puts the context block in front of each request.
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

export const KINDS = ['party', 'position', 'open-point', 'decision', 'instruction', 'date'];
const file = (dir) => join(dir, 'memory.json');
export function load(dir) {
  if (!existsSync(file(dir))) return { schema: 'pm-skills/matter-memory/1', entries: [] };
  return JSON.parse(readFileSync(file(dir), 'utf8'));
}
const save = (dir, m) => writeFileSync(file(dir), JSON.stringify(m, null, 2) + '\n');
const need = (v, what) => { if (!v || !String(v).trim()) throw new Error(`Say ${what}.`); return String(v).trim(); };

export function add(dir, { kind, text, source = '', by, now = new Date(), supersedes = null }) {
  if (!KINDS.includes(kind)) throw new Error(`kind must be one of: ${KINDS.join(', ')}`);
  const m = load(dir);
  const t = need(text, 'what to remember (--text)');
  const id = createHash('sha256').update(kind + '\n' + t).digest('hex').slice(0, 8);
  if (m.entries.some((e) => e.id === id && e.status === 'current')) throw new Error(`That is already in the memory (${id}).`);
  m.entries.push({ id, kind, text: t, source, by: need(by, 'who is recording this (--by)'), added: now.toISOString().slice(0, 10), status: 'current', supersedes });
  save(dir, m);
  return id;
}
export function retire(dir, id, status, { by, text, now = new Date() }) {
  const m = load(dir);
  const e = m.entries.find((x) => x.id === id && x.status === 'current');
  if (!e) throw new Error(`No current entry ${id}.`);
  need(by, 'who is changing this (--by)');
  if (status === 'superseded') need(text, 'the new wording (--text)');
  e.status = status; e.ended = now.toISOString().slice(0, 10); e.ended_by = by;
  save(dir, m);
  return status === 'superseded' ? add(dir, { kind: e.kind, text, source: e.source, by, now, supersedes: id }) : id;
}
export function context(dir) {
  const cur = load(dir).entries.filter((e) => e.status === 'current');
  if (!cur.length) return '';
  const L = ['===== What is already recorded on this matter (memory.json) =====', 'Recorded by people on the matter. Treat it as background. Where a paper below contradicts it, say so; do not silently prefer either.'];
  for (const k of KINDS) { const rows = cur.filter((e) => e.kind === k); if (rows.length) { L.push('', k.toUpperCase()); for (const e of rows) L.push(`- ${e.text}${e.source ? ` (source: ${e.source})` : ''} [${e.added}, ${e.by}]`); } }
  return L.join('\n') + '\n\n';
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'memory-'));
  const fails = (fn) => { try { fn(); return false; } catch { return true; } };
  try {
    const now = new Date('2026-12-01T00:00:00Z');
    const a = add(tmp, { kind: 'position', text: 'Time ran from 3 March', source: '02.md', by: 'A', now });
    const b = add(tmp, { kind: 'open-point', text: 'Was the notice copied to the Engineer?', by: 'A', now });
    const c = retire(tmp, a, 'superseded', { by: 'B', text: 'Time ran from 5 March', now });
    retire(tmp, b, 'closed', { by: 'B', now });
    const m = load(tmp);
    const ok = [
      m.entries.length === 3 && m.entries.find((e) => e.id === a).status === 'superseded' && m.entries.find((e) => e.id === c).supersedes === a,
      context(tmp).includes('5 March') && !context(tmp).includes('3 March') && !context(tmp).includes('Engineer'),
      fails(() => add(tmp, { kind: 'rumour', text: 'x', by: 'A' })) && fails(() => add(tmp, { kind: 'party', text: 'x', by: '' })),
      fails(() => add(tmp, { kind: 'position', text: 'Time ran from 5 March', by: 'A' })) && fails(() => retire(tmp, 'nope', 'closed', { by: 'A' })),
      context(mkdtempSync(join(tmpdir(), 'memory-empty-'))) === '',
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`matter-memory selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`matter-memory selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('matter-memory.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  try {
    if (argv.includes('--selftest')) selftest();
    else {
      const dir = resolve(need(arg('matter'), 'which matter folder (--matter)'));
      if (!existsSync(dir)) throw new Error(`No folder ${dir}`);
      if (argv[0] === 'add') console.log(`Recorded ${add(dir, { kind: arg('kind'), text: arg('text'), source: arg('source'), by: arg('by') })}`);
      else if (argv[0] === 'supersede') console.log(`Superseded by ${retire(dir, argv[1], 'superseded', { by: arg('by'), text: arg('text') })}`);
      else if (argv[0] === 'close') { retire(dir, argv[1], 'closed', { by: arg('by') }); console.log(`Closed ${argv[1]}`); }
      else if (argv[0] === 'context') process.stdout.write(context(dir) || 'Nothing recorded yet.\n');
      else if (argv[0] === 'list') { const rows = load(dir).entries.filter((e) => argv.includes('--all') || e.status === 'current'); console.log(rows.length ? rows.map((e) => `${e.id}  ${e.status.padEnd(10)} ${e.kind.padEnd(11)} ${e.text}${e.source ? `  (${e.source})` : ''}  [${e.added}, ${e.by}]`).join('\n') : 'Nothing recorded yet.'); }
      else { console.error('Use: add, list, supersede, close or context. See the top of scripts/matter-memory.mjs.'); process.exit(2); }
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}
