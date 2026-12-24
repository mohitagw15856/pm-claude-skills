#!/usr/bin/env node
// Run a skill down a column of a spreadsheet. Export the sheet from WPS, Feishu,
// Excel or Google Sheets as CSV, name the column that holds the text, and get the
// same sheet back with one new column: the skill's answer for each row.
//
//   node scripts/sheet-skill.mjs --in clauses.csv --column Clause --skill law-governing-language-check --model qwen2.5:7b --out clauses.checked.csv
//   node scripts/sheet-skill.mjs --in clauses.csv --column B --skill … --model … --out … --privileged
//   node scripts/sheet-skill.mjs --in clauses.csv --column Clause --skill … --dry-run        show the first request and the row count; call nothing
//   node scripts/sheet-skill.mjs --selftest
//
//   --column       the header text, or a spreadsheet letter (A, B, … AA)
//   --model        a model on this machine (Ollama), unless --openai-base is given
//   --openai-base  an OpenAI-compatible endpoint, with --key-env naming the variable that holds the key.
//                  A hosted endpoint costs the caller money and each cell leaves the machine.
//   --privileged   refuse every address that is not this machine (scripts/lib/net-guard.mjs)
//   --names        comma-separated names to hide in each cell before it is sent, restored in the answer (scripts/redact.mjs)
//   --answer-column  header for the new column (default: the skill's name)
//   --limit        only the first N rows, to try it
//   --force        overwrite --out
//
// A row whose cell is empty is left empty. A row that fails is marked and the run
// goes on. The output keeps the input's columns, order and line endings. For a
// formula inside Google Sheets instead, see integrations/sheets/README.md.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chatOllama, chatOpenAI } from './lib/chat.mjs';
import { installGuard, hostOf } from './lib/net-guard.mjs';
import { redact, restore } from './redact.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// RFC 4180, forgiving: quoted fields, doubled quotes, commas and line breaks inside quotes, CRLF or LF.
export function parseCsv(text) {
  let s = String(text);
  const bom = s.charCodeAt(0) === 0xfeff;
  if (bom) s = s.slice(1);
  const eol = /\r\n/.test(s) ? '\r\n' : '\n';
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
    } else if (ch === '"' && cell === '') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); cell = ''; rows.push(row); row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return { rows, bom, eol };
}

export function toCsv(rows, { bom = false, eol = '\n' } = {}) {
  const cell = (v) => { const t = String(v === undefined || v === null ? '' : v); return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  return (bom ? '\ufeff' : '') + rows.map((r) => r.map(cell).join(',')).join(eol) + eol;
}

export function columnIndex(header, want) {
  const byName = header.findIndex((h) => h.trim().toLowerCase() === String(want).trim().toLowerCase());
  if (byName > -1) return byName;
  if (/^[A-Za-z]{1,2}$/.test(want)) {
    const n = [...want.toUpperCase()].reduce((a, c) => a * 26 + (c.charCodeAt(0) - 64), 0) - 1;
    if (n < header.length) return n;
  }
  return -1;
}

export async function runSheet(rows, { col, answerHeader, ask, limit = Infinity, names = [] }) {
  const out = [[...rows[0], answerHeader]];
  let done = 0; let failed = 0; let empty = 0;
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const text = (r[col] || '').trim();
    if (i > limit) { out.push([...r, '']); continue; }
    if (!text) { empty++; out.push([...r, '']); continue; }
    try {
      const red = names.length ? redact(text, { names }) : { text, map: {} };
      const answer = await ask(red.text);
      out.push([...r, names.length ? restore(answer, red.map).text : answer]);
      done++;
    } catch (e) { failed++; out.push([...r, `[failed: ${String(e.message).slice(0, 120)}]`]); }
  }
  return { out, done, failed, empty };
}

async function selftest() {
  const src = '\ufeffClause,Note\r\n"Payment within 30 days, net",a\r\n"He said ""no""\r\nand left",b\r\n,c\r\nHalden pays USD 5,d\r\n';
  const p = parseCsv(src);
  const again = toCsv(p.rows, p);
  const seen = [];
  const r = await runSheet(p.rows, { col: 0, answerHeader: 'check', names: ['Halden'], ask: async (t) => { seen.push(t); if (t.includes('said')) throw new Error('boom'); return 'ok: ' + t; } });
  const lim = await runSheet(p.rows, { col: 0, answerHeader: 'x', limit: 1, ask: async () => 'y' });
  const ok = [
    p.rows.length === 5 && p.rows[1][0] === 'Payment within 30 days, net' && p.rows[2][0] === 'He said "no"\r\nand left' && p.bom && p.eol === '\r\n',
    again === src,
    columnIndex(p.rows[0], 'clause') === 0 && columnIndex(p.rows[0], 'B') === 1 && columnIndex(p.rows[0], 'Z') === -1 && columnIndex(p.rows[0], 'nope') === -1,
    r.done === 2 && r.failed === 1 && r.empty === 1 && r.out[0][2] === 'check',
    r.out[2][2].startsWith('[failed: boom') && r.out[3][2] === '',
    !seen.some((t) => t.includes('Halden') || t.includes('USD 5')) && r.out[4][2] === 'ok: Halden pays USD 5',
    lim.done === 1 && lim.out[2][2] === '' && lim.out.length === 5,
    parseCsv('a,b\n1,2').rows.length === 2 && toCsv([['a', 'b,c']]) === 'a,"b,c"\n',
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`sheet-skill selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`sheet-skill selftest: ${ok.length} checks passed`);
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) return selftest();
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  const die = (m) => { console.error(m); process.exit(2); };
  const inp = arg('in'); const skill = arg('skill'); const want = arg('column');
  if (!inp || !existsSync(inp)) die('--in <file.csv> is required.');
  if (!NAME.test(skill) || !existsSync(join(root, 'skills', skill, 'SKILL.md'))) die(`--skill: no skill named "${skill}".`);
  if (!want) die('--column is required: the header text, or a letter such as B.');
  const p = parseCsv(readFileSync(inp, 'utf8'));
  if (p.rows.length < 2) die('The sheet needs a header row and at least one row of data.');
  const col = columnIndex(p.rows[0], want);
  if (col < 0) die(`No column "${want}". The header row has: ${p.rows[0].join(', ')}`);
  const system = readFileSync(join(root, 'skills', skill, 'SKILL.md'), 'utf8');
  const filled = p.rows.slice(1).filter((r) => (r[col] || '').trim()).length;
  const limRaw = arg('limit'); const limit = limRaw === '' ? Infinity : Number(limRaw);
  if (!(limit >= 1)) die('--limit must be a number, 1 or more.');
  if (argv.includes('--dry-run')) {
    const first = p.rows.slice(1).find((r) => (r[col] || '').trim());
    console.log(`${filled} row(s) with text in "${p.rows[0][col]}" would be sent with ${skill} (${system.length} characters of instructions).\nFirst request:\n${first ? first[col] : '(none)'}\nNothing was called.`);
    return;
  }
  const out = arg('out');
  if (!out) die('--out <file.csv> is required.');
  if (existsSync(out) && !argv.includes('--force')) die(`${out} already exists. Pass --force to overwrite it.`);
  const model = arg('model'); if (!model) die('--model is required.');
  const openaiBase = arg('openai-base'); const base = openaiBase || arg('local') || 'http://localhost:11434';
  const keyEnv = arg('key-env'); const key = keyEnv ? process.env[keyEnv] : '';
  if (openaiBase && keyEnv && !key) die(`--key-env ${keyEnv} is not set in this shell.`);
  const guard = argv.includes('--privileged') ? installGuard() : null;
  if (guard && !guard.allowed(hostOf(base))) die(`Privileged mode: ${hostOf(base) || base} is not this machine.`);
  if (openaiBase) console.log(`Hosted endpoint: each cell is sent to ${hostOf(base)}.`);
  const names = arg('names').split(',').map((s) => s.trim()).filter(Boolean);
  const ask = (text) => (openaiBase ? chatOpenAI(base, model, system, text, key) : chatOllama(base, model, system, text));
  const r = await runSheet(p.rows, { col, answerHeader: arg('answer-column') || skill, ask, limit, names });
  writeFileSync(out, toCsv(r.out, p));
  console.log(`${r.done} row(s) answered, ${r.failed} failed, ${r.empty} empty. Wrote ${out}`);
  if (r.failed) process.exit(1);
}

if (process.argv[1] && process.argv[1].endsWith('sheet-skill.mjs')) main().catch((e) => { console.error(e.message); process.exit(2); });
