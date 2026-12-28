#!/usr/bin/env node
// Six checks on month-end papers that need no model, no key and no network. Each one
// reports where a set of figures disagrees with itself. None of them states an
// accounting rule or says how anything should be treated. Reads .csv and .md.
//
//   node scripts/close-check.mjs balance     trial-balance.csv            debits against credits
//   node scripts/close-check.mjs journal     journal.csv --period 2027-01 entries that do not balance, or sit outside the month
//   node scripts/close-check.mjs reconcile   ledger.csv bank.csv [--days 3] what is in one and not the other
//   node scripts/close-check.mjs rollforward opening.csv movements.csv closing.csv
//   node scripts/close-check.mjs duplicates  invoices.csv                 the same invoice entered twice
//   node scripts/close-check.mjs foots       report.md                    table totals that are not the sum of their rows
//   node scripts/close-check.mjs --selftest
//
// --json prints the findings as JSON. --strict exits 1 when anything was found.
// Column names are matched loosely (Debit, debit, DR; Amount, amount, value). Money is
// held in pence, so 0.1 + 0.2 is 0.3.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// ── reading ──────────────────────────────────────────────────────────────────
export function csv(text) {
  const rows = []; let row = [], cell = '', q = false;
  const s = String(text).replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some((x) => x.trim() !== '')) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some((x) => x.trim() !== '')) rows.push(row);
  if (!rows.length) return [];
  const head = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((r, n) => Object.assign(Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])), { _line: n + 2 }));
}
// "1,234.50", "(1,234.50)", "-£1 234.50" and "" all become pence; anything else is null.
export function pence(v) {
  let t = String(v ?? '').trim(); if (t === '' || t === '-') return 0;
  let neg = false;
  if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1); }
  t = t.replace(/[£$€¥\s,]/g, '');
  if (t.startsWith('-')) { neg = !neg; t = t.slice(1); }
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [a, b = ''] = t.split('.');
  const p = Number(a) * 100 + Number((b + '00').slice(0, 2));
  return neg ? -p : p;
}
export const money = (p) => `${p < 0 ? '-' : ''}${Math.floor(Math.abs(p) / 100).toLocaleString('en-GB')}.${String(Math.abs(p) % 100).padStart(2, '0')}`;
const col = (row, ...names) => { for (const n of names) if (n in row) return row[n]; return undefined; };
const DR = ['debit', 'dr', 'debits'], CR = ['credit', 'cr', 'credits'], AMT = ['amount', 'value', 'total', 'net'];
const ACC = ['account', 'code', 'account code', 'gl', 'nominal'], DATE = ['date', 'posted', 'posting date', 'invoice date'];
const day = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || '').trim()); if (!m) return null; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCMonth() === +m[2] - 1 ? d : null; };
const bad = (rows, f) => rows.filter((r) => f(r) === null).map((r) => ({ kind: 'unreadable', line: r._line, note: 'a figure or date on this line could not be read' }));

// ── the checks ───────────────────────────────────────────────────────────────
export function balance(rows) {
  const out = bad(rows, (r) => (pence(col(r, ...DR)) === null || pence(col(r, ...CR)) === null ? null : 0));
  let dr = 0, cr = 0;
  for (const r of rows) { dr += pence(col(r, ...DR)) || 0; cr += pence(col(r, ...CR)) || 0; }
  if (dr !== cr) out.push({ kind: 'out-of-balance', note: `debits ${money(dr)} and credits ${money(cr)} differ by ${money(Math.abs(dr - cr))}` });
  for (const r of rows) { const d = pence(col(r, ...DR)) || 0, c = pence(col(r, ...CR)) || 0; if (d && c) out.push({ kind: 'both-sides', line: r._line, note: `account ${col(r, ...ACC) || '?'} has a debit and a credit on one line` }); }
  // A difference that divides by 9 is often two digits swapped; half the difference is often one line on the wrong side.
  const diff = Math.abs(dr - cr);
  if (diff && diff % 9 === 0) out.push({ kind: 'hint', note: 'the difference divides by 9, which often means two digits were swapped' });
  if (diff && diff % 2 === 0) { const half = diff / 2; const hit = rows.find((r) => (pence(col(r, ...DR)) || 0) === half || (pence(col(r, ...CR)) || 0) === half); if (hit) out.push({ kind: 'hint', line: hit._line, note: `this line is exactly half the difference (${money(half)}); it may be on the wrong side` }); }
  return out;
}
export function journal(rows, { period } = {}) {
  const out = bad(rows, (r) => (pence(col(r, ...DR)) === null || pence(col(r, ...CR)) === null || (col(r, ...DATE) && !day(col(r, ...DATE))) ? null : 0));
  const by = new Map();
  for (const r of rows) { const id = col(r, 'entry', 'journal', 'id', 'ref', 'reference') || `line ${r._line}`; (by.get(id) || by.set(id, []).get(id)).push(r); }
  for (const [id, list] of by) {
    const dr = list.reduce((n, r) => n + (pence(col(r, ...DR)) || 0), 0), cr = list.reduce((n, r) => n + (pence(col(r, ...CR)) || 0), 0);
    if (dr !== cr) out.push({ kind: 'entry-out-of-balance', entry: id, line: list[0]._line, note: `entry ${id}: debits ${money(dr)}, credits ${money(cr)}` });
    if (list.length === 1 && dr !== cr) out.push({ kind: 'one-sided', entry: id, line: list[0]._line, note: `entry ${id} has one line` });
    const dates = new Set(list.map((r) => col(r, ...DATE)).filter(Boolean));
    if (dates.size > 1) out.push({ kind: 'mixed-dates', entry: id, line: list[0]._line, note: `entry ${id} has lines on ${[...dates].sort().join(' and ')}` });
  }
  if (period) for (const r of rows) { const d = col(r, ...DATE); if (d && day(d) && !d.startsWith(period)) out.push({ kind: 'outside-period', line: r._line, note: `dated ${d}, outside ${period}` }); }
  const seen = new Map();
  for (const r of rows) {
    const k = [col(r, ...DATE), col(r, ...ACC), pence(col(r, ...DR)), pence(col(r, ...CR)), (col(r, 'description', 'memo', 'narrative') || '').toLowerCase()].join('|');
    if (seen.has(k)) out.push({ kind: 'repeated-line', line: r._line, note: `the same date, account, amount and description as line ${seen.get(k)}` }); else seen.set(k, r._line);
  }
  return out;
}
export function reconcile(ledger, bank, { days = 3 } = {}) {
  const val = (r) => { const a = col(r, ...AMT); return a !== undefined ? pence(a) : (pence(col(r, ...DR)) ?? 0) - (pence(col(r, ...CR)) ?? 0); };
  const out = [...bad(ledger, val).map((f) => ({ ...f, side: 'ledger' })), ...bad(bank, val).map((f) => ({ ...f, side: 'bank' }))];
  const left = bank.map((r) => ({ r, used: false }));
  const gap = (a, b) => { const x = day(col(a, ...DATE)), y = day(col(b, ...DATE)); return x && y ? Math.abs(x - y) / 86400000 : 0; };
  let matched = 0;
  for (const l of ledger) {
    const v = val(l); if (v === null) continue;
    const cand = left.filter((b) => !b.used && val(b.r) === v && gap(l, b.r) <= days).sort((a, b) => gap(l, a.r) - gap(l, b.r))[0];
    if (cand) { cand.used = true; matched++; continue; }
    const late = left.find((b) => !b.used && val(b.r) === v);
    out.push(late ? { kind: 'timing', side: 'ledger', line: l._line, note: `${money(v)} is in the bank ${Math.round(gap(l, late.r))} days apart (line ${late.r._line}), more than ${days}` }
      : { kind: 'not-in-bank', side: 'ledger', line: l._line, note: `${money(v)} on ${col(l, ...DATE) || '?'} has no match in the bank` });
  }
  const lateLines = new Set(out.filter((f) => f.kind === 'timing').map((f) => +/line (\d+)/.exec(f.note)[1]));
  for (const b of left) if (!b.used && val(b.r) !== null && !lateLines.has(b.r._line)) out.push({ kind: 'not-in-ledger', side: 'bank', line: b.r._line, note: `${money(val(b.r))} on ${col(b.r, ...DATE) || '?'} has no match in the ledger` });
  const sum = (rows) => rows.reduce((n, r) => n + (val(r) || 0), 0);
  const diff = sum(ledger) - sum(bank);
  if (diff) out.push({ kind: 'difference', note: `ledger ${money(sum(ledger))}, bank ${money(sum(bank))}, difference ${money(diff)}` });
  return Object.assign(out, { matched });
}
export function rollforward(opening, movements, closing) {
  const val = (r) => { const a = col(r, ...AMT, 'balance'); return a !== undefined ? pence(a) : (pence(col(r, ...DR)) ?? 0) - (pence(col(r, ...CR)) ?? 0); };
  const out = [...bad(opening, val), ...bad(movements, val), ...bad(closing, val)];
  const tot = (rows) => { const m = new Map(); for (const r of rows) { const a = col(r, ...ACC) || '?'; m.set(a, (m.get(a) || 0) + (val(r) || 0)); } return m; };
  const o = tot(opening), m = tot(movements), c = tot(closing);
  for (const a of [...new Set([...o.keys(), ...m.keys(), ...c.keys()])].sort()) {
    const want = (o.get(a) || 0) + (m.get(a) || 0);
    if (!c.has(a)) { if (want) out.push({ kind: 'missing-from-closing', account: a, note: `account ${a}: opening plus movements is ${money(want)}, and it is not in the closing list` }); }
    else if (c.get(a) !== want) out.push({ kind: 'does-not-roll', account: a, note: `account ${a}: opening ${money(o.get(a) || 0)} plus movements ${money(m.get(a) || 0)} is ${money(want)}, closing says ${money(c.get(a))}` });
  }
  return out;
}
const tidy = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const bare = (s) => tidy(s).replace(/(^|[a-z])0+(?=\d)/g, '$1');   // INV-0042 and INV 42 are the same number
export function duplicates(rows) {
  const out = bad(rows, (r) => pence(col(r, ...AMT)));
  const sup = (r) => tidy(col(r, 'supplier', 'vendor', 'payee', 'customer')); const num = (r) => col(r, 'invoice', 'invoice number', 'number', 'ref', 'reference') || '';
  for (let i = 0; i < rows.length; i++) for (let j = 0; j < i; j++) {
    const a = rows[i], b = rows[j]; if (sup(a) !== sup(b)) continue;
    const same = pence(col(a, ...AMT)) === pence(col(b, ...AMT));
    if (num(a) && num(a) === num(b)) out.push({ kind: 'same-number', line: a._line, note: `invoice ${num(a)} from ${col(a, 'supplier', 'vendor', 'payee', 'customer') || '?'} is also on line ${b._line}` });
    else if (same && num(a) && bare(num(a)) === bare(num(b))) out.push({ kind: 'number-written-two-ways', line: a._line, note: `${num(a)} and ${num(b)} (line ${b._line}) differ only in punctuation or leading zeros, for the same amount` });
    else if (same && col(a, ...DATE) && col(a, ...DATE) === col(b, ...DATE)) out.push({ kind: 'same-day-same-amount', line: a._line, note: `the same supplier, date and amount (${money(pence(col(a, ...AMT)))}) as line ${b._line}, under a different number` });
  }
  return out;
}
// Markdown tables: a row whose first cell says total must be the sum of the rows above it, column by column.
export function foots(text) {
  const out = []; const lines = String(text).split('\n'); let body = [];
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim().replace(/\*\*/g, ''));
  lines.forEach((l, i) => {
    if (!/^\s*\|.*\|\s*$/.test(l)) { body = []; return; }
    if (/^\s*\|[\s:|-]+\|\s*$/.test(l)) { body = []; return; }       // the rule under the header starts the body
    const c = cells(l);
    if (/^(sub)?-?total\b|^sum\b/i.test(c[0]) && body.length) {
      c.forEach((v, k) => {
        if (k === 0) return; const want = pence(v); if (want === null || v === '') return;
        const parts = body.map((r) => pence(r[k])); if (parts.some((p) => p === null) || parts.every((p, n) => p === 0 && body[n][k] === '')) return;
        const got = parts.reduce((a, b) => a + b, 0);
        if (got !== want) out.push({ kind: 'does-not-foot', line: i + 1, note: `column ${k + 1}: the rows add up to ${money(got)}, the total says ${money(want)}` });
      });
      if (!/^sub/i.test(c[0])) body = [];
    } else body.push(c);
  });
  return out;
}

function selftest() {
  let fail = 0, n = 0; const t = (name, ok) => { n++; if (!ok) { fail++; console.error(`  FAIL ${name}`); } };
  const kinds = (f) => f.map((x) => x.kind).sort().join(',');
  t('pence reads brackets, commas and symbols', pence('(1,234.50)') === -123450 && pence('£0.10') === 10 && pence('') === 0 && pence('12.345') === null && pence('abc') === null);
  t('tenths add up', pence('0.1') + pence('0.2') === pence('0.3'));
  t('money prints pence', money(-123450) === '-1,234.50' && money(5) === '0.05');
  t('csv handles quotes and blank lines', csv('a,b\n"x, y",1\n\n"say ""hi""",2\n').map((r) => r.a).join('|') === 'x, y|say "hi"');
  t('a balanced trial balance is clean', balance(csv('account,debit,credit\n1000,100.00,\n2000,,100.00\n')).length === 0);
  const tb = balance(csv('account,debit,credit\n1000,154.00,\n2000,,145.00\n'));
  t('a swapped pair is out of balance with a hint', kinds(tb) === 'hint,out-of-balance' && tb[0].note.includes('9.00'));
  const ws = balance(csv('account,debit,credit\n1000,300.00,\n2000,50.00,\n3000,,250.00\n'));
  t('a line on the wrong side is pointed at', ws.some((f) => f.kind === 'hint' && f.line === 3));
  const j = journal(csv('entry,date,account,debit,credit,description\nJ1,2027-01-31,5000,200.00,,rent\nJ1,2027-01-31,1000,,200.00,rent\nJ2,2027-02-02,5000,80.00,,stationery\nJ2,2027-02-02,1000,,75.00,stationery\nJ3,2027-01-15,6000,10.00,,x\n'), { period: '2027-01' });
  t('journal finds the unbalanced, one-sided and late entries', kinds(j) === 'entry-out-of-balance,entry-out-of-balance,one-sided,outside-period,outside-period');
  t('a bad date is unreadable, not ignored', journal(csv('entry,date,debit,credit\nJ1,2027-02-30,1.00,1.00\n')).some((f) => f.kind === 'unreadable'));
  const r = reconcile(csv('date,amount\n2027-01-03,100.00\n2027-01-10,-40.00\n2027-01-20,75.00\n2027-01-25,12.00\n'), csv('date,amount\n2027-01-04,100.00\n2027-01-10,-40.00\n2027-01-30,75.00\n2027-01-28,-3.50\n'));
  t('reconcile matches within the window', r.matched === 2);
  t('reconcile names timing, missing and unknown items', kinds(r) === 'difference,not-in-bank,not-in-ledger,timing');
  t('the same amount twice is matched once each', reconcile(csv('date,amount\n2027-01-03,5.00\n2027-01-03,5.00\n'), csv('date,amount\n2027-01-03,5.00\n')).filter((f) => f.kind === 'not-in-bank').length === 1);
  const rf = rollforward(csv('account,balance\n1200,500.00\n1300,90.00\n'), csv('account,amount\n1200,150.00\n1200,-30.00\n1400,20.00\n'), csv('account,balance\n1200,620.00\n1300,95.00\n'));
  t('rollforward finds the account that does not roll and the one left out', kinds(rf) === 'does-not-roll,missing-from-closing' && rf[0].account === '1300');
  const d = duplicates(csv('supplier,invoice,date,amount\nAcme Ltd,INV-0042,2027-01-05,120.00\nacme ltd.,INV 42,2027-01-09,120.00\nAcme Ltd,INV-0042,2027-01-11,60.00\nBolt,77,2027-01-05,9.00\nBolt,78,2027-01-05,9.00\nCore,1,2027-01-05,9.00\n'));
  t('duplicates finds all three kinds and spares a different supplier', kinds(d) === 'number-written-two-ways,same-day-same-amount,same-number');
  const f = foots('| Item | Net | VAT |\n|---|---|---|\n| A | 100.00 | 20.00 |\n| B | 50.49 | 10.10 |\n| **Total** | 140.49 | 30.10 |\n\ntext\n\n| X | Y |\n|---|---|\n| a | 1 |\n| b | 2 |\n| Total | 3 |\n');
  t('foots finds the wrong column only', f.length === 1 && f[0].line === 5 && f[0].note.includes('150.49'));
  t('foots leaves a column of words alone', foots('| Item | Owner |\n|---|---|\n| A | Sam |\n| Total | n/a |\n').length === 0);
  console.log(fail ? `close-check selftest: ${fail} failed` : `close-check selftest: ${n}/${n} passed`);
  return fail ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest());
  const flag = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : undefined; };
  const files = argv.slice(1).filter((a, i, all) => !a.startsWith('--') && !['--period', '--days'].includes(all[i - 1]));
  const need = { balance: 1, journal: 1, reconcile: 2, rollforward: 3, duplicates: 1, foots: 1 }[argv[0]];
  if (!need || files.length < need) { console.error('usage: close-check.mjs balance|journal|reconcile|rollforward|duplicates|foots <files>   (see the top of the script)'); process.exit(2); }
  let t; try { t = files.map((f) => readFileSync(f, 'utf8')); } catch (e) { console.error(`Could not read: ${e.message}`); process.exit(2); }
  const c = t.map(csv);
  const found = { balance: () => balance(c[0]), journal: () => journal(c[0], { period: flag('--period') }), reconcile: () => reconcile(c[0], c[1], { days: Number(flag('--days')) || 3 }), rollforward: () => rollforward(c[0], c[1], c[2]), duplicates: () => duplicates(c[0]), foots: () => foots(t[0]) }[argv[0]]();
  if (argv.includes('--json')) console.log(JSON.stringify(found, null, 2));
  else {
    if (argv[0] === 'reconcile') console.log(`${found.matched} matched.`);
    if (!found.length) console.log('Nothing found. That means these figures agree with each other, not that they are right.');
    for (const f of found) console.log(`  ${f.kind.padEnd(24)} ${f.side ? f.side.padEnd(7) : ''}${f.line ? `line ${String(f.line).padEnd(5)}` : ''.padEnd(10)} ${f.note}`);
    if (found.length) console.log(`\n${found.length} to look at. A person decides what each one means.`);
  }
  process.exit(argv.includes('--strict') && found.length ? 1 : 0);
}
