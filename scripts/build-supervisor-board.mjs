#!/usr/bin/env node
// A supervisor's board: one local page showing, for every matter in a folder, what
// was run, whether each output is still as it was written, what was signed, which
// points are open, and what is waiting in the approval inbox. Built from the files
// on disk; it runs nothing and sends nothing.
//
//   node scripts/build-supervisor-board.mjs --matters <folder of matters> [--inbox <folder>] [--out board.html]
//   node scripts/build-supervisor-board.mjs --selftest
//
// The page is written to disk for you to open (default ./supervisor-board.html).
// It holds matter names and draft titles, so keep it where the matters are kept.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { replay } from './matter-replay.mjs';
import { load as loadMemory } from './matter-memory.mjs';
import { list as listInbox } from './approval-inbox.mjs';
import { sealedPage, esc } from './lib/sealed-shell.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export function gather(mattersDir, inbox = '') {
  const matters = readdirSync(mattersDir).filter((d) => !d.startsWith('.') && statSync(join(mattersDir, d)).isDirectory()).sort().map((name) => {
    const dir = join(mattersDir, name);
    const steps = replay(dir);
    const runs = steps.filter((s) => s.kind === 'run');
    const mem = loadMemory(dir).entries;
    return {
      name, runs: runs.length,
      unchanged: runs.filter((r) => r.state.startsWith('unchanged')).length,
      edited: runs.filter((r) => r.state.startsWith('EDITED')).map((r) => r.skill),
      no_receipt: runs.filter((r) => r.state.startsWith('no receipt')).length,
      signed: steps.filter((s) => s.kind === 'signed').length,
      models: [...new Set(runs.map((r) => r.model).filter(Boolean))],
      open_points: mem.filter((e) => e.kind === 'open-point' && e.status === 'current').map((e) => e.text),
      last: steps.length ? steps[steps.length - 1].at.slice(0, 10) : '',
    };
  });
  const waiting = inbox && existsSync(join(inbox, 'pending')) ? listInbox(inbox) : [];
  return { matters, waiting };
}

export function board(data, today = new Date().toISOString().slice(0, 10)) {
  const age = (iso) => Math.max(0, Math.round((Date.parse(today) - Date.parse(iso.slice(0, 10))) / 86400000));
  const body = `  <p class="muted">PM Skills · supervisor board · built ${esc(today)} from the files on this machine</p>
  <h1>What has been run, and what is waiting for you</h1>
  <h2>Waiting for approval (${data.waiting.length})</h2>
  ${data.waiting.length ? `<div style="overflow-x:auto"><table><thead><tr><th scope="col">Item</th><th scope="col">On a yes</th><th scope="col">Waiting</th></tr></thead><tbody>${data.waiting.map((w) => `<tr><td>${esc(w.title)}<br><span class="muted">${esc(w.id)}</span></td><td>${esc(w.action)}</td><td class="${age(w.added) > 2 ? 'bad' : ''}">${age(w.added)} day(s)</td></tr>`).join('')}</tbody></table></div>` : '<p>Nothing is waiting.</p>'}
  <h2>Matters (${data.matters.length})</h2>
  <div style="overflow-x:auto"><table><thead><tr><th scope="col">Matter</th><th scope="col">Outputs</th><th scope="col">Still as written</th><th scope="col">Changed since</th><th scope="col">No record of how made</th><th scope="col">Signed</th><th scope="col">Open points</th><th scope="col">Last step</th></tr></thead><tbody>
${data.matters.map((m) => `  <tr><td>${esc(m.name)}<br><span class="muted">${esc(m.models.join(', '))}</span></td><td>${m.runs}</td><td>${m.unchanged}</td><td class="${m.edited.length ? 'bad' : ''}">${m.edited.length ? esc(m.edited.join(', ')) : '0'}</td><td>${m.no_receipt}</td><td>${m.signed}</td><td>${m.open_points.length ? '<ul style="margin:0;padding-left:18px">' + m.open_points.map((p) => `<li>${esc(p)}</li>`).join('') + '</ul>' : '0'}</td><td>${esc(m.last)}</td></tr>`).join('\n')}
  </tbody></table></div>
  <p class="muted">"Changed since" means the output no longer matches the hash in its receipt: someone edited it after the model wrote it. That is often right and proper; the board only makes it visible. Step by step: <code>node scripts/matter-replay.mjs &lt;matter&gt;</code>.</p>`;
  return sealedPage({ title: 'Supervisor board | PM Skills', description: 'What was run on each matter, whether the outputs are unchanged, and what is waiting for approval.', body });
}

if (process.argv[1] && process.argv[1].endsWith('build-supervisor-board.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  if (argv.includes('--selftest')) {
    const d = gather(join(root, 'examples', 'matters'));
    const html = board({ matters: d.matters, waiting: [{ id: '20261201-aaaaaaaa', title: 'Up<date', action: 'send', added: '2026-12-01T00:00:00Z' }] }, '2026-12-10');
    const k = d.matters.find((m) => m.name === 'kestrel-ridge');
    const ok = [d.matters.length >= 2 && k.runs >= 20 && k.no_receipt === k.runs, html.includes('Up&lt;date') && html.includes('9 day(s)') && html.includes("script-src 'none'"), d.waiting.length === 0];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`build-supervisor-board selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`build-supervisor-board selftest: ${ok.length} checks passed`);
  } else if (arg('matters') && existsSync(arg('matters'))) {
    const out = resolve(arg('out', 'supervisor-board.html'));
    const d = gather(resolve(arg('matters')), arg('inbox') ? resolve(arg('inbox')) : resolve(join('.pm-skills', 'inbox')));
    writeFileSync(out, board(d));
    console.log(`Wrote ${out}: ${d.matters.length} matters, ${d.waiting.length} waiting for approval`);
  } else { console.error('Give --matters <folder>. See the top of scripts/build-supervisor-board.mjs.'); process.exit(2); }
}
