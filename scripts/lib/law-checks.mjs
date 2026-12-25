// Document checks a lawyer can verify by eye, with no model in them. Every function
// here is pure text in, findings out: no file access, no network, no imports. That
// is deliberate, because the same file is inlined into web/law-checker.html (a page
// that is not allowed to make a network request) and into the standalone tools.
//
// None of these states what the law is. They report what a document says and where
// it disagrees with itself. A clean report means the checks found nothing, not that
// the document is right.

// ---------- shared helpers ----------
export const tidy = (s) => String(s || '').replace(/\r\n?/g, '\n').replace(/\u3000/g, ' ')
  .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/％/g, '%');
export const lineOf = (text, index) => text.slice(0, index).split('\n').length;
export const hasCjk = (s) => /[\u4e00-\u9fff]/.test(s);

export function levenshtein(a, b) {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

// ---------- Chinese numerals ----------
const CN_DIG = { 零: 0, 〇: 0, 壹: 1, 贰: 2, 貳: 2, 叁: 3, 參: 3, 肆: 4, 伍: 5, 陆: 6, 陸: 6, 柒: 7, 捌: 8, 玖: 9, 一: 1, 二: 2, 两: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const CN_UNIT = { 拾: 10, 十: 10, 佰: 100, 百: 100, 仟: 1000, 千: 1000 };
// "壹佰贰拾叁万肆仟" -> 1234000. Returns null on a character it does not know.
export function parseCnInteger(s) {
  const str = String(s);
  // Digits read out one by one, as in a year: "二〇二六" is 2026.
  if (str.length > 1 && [...str].every((ch) => ch in CN_DIG)) return Number([...str].map((ch) => CN_DIG[ch]).join(''));
  let yi = 0, wan = 0, section = 0, num = 0, seen = false;
  for (const ch of String(s)) {
    if (ch in CN_DIG) { num = CN_DIG[ch]; seen = true; }
    else if (ch in CN_UNIT) { section += (num || 1) * CN_UNIT[ch]; num = 0; seen = true; }
    else if (ch === '万' || ch === '萬') { section += num; wan = section || 1; section = 0; num = 0; seen = true; }
    else if (ch === '亿' || ch === '億') { section += num; yi = (wan * 1e4 + section) || 1; wan = 0; section = 0; num = 0; seen = true; }
    else return null;
  }
  return seen ? yi * 1e8 + wan * 1e4 + section + num : null;
}

// ---------- 1. capital-form amounts against digits ----------
const CAP = '零〇壹贰貳叁參肆伍陆陸柒捌玖拾佰仟万萬亿億';
const CAP_RE = new RegExp(`[${CAP}]+[元圆圓](?:整|正|[${CAP}]角(?:[${CAP}]分)?(?:整|正)?|零?[${CAP}]分)?`, 'g');
// "壹佰万元整" -> 100000000 (in fen, so no floating point). null if unreadable.
export function parseCapitalAmount(s) {
  const m = /^(.+?)[元圆圓](.*)$/.exec(String(s));
  if (!m) return null;
  const whole = parseCnInteger(m[1]);
  if (whole === null) return null;
  const rest = m[2].replace(/[整正零]/g, '');
  const jiao = /(.)角/.exec(rest), fen = /(.)分/.exec(rest);
  const j = jiao ? CN_DIG[jiao[1]] : 0, f = fen ? CN_DIG[fen[1]] : 0;
  if (j === undefined || f === undefined) return null;
  return whole * 100 + j * 10 + f;
}
const DIGIT_RE = /(¥|￥|RMB|CNY|人民币|USD|US\$|HK\$|HKD|EUR|€|\$)?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?\s*(万元|亿元|元|圆)?/g;
export function checkAmounts(input) {
  const text = tidy(input).replace(/，/g, ',');
  const out = [];
  for (const m of text.matchAll(CAP_RE)) {
    if (!/[壹贰貳叁參肆伍陆陸柒捌玖拾佰仟]/.test(m[0])) continue;
    const item = { capital: m[0], line: lineOf(text, m.index), capitalFen: parseCapitalAmount(m[0]) };
    if (item.capitalFen === null) { out.push({ ...item, status: 'unreadable' }); continue; }
    // Look on the same line only: a sum on the next line belongs to something else.
    const ls = text.lastIndexOf('\n', m.index) + 1, le = text.indexOf('\n', m.index);
    const from = Math.max(ls, m.index - 60), to = Math.min(le < 0 ? text.length : le, m.index + m[0].length + 60);
    let best = null;
    for (const d of text.slice(from, to).matchAll(DIGIT_RE)) {
      const raw = d[2].replace(/,/g, '');
      // A bare short number is more likely a clause or page number than a sum of money.
      if (!d[1] && !d[4] && !d[3] && !d[2].includes(',') && raw.length < 4) continue;
      const at = from + d.index, end = at + d[0].length;
      const gap = end <= m.index ? m.index - end : at >= m.index + m[0].length ? at - (m.index + m[0].length) : -1;
      if (gap < 0) continue;
      const mult = d[4] === '万元' ? 1e4 : d[4] === '亿元' ? 1e8 : 1;
      const fen = Math.round(Number(raw + (d[3] || '')) * mult * 100);
      if (!best || gap < best.gap) best = { gap, digits: d[0].trim(), digitsFen: fen };
    }
    if (!best) out.push({ ...item, status: 'unpaired' });
    else out.push({ ...item, digits: best.digits, digitsFen: best.digitsFen, status: best.digitsFen === item.capitalFen ? 'match' : 'mismatch' });
  }
  return out;
}

// ---------- 2. facts in a text, and two language versions compared ----------
const MONTHS = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
const MON = Object.keys(MONTHS).join('|');
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const WORD_RE = new RegExp(`\\b(?:(${Object.keys(WORDS).join('|')})(?:[- ](one|two|three|four|five|six|seven|eight|nine))?|(one|two|three|four|five|six|seven|eight|nine) hundred(?: and (${Object.keys(WORDS).join('|')}))?)(?=\\s*(?:\\(\\d+\\)\\s*)?(?:calendar |working |business |clear )?(?:days?|weeks?|months?|years?|per ?cent|times|copies|counterparts|arbitrators?|instalments?|originals?|directors?|members?|meetings?|shareholders?|parties)\\b)`, 'gi');
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const numKey = (n) => String(Math.round(n * 1e6) / 1e6);
const HEAD_RE = /^[\s#>*_]*(?:(?:Clause|Article|Section)\s+(\d+(?:\.\d+)*)|第\s*([\d一二三四五六七八九十百零〇]+)\s*[条條]|(\d+(?:\.\d+)*)(?=[.、)）\s]))/i;

export function extractFacts(input) {
  let t = tidy(input);
  const dates = new Set(), numbers = new Set(), percents = new Set(), refs = new Set();
  const take = (re, fn) => { t = t.replace(re, (...a) => { fn(...a); return ' '; }); };
  // Clause numbers at the start of a line are structure, not content.
  t = t.split('\n').map((l) => l.replace(HEAD_RE, ' ')).join('\n');
  take(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]/g, (_, y, m, d) => dates.add(iso(y, m, d)));
  take(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (_, y, m, d) => dates.add(iso(y, +m, +d)));
  take(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:day of\\s+)?(${MON})\\.?,?\\s+(\\d{4})\\b`, 'gi'), (_, d, m, y) => dates.add(iso(y, MONTHS[m.toLowerCase()], d)));
  take(new RegExp(`\\b(${MON})\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, 'gi'), (_, m, d, y) => dates.add(iso(y, MONTHS[m.toLowerCase()], d)));
  take(/(?:Clauses?|Articles?|Sections?|Paragraphs?|Sub-?clauses?)\s+(\d+(?:\.\d+)*)/gi, (_, n) => refs.add(n));
  take(/第\s*(\d+(?:\.\d+)*|[一二三四五六七八九十百零〇]+)\s*[条條款]/g, (_, n) => refs.add(/\d/.test(n) ? n : String(parseCnInteger(n))));
  take(/百分之\s*(\d+(?:\.\d+)?|[一二两三四五六七八九十百零〇]+)/g, (_, n) => percents.add(numKey(/\d/.test(n) ? Number(n) : parseCnInteger(n))));
  take(/(\d+(?:\.\d+)?)\s*(?:%|per ?cent\b)/gi, (_, n) => percents.add(numKey(Number(n))));
  take(/(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?\s*(million|billion|thousand|万|萬|亿|億|千)?/gi, (_, n, dec, mult) => {
    const k = { million: 1e6, billion: 1e9, thousand: 1e3, 万: 1e4, 萬: 1e4, 亿: 1e8, 億: 1e8, 千: 1e3 }[(mult || '').toLowerCase()] || 1;
    numbers.add(numKey(Number(n.replace(/,/g, '') + (dec || '')) * k));
  });
  // Numbers written as words, where a unit follows: "thirty days", "三十日", "百分之十".
  // "one" and "一" on their own often mean "a" ("each week", "每一周"), so they are left out; "1" in digits still counts.
  take(WORD_RE, (_, a, b, h, r) => (!h && !b && a.toLowerCase() === 'one') || numbers.add(numKey(h ? WORDS[h.toLowerCase()] * 100 + (r ? WORDS[r.toLowerCase()] : 0) : WORDS[a.toLowerCase()] + (b ? WORDS[b.toLowerCase()] : 0))));
  take(/([一二两三四五六七八九十百千万零〇]+)(?=\s*(?:（\d+）|\(\d+\))?\s*个?(?:日|天|周|星期|月|年|倍|名|份|期|次|工作日|小时))/g, (_, n) => { const v = parseCnInteger(n); if (v !== null && n !== '一') numbers.add(numKey(v)); });
  const sorted = (s) => [...s].sort((a, b) => (isNaN(a) || isNaN(b) ? String(a).localeCompare(String(b)) : a - b));
  return { dates: sorted(dates), numbers: sorted(numbers), percents: sorted(percents), refs: sorted(refs) };
}

// Cut a text into clauses. A clause starts at a line that opens with a number.
export function splitClauses(input) {
  const out = []; let cur = null;
  for (const line of tidy(input).split('\n')) {
    // A heading ends the clause above it: what follows belongs to a new part of the paper.
    if (/^\s*#{1,6}\s/.test(line)) { cur = null; continue; }
    const m = HEAD_RE.exec(line);
    if (m && line.trim().length > 1) {
      const key = m[1] || m[3] || (/\d/.test(m[2]) ? m[2] : String(parseCnInteger(m[2])));
      cur = { key, text: line }; out.push(cur);
    } else if (cur) cur.text += '\n' + line;
    else if (line.trim()) { cur = { key: null, text: line }; out.push(cur); cur = null; }
  }
  return out;
}

// One file holding both languages: Chinese lines one side, the rest the other.
export function splitBilingual(input) {
  const en = [], zh = [];
  for (const line of tidy(input).split('\n')) {
    const cjk = (line.match(/[\u4e00-\u9fff]/g) || []).length, latin = (line.match(/[A-Za-z]/g) || []).length;
    if (!cjk && !latin) continue;
    (cjk * 2 >= latin ? zh : en).push(line);
  }
  return { en: en.join('\n'), zh: zh.join('\n') };
}

export function diffVersions(a, b) {
  const ca = splitClauses(a), cb = splitClauses(b);
  const ka = ca.filter((c) => c.key), kb = cb.filter((c) => c.key);
  const byKey = ka.length >= 2 && kb.length >= 2;
  const res = { aligned_by: byKey ? 'clause number' : 'paragraph order', clauses: { a: byKey ? ka.length : ca.length, b: byKey ? kb.length : cb.length }, only_in_a: [], only_in_b: [], differences: [] };
  let pairs = [];
  if (byKey) {
    const mb = new Map(kb.map((c) => [c.key, c]));
    const seen = new Set();
    for (const c of ka) { if (mb.has(c.key)) { pairs.push([c.key, c.text, mb.get(c.key).text]); seen.add(c.key); } else res.only_in_a.push(c.key); }
    for (const c of kb) if (!seen.has(c.key) && !ka.some((x) => x.key === c.key)) res.only_in_b.push(c.key);
  } else {
    const n = Math.min(ca.length, cb.length);
    for (let i = 0; i < n; i++) pairs.push([`paragraph ${i + 1}`, ca[i].text, cb[i].text]);
    // With unequal paragraph counts the pairing is unreliable, so compare the whole texts as well.
    if (ca.length !== cb.length) pairs = [['whole document', tidy(a), tidy(b)]];
  }
  for (const [clause, ta, tb] of pairs) {
    const fa = extractFacts(ta), fb = extractFacts(tb);
    for (const kind of ['dates', 'numbers', 'percents', 'refs']) {
      const onlyA = fa[kind].filter((x) => !fb[kind].includes(x)), onlyB = fb[kind].filter((x) => !fa[kind].includes(x));
      if (onlyA.length || onlyB.length) res.differences.push({ clause, kind, only_in_a: onlyA, only_in_b: onlyB });
    }
  }
  return res;
}

// ---------- 3. defined terms and cross-references ----------
const STOP = new Set(('The This That These Those It He She They We You If In On At By For From To Of And Or But As An A No Not Any All Each Either Neither Such Where When While Upon Unless Until Subject Notwithstanding Whereas Clause Clauses Article Articles Section Sections Schedule Schedules Annex Appendix Paragraph Part Exhibit ' +
  'January February March April May June July August September October November December Monday Tuesday Wednesday Thursday Friday Saturday Sunday English Chinese China Hong Kong PRC Mr Mrs Ms Dr Ltd Limited Co Company Inc').split(' '));
export function checkTerms(input) {
  const text = tidy(input);
  const defined = new Map();
  const add = (t, i) => { const k = t.trim(); if (!k || k.length > 60) return; if (!defined.has(k)) defined.set(k, []); defined.get(k).push(lineOf(text, i)); };
  for (const m of text.matchAll(/["“]([A-Z][^"”\n]{0,58})["”]\s+(?:means|shall mean|has the meaning|have the meaning|refers to|is defined|includes)\b/g)) add(m[1], m.index);
  for (const m of text.matchAll(/\(([^()\n]{0,120})\)/g)) {
    if (!/["“][A-Z]/.test(m[1]) || /\b(?:means|see)\b/.test(m[1])) continue;
    for (const q of m[1].matchAll(/["“]([A-Z][^"”]{0,58})["”]/g)) add(q[1], m.index);
  }
  for (const m of text.matchAll(/[“"「]([^”"」\n]{1,24})[”"」]\s*(?:是指|系指|指的是|指)/g)) add(m[1], m.index);
  for (const m of text.matchAll(/(?:以下简称|以下称|下称|简称)[为：:]?\s*[“"「]([^”"」\n]{1,24})[”"」]/g)) add(m[1], m.index);
  const count = (term) => {
    const re = hasCjk(term) ? new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g') : new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
    return (text.match(re) || []).length;
  };
  const res = { defined: [...defined.keys()], defined_twice: [], never_used: [], possibly_undefined: [], broken_references: [] };
  for (const [term, lines] of defined) {
    if (lines.length > 1) res.defined_twice.push({ term, lines });
    if (count(term) <= lines.length) res.never_used.push({ term, line: lines[0] });
  }
  // Capitalised words in mid-sentence that nothing defines. A guess, labelled as one.
  const seen = new Map(), openers = new Map();
  const lower = [...defined.keys()].map((d) => d.toLowerCase());
  for (const m of text.matchAll(/\b[A-Z][A-Za-z]+(?:\s+(?:of\s+)?[A-Z][A-Za-z]+){0,3}\b/g)) {
    const before = text.slice(Math.max(0, m.index - 3), m.index);
    const opens = m.index === 0 || /(^|\n)\s*$/.test(text.slice(Math.max(0, m.index - 12), m.index)) || /[.!?:;"“(]\s*$/.test(before) || /\d[.)]?\s*$/.test(before);
    const words = m[0].split(/\s+/);
    while (words.length && STOP.has(words[0])) words.shift();
    while (words.length && STOP.has(words[words.length - 1])) words.pop();
    const phrase = words.join(' ');
    if (!phrase || words.every((w) => STOP.has(w)) || /^[A-Z]+$/.test(phrase)) continue;
    const p = phrase.toLowerCase();
    if (lower.some((d) => d === p || d.includes(p) || p.includes(d) || d + 's' === p || d === p + 's')) continue;
    // The first word of a sentence is capitalised anyway, so one word there proves nothing.
    if (opens && words.length < 2) { openers.set(phrase, (openers.get(phrase) || 0) + 1); continue; }
    if (!seen.has(phrase)) seen.set(phrase, { count: 0, line: lineOf(text, m.index) });
    seen.get(phrase).count++;
  }
  for (const [term, v] of seen) v.count += openers.get(term) || 0;
  for (const [term, v] of seen) if (v.count >= 2) res.possibly_undefined.push({ term, uses: v.count, first_line: v.line });
  // Cross-references that point at a clause this document does not contain.
  const heads = new Set();
  const lines = text.split('\n');
  for (const l of lines) { const m = HEAD_RE.exec(l); if (m) heads.add(m[1] || m[3] || (/\d/.test(m[2]) ? m[2] : String(parseCnInteger(m[2])))); }
  if (heads.size) {
    const found = (n) => heads.has(n) || [...heads].some((h) => h.startsWith(n + '.'));
    lines.forEach((l, i) => {
      const body = l.replace(HEAD_RE, ' ');
      for (const m of body.matchAll(/(?:Clauses?|Articles?|Sections?|Sub-?clauses?)\s+(\d+(?:\.\d+)*)|第\s*(\d+(?:\.\d+)*|[一二三四五六七八九十百零〇]+)\s*[条條]/gi)) {
        const n = m[1] || (/\d/.test(m[2]) ? m[2] : String(parseCnInteger(m[2])));
        if (!found(n)) res.broken_references.push({ reference: m[0].trim(), line: i + 1 });
      }
    });
  }
  res.clauses_found = heads.size;
  return res;
}

// ---------- 4. unified social credit codes and party names ----------
const USCC_CHARS = '0123456789ABCDEFGHJKLMNPQRTUWXY';
const USCC_W = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28];
export function usccCheckChar(first17) {
  let sum = 0;
  for (let i = 0; i < 17; i++) { const v = USCC_CHARS.indexOf(first17[i]); if (v < 0) return null; sum += v * USCC_W[i]; }
  return USCC_CHARS[(31 - (sum % 31)) % 31];
}
export const usccValid = (code) => { const c = String(code).toUpperCase(); return /^[0-9A-HJ-NPQRTUWXY]{18}$/.test(c) && usccCheckChar(c.slice(0, 17)) === c[17]; };

const ID_W = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
export function residentIdValid(id) {
  const s = String(id).toUpperCase();
  if (!/^\d{17}[\dX]$/.test(s)) return false;
  const y = +s.slice(6, 10), m = +s.slice(10, 12), d = +s.slice(12, 14);
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  let sum = 0; for (let i = 0; i < 17; i++) sum += +s[i] * ID_W[i];
  return '10X98765432'[sum % 11] === s[17];
}

const ZH_CO = /[\u4e00-\u9fff（）()]{2,28}?(?:股份有限公司|有限责任公司|有限公司|（有限合伙）|\(有限合伙\)|律师事务所|集团)/g;
const EN_CO = /\b(?:[A-Z][A-Za-z&.'-]*,?[ \t]+){1,7}(?:Co\.,?\s*Ltd\.?|Company Limited|Limited|Ltd\.?|LLC|LLP|L\.L\.C\.|Inc\.?|Incorporated|Corporation|Corp\.?|PLC|plc|GmbH|Pte\.?\s*Ltd\.?|S\.A\.)(?![A-Za-z])/g;
const enKey = (s) => s.toLowerCase().replace(/\b(the|company limited|co\.?,? ltd\.?|limited|ltd\.?|llc|llp|inc\.?|incorporated|corporation|corp\.?|plc)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
export function checkEntities(input) {
  const text = tidy(input);
  const res = { codes: [], name_variants: [] };
  for (const m of text.matchAll(/(?<![0-9A-Za-z])[0-9A-HJ-NPQRTUWXYa-hj-npqrtuwxy]{18}(?![0-9A-Za-z])/g)) {
    const c = m[0].toUpperCase();
    if ((c.match(/\d/g) || []).length < 9) continue;
    if (residentIdValid(c)) continue; // a resident identity number, reported by the outbound check
    res.codes.push({ code: c, line: lineOf(text, m.index), valid: usccValid(c), expected_last: usccCheckChar(c.slice(0, 17)) });
  }
  // Chinese names: compare from the end, because the start of a match can carry words from the sentence.
  const zh = [...new Set([...text.matchAll(ZH_CO)].map((m) => m[0]))];
  const flagged = new Set();
  for (let i = 0; i < zh.length; i++) for (let j = i + 1; j < zh.length; j++) {
    const n = Math.min(zh[i].length, zh[j].length);
    if (n < 6) continue;
    const a = zh[i].slice(-n), b = zh[j].slice(-n);
    const d = levenshtein(a, b);
    if (d >= 1 && d <= 2 && !flagged.has(a + b)) { flagged.add(a + b); res.name_variants.push({ a, b, differs_by: d }); }
  }
  const en = new Map();
  for (const m of text.matchAll(EN_CO)) { const raw = m[0].replace(/\s+/g, ' ').replace(/^(?:The|This|And|Between|By|To|From|With|For|Of)\s+/i, ''); if (!en.has(raw)) en.set(raw, enKey(raw)); }
  const names = [...en.keys()];
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
    const a = en.get(names[i]), b = en.get(names[j]);
    if (!a || !b) continue;
    const d = levenshtein(a, b);
    if (d === 0 || (d <= 2 && Math.min(a.length, b.length) >= 8)) res.name_variants.push({ a: names[i], b: names[j], differs_by: d, note: d === 0 ? 'same name, written two ways' : undefined });
  }
  return res;
}

// ---------- 9. conflict check: is this name already on the list? ----------
export const nameKey = (s) => tidy(s).toLowerCase()
  .replace(/股份有限公司|有限责任公司|有限公司|集团|公司/g, '')
  .replace(/\b(the|company|co|ltd|limited|llc|llp|inc|incorporated|corp|corporation|plc|group|holdings?)\b/g, ' ')
  .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ').trim();
const grams = (s) => { const t = s.replace(/\s+/g, ''); const g = new Set(); for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2)); return g; };
export function nameScore(a, b) {
  const x = nameKey(a), y = nameKey(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (hasCjk(x) !== hasCjk(y)) return 0; // different scripts: only an alias can link them
  const ga = grams(x), gb = grams(y);
  let both = 0; for (const g of ga) if (gb.has(g)) both++;
  const dice = ga.size + gb.size ? (2 * both) / (ga.size + gb.size) : 0;
  const edit = 1 - levenshtein(x.replace(/\s+/g, ''), y.replace(/\s+/g, '')) / Math.max(x.length, y.length);
  const ta = new Set(x.split(' ')), tb = new Set(y.split(' '));
  let shared = 0; for (const w of ta) if (tb.has(w)) shared++;
  const token = hasCjk(x) ? 0 : shared / Math.max(ta.size, tb.size);
  return Math.round(Math.max(dice, edit, token) * 100) / 100;
}
// list: [{ name, aliases: [..], note }]. Returns hits at or above the threshold, best first.
export function conflictCheck(query, list, threshold = 0.8) {
  const hits = [];
  for (const e of list) {
    let best = { score: 0, via: '' };
    for (const n of [e.name, ...(e.aliases || [])]) { const s = nameScore(query, n); if (s > best.score) best = { score: s, via: n }; }
    if (best.score >= threshold) hits.push({ name: e.name, matched_on: best.via, score: best.score, note: e.note || '' });
  }
  return hits.sort((a, b) => b.score - a.score);
}

// ---------- 5 and 6. working days, deadlines and a calendar file ----------
const DAY = 86400000;
const toDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s)); if (!m) throw new Error(`Not a date (use YYYY-MM-DD): ${s}`); const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); if (d.getUTCMonth() !== +m[2] - 1) throw new Error(`No such date: ${s}`); return d; };
const fromDate = (d) => d.toISOString().slice(0, 10);
// calendar: { years: { "2026": { holidays: [...], workdays: [...] } } }. A year that is
// missing is counted on weekends alone, and the answer says so.
export function makeCalendar(data) {
  const holidays = new Set(), workdays = new Set(), years = new Set();
  for (const [y, v] of Object.entries((data && data.years) || {})) {
    if (!(v.holidays || []).length) continue;
    years.add(y); for (const d of v.holidays) holidays.add(d); for (const d of v.workdays || []) workdays.add(d);
  }
  const isWorking = (s) => { if (workdays.has(s)) return true; if (holidays.has(s)) return false; const w = toDate(s).getUTCDay(); return w !== 0 && w !== 6; };
  return { isWorking, has: (y) => years.has(String(y)), years: [...years] };
}
export function addPeriod(start, days, unit, cal, { roll = false } = {}) {
  let d = toDate(start); const touched = new Set([fromDate(d).slice(0, 4)]);
  if (unit === 'working') {
    let left = Math.abs(days); const step = days < 0 ? -DAY : DAY;
    while (left > 0) { d = new Date(d.getTime() + step); touched.add(fromDate(d).slice(0, 4)); if (cal.isWorking(fromDate(d))) left--; }
  } else {
    d = new Date(d.getTime() + days * DAY); touched.add(fromDate(d).slice(0, 4));
    if (roll) while (!cal.isWorking(fromDate(d))) { d = new Date(d.getTime() + DAY); touched.add(fromDate(d).slice(0, 4)); }
  }
  // The calendar matters only where a working day is being counted or looked for.
  const missing = unit === 'working' || roll ? [...touched].filter((y) => !cal.has(y)) : [];
  return { date: fromDate(d), warnings: missing.length ? [`No holiday calendar for ${missing.join(', ')}: counted on weekends only.`] : [] };
}
export function countWorking(from, to, cal) {
  let n = 0; const end = toDate(to).getTime();
  for (let d = toDate(from).getTime() + DAY; d <= end; d += DAY) if (cal.isWorking(fromDate(new Date(d)))) n++;
  return n;
}
// plan: { events: { name: date }, periods: [{ name, from, days, unit, roll, warn_days }] }
export function deadlines(plan, cal, today) {
  const out = [];
  for (const p of plan.periods || []) {
    const start = (plan.events || {})[p.from];
    if (!start) { out.push({ name: p.name, status: 'waiting', note: `no date yet for "${p.from}"` }); continue; }
    const unit = p.unit === 'working' ? 'working' : 'calendar';
    const r = addPeriod(start, p.days, unit, cal, { roll: !!p.roll });
    const warn = addPeriod(r.date, -(p.warn_days ?? 7), 'calendar', cal).date;
    const status = today > r.date ? 'passed' : today >= warn ? 'due soon' : 'open';
    out.push({ name: p.name, from: p.from, start, days: p.days, unit, due: r.date, warn_on: warn, status, warnings: r.warnings });
  }
  return out;
}
export function toIcs(items, stamp = '20260101T000000Z') {
  const esc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//pm-claude-skills//deadlines//EN'];
  items.filter((i) => i.due).forEach((i, n) => {
    const next = fromDate(new Date(toDate(i.due).getTime() + DAY)).replace(/-/g, '');
    L.push('BEGIN:VEVENT', `UID:deadline-${n + 1}-${i.due}@pm-claude-skills`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${i.due.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${next}`,
      `SUMMARY:${esc(i.name)}`, `DESCRIPTION:${esc(`${i.days} ${i.unit} days from ${i.from} (${i.start}). Worked out from the periods you entered; check it against the contract.`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(i.name)}`, `TRIGGER:-P${Math.max(1, Math.round((toDate(i.due) - toDate(i.warn_on)) / DAY))}D`, 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}

// ---------- 7. does the translation use the agreed terms? ----------
// glossary: [{ en, zh }]. direction 'en>zh' checks a Chinese translation of an English source.
export function enforceGlossary(glossary, source, target, direction = 'en>zh') {
  const [from, to] = direction === 'zh>en' ? ['zh', 'en'] : ['en', 'zh'];
  const s = tidy(source), t = tidy(target);
  const n = (hay, term) => {
    const e = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return (hay.match(hasCjk(term) ? new RegExp(e, 'g') : new RegExp(`\\b${e}s?\\b`, 'gi')) || []).length;
  };
  const res = { checked: 0, followed: 0, departures: [], used_less_often: [] };
  for (const g of glossary) {
    if (!g[from] || !g[to]) continue;
    const inSource = n(s, g[from]);
    if (!inSource) continue;
    res.checked++;
    const inTarget = n(t, g[to]);
    if (inTarget >= inSource) res.followed++;
    else (inTarget ? res.used_less_often : res.departures).push({ term: g[from], expected: g[to], in_source: inSource, in_translation: inTarget });
  }
  return res;
}

// ---------- 10. personal information a paper appears to hold ----------
const luhn = (s) => { let sum = 0, alt = false; for (let i = s.length - 1; i >= 0; i--) { let d = +s[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } sum += d; alt = !alt; } return sum % 10 === 0; };
const mask = (s) => (s.length <= 5 ? s[0] + '***' : s.slice(0, 3) + '*'.repeat(Math.min(8, s.length - 5)) + s.slice(-2));
export function scanPersonal(input) {
  const text = tidy(input);
  const kinds = new Map();
  const hit = (type, v) => { if (!kinds.has(type)) kinds.set(type, new Set()); kinds.get(type).add(v); };
  for (const m of text.matchAll(/(?<![0-9A-Za-z])\d{17}[\dXx](?![0-9A-Za-z])/g)) if (residentIdValid(m[0])) hit('resident identity number', m[0]);
  for (const m of text.matchAll(/(?<![\d.])(?:\+?86[- ]?)?(1[3-9]\d{9})(?!\d)/g)) hit('mainland mobile number', m[1]);
  for (const m of text.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) hit('email address', m[0]);
  for (const m of text.matchAll(/(?<![0-9A-Za-z])(?:\d[ -]?){15,18}\d(?![0-9A-Za-z])/g)) { const d = m[0].replace(/[ -]/g, ''); if (d.length >= 16 && d.length <= 19 && !residentIdValid(d) && luhn(d)) hit('bank card number', d); }
  for (const m of text.matchAll(/(?<![0-9A-Za-z])(?:E[A-Z]?|G|D|S|P)\d{7,8}(?![0-9A-Za-z])/g)) hit('possible passport number', m[0]);
  const words = [];
  for (const w of ['身份证', '护照', '银行账号', '银行卡', '病历', '体检', '诊断', '工资', '薪酬', '家庭住址', '出生日期', 'passport', 'date of birth', 'medical', 'diagnosis', 'salary', 'home address', 'bank account']) if (text.toLowerCase().includes(w)) words.push(w);
  const found = [...kinds].map(([type, set]) => ({ type, count: set.size, examples: [...set].slice(0, 3).map(mask) }));
  return { found, total: found.reduce((a, f) => a + f.count, 0), words_that_suggest_more: words };
}

// ---------- reading a Word file without a library ----------
// bytes: Uint8Array of a .docx. inflateRaw: async (Uint8Array) => Uint8Array.
// Automatic clause numbering lives in the file's numbering part, not its text, so
// numbers Word generates do not appear in what this returns.
export async function docxText(bytes, inflateRaw) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let e = bytes.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Not a Word file this reader understands (no zip directory).');
  let p = v.getUint32(e + 16, true); const count = v.getUint16(e + 10, true);
  const dec = new TextDecoder();
  for (let i = 0; i < count; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nlen = v.getUint16(p + 28, true), xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true);
    const name = dec.decode(bytes.subarray(p + 46, p + 46 + nlen));
    if (name === 'word/document.xml') {
      const start = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
      const raw = bytes.subarray(start, start + size);
      const xml = dec.decode(method === 0 ? raw : await inflateRaw(raw));
      const paras = xml.split(/<w:p[ >]/).slice(1).map((para) => para
        .replace(/^[^<]*>/, '')
        .replace(/<w:tab\/>/g, '\t').replace(/<w:br\/>/g, '\n')
        .replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<[^>]+>/g, (_, t) => t || '')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'));
      return paras.join('\n');
    }
    p += 46 + nlen + xlen + clen;
  }
  throw new Error('This file has no word/document.xml: is it a .docx?');
}
