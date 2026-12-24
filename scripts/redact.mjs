#!/usr/bin/env node
// Redaction before anything is sent to a model. Names, parties, amounts and
// identifiers are swapped for placeholders on this machine; the map that turns
// them back stays in a separate local file and is never part of what is sent.
// When the answer comes back, the same map restores the real values.
//
//   node scripts/redact.mjs redact  --in papers.md --out papers.redacted.md --map papers.map.json --names "Halden Wind Ltd,Kestrel Ridge"
//   node scripts/redact.mjs restore --in answer.md --out answer.restored.md --map papers.map.json
//   node scripts/redact.mjs --selftest
//
// --names        comma-separated names to hide (people, companies, projects, places)
// --names-file   the same, one per line
// --force        overwrite an existing --out or --map (refused otherwise)
//
// What it finds without being told: email addresses, phone numbers, mainland
// resident ID numbers, unified social credit codes, long account or card numbers,
// and money amounts in the common English and Chinese forms. What it cannot find
// without --names: who the parties are. A pattern can miss; read the redacted file
// before you send it. No dependencies, no network.
import { readFileSync, writeFileSync, existsSync, chmodSync } from 'node:fs';

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Order matters: longer and more specific patterns first, so an ID number is not
// taken for a phone number or an amount.
const PATTERNS = [
  ['EMAIL', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g],
  ['ID', /(?<![0-9A-Za-z])\d{17}[\dXx](?![0-9A-Za-z])/g],
  ['ORGCODE', /(?<![0-9A-Za-z])[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}(?![0-9A-Za-z])/g],
  ['ACCOUNT', /(?<![0-9A-Za-z])\d{13,19}(?![0-9A-Za-z])/g],
  ['AMOUNT', /(?:USD|US\$|HKD|HK\$|SGD|EUR|GBP|RMB|CNY|人民币|港币|美元|欧元|英镑|[$£€¥])\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:million|billion|thousand|bn|m|k|万亿|亿|万|千))?(?:元)?/gi],
  ['AMOUNT', /\d[\d,]*(?:\.\d+)?\s?(?:万亿元|亿元|万元|元整|元|美元|港元|欧元|英镑)/g],
  ['PHONE', /(?<![0-9A-Za-z])(?:\+\d{1,3}[\s-]?)?(?:1[3-9]\d{9}|\(?\d{2,4}\)?[\s-]\d{3,4}[\s-]\d{3,4})(?![0-9A-Za-z])/g],
];

export function redact(text, { names = [] } = {}) {
  const map = {};          // placeholder -> original
  const seen = new Map();  // kind + original -> placeholder
  const counts = {};
  const hold = (kind, original) => {
    const k = kind + '\u0000' + original;
    if (seen.has(k)) return seen.get(k);
    counts[kind] = (counts[kind] || 0) + 1;
    const ph = `[[${kind}_${counts[kind]}]]`;
    seen.set(k, ph); map[ph] = original;
    return ph;
  };
  let out = String(text);
  // Named parties first, longest first, so "Halden Wind Ltd" wins over "Halden".
  const list = [...new Set(names.map((n) => String(n).trim()).filter((n) => n.length > 1))].sort((a, b) => b.length - a.length);
  for (const n of list) out = out.replace(new RegExp(escapeRe(n), 'g'), () => hold('PARTY', n));
  for (const [kind, re] of PATTERNS) {
    // Never rewrite inside a placeholder already placed.
    out = out.split(/(\[\[[A-Z]+_\d+\]\])/).map((part, i) => (i % 2 ? part : part.replace(re, (m) => hold(kind, m)))).join('');
  }
  return { text: out, map, counts };
}

export function restore(text, map) {
  const unknown = new Set();
  const out = String(text).replace(/\[\[[A-Z]+_\d+\]\]/g, (ph) => {
    if (Object.prototype.hasOwnProperty.call(map, ph)) return map[ph];
    unknown.add(ph); return ph;
  });
  const unused = Object.keys(map).filter((ph) => !String(text).includes(ph));
  return { text: out, unknown: [...unknown], unused };
}

function selftest() {
  const src = 'Halden Wind Ltd (email legal@halden.example, tel +44 20 7946 0958) owes Kestrel Ridge USD 4,250,000 and RMB 3.2 million; 张伟 身份证 11010519491231002X，手机 13800138000，合同价 人民币1,200万元，账号 6222020200112233445。';
  const { text, map, counts } = redact(src, { names: ['Halden Wind Ltd', 'Kestrel Ridge', '张伟', 'Halden'] });
  const back = restore(text, map);
  const twice = redact('pay USD 100 then USD 100 again', {});
  const ok = [
    !/halden|Kestrel|张伟|legal@|7946|4,250,000|3\.2 million|11010519491231002X|13800138000|6222020200112233445|1,200万元/i.test(text),
    back.text === src && back.unknown.length === 0,
    counts.PARTY === 3 && counts.EMAIL === 1 && counts.ID === 1,
    (twice.text.match(/\[\[AMOUNT_1\]\]/g) || []).length === 2 && Object.keys(twice.map).length === 1,
    restore('see [[PARTY_9]]', map).unknown[0] === '[[PARTY_9]]',
    restore('nothing here', map).unused.length === Object.keys(map).length,
    redact('Clause 20.1 and Sub-Clause 8.4', {}).text === 'Clause 20.1 and Sub-Clause 8.4',
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`redact selftest failed at check ${bad + 1}\n${text}`); process.exit(1); }
  console.log(`redact selftest: ${ok.length} checks passed`);
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) return selftest();
  const cmd = argv[0];
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  const force = argv.includes('--force');
  const need = (n) => { const v = arg(n); if (!v) { console.error(`--${n} is required.`); process.exit(2); } return v; };
  const guard = (f) => { if (existsSync(f) && !force) { console.error(`${f} already exists. Pass --force to overwrite it.`); process.exit(2); } };
  if (cmd === 'redact') {
    const inp = need('in'); const out = need('out'); const mapFile = need('map');
    guard(out); guard(mapFile);
    const names = [...arg('names').split(','), ...(arg('names-file') ? readFileSync(arg('names-file'), 'utf8').split(/\r?\n/) : [])];
    const r = redact(readFileSync(inp, 'utf8'), { names });
    writeFileSync(out, r.text);
    writeFileSync(mapFile, JSON.stringify({ note: 'Keep this file on your machine. It turns the placeholders back into the real values.', map: r.map }, null, 2) + '\n');
    try { chmodSync(mapFile, 0o600); } catch { /* not every filesystem has modes */ }
    const total = Object.values(r.counts).reduce((a, b) => a + b, 0);
    console.log(`Hid ${total} value(s): ${Object.entries(r.counts).map(([k, v]) => `${v} ${k.toLowerCase()}`).join(', ') || 'none found'}.`);
    if (!r.counts.PARTY) console.log('No party names were given (--names), so names in the text are still there.');
    console.log(`Read ${out} before you send it. The map is in ${mapFile}; do not send that.`);
  } else if (cmd === 'restore') {
    const inp = need('in'); const out = need('out'); const mapFile = need('map');
    guard(out);
    const map = JSON.parse(readFileSync(mapFile, 'utf8')).map || {};
    const r = restore(readFileSync(inp, 'utf8'), map);
    writeFileSync(out, r.text);
    console.log(`Restored ${Object.keys(map).length - r.unused.length} of ${Object.keys(map).length} placeholder(s) into ${out}.`);
    if (r.unknown.length) console.log(`Not in the map, left as they are: ${r.unknown.join(', ')}. The model may have invented or altered them.`);
  } else {
    console.error('Usage: redact.mjs redact|restore --in <file> --out <file> --map <file> [--names "A,B"] [--names-file f] [--force]   or   --selftest');
    process.exit(2);
  }
}

if (process.argv[1] && process.argv[1].endsWith('redact.mjs')) main();
