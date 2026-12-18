// `pm-claude-skills spend` — a local spend ledger for an agent that can buy.
//
// One JSON file holds the limits you set and what has been charged, so a
// purchase can be checked against them before it happens (docs/SPEND-LEDGER.md,
// schemas/spend-ledger.schema.json). It is a record and a calculator: it cannot
// pay, block a card or talk to a shop.
//
//   ./.pm-skills/spend-ledger.json     this project
//   ~/.pm-skills/spend-ledger.json     you, on this machine (--global)
//
//   pm-claude-skills spend init --currency GBP --per-purchase 100 --per-month 300 --allow "Acme Paper,Royal Mail"
//   pm-claude-skills spend check --amount 42.50 --merchant "Acme Paper"   # exit 0 within limits, 1 over
//   pm-claude-skills spend log --amount 42.50 --merchant "Acme Paper" --note "A4 paper" --approved-by me
//   pm-claude-skills spend status [--month 2026-12]
//   pm-claude-skills spend path
//
// Nothing here leaves your machine. --today YYYY-MM-DD overrides the clock (for tests).
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';

const HOME_DIR = process.env.PM_SKILLS_HOME || join(homedir(), '.pm-skills');
const VALUE = ['--currency', '--per-purchase', '--per-month', '--allow', '--deny', '--amount', '--merchant', '--note', '--approved-by', '--month', '--today'];

function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--global' || a === '-g') o.global = true;
    else if (a === '--json') o.json = true;
    else if (a === '--force') o.force = true;
    else if (VALUE.includes(a)) o[a.slice(2)] = argv[++i];
    else o._.push(a);
  }
  return o;
}

// Money is held in minor units (pence, cents) so sums never drift.
function toMinor(v) {
  if (v === undefined || v === null || !/^\d+(\.\d{1,2})?$/.test(String(v).trim())) return null;
  const [w, f = ''] = String(v).trim().split('.');
  return Number(w) * 100 + Number((f + '00').slice(0, 2));
}
const money = (minor, cur) => `${(minor / 100).toFixed(2)} ${cur}`;
const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const list = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));

function load(file) {
  const d = JSON.parse(readFileSync(file, 'utf8'));
  if (!d.limits || !Array.isArray(d.entries)) throw new Error('missing limits or entries');
  return d;
}
const monthTotal = (d, month) => d.entries.filter((e) => (e.date || '').startsWith(month)).reduce((s, e) => s + (toMinor(e.amount) || 0), 0);

// The verdict for one proposed purchase: every reason it is over, not only the first.
export function verdict(d, amountMinor, merchant, today) {
  const reasons = [];
  const cur = d.currency;
  const per = toMinor(d.limits.per_purchase), cap = toMinor(d.limits.per_month);
  const spent = monthTotal(d, today.slice(0, 7));
  const allow = (d.merchants?.allow || []).map(norm), deny = (d.merchants?.deny || []).map(norm);
  const m = norm(merchant);
  if (per !== null && amountMinor > per) reasons.push(`over the per-purchase limit (${money(amountMinor, cur)} against ${money(per, cur)})`);
  if (cap !== null && spent + amountMinor > cap) reasons.push(`would take this month to ${money(spent + amountMinor, cur)}, over the monthly limit of ${money(cap, cur)}`);
  if (deny.includes(m)) reasons.push(`"${merchant}" is on the deny list`);
  else if (allow.length && !allow.includes(m)) reasons.push(`"${merchant}" is not on the allow list`);
  return { within: reasons.length === 0, reasons, spent_this_month: spent, remaining_this_month: cap === null ? null : Math.max(0, cap - spent) };
}

export async function run(argv) {
  const o = parseArgs(argv);
  const sub = o._[0] || 'status';
  const file = join(o.global ? HOME_DIR : join(process.cwd(), '.pm-skills'), 'spend-ledger.json');
  const today = o.today || new Date().toISOString().slice(0, 10);
  if (!isDate(today)) { console.error('Error: --today must be YYYY-MM-DD.'); return 2; }
  if (sub === 'path') { console.log(file); return 0; }

  if (sub === 'init') {
    if (existsSync(file) && !o.force) { console.error(`Error: ${file} exists. Edit it, or pass --force to start again (this discards the entries).`); return 2; }
    const cur = (o.currency || '').toUpperCase();
    if (!/^[A-Z]{3}$/.test(cur)) { console.error('Error: --currency is a three-letter code such as GBP, USD or EUR.'); return 2; }
    const per = toMinor(o['per-purchase']), cap = toMinor(o['per-month']);
    if (per === null || cap === null) { console.error('Error: --per-purchase and --per-month are amounts such as 100 or 49.99.'); return 2; }
    if (per > cap) { console.error('Error: the per-purchase limit is larger than the monthly limit.'); return 2; }
    const d = { version: 1, currency: cur, limits: { per_purchase: (per / 100).toFixed(2), per_month: (cap / 100).toFixed(2) }, merchants: { allow: list(o.allow), deny: list(o.deny) }, entries: [] };
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(d, null, 2) + '\n');
    console.log(`Spend ledger written to ${file}: ${money(per, cur)} per purchase, ${money(cap, cur)} per month${d.merchants.allow.length ? `, ${d.merchants.allow.length} merchant(s) allowed` : ', any merchant not denied'}.`);
    return 0;
  }

  if (!existsSync(file)) { console.error(`No spend ledger at ${file}. Start one:\n  npx pm-claude-skills spend init --currency GBP --per-purchase 100 --per-month 300`); return 2; }
  let d;
  try { d = load(file); } catch (e) { console.error(`Error: ${file} is not a readable spend ledger (${e.message}).`); return 2; }
  const cur = d.currency;

  if (sub === 'check' || sub === 'log') {
    const amount = toMinor(o.amount);
    if (amount === null || !o.merchant) { console.error(`Usage: pm-claude-skills spend ${sub} --amount 42.50 --merchant "Name"${sub === 'log' ? ' [--note "what"] [--approved-by who]' : ''}`); return 2; }
    const v = verdict(d, amount, o.merchant, today);
    if (sub === 'check') {
      if (o.json) console.log(JSON.stringify({ amount: (amount / 100).toFixed(2), currency: cur, merchant: o.merchant, ...v, spent_this_month: (v.spent_this_month / 100).toFixed(2), remaining_this_month: v.remaining_this_month === null ? null : (v.remaining_this_month / 100).toFixed(2) }, null, 2));
      else if (v.within) console.log(`Within limits: ${money(amount, cur)} at ${o.merchant}. This month so far ${money(v.spent_this_month, cur)}. The charge still needs your yes.`);
      else console.log(`Over limits: ${money(amount, cur)} at ${o.merchant}.\n${v.reasons.map((r) => `  - ${r}`).join('\n')}`);
      return v.within ? 0 : 1;
    }
    d.entries.push({ date: today, merchant: o.merchant, amount: (amount / 100).toFixed(2), note: o.note || '', approved_by: o['approved-by'] || '', within_limits: v.within });
    writeFileSync(file, JSON.stringify(d, null, 2) + '\n');
    console.log(`Logged ${money(amount, cur)} at ${o.merchant}${v.within ? '' : ' (over limits when logged: ' + v.reasons.join('; ') + ')'}. This month: ${money(monthTotal(d, today.slice(0, 7)), cur)}.`);
    return 0;
  }

  if (sub === 'status') {
    const month = o.month || today.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) { console.error('Error: --month is YYYY-MM.'); return 2; }
    const rows = d.entries.filter((e) => (e.date || '').startsWith(month));
    const spent = monthTotal(d, month), cap = toMinor(d.limits.per_month);
    if (o.json) { console.log(JSON.stringify({ month, currency: cur, spent: (spent / 100).toFixed(2), limit: d.limits.per_month, entries: rows }, null, 2)); return 0; }
    console.log(`${month}: ${money(spent, cur)} of ${money(cap ?? 0, cur)} (${rows.length} purchase${rows.length === 1 ? '' : 's'}). Per-purchase limit ${money(toMinor(d.limits.per_purchase) ?? 0, cur)}.`);
    for (const e of rows) console.log(`  ${e.date}  ${String(e.amount).padStart(9)}  ${e.merchant}${e.note ? `: ${e.note}` : ''}${e.within_limits === false ? '  [over limits]' : ''}`);
    return 0;
  }

  console.error(`Unknown spend command "${sub}". Use: init | check | log | status | path`);
  return 2;
}
