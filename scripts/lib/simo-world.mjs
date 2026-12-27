// Simo's world (docs/SIMO-WORLD.md): the small checks and records behind her newer
// pages and commands. Every function here is pure and imports nothing, so a page can
// carry this file as it is and run the same code as the command line.
//
// Nothing here reads the law or gives advice. The checks do sums, compare dates and
// look for a missing name; a clean result means only that these checks found nothing.

// ── Shared ──────────────────────────────────────────────────────────────────
export const clean = (s) => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/\u3000/g, ' ');
export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const near = (a, b, tol = 0.011) => Math.abs(a - b) <= tol;
export const fmt = (n) => round2(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Keys in order, so that two programs sign and check the same bytes.
export const canonical = (v) => v === null || typeof v !== 'object' ? JSON.stringify(v)
  : Array.isArray(v) ? `[${v.map(canonical).join(',')}]`
    : `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;
// A short id from text (FNV-1a). It names a record; it protects nothing.
export const shortId = (s) => { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };

const MONTH_NAMES = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
// Every date written in a line, as days since 1970, in the order written.
export function datesIn(line) {
  const out = []; const s = String(line);
  const push = (y, m, d, i, len) => { const t = Date.UTC(y, m - 1, d); const back = new Date(t); if (m >= 1 && m <= 12 && d >= 1 && d <= 31 && back.getUTCDate() === d) out.push({ i, len, day: t / 86400000, text: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` }); };
  for (const m of s.matchAll(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/g)) push(+m[1], +m[2], +m[3], m.index, m[0].length);
  for (const m of s.matchAll(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g)) push(+m[1], +m[2], +m[3], m.index, m[0].length);
  for (const m of s.matchAll(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})/g)) { const k = MONTH_NAMES.findIndex((x) => x.startsWith(m[2].toLowerCase().slice(0, 3))); if (k >= 0) push(+m[3], k + 1, +m[1], m.index, m[0].length); }
  for (const m of s.matchAll(/([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,\s*(\d{4})/g)) { const k = MONTH_NAMES.findIndex((x) => x.startsWith(m[1].toLowerCase().slice(0, 3))); if (k >= 0) push(+m[3], k + 1, +m[2], m.index, m[0].length); }
  return out.sort((a, b) => a.i - b.i);
}

// ── The pause: what an agent shows before it pays, signs, sends or deletes ──────
export const PAUSE_SCHEMA = 'simo/pause/1';
export const PAUSE_KINDS = ['pay', 'sign', 'send', 'publish', 'delete', 'other'];
export const UNDO = ['yes', 'no', 'unknown'];
export function pauseRecord(input, now = new Date()) {
  const s = (k, max) => clean(input[k]).trim().slice(0, max);
  const kind = PAUSE_KINDS.includes(input.kind) ? input.kind : 'other';
  const what = s('what', 300); if (!what) throw new Error('A pause needs "what": one line saying what is about to happen.');
  const undo = UNDO.includes(input.undo) ? input.undo : 'unknown';
  let amount = null;
  if (input.amount !== undefined && input.amount !== null && input.amount !== '') { amount = Number(String(input.amount).replace(/,/g, '')); if (!Number.isFinite(amount) || amount < 0) throw new Error('The amount is not a number.'); }
  if (kind === 'pay' && amount === null) throw new Error('A payment needs an amount.');
  const rec = { schema: PAUSE_SCHEMA, kind, what, to: s('to', 200), amount, currency: s('currency', 8).toUpperCase(), undo, agent: s('agent', 80), asked_at: now.toISOString(), status: 'waiting', decided_by: '', decided_at: '' };
  return { id: shortId(canonical(rec)), ...rec };
}
export function pauseDecide(rec, yes, who, now = new Date()) {
  if (!rec || rec.schema !== PAUSE_SCHEMA) throw new Error('That is not a pause record.');
  if (rec.status !== 'waiting') throw new Error(`This pause was already ${rec.status}.`);
  const by = clean(who).trim().slice(0, 80); if (!by) throw new Error('A decision needs the name of the person who made it.');
  return { ...rec, status: yes ? 'approved' : 'refused', decided_by: by, decided_at: now.toISOString() };
}
// The four questions, in the order the card always shows them.
export function pauseLines(rec) {
  const verb = { pay: 'Pay', sign: 'Sign', send: 'Send', publish: 'Publish', delete: 'Delete', other: 'Do' }[rec.kind];
  return [
    ['What', `${verb}: ${rec.what}`],
    ['To whom', rec.to || 'not said'],
    ['How much', rec.amount === null ? 'no money moves' : `${rec.currency ? rec.currency + ' ' : ''}${fmt(rec.amount)}`],
    ['Can it be undone', { yes: 'yes', no: 'no', unknown: 'not known; treat it as no' }[rec.undo]],
  ];
}
// What the oversight page shows from a log: one record per line, the last word on each id wins.
export function pauseLog(text) {
  const byId = new Map(); let bad = 0;
  for (const line of clean(text).split('\n')) {
    if (!line.trim()) continue;
    try { const r = JSON.parse(line); if (r && r.schema === PAUSE_SCHEMA && r.id) byId.set(r.id, r); else bad++; } catch { bad++; }
  }
  const all = [...byId.values()].sort((a, b) => String(b.asked_at).localeCompare(String(a.asked_at)));
  return { waiting: all.filter((r) => r.status === 'waiting'), approved: all.filter((r) => r.status === 'approved'), refused: all.filter((r) => r.status === 'refused'), unread: bad };
}

// ── Papers: an invoice, a payslip, a lease, a bill ──────────────────────────────
const AMOUNT = /(?:[¥$£€]|RMB|CNY|USD|GBP|EUR|HKD)?\s*(\(?-?\d{1,3}(?:,\d{3})+(?:\.\d+)?\)?|\(?-?\d+(?:\.\d+)?\)?)\s*(?:元|yuan)?\s*$/i;
const num = (s) => { const t = String(s).replace(/,/g, ''); return /^\(.*\)$/.test(t) ? -Number(t.slice(1, -1)) : Number(t); };
// Lines that end in a sum of money, with the words in front of it.
export function moneyRows(text) {
  return clean(text).split('\n').map((raw, i) => {
    let line = raw.replace(/\|/g, ' ').trim();
    for (const d of datesIn(line)) line = line.slice(0, d.i) + ' '.repeat(d.len) + line.slice(d.i + d.len);   // a date is not a sum of money
    line = line.trimEnd(); const m = line.match(AMOUNT);
    if (!m || !/[A-Za-z\u4e00-\u9fff]/.test(line.slice(0, m.index))) return null;
    return { line: i + 1, label: line.slice(0, m.index).replace(/[:：.\s]+$/, '').trim(), amount: num(m[1]), raw: line };
  }).filter(Boolean);
}
const find = (rows, re, not) => rows.find((r) => re.test(r.label) && !(not && not.test(r.label)));
const TOTALISH = /total|subtotal|sub-total|net|gross|balance|amount due|vat|tax|deposit|paid|owe|合计|小计|总计|税|应付|实发|应发/i;
function lineSums(rows, out) {
  for (const r of rows) {
    const m = r.label.match(/(\d+(?:\.\d+)?)\s*(?:x|×|\*|@)\s*(?:[¥$£€]\s*)?(\d[\d,]*(?:\.\d+)?)/i);
    if (m && !near(num(m[1]) * num(m[2]), r.amount)) out.push({ line: r.line, rule: 'line', message: `${m[1]} × ${m[2]} is ${fmt(num(m[1]) * num(m[2]))}, but the line says ${fmt(r.amount)}.` });
  }
}
function sumTo(rows, items, target, name, out) {
  if (!target || !items.length) return;
  const sum = round2(items.reduce((a, r) => a + r.amount, 0));
  if (!near(sum, target.amount)) out.push({ line: target.line, rule: 'sum', message: `The ${items.length} lines above add up to ${fmt(sum)}, but the ${name} says ${fmt(target.amount)}: ${fmt(Math.abs(sum - target.amount))} apart.` });
}
function duplicates(items, out) {
  const seen = new Map();
  for (const r of items) { const k = r.label.toLowerCase().replace(/\s+/g, ' ') + '|' + r.amount; if (seen.has(k)) out.push({ line: r.line, rule: 'twice', message: `This line is the same as line ${seen.get(k)}: "${r.label}" for ${fmt(r.amount)}. Charged twice, or two of them?` }); else seen.set(k, r.line); }
}
function dateOrder(text, firstRe, secondRe, message, out) {
  const lines = clean(text).split('\n'); let a = null, b = null;
  lines.forEach((l, i) => { const d = datesIn(l); if (!d.length) return; if (!a && firstRe.test(l)) a = { ...d[0], line: i + 1 }; if (!b && secondRe.test(l) && !(a && a.line === i + 1 && d.length < 2)) b = { ...(a && a.line === i + 1 ? d[1] : d[0]), line: i + 1 }; });
  if (a && b && b.day < a.day) out.push({ line: b.line, rule: 'dates', message: message(a.text, b.text) });
  return { a, b };
}
export const PAPERS = {
  invoice: 'An invoice: each line multiplied out, the lines added up, the tax worked out, and the due date after the invoice date.',
  payslip: 'A payslip: the deductions added up, and gross pay less deductions compared with net pay.',
  lease: 'A lease: the end after the start, a year of rent compared with twelve months, and the deposit compared with the months it is said to be.',
  bill: 'A bill, such as one from a clinic: each line multiplied out, lines charged twice, the lines added up, and what was paid plus what is owed compared with the total.',
};
export function paperCheck(kind, input) {
  if (!PAPERS[kind]) throw new Error(`No paper called ${kind}. There are: ${Object.keys(PAPERS).join(', ')}.`);
  const text = clean(input), rows = moneyRows(text), out = [], looked = [];
  if (kind === 'invoice' || kind === 'bill') {
    lineSums(rows, out); looked.push('line arithmetic');
    const sub = find(rows, /subtotal|sub-total|小计|net (?:amount|total)/i), tax = find(rows, /\b(?:vat|tax|gst)\b|增值税|税额/i), total = find(rows, /total|合计|总计|amount due/i, /subtotal|sub-total|小计|net|tax|vat/i);
    const first = sub || total; const items = rows.filter((r) => first && r.line < first.line && !TOTALISH.test(r.label));
    sumTo(rows, items, first, sub ? 'subtotal' : 'total', out); if (first) looked.push('the sum of the lines');
    if (kind === 'bill') { duplicates(items, out); looked.push('lines charged twice'); }
    const rate = tax && tax.label.match(/(\d+(?:\.\d+)?)\s*%/);
    if (sub && tax && rate) { const want = round2(sub.amount * num(rate[1]) / 100); looked.push('the tax'); if (!near(want, tax.amount)) out.push({ line: tax.line, rule: 'tax', message: `${rate[1]}% of ${fmt(sub.amount)} is ${fmt(want)}, but the tax line says ${fmt(tax.amount)}.` }); }
    if (sub && tax && total) { looked.push('subtotal plus tax'); if (!near(sub.amount + tax.amount, total.amount)) out.push({ line: total.line, rule: 'total', message: `${fmt(sub.amount)} plus ${fmt(tax.amount)} is ${fmt(sub.amount + tax.amount)}, but the total says ${fmt(total.amount)}.` }); }
    if (kind === 'invoice') { const d = dateOrder(text, /invoice date|date of invoice|issued|开票日期/i, /due|payment date|付款日期|到期/i, (a, b) => `The due date ${b} is before the invoice date ${a}.`, out); if (d.a && d.b) looked.push('the two dates'); }
    if (kind === 'bill') {
      const paid = find(rows, /paid|insurance|covered|已付|报销/i), owe = find(rows, /you owe|balance|amount due|自付|应付/i, /total/i);
      if (total && paid && owe) { looked.push('paid plus owed'); if (!near(paid.amount + owe.amount, total.amount)) out.push({ line: owe.line, rule: 'balance', message: `${fmt(paid.amount)} paid plus ${fmt(owe.amount)} owed is ${fmt(paid.amount + owe.amount)}, but the total says ${fmt(total.amount)}.` }); }
    }
  } else if (kind === 'payslip') {
    const gross = find(rows, /gross|应发/i), net = find(rows, /net pay|take.?home|net amount|实发/i), td = find(rows, /total deductions|扣款合计|deductions total/i);
    const stop = td || net; const items = rows.filter((r) => gross && stop && r.line > gross.line && r.line < stop.line && !TOTALISH.test(r.label.replace(/income tax|tax/i, '')));
    if (td) { sumTo(rows, items, td, 'total of deductions', out); looked.push('the deductions added up'); }
    const less = td ? td.amount : items.length ? round2(items.reduce((a, r) => a + r.amount, 0)) : null;
    if (gross && net && less !== null) { looked.push('gross less deductions'); if (!near(gross.amount - less, net.amount)) out.push({ line: net.line, rule: 'net', message: `${fmt(gross.amount)} less ${fmt(less)} is ${fmt(gross.amount - less)}, but net pay says ${fmt(net.amount)}.` }); }
  } else if (kind === 'lease') {
    const d = dateOrder(text, /commenc|start|begin|from|起/i, /expir|end|terminat|until|to\b|止|至/i, (a, b) => `The lease ends on ${b}, before it starts on ${a}.`, out); if (d.a && d.b) looked.push('start and end');
    const month = find(rows, /month|每月|月租/i, /deposit|押金|year|annual/i), year = find(rows, /year|annual|per annum|年租/i, /deposit|押金/i), dep = find(rows, /deposit|押金/i);
    if (month && year) { looked.push('twelve months against a year'); if (!near(month.amount * 12, year.amount)) out.push({ line: year.line, rule: 'year', message: `Twelve months at ${fmt(month.amount)} is ${fmt(month.amount * 12)}, but the yearly rent says ${fmt(year.amount)}.` }); }
    const n = dep && dep.label.match(/(\d+|one|two|three|four|six)\s*(?:\(\d+\)\s*)?months?|(\d+)\s*个月/i);
    if (month && dep && n) { const k = { one: 1, two: 2, three: 3, four: 4, six: 6 }[String(n[1] || '').toLowerCase()] || Number(n[1] || n[2]); looked.push('the deposit'); if (!near(month.amount * k, dep.amount)) out.push({ line: dep.line, rule: 'deposit', message: `${k} months at ${fmt(month.amount)} is ${fmt(month.amount * k)}, but the deposit says ${fmt(dep.amount)}.` }); }
  }
  return { kind, findings: out.sort((a, b) => a.line - b.line), looked, rows: rows.length };
}

// ── Minutes: an action with no owner or no date ────────────────────────────────
const WHEN = /\b(?:by|before|due|until)\b[^.]{0,30}\b(?:mon|tue|wed|thu|fri|sat|sun|today|tomorrow|eod|week|month|quarter|q[1-4]|\d)|\b(?:monday|tuesday|wednesday|thursday|friday)\b|\d+\s*月\s*\d+\s*日|[本下]周|月底|之前|前完成/i;
const WHO = /@[\w-]+|\b(?:owner|assignee|who)\s*[:：]\s*\S|\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\s+(?:to|will|owns)\b|\(\s*[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\s*[,)]|[—–-]\s*[A-Z][a-z]+\s*$|负责|由.{1,8}(?:完成|跟进|处理)/;
export function minutesCheck(input) {
  const lines = clean(input).split('\n'); let inActions = false; const actions = [], out = [];
  lines.forEach((raw, i) => {
    const l = raw.trim();
    if (/^(?:#{1,6}\s*|\*\*)?.{0,40}$/.test(l) && /^(?:#{1,6}\s+|\*\*).+/.test(l)) { inActions = /action|next step|to.?do|follow.?up|行动|待办|后续/i.test(l); return; }
    const bullet = /^(?:[-*•]|\d+[.)])\s+/.test(l), box = /^[-*]\s*\[[ xX]\]/.test(l), tagged = /^(?:[-*•]\s*)?(?:action|todo|ai)\s*[:：]/i.test(l);
    if ((inActions && bullet) || box || tagged) actions.push({ line: i + 1, text: l.replace(/^(?:[-*•]|\d+[.)])\s*(?:\[[ xX]\]\s*)?/, '') });
  });
  for (const a of actions) {
    const who = WHO.test(a.text), when = WHEN.test(a.text) || datesIn(a.text).length > 0;
    if (!who) out.push({ line: a.line, rule: 'owner', message: `No one is named for: "${a.text.slice(0, 90)}"` });
    if (!when) out.push({ line: a.line, rule: 'date', message: `No date is given for: "${a.text.slice(0, 90)}"` });
  }
  return { actions: actions.length, findings: out };
}

// ── Two versions: the three changes that matter most ──────────────────────────
const pieces = (t) => clean(t).split(/\n+|(?<=[。；！？])|(?<=[.;!?])\s+/).map((s) => s.replace(/^[#>*\-\s]+/, '').trim()).filter((s) => s.length > 3);
const toks = (s) => s.toLowerCase().match(/[a-z]+(?:'[a-z]+)?|\d[\d,.]*|[\u4e00-\u9fff]/g) || [];
const NEG = /\b(?:not|no|never|unless|except|without|neither|nor|only|shall not|may not)\b|不|未|无|非|除非|仅|不得/gi;
const figs = (s) => (s.match(/\d[\d,]*(?:\.\d+)?%?/g) || []).join(' ');
export function diffThree(a, b) {
  const A = pieces(a), B = pieces(b), inB = new Set(B), inA = new Set(A);
  const gone = A.filter((s) => !inB.has(s)), came = B.filter((s) => !inA.has(s)); const used = new Set(), changes = [];
  for (const g of gone) {
    const tg = new Set(toks(g)); let best = -1, score = 0;
    came.forEach((c, i) => { if (used.has(i)) return; const tc = new Set(toks(c)); let n = 0; for (const t of tg) if (tc.has(t)) n++; const s = n / Math.max(1, Math.max(tg.size, tc.size)); if (s > score) { score = s; best = i; } });
    if (best >= 0 && score >= 0.5) { used.add(best); changes.push({ kind: 'changed', before: g, after: came[best] }); } else changes.push({ kind: 'removed', before: g, after: '' });
  }
  came.forEach((c, i) => { if (!used.has(i)) changes.push({ kind: 'added', before: '', after: c }); });
  for (const c of changes) {
    const why = []; let w = 0; const both = c.before + ' ' + c.after;
    if (figs(c.before) !== figs(c.after) && /\d/.test(both)) { w += 5; why.push('a figure'); }
    if ((c.before.match(NEG) || []).join('|').toLowerCase() !== (c.after.match(NEG) || []).join('|').toLowerCase()) { w += 4; why.push('a "not", "only" or "unless"'); }
    if (datesIn(c.before).map((d) => d.text).join() !== datesIn(c.after).map((d) => d.text).join()) { w += 3; why.push('a date'); }
    if (/\b(?:shall|must|may|will|liable|terminate|indemnif|warrant|pay)\b|应当|必须|可以|赔偿|终止|支付/i.test(both)) { w += 2; why.push('a duty or a right'); }
    if (c.kind !== 'changed') w += 1;
    c.weight = w + Math.min(1, both.length / 400); c.why = why.length ? why : ['wording'];
  }
  changes.sort((x, y) => y.weight - x.weight);
  return { total: changes.length, top: changes.slice(0, 3).map(({ weight, ...c }) => c) };
}

// ── The puzzle of the week, and the cup ───────────────────────────────────────
// ISO week number, so that everyone sees the same puzzle in the same week.
export function isoWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())); const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day); const y = d.getUTCFullYear();
  return { year: y, week: Math.ceil(((d - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7) };
}
export const puzzleFor = (puzzles, date) => { const w = isoWeek(date); return (w.year * 53 + w.week) % puzzles.length; };
// Marks one pupil's answers against the key: 'p01: b' on each line.
export function markAnswers(key, text) {
  const got = {}; for (const m of clean(text).matchAll(/^\s*(p\d+)\s*[:=.)\s]\s*([a-d])\b/gim)) got[m[1].toLowerCase()] = m[2].toLowerCase();
  const rows = key.map((k) => ({ id: k.id, answer: got[k.id] || '', right: got[k.id] === k.right, lesson: k.lesson }));
  return { right: rows.filter((r) => r.right).length, of: key.length, rows };
}

// ── Counts a person may choose to share: how many, never what ────────────────────
export function shareCounts(logText, year) {
  const counts = {}; let runs = 0;
  for (const line of clean(logText).split('\n')) {
    try { const r = JSON.parse(line); if (!r || !r.check || String(r.date || '').slice(0, 4) !== String(year)) continue; runs++; counts[r.check] = (counts[r.check] || 0) + (Number(r.findings) || 0); } catch { /* not a record */ }
  }
  return { schema: 'simo/counts/1', year: Number(year), runs, findings: counts };
}
