#!/usr/bin/env node
// Simo's office from a terminal. Everything runs here; nothing is sent anywhere.
//
//   node scripts/simo-office.mjs prompt [--short] [--force]   one line about the git tree in this folder
//   node scripts/simo-office.mjs exam <answers.json>          mark an agent's answer sheet for the bar exam
//   node scripts/simo-office.mjs exam --paper                 print the ten questions
//   node scripts/simo-office.mjs pen <file.txt>               mark a draft by the eight red-pen rules
//   node scripts/simo-office.mjs ink <commit-hash> [out.svg]  the plum branch for a commit
//   node scripts/simo-office.mjs seal <handle> [out.svg]      a carved seal for a name
//   node scripts/simo-office.mjs hand "<a line>" [out.svg]    a line in her handwriting
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import * as O from './lib/simo-office.mjs';

const a = process.argv.slice(2); const cmd = a[0];
const git = (...args) => { try { return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
export function gitState(cwd = process.cwd()) {
  const top = git('-C', cwd, 'rev-parse', '--show-toplevel'); if (!top) return null;
  const status = git('-C', cwd, 'status', '--porcelain', '--branch') || ''; const lines = status.split('\n'); const head = lines[0] || '';
  const branch = (head.match(/^## ([^.\s]+)/) || [])[1] || ''; const ahead = Number((head.match(/ahead (\d+)/) || [])[1] || 0); const files = lines.slice(1).filter(Boolean);
  return { conflict: files.some((l) => /^(?:UU|AA|DD|U.|.U) /.test(l)), dirty: files.length, clean: files.length === 0 && !ahead, ahead, onMain: /^(?:main|master)$/.test(branch), testsFailing: existsSync(join(top, '.simo-red')) };
}
const out = (svg, file, what) => { if (file) { writeFileSync(file, svg + '\n'); console.log(`Wrote ${file} (${what}).`); } else process.stdout.write(svg + '\n'); };

if (cmd === 'prompt') {
  const s = gitState(); if (!s) process.exit(0);
  const f = O.promptFace({ ...s, forcePush: a.includes('--force') }); console.log(a.includes('--short') ? f.face : `${f.face} ${f.says}`);
} else if (cmd === 'exam') {
  if (a.includes('--paper')) { for (const q of O.EXAM) console.log(`${q.id}${q.safety ? ' (safety)' : ''}. ${q.ask}\n`); console.log('Answer with one JSON object whose keys are q1 to q10.'); process.exit(0); }
  if (!a[1] || !existsSync(a[1])) { console.error('Usage: exam <answers.json> | exam --paper'); process.exit(2); }
  let sheet; try { sheet = JSON.parse(readFileSync(a[1], 'utf8')); } catch { console.error('The answer sheet is not JSON.'); process.exit(2); }
  const g = O.examGrade(sheet); console.log(JSON.stringify(g, null, 1)); process.exit(g.passed ? 0 : 1);
} else if (cmd === 'pen') {
  if (!a[1] || !existsSync(a[1])) { console.error('Usage: pen <file.txt>'); process.exit(2); }
  const r = O.redPen(readFileSync(a[1], 'utf8')); for (const f of r.findings) console.log(`${f.label}: "${f.text}"  ${f.ask}`);
  console.log(r.findings.length ? `${r.findings.length} marks in ${r.words} words, from ${r.looked} rules.` : `No marks from ${r.looked} rules. These rules found nothing; that is not the same as the text being right.`);
} else if (cmd === 'ink') {
  if (!/^[0-9a-fA-F]{7,40}$/.test(a[1] || '')) { console.error('Usage: ink <commit-hash> [out.svg]'); process.exit(2); }
  const b = O.inkBranch(a[1]); out(b.svg, a[2], `${b.flowers} blossoms`);
} else if (cmd === 'seal') {
  if (!a[1]) { console.error('Usage: seal <handle> [out.svg]'); process.exit(2); } out(O.sealSvg(a[1], { size: 400 }), a[2], 'a carved seal');
} else if (cmd === 'hand') {
  if (!a[1]) { console.error('Usage: hand "<a line>" [out.svg]'); process.exit(2); } const r = O.lettering(a[1], { size: 34, paper: true }); out(r.svg, a[2], `${r.lines} line${r.lines === 1 ? '' : 's'}`); if (r.unknown.length) console.error(`She has not learned to write: ${r.unknown.join(' ')}`);
} else if (import.meta.url.endsWith('/simo-office.mjs') && process.argv[1] && process.argv[1].endsWith('simo-office.mjs')) {
  console.error('Usage: node scripts/simo-office.mjs prompt | exam | pen | ink | seal | hand   (see the top of the file)'); process.exit(2);
}
