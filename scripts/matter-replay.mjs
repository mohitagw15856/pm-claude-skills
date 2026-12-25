#!/usr/bin/env node
// Replay a matter: every recorded step in the order it happened, rebuilt from what
// is on disk. Receipts say which skill, model and papers produced each output;
// memory.json says what people recorded and when; signature files say who put
// their name to what. For supervision and for training: a partner can see what a
// junior and the assistant did without having been there.
//
//   node scripts/matter-replay.mjs <matter-folder> [--skill <name>] [--json]
//   node scripts/matter-replay.mjs --selftest
//
// It reads and verifies; it changes nothing. An output with no receipt is listed
// as such, because nothing on disk says how it was made.
import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { verifyFolder } from './check-receipts.mjs';
import { receipt } from './run-matter.mjs';
import { load as loadMemory } from './matter-memory.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export function replay(dir, { skillsDir = join(root, 'skills') } = {}) {
  const steps = [];
  const tasks = existsSync(join(dir, 'tasks.json')) ? JSON.parse(readFileSync(join(dir, 'tasks.json'), 'utf8')).tasks : {};
  for (const o of readdirSync(dir).filter((f) => /^outputs/.test(f) && statSync(join(dir, f)).isDirectory())) {
    const out = join(dir, o);
    const v = verifyFolder(out, { matterDir: dir, tasks, skillsDir });
    const rdir = join(out, 'receipts');
    for (const f of existsSync(rdir) ? readdirSync(rdir).filter((x) => x.endsWith('.json')) : []) {
      const r = JSON.parse(readFileSync(join(rdir, f), 'utf8')), name = f.slice(0, -5);
      const file = join(out, name + '.md');
      const state = v.edited.includes(name) ? 'EDITED since it was written' : v.missing_output.includes(name) ? 'output missing' : v.input_changed.includes(name) ? 'unchanged, but the papers have changed since' : v.skill_changed.includes(name) ? 'unchanged, but the skill has changed since' : 'unchanged';
      const sig = existsSync(file + '.sig.json') ? JSON.parse(readFileSync(file + '.sig.json', 'utf8')) : null;
      steps.push({ at: r.written || statSync(join(rdir, f)).mtime.toISOString(), at_from: r.written ? 'receipt' : 'file time', kind: 'run', folder: o, skill: name, model: r.model, host: r.model_host, with_skill: r.with_skill, papers: r.papers, memory_used: !!r.memory_sha256, ask: (tasks[name] || {}).ask || '', state });
      if (sig) steps.push({ at: sig.signed_at, at_from: 'signature', kind: 'signed', folder: o, skill: name, by: sig.signer, fingerprint: sig.key_fingerprint });
    }
    for (const name of v.without_receipt) steps.push({ at: statSync(join(out, name + '.md')).mtime.toISOString(), at_from: 'file time', kind: 'run', folder: o, skill: name, state: 'no receipt: nothing records how this was made' });
  }
  for (const e of loadMemory(dir).entries) {
    steps.push({ at: e.added + 'T00:00:00.000Z', at_from: 'memory', kind: 'recorded', what: `${e.kind}: ${e.text}`, by: e.by });
    if (e.ended) steps.push({ at: e.ended + 'T00:00:00.000Z', at_from: 'memory', kind: e.status, what: `${e.kind}: ${e.text}`, by: e.ended_by });
  }
  return steps.sort((a, b) => a.at.localeCompare(b.at) || a.kind.localeCompare(b.kind));
}

export function print(steps) {
  return steps.map((s, i) => {
    const head = `${String(i + 1).padStart(3)}. ${s.at.slice(0, 16).replace('T', ' ')}${s.at_from === 'file time' ? '~' : ' '} `;
    if (s.kind === 'run') return head + `RUN      ${s.skill}  [${s.folder}]${s.model ? `  ${s.model} on ${s.host}, ${s.with_skill ? 'skill loaded' : 'no skill'}${s.memory_used ? ', memory used' : ''}` : ''}\n      ${s.state}${s.papers && s.papers.length ? `\n      papers: ${s.papers.join(', ')}` : ''}${s.ask ? `\n      asked: ${s.ask.slice(0, 140)}` : ''}`;
    if (s.kind === 'signed') return head + `SIGNED   ${s.skill}  by "${s.by}" (${s.fingerprint})`;
    return head + `${s.kind.toUpperCase().padEnd(8)} ${s.what}  [${s.by}]`;
  }).join('\n') + '\n\nA time marked ~ is the file\'s own time, which copying a folder can change. Other times come from the record itself.';
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'replay-'));
  try {
    const out = join(tmp, 'outputs'); mkdirSync(join(out, 'receipts'), { recursive: true });
    writeFileSync(join(tmp, 'tasks.json'), JSON.stringify({ tasks: { a: { ask: 'Do A', files: [] } } }));
    writeFileSync(join(out, 'a.md'), 'A out'); writeFileSync(join(out, 'b.md'), 'B out'); writeFileSync(join(out, 'c.md'), 'C out');
    const r = (o) => ({ ...receipt({ skill: 'x', skillText: 'T', model: 'm', host: 'localhost', bare: false, input: 'in', output: o, used: ['01-a.md'], version: '1' }), written: '2026-12-02T10:00:00.000Z' });
    writeFileSync(join(out, 'receipts', 'a.json'), JSON.stringify(r('A out')));
    writeFileSync(join(out, 'receipts', 'b.json'), JSON.stringify({ ...r('B before'), written: '2026-12-03T10:00:00.000Z' }));
    writeFileSync(join(out, 'a.md.sig.json'), JSON.stringify({ signed_at: '2026-12-04T09:00:00.000Z', signer: 'P', key_fingerprint: 'abcd' }));
    writeFileSync(join(tmp, 'memory.json'), JSON.stringify({ entries: [{ id: '1', kind: 'position', text: 'P1', by: 'J', added: '2026-12-01', status: 'current' }] }));
    const s = replay(tmp, { skillsDir: join(tmp, 'none') });
    const text = print(s);
    const ok = [
      s.length === 5 && s[0].kind === 'recorded' && s[1].skill === 'a' && s[1].state.startsWith('unchanged') && s[1].ask === 'Do A',
      s.find((x) => x.skill === 'b').state.startsWith('EDITED') && s.find((x) => x.skill === 'c').state.startsWith('no receipt'),
      s.find((x) => x.kind === 'signed').by === 'P' && text.includes('SIGNED') && text.includes('RECORDED'),
      replay(mkdtempSync(join(tmpdir(), 'replay-empty-'))).length === 0,
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`matter-replay selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`matter-replay selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('matter-replay.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  if (argv.includes('--selftest')) selftest();
  else if (argv[0] && existsSync(argv[0])) {
    let steps = replay(resolve(argv[0]));
    if (arg('skill')) steps = steps.filter((s) => s.skill === arg('skill'));
    console.log(argv.includes('--json') ? JSON.stringify(steps, null, 2) : steps.length ? print(steps) : 'Nothing is recorded on this matter yet.');
  } else { console.error('Give a matter folder. See the top of scripts/matter-replay.mjs.'); process.exit(2); }
}
