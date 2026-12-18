#!/usr/bin/env node
// Turn a skill's markdown output into a Word document, with real tables and real tracked
// changes. Lawyers work in Word: a markdown table pasted into a document is a wall of pipes,
// and a redline that is not a tracked change cannot be accepted or rejected.
//
//   npx pm-claude-skills docx output.md                       writes output.docx beside it
//   npx pm-claude-skills docx new.md --compare old.md         a redline: new against old, as tracked changes
//   npx pm-claude-skills docx output.md -o file.docx --author "Skill output"
//   node bin/docx.mjs --selftest                              (in this repository)
//
// Inside the markdown, CriticMarkup also becomes tracked changes, so a skill can write a
// redline directly:   {++added++}   {--removed--}   {~~old~>new~~}
//
// Handles headings, paragraphs, bullet and numbered lists, tables, block quotes, bold, italic
// and inline code. A table wider than six columns turns the page to landscape. Chinese text
// is given an East Asian font. No dependencies: the .docx is written by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---- zip -------------------------------------------------------------------------------
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (buf) => { let c = -1; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
// A fixed date keeps the same input producing the same file, byte for byte.
const DOS_TIME = 0, DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
export function zip(entries) {
  const locals = [], centrals = []; let offset = 0;
  for (const [name, text] of entries) {
    const nameBuf = Buffer.from(name, 'utf8'), data = Buffer.from(text, 'utf8'), comp = deflateRawSync(data, { level: 9 }), crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8);
    local.writeUInt16LE(DOS_TIME, 10); local.writeUInt16LE(DOS_DATE, 12); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nameBuf.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x0800, 8); central.writeUInt16LE(8, 10);
    central.writeUInt16LE(DOS_TIME, 12); central.writeUInt16LE(DOS_DATE, 14); central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(comp.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(nameBuf.length, 28); central.writeUInt32LE(offset, 42);
    locals.push(local, nameBuf, comp); centrals.push(central, nameBuf);
    offset += 30 + nameBuf.length + comp.length;
  }
  const cd = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}
// Read back a zip written by zip(), for the self-test.
export function unzip(buf) {
  const out = {}; let p = buf.readUInt32LE(buf.length - 6); const n = buf.readUInt16LE(buf.length - 12);
  for (let i = 0; i < n; i++) {
    const cs = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), lo = buf.readUInt32LE(p + 42), name = buf.toString('utf8', p + 46, p + 46 + nl);
    const ds = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28);
    out[name] = inflateRawSync(buf.subarray(ds, ds + cs)).toString('utf8');
    p += 46 + nl + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
}

// ---- markdown --------------------------------------------------------------------------
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
const isSep = (line) => line.includes('|') && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(line);

// Blocks: { t: 'h', level, text } | { t: 'p', text } | { t: 'li', ordered, depth, first, text }
//         | { t: 'quote', text } | { t: 'table', rows: [[cell]] }
export function parse(md) {
  const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n'), blocks = [];
  let para = [], lastList = null, fence = false;
  const flush = () => { if (para.length) { blocks.push({ t: 'p', text: para.join(' ') }); para = []; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) { flush(); fence = !fence; lastList = null; continue; }
    if (fence) { blocks.push({ t: 'p', text: '`' + line.replace(/`/g, "'") + '`' }); continue; }
    if (!line.trim()) { flush(); lastList = null; continue; }
    let m;
    if ((m = line.match(/^(#{1,6})\s+(.*?)\s*#*$/))) { flush(); lastList = null; blocks.push({ t: 'h', level: m[1].length, text: m[2] }); continue; }
    if (line.trim().startsWith('|') && lines[i + 1] !== undefined && isSep(lines[i + 1])) {
      flush(); lastList = null;
      const rows = [cells(line)]; i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      i--;
      const width = Math.max(...rows.map((r) => r.length));
      blocks.push({ t: 'table', rows: rows.map((r) => [...r, ...Array(width - r.length).fill('')]) });
      continue;
    }
    if ((m = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/))) {
      flush();
      const ordered = /\d/.test(m[2]), depth = Math.min(2, Math.floor(m[1].replace(/\t/g, '  ').length / 2));
      const first = !(lastList && lastList.ordered === ordered && lastList.depth >= depth);
      blocks.push({ t: 'li', ordered, depth, first: ordered && (first || !lastList), text: m[3].replace(/^\[[ xX]\]\s+/, (b) => (/[xX]/.test(b) ? '☑ ' : '☐ ')) });
      lastList = { ordered, depth };
      continue;
    }
    if ((m = line.match(/^\s*>\s?(.*)$/))) { flush(); lastList = null; blocks.push({ t: 'quote', text: m[1] }); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); lastList = null; continue; }
    para.push(line.trim());
  }
  flush();
  return blocks;
}

// Inline text to runs: { text, b, i, code, ins, del }.
export function inline(text, base = {}) {
  const runs = [];
  const re = /\{\+\+([\s\S]+?)\+\+\}|\{--([\s\S]+?)--\}|\{~~([\s\S]+?)~>([\s\S]*?)~~\}|\*\*([^*]+?)\*\*|__([^_]+?)__|(?<![*\w])\*([^*\s][^*]*?)\*(?![*\w])|`([^`]+?)`|\[([^\]]+?)\]\(([^)\s]+)[^)]*\)|<br\s*\/?>/g;
  let last = 0, m;
  const push = (t, extra = {}) => { if (t) runs.push({ ...base, ...extra, text: t }); };
  while ((m = re.exec(text))) {
    push(text.slice(last, m.index)); last = re.lastIndex;
    if (m[1] !== undefined) runs.push(...inline(m[1], { ...base, ins: true }));
    else if (m[2] !== undefined) runs.push(...inline(m[2], { ...base, del: true }));
    else if (m[3] !== undefined) { runs.push(...inline(m[3], { ...base, del: true })); runs.push(...inline(m[4], { ...base, ins: true })); }
    else if (m[5] !== undefined || m[6] !== undefined) runs.push(...inline(m[5] ?? m[6], { ...base, b: true }));
    else if (m[7] !== undefined) runs.push(...inline(m[7], { ...base, i: true }));
    else if (m[8] !== undefined) push(m[8], { code: true });
    else if (m[9] !== undefined) push(/^https?:/i.test(m[10]) ? `${m[9]} (${m[10]})` : m[9]);
    else push('\n');
  }
  push(text.slice(last));
  return runs;
}

// ---- compare ---------------------------------------------------------------------------
// Longest common subsequence over two arrays; returns [op, value] with op '=', '+' or '-'.
export function diff(a, b) {
  const n = a.length, m = b.length, w = m + 1, L = new Uint32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i * w + j] = a[i] === b[j] ? L[(i + 1) * w + j + 1] + 1 : Math.max(L[(i + 1) * w + j], L[i * w + j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push(['=', a[i]]); i++; j++; }
    else if (L[(i + 1) * w + j] >= L[i * w + j + 1]) out.push(['-', a[i++]]);
    else out.push(['+', b[j++]]);
  }
  while (i < n) out.push(['-', a[i++]]);
  while (j < m) out.push(['+', b[j++]]);
  return out;
}
// Words, spaces and single Chinese characters, so a redline is word by word in both scripts.
const words = (s) => String(s).match(/[㐀-鿿豈-﫿]|[^\s㐀-鿿豈-﫿]+|\s+/g) || [];
// One text against another, as CriticMarkup, which inline() then turns into tracked runs.
export function redlineText(oldText, newText) {
  if (oldText === newText) return newText;
  const esc = (s) => s.replace(/\{(\+\+|--|~~)/g, '{ $1');
  let out = '', buf = { '-': '', '+': '' };
  const flush = () => { if (buf['-']) out += `{--${buf['-']}--}`; if (buf['+']) out += `{++${buf['+']}++}`; buf = { '-': '', '+': '' }; };
  for (const [op, v] of diff(words(oldText), words(newText))) { if (op === '=') { flush(); out += esc(v); } else buf[op] += esc(v); }
  flush();
  return out;
}
const key = (b) => (b.t === 'table' ? 'table:' + JSON.stringify(b.rows) : `${b.t}:${b.level || ''}:${b.text}`);
const mark = (b, how) => (b.t === 'table' ? { ...b, all: how } : { ...b, all: how });
// New blocks against old blocks: unchanged blocks pass through, changed ones are redlined in
// place, whole new or removed blocks are marked as inserted or deleted.
export function compareBlocks(oldB, newB) {
  const out = []; let gone = [], came = [];
  const settle = () => {
    while (gone.length && came.length) {
      const o = gone.shift(), n = came.shift();
      if (o.t === 'table' && n.t === 'table' && o.rows.length === n.rows.length && o.rows[0].length === n.rows[0].length) out.push({ ...n, rows: n.rows.map((r, ri) => r.map((c, ci) => redlineText(o.rows[ri][ci], c))) });
      else if (o.t !== 'table' && n.t !== 'table') out.push({ ...n, text: redlineText(o.text, n.text) });
      else { out.push(mark(o, 'del')); out.push(mark(n, 'ins')); }
    }
    for (const o of gone) out.push(mark(o, 'del'));
    for (const n of came) out.push(mark(n, 'ins'));
    gone = []; came = [];
  };
  const byKey = new Map(); for (const b of [...oldB, ...newB]) byKey.set(key(b), b);
  for (const [op, k] of diff(oldB.map(key), newB.map(key))) {
    if (op === '=') { settle(); out.push(byKey.get(k)); }
    else if (op === '-') gone.push(oldB.find((b) => key(b) === k));
    else came.push(newB.find((b) => key(b) === k));
  }
  settle();
  return out;
}

// ---- WordprocessingML ------------------------------------------------------------------
const x = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function runXml(r, ctx) {
  const all = ctx.all, ins = r.ins || all === 'ins', del = r.del || all === 'del';
  const props = `${r.code ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>' : ''}${r.b || ctx.bold ? '<w:b/>' : ''}${r.i ? '<w:i/>' : ''}`;
  const parts = r.text.split('\n').map((t, i) => `${i ? '<w:br/>' : ''}${t ? `<w:${del ? 'delText' : 't'} xml:space="preserve">${x(t)}</w:${del ? 'delText' : 't'}>` : ''}`).join('');
  const run = `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ''}${parts}</w:r>`;
  if (!ins && !del) return run;
  const tag = del ? 'del' : 'ins';
  return `<w:${tag} w:id="${ctx.id.n++}" w:author="${x(ctx.author)}" w:date="${ctx.date}">${run}</w:${tag}>`;
}
function paraXml(text, pPr, ctx) {
  const markRev = ctx.all ? `<w:rPr><w:${ctx.all} w:id="${ctx.id.n++}" w:author="${x(ctx.author)}" w:date="${ctx.date}"/></w:rPr>` : '';
  return `<w:p>${pPr || markRev ? `<w:pPr>${pPr}${markRev}</w:pPr>` : ''}${inline(text).map((r) => runXml(r, ctx)).join('')}</w:p>`;
}
export function documentXml(blocks, { author = 'Skill output', date = '2026-01-01T00:00:00Z' } = {}) {
  const id = { n: 1 }, nums = []; let body = '', wide = false;
  for (const b of blocks) {
    const ctx = { id, author, date, all: b.all };
    if (b.t === 'h') body += paraXml(b.text, `<w:pStyle w:val="Heading${Math.min(b.level, 4)}"/>`, ctx);
    else if (b.t === 'p') body += paraXml(b.text, '', ctx);
    else if (b.t === 'quote') body += paraXml(b.text, '<w:pStyle w:val="Quote"/>', ctx);
    else if (b.t === 'li') {
      if (b.ordered && (b.first || !nums.length)) nums.push(nums.length + 3);
      const numId = b.ordered ? nums[nums.length - 1] : 1;
      body += paraXml(b.text, `<w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="${b.depth}"/><w:numId w:val="${numId}"/></w:numPr>`, ctx);
    } else if (b.t === 'table') {
      const cols = b.rows[0].length; if (cols > 6) wide = true;
      const cell = (c, head) => `<w:tc><w:tcPr><w:tcW w:w="${Math.floor(5000 / cols)}" w:type="pct"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="E7E6E6"/>' : ''}</w:tcPr>${paraXml(c, '<w:spacing w:before="40" w:after="40"/>', { ...ctx, bold: head })}</w:tc>`;
      body += `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="808080"/>`).join('')}</w:tblBorders></w:tblPr>`
        + b.rows.map((r, ri) => `<w:tr>${ri === 0 ? '<w:trPr><w:tblHeader/></w:trPr>' : ''}${r.map((c) => cell(c, ri === 0)).join('')}</w:tr>`).join('') + '</w:tbl><w:p/>';
    }
  }
  const page = wide ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>';
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr>${page}<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  return { xml, orderedLists: nums };
}
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="SimSun" w:cs="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-GB" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${[[1, 32], [2, 26], [3, 23], [4, 21]].map(([n, sz]) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="${n === 1 ? 240 : 200}" w:after="100"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr></w:style>`).join('')}<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/><w:contextualSpacing/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:pPr><w:pBdr><w:left w:val="single" w:sz="12" w:space="8" w:color="A6A6A6"/></w:pBdr><w:ind w:left="284"/></w:pPr><w:rPr><w:color w:val="595959"/></w:rPr></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style><w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:basedOn w:val="TableNormal"/></w:style></w:styles>`;
function numberingXml(ordered) {
  const lvl = (i, fmt, text) => `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 * (i + 1)}" w:hanging="360"/></w:pPr></w:lvl>`;
  const bullets = [0, 1, 2].map((i) => lvl(i, 'bullet', ['•', '–', '·'][i])).join('');
  const decimals = [0, 1, 2].map((i) => lvl(i, ['decimal', 'lowerLetter', 'lowerRoman'][i], `%${i + 1}.`)).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${bullets}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${decimals}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num>${ordered.map((n) => `<w:num w:numId="${n}"><w:abstractNumId w:val="1"/>${[0, 1, 2].map((i) => `<w:lvlOverride w:ilvl="${i}"><w:startOverride w:val="1"/></w:lvlOverride>`).join('')}</w:num>`).join('')}</w:numbering>`;
}

// The .docx as a Buffer. `compare` is the earlier text: the result is then a redline.
export function toDocx(md, { compare, author, date } = {}) {
  const blocks = compare === undefined ? parse(md) : compareBlocks(parse(compare), parse(md));
  const { xml, orderedLists } = documentXml(blocks, { author, date });
  return zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>'],
    ['word/document.xml', xml],
    ['word/styles.xml', STYLES],
    ['word/numbering.xml', numberingXml(orderedLists)],
  ]);
}

function selftest() {
  const md = '# Title\n\nA **bold** word and `code`.\n\n| A | B |\n|---|---|\n| 1 | x \\| y |\n\n1. one\n2. two\n\n- [ ] check\n\n> note\n\nAdd {++this++} and {--that--} and {~~old~>new~~}.';
  const doc = unzip(toDocx(md))['word/document.xml'];
  const red = unzip(toDocx('The cap is 150% of the annual fees.\n\nNew paragraph.', { compare: 'The cap is 100% of the fees.\n\nGone.\n\nKept.' }))['word/document.xml'];
  const text = (xml, tag) => [...xml.matchAll(new RegExp(`<w:${tag}>(?:(?!</w:${tag}>).)*</w:${tag}>`.replace(/<w:(ins|del)>/, '<w:$1 [^>]*>'), 'g'))].map((m) => m[0].replace(/<[^>]+>/g, '')).join('|');
  const wide = unzip(toDocx('|a|b|c|d|e|f|g|\n|-|-|-|-|-|-|-|\n|1|2|3|4|5|6|7|'))['word/document.xml'];
  const checks = [
    doc.includes('<w:pStyle w:val="Heading1"/>') && doc.includes('<w:b/>') && doc.includes('Consolas'),
    (doc.match(/<w:tc>/g) || []).length === 4 && doc.includes('x | y') && doc.includes('<w:tblHeader/>'),
    doc.includes('<w:numId w:val="3"/>') && doc.includes('<w:numId w:val="1"/>') && doc.includes('☐ check'),
    text(doc, 'ins') === 'this|new' && text(doc, 'del') === 'that|old',
    text(red, 'del').includes('100%') && text(red, 'ins').includes('150%') && text(red, 'ins').includes('annual'),
    redlineText('合同价格的百分之十', '合同价格的百分之五') === '合同价格的百分之{--十--}{++五++}',
    redlineText('same', 'same') === 'same' && diff(['a', 'b'], ['a', 'c']).map((d) => d.join('')).join() === '=a,-b,+c',
    wide.includes('w:orient="landscape"') && !doc.includes('landscape'),
    x('<a & "b">') === '&lt;a &amp; &quot;b&quot;&gt;' && toDocx(md).equals(toDocx(md)),
    toDocx('').subarray(0, 2).toString() === 'PK',
  ];
  const bad = checks.findIndex((c) => !c);
  if (bad > -1) { console.error(`md-to-docx selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`md-to-docx selftest: ${checks.length} checks passed`);
}

// The command: returns the exit code.
export function run(argv) {
  const opt = (...names) => { for (const n of names) { const i = argv.indexOf(n); if (i >= 0) return argv[i + 1]; } return undefined; };
  if (argv.includes('--selftest')) { selftest(); return 0; }
  const input = argv.find((a, i) => !a.startsWith('-') && !['-o', '--out', '--compare', '--author'].includes(argv[i - 1]));
  if (!input) { console.error('Usage: pm-claude-skills docx <file.md> [-o out.docx] [--compare old.md] [--author "Name"]'); return 1; }
  const out = opt('-o', '--out') || input.replace(/\.(md|markdown|txt)$/i, '') + '.docx';
  const cmp = opt('--compare');
  let md, old;
  try { md = readFileSync(input, 'utf8'); old = cmp ? readFileSync(cmp, 'utf8') : undefined; }
  catch (e) { console.error(`Cannot read ${e.path || input}: ${e.code || e.message}`); return 1; }
  const buf = toDocx(md, { compare: old, author: opt('--author') || 'Skill output', date: new Date().toISOString().replace(/\.\d+Z$/, 'Z') });
  writeFileSync(out, buf);
  console.log(`Wrote ${out} (${(buf.length / 1024).toFixed(1)} KB${cmp ? ', with tracked changes against ' + cmp : ''}).`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exit(run(process.argv.slice(2)));
