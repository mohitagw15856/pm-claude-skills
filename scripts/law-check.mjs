#!/usr/bin/env node
// Ten checks on legal papers that need no model, no key and no network. Each one
// reports what a document says and where it disagrees with itself; none of them
// states what the law is. Reads .md, .txt and .docx.
//
//   node scripts/law-check.mjs amounts   contract.docx          capital-form sums (大写) against the digits
//   node scripts/law-check.mjs bilingual en.md zh.md            numbers, dates and clauses that differ between versions
//   node scripts/law-check.mjs bilingual both.md                one file holding both languages
//   node scripts/law-check.mjs terms     contract.md            defined terms and cross-references
//   node scripts/law-check.mjs entities  contract.md            credit codes and party names written two ways
//   node scripts/law-check.mjs days --from 2027-01-28 --add 10 --unit working [--roll]
//   node scripts/law-check.mjs days --from 2027-01-28 --to 2027-02-20        working days between
//   node scripts/law-check.mjs deadlines plan.json [--today 2027-01-10] [--ics out.ics]
//   node scripts/law-check.mjs glossary  source.md translation.md [--glossary terms.csv] [--zh-en]
//   node scripts/law-check.mjs bundle    <folder> [--prefix C] [--out <folder>]
//   node scripts/law-check.mjs conflicts "New Party Ltd" --list parties.csv [--threshold 0.8]
//   node scripts/law-check.mjs outbound  paper.md [--ack]       personal information before a paper leaves
//   node scripts/law-check.mjs all       contract.docx          the four single-document checks together
//   node scripts/law-check.mjs --selftest
//
// --json prints the findings as JSON. --strict exits 1 when anything was found.
// On a terminal Simo, the mascot, sums up in one line; --quiet leaves her out.
// --log adds one line (the date, the check and the count, never the file) to
// ~/.pm-skills/simo-log.jsonl, which node scripts/simo.mjs report reads.
// outbound exits 1 when it finds something, unless --ack says a person has decided.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, basename, extname, resolve } from 'node:path';
import { inflateRawSync, deflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import * as L from './lib/law-checks.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const inflate = async (u8) => new Uint8Array(inflateRawSync(u8));
export async function readPaper(file) {
  if (extname(file).toLowerCase() === '.docx') return L.docxText(new Uint8Array(readFileSync(file)), inflate);
  return readFileSync(file, 'utf8');
}
export const loadCalendar = () => L.makeCalendar(JSON.parse(readFileSync(join(root, 'data', 'cn-holidays.json'), 'utf8')));
const money = (fen) => (fen / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 });

// A small csv reader: quoted fields, commas inside quotes, a byte-order mark.
export function csv(text) {
  const rows = []; let row = [], cell = '', q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}
export function loadGlossary(file) {
  if (!file) return JSON.parse(readFileSync(join(root, 'data', 'legal-glossary.json'), 'utf8')).terms;
  if (file.endsWith('.json')) { const j = JSON.parse(readFileSync(file, 'utf8')); return j.terms || j; }
  return csv(readFileSync(file, 'utf8')).slice(1).map((r) => ({ en: (r[0] || '').trim(), zh: (r[1] || '').trim() }));
}

// ---------- the hearing bundle index ----------
function pagesOf(file) {
  const ext = extname(file).toLowerCase();
  if (ext === '.pdf') { const n = (readFileSync(file, 'latin1').match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length; return { pages: Math.max(1, n), counted: n > 0 }; }
  if (ext === '.md' || ext === '.txt') return { pages: Math.max(1, Math.ceil(readFileSync(file, 'utf8').split('\n').length / 45)), counted: false };
  return { pages: Math.max(1, Math.ceil(statSync(file).size / 30000)), counted: false };
}
export function bundleIndex(dir, prefix = 'C') {
  const files = readdirSync(dir).filter((f) => !f.startsWith('.') && statSync(join(dir, f)).isFile() && !/^index\.(md|csv)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  let page = 1;
  return files.map((f, i) => {
    const { pages, counted } = pagesOf(join(dir, f));
    const date = (/(\d{4}-\d{2}-\d{2})/.exec(f) || [])[1] || '';
    const title = basename(f, extname(f)).replace(/^\d+[-_. ]*/, '').replace(/\d{4}-\d{2}-\d{2}[-_ ]*/, '').replace(/[-_]+/g, ' ').trim();
    const row = { exhibit: `${prefix}-${i + 1}`, title: title || f, date, file: f, pages, counted, from: page, to: page + pages - 1 };
    page += pages;
    return row;
  });
}
export function bundleMarkdown(rows) {
  const est = rows.some((r) => !r.counted);
  return ['# Index of documents 文件索引', '', '| Exhibit 证据编号 | Document 文件 | Date 日期 | Pages 页码 | File 文件名 |', '|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.exhibit} | ${r.title.replace(/\|/g, '/')} | ${r.date} | ${r.from} to ${r.to}${r.counted ? '' : ' (est.)'} | ${r.file.replace(/\|/g, '/')} |`), '',
    `${rows.length} documents, ${rows.length ? rows[rows.length - 1].to : 0} pages.${est ? ' Page counts marked (est.) are estimates from the file size or line count: paginate the final PDF before relying on them.' : ''}`, ''].join('\n');
}

// ---------- printing ----------
const P = {
  amounts(r) {
    if (!r.length) return 'No capital-form amounts found.';
    return r.map((a) => `line ${a.line}: ${a.capital} = ${a.capitalFen === null ? 'unreadable' : money(a.capitalFen)}` + (a.status === 'match' ? `  matches ${a.digits}` : a.status === 'mismatch' ? `  DOES NOT MATCH ${a.digits} (${money(a.digitsFen)})` : a.status === 'unpaired' ? '  no figure beside it on that line' : '  could not be read')).join('\n');
  },
  bilingual(r) {
    const o = [`Aligned by ${r.aligned_by}. First version: ${r.clauses.a} clauses. Second version: ${r.clauses.b}.`];
    if (r.only_in_a.length) o.push(`Clauses only in the first: ${r.only_in_a.join(', ')}`);
    if (r.only_in_b.length) o.push(`Clauses only in the second: ${r.only_in_b.join(', ')}`);
    for (const d of r.differences) o.push(`${d.clause}: ${d.kind} differ. Only in the first: ${d.only_in_a.join(', ') || 'none'}. Only in the second: ${d.only_in_b.join(', ') || 'none'}.`);
    if (o.length === 1) o.push('No differences in numbers, dates, percentages or cross-references.');
    return o.join('\n');
  },
  terms(r) {
    const o = [`${r.defined.length} defined terms, ${r.clauses_found} numbered clauses.`];
    for (const t of r.defined_twice) o.push(`Defined more than once: "${t.term}" (lines ${t.lines.join(', ')})`);
    for (const t of r.never_used) o.push(`Defined but not used again: "${t.term}" (line ${t.line})`);
    for (const t of r.possibly_undefined) o.push(`Possibly undefined: "${t.term}" (${t.uses} uses, first on line ${t.first_line})`);
    for (const t of r.broken_references) o.push(`Reference to a clause not in this document: ${t.reference} (line ${t.line})`);
    return o.join('\n');
  },
  entities(r) {
    const o = [];
    for (const c of r.codes) o.push(`line ${c.line}: ${c.code}  ${c.valid ? 'check character is right' : `CHECK CHARACTER IS WRONG (the first 17 characters call for ${c.expected_last})`}`);
    for (const v of r.name_variants) o.push(`Two spellings: "${v.a}" and "${v.b}"${v.note ? ` (${v.note})` : ''}`);
    return o.join('\n') || 'No credit codes and no party names written two ways.';
  },
  outbound(r) {
    if (!r.total && !r.words_that_suggest_more.length) return 'No personal information recognised. That is not proof there is none: names and addresses are not detected.';
    return [...r.found.map((f) => `${f.count} x ${f.type}: ${f.examples.join(', ')}`), r.words_that_suggest_more.length ? `Words that suggest more: ${r.words_that_suggest_more.join(', ')}` : '', 'Names and addresses are not detected. Whether this paper may go to the service you have in mind is for you and your firm to decide.'].filter(Boolean).join('\n');
  },
};

async function selftest() {
  const cal = loadCalendar();
  // A .docx built here, so the reader is tested on a real zip with a compressed entry.
  const xml = Buffer.from('<w:document><w:body><w:p w:rsidR="1"><w:r><w:t>合同价为人民币壹佰万元整</w:t></w:r><w:r><w:t xml:space="preserve">（¥1,000,000.00）</w:t></w:r></w:p><w:p><w:r><w:t>A &amp; B</w:t></w:r></w:p></w:body></w:document>');
  const data = deflateRawSync(xml), name = Buffer.from('word/document.xml');
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(xml.length, 22); local.writeUInt16LE(name.length, 26);
  const cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(8, 10); cd.writeUInt32LE(data.length, 20); cd.writeUInt32LE(xml.length, 24); cd.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + name.length, 12); end.writeUInt32LE(30 + name.length + data.length, 16);
  const docx = await L.docxText(new Uint8Array(Buffer.concat([local, name, data, cd, name, end])), inflate);
  const code17 = '91110108MA01ABCD5';
  const en = '1. Term\nThe Term is thirty (30) days from 1 March 2026.\n2. Price\nThe price is USD 1.5 million, payable within 14 days. Interest is 8% per annum.\n3. Notices\nNotice within twenty-eight days.';
  const zh = '第一条 期限\n期限为自2026年3月1日起三十（30）日。\n第二条 价款\n价款为150万美元，应于10日内支付。利息为年百分之八。\n第四条 其他\n二十八日内通知。';
  const d = L.diffVersions(en, zh);
  const t = L.checkTerms('1. Definitions\n"Works" means the works. "Site" means the place. (the "Contractor") and (the "Employer").\n2. Duties\nThe Contractor shall carry out the Works for the Employer and notify the Engineer. The Engineer may instruct under Clause 9.2. The Completion Date in clause 2 applies.');
  const ent = L.checkEntities(`北京华建工程有限公司（统一社会信用代码 ${code17}${L.usccCheckChar(code17) === '0' ? '1' : '0'}）与北京华健工程有限公司。Harbour Build Co., Ltd. and Harbour Build Company Limited.`);
  const dl = L.deadlines({ events: { event: '2026-09-01' }, periods: [{ name: 'Notice', from: 'event', days: 28 }, { name: 'Later', from: 'unknown', days: 5 }] }, cal, '2026-09-25');
  const am = L.checkAmounts('合同总价为人民币壹佰贰拾万元整（¥1,250,000.00）。\n预付款：人民币 300,000 元（大写：叁拾万元整）。\n违约金为伍万元整。');
  const personal = L.scanPersonal('身份证 11010519491231002X，手机 13800138000，a.b@example.com');
  const ok = [
    L.parseCnInteger('壹佰贰拾叁万肆仟伍佰陆拾柒') === 1234567 && L.parseCnInteger('壹亿零伍拾万') === 100500000 && L.parseCnInteger('二〇二六') === 2026,
    L.parseCapitalAmount('叁仟零伍元陆角柒分') === 300567 && L.parseCapitalAmount('壹佰万元整') === 100000000,
    am.map((a) => a.status).join() === 'mismatch,match,unpaired',
    docx.split('\n').length === 2 && L.checkAmounts(docx)[0].status === 'match' && docx.endsWith('A & B'),
    d.aligned_by === 'clause number' && d.only_in_a.join() === '3' && d.only_in_b.join() === '4',
    d.differences.length === 1 && d.differences[0].only_in_a.join() === '14' && d.differences[0].only_in_b.join() === '10',
    L.diffVersions(en, en).differences.length === 0,
    (() => { const s = L.splitBilingual('The price is 5.\n价款为五元。'); return s.en.includes('price') && s.zh.includes('价款'); })(),
    t.never_used.map((x) => x.term).join() === 'Site' && t.broken_references.length === 1 && t.possibly_undefined.some((x) => x.term === 'Engineer'),
    L.usccValid(code17 + L.usccCheckChar(code17)) && !L.usccValid(code17 + (L.usccCheckChar(code17) === '0' ? '1' : '0')),
    ent.codes.length === 1 && ent.codes[0].valid === false && ent.name_variants.length === 2,
    L.conflictCheck('Harbour Build Ltd', [{ name: 'Harbour Build Company Limited' }, { name: 'Other Co' }]).length === 1,
    L.conflictCheck('Beijing Huajian', [{ name: '北京华建工程有限公司', aliases: ['Beijing Huajian Engineering'] }], 0.6).length === 1 && L.nameScore('Beijing Huajian', '北京华建') === 0,
    // National Day 2026: 1 to 7 October off, Saturday 10 October worked.
    L.addPeriod('2026-09-30', 5, 'working', cal).date === '2026-10-13' && cal.isWorking('2026-10-10') && !cal.isWorking('2026-10-05'),
    // Spring Festival 2027: Sunday 31 January worked, 5 to 13 February off.
    L.addPeriod('2027-01-29', 1, 'working', cal).date === '2027-01-31' && L.countWorking('2027-02-04', '2027-02-14', cal) === 1,
    L.addPeriod('2028-01-03', 1, 'working', cal).warnings.length === 1 && L.addPeriod('2026-10-01', 0, 'calendar', cal, { roll: true }).date === '2026-10-08',
    dl[0].due === '2026-09-29' && dl[0].status === 'due soon' && dl[1].status === 'waiting' && L.toIcs(dl).includes('DTSTART;VALUE=DATE:20260929'),
    (() => { const g = L.enforceGlossary([{ en: 'arbitral award', zh: '仲裁裁决' }, { en: 'performance bond', zh: '履约保函' }, { en: 'unused', zh: '无' }], 'The arbitral award and the performance bond.', '仲裁裁决与履约担保。'); return g.checked === 2 && g.followed === 1 && g.departures[0].term === 'performance bond'; })(),
    personal.total === 3 && !JSON.stringify(personal).includes('13800138000') && L.scanPersonal('Clause 14 of 2026').total === 0,
    csv('\uFEFFa,b\n"x, y","z ""q"""\n').join('|') === 'a,b|x, y,z "q"' && loadGlossary().length > 50,
    (() => { const rows = bundleIndex(join(root, 'examples', 'matters', 'kestrel-ridge')); return rows[0].exhibit === 'C-1' && rows[1].from === rows[0].to + 1 && bundleMarkdown(rows).includes('证据编号'); })(),
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`law-check selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`law-check selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('law-check.mjs')) {
  const argv = process.argv.slice(2);
  const has = (n) => argv.includes('--' + n);
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  const valued = new Set(['from', 'to', 'add', 'unit', 'today', 'ics', 'glossary', 'prefix', 'out', 'list', 'threshold']);
  const files = argv.slice(1).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] && all[i - 1].startsWith('--') && valued.has(all[i - 1].slice(2))));
  const cmd = argv[0];
  let findings = 0;
  const show = (r, text) => console.log(has('json') ? JSON.stringify(r, null, 2) : text);
  const need = (n, what) => { if (files.length < n) { console.error(`Give ${what}. See the top of scripts/law-check.mjs.`); process.exit(2); } };
  try {
    if (has('selftest')) await selftest();
    else if (cmd === 'amounts') { need(1, 'a document'); const r = L.checkAmounts(await readPaper(files[0])); findings = r.filter((a) => a.status !== 'match').length; show(r, P.amounts(r)); }
    else if (cmd === 'bilingual') {
      need(1, 'two versions, or one file holding both languages');
      let a, b;
      if (files.length > 1) { a = await readPaper(files[0]); b = await readPaper(files[1]); } else { const s = L.splitBilingual(await readPaper(files[0])); a = s.en; b = s.zh; }
      const r = L.diffVersions(a, b); findings = r.differences.length + r.only_in_a.length + r.only_in_b.length; show(r, P.bilingual(r));
    }
    else if (cmd === 'terms') { need(1, 'a document'); const r = L.checkTerms(await readPaper(files[0])); findings = r.defined_twice.length + r.never_used.length + r.broken_references.length; show(r, P.terms(r)); }
    else if (cmd === 'entities') { need(1, 'a document'); const r = L.checkEntities(await readPaper(files[0])); findings = r.codes.filter((c) => !c.valid).length + r.name_variants.length; show(r, P.entities(r)); }
    else if (cmd === 'all') {
      need(1, 'a document'); const text = await readPaper(files[0]);
      const r = { amounts: L.checkAmounts(text), terms: L.checkTerms(text), entities: L.checkEntities(text), personal: L.scanPersonal(text) };
      findings = r.amounts.filter((a) => a.status !== 'match').length + r.terms.broken_references.length + r.entities.codes.filter((c) => !c.valid).length + r.entities.name_variants.length;
      show(r, ['AMOUNTS', P.amounts(r.amounts), '', 'DEFINED TERMS AND REFERENCES', P.terms(r.terms), '', 'PARTIES', P.entities(r.entities), '', 'PERSONAL INFORMATION', P.outbound(r.personal)].join('\n'));
    }
    else if (cmd === 'days') {
      const cal = loadCalendar();
      if (!arg('from')) { console.error('Give --from YYYY-MM-DD and either --add N or --to YYYY-MM-DD.'); process.exit(2); }
      if (arg('to')) { const n = L.countWorking(arg('from'), arg('to'), cal); show({ working_days: n }, `${n} working days after ${arg('from')}, up to and including ${arg('to')}.`); }
      else { const r = L.addPeriod(arg('from'), Number(arg('add', '0')), arg('unit', 'working'), cal, { roll: has('roll') }); show(r, `${r.date}${r.warnings.length ? '\n' + r.warnings.join('\n') : ''}`); }
      if (!has('json')) console.log('Counted on the mainland holiday calendar in data/cn-holidays.json (not yet compared against the official notice). What your contract or rules mean by a day is for you to read.');
    }
    else if (cmd === 'deadlines') {
      need(1, 'a plan file');
      const plan = JSON.parse(readFileSync(files[0], 'utf8'));
      const r = L.deadlines(plan, loadCalendar(), arg('today') || new Date().toISOString().slice(0, 10));
      findings = r.filter((x) => x.status === 'passed' || x.status === 'due soon').length;
      if (arg('ics')) writeFileSync(arg('ics'), L.toIcs(r, new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'));
      show(r, r.map((x) => x.due ? `${x.due}  ${x.status.padEnd(8)}  ${x.name}  (${x.days} ${x.unit} days from ${x.from}, ${x.start})${x.warnings.length ? '  ! ' + x.warnings.join(' ') : ''}` : `waiting     ${x.name}  (${x.note})`).join('\n') + '\nThese dates come from the periods in your plan file. Check each against the contract; this tool does not know the contract.');
    }
    else if (cmd === 'glossary') {
      need(2, 'the source and the translation');
      const r = L.enforceGlossary(loadGlossary(arg('glossary')), await readPaper(files[0]), await readPaper(files[1]), has('zh-en') ? 'zh>en' : 'en>zh');
      findings = r.departures.length;
      show(r, [`${r.checked} glossary terms appear in the source; ${r.followed} are carried into the translation as agreed.`, ...r.departures.map((x) => `Not used: "${x.term}" should be "${x.expected}" (${x.in_source} in the source, none in the translation)`), ...r.used_less_often.map((x) => `Used less often: "${x.term}" as "${x.expected}" (${x.in_source} in the source, ${x.in_translation} in the translation)`)].join('\n'));
    }
    else if (cmd === 'bundle') {
      need(1, 'a folder of documents');
      const rows = bundleIndex(resolve(files[0]), arg('prefix', 'C')); const md = bundleMarkdown(rows);
      if (arg('out')) { mkdirSync(arg('out'), { recursive: true }); writeFileSync(join(arg('out'), 'index.md'), md); writeFileSync(join(arg('out'), 'index.csv'), '\uFEFFexhibit,document,date,first_page,last_page,file\n' + rows.map((r) => [r.exhibit, r.title, r.date, r.from, r.to, r.file].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n') + '\n'); console.log(`Wrote index.md and index.csv to ${arg('out')}`); }
      else show(rows, md);
    }
    else if (cmd === 'conflicts') {
      need(1, 'a name to look for'); if (!arg('list') || !existsSync(arg('list'))) { console.error('Give --list <csv> with a name column, then any aliases, then a note.'); process.exit(2); }
      const list = csv(readFileSync(arg('list'), 'utf8')).slice(1).map((r) => ({ name: r[0], aliases: (r[1] || '').split(/[;；|]/).map((x) => x.trim()).filter(Boolean), note: r[2] || '' }));
      const r = L.conflictCheck(files[0], list, Number(arg('threshold', '0.8'))); findings = r.length;
      show(r, (r.length ? r.map((h) => `${h.score.toFixed(2)}  ${h.name}${h.matched_on !== h.name ? `  (matched on "${h.matched_on}")` : ''}${h.note ? '  ' + h.note : ''}`).join('\n') : `Nothing on the list of ${list.length} resembles "${files[0]}".`) + '\nA name in Chinese and a name in English are linked only through an alias on your list. This is a first pass, not a conflict clearance.');
    }
    else if (cmd === 'outbound') { need(1, 'a document'); const r = L.scanPersonal(await readPaper(files[0])); findings = 0; show(r, P.outbound(r)); if (r.total && !has('ack')) process.exit(1); }
    else { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 22).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 2 : 0); }
    if (['amounts', 'bilingual', 'terms', 'entities', 'glossary', 'all'].includes(cmd)) {
      if (has('log')) {
        const { homedir } = await import('node:os'); const { appendFileSync } = await import('node:fs');
        const dir = join(homedir(), '.pm-skills'); mkdirSync(dir, { recursive: true });
        appendFileSync(join(dir, 'simo-log.jsonl'), JSON.stringify({ date: new Date().toISOString().slice(0, 10), check: cmd, findings }) + '\n');
      }
      if (process.stdout.isTTY && !has('json') && !has('quiet')) {
        const { simoSays } = await import('../bin/simo-ascii.mjs');
        console.log('\n' + simoSays(findings ? 'worry' : 'tick', findings ? `${findings} point(s) to look at.` : 'Nothing found by this check. That is not the same as nothing wrong.'));
      }
    }
    if (has('strict') && findings) process.exit(1);
  } catch (e) { console.error(e.message); process.exit(2); }
}
