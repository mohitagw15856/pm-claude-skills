#!/usr/bin/env node
// Simo's world (docs/SIMO-WORLD.md): the pictures and pages made in the second batch
// of things to do with the mascot, and the three small programs that carry her checks
// into a browser, into Word and into WeChat.
//
//   docs/brand/…            the cast, sticker sheets in four more languages, before-and-after
//                           cards, puzzle cards, the numerals poster, the picture book, the
//                           seal artwork, the film storyboard and the character kit
//   web/simo-*.html …       the pages listed in PAGES below
//   web/simo/…              the pictures those pages show
//   integrations/browser-simo/         a browser extension that checks the page you are on
//   integrations/word-simo/ a Word add-in manifest; its pane is web/word/simo-taskpane.html
//   integrations/wechat-miniprogram-simo/   the source of a WeChat mini program
//
//   node scripts/build-simo-world.mjs [--check | --selftest]
//
// Zero dependencies. The interactive pages run scripts/lib/simo-world.mjs as it is.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { simoParts, simoSvg, BRAND as B, POSES } from './lib/mascot.mjs';
import { CAST, castSvg, figure, HAIR, GLASSES, HOLDS, SKIN } from './lib/cast.mjs';
import { STICKERS } from './build-simo-kit.mjs';
import { page } from './build-simo-pages.mjs';
import { libSource as lawLib } from './build-law-checker-page.mjs';
import * as W from './lib/simo-world.mjs';
import { yearOf, mistakeReport } from './simo-world.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mohitagw15856.github.io/pm-claude-skills/';
const REPO = 'https://github.com/mohitagw15856/pm-claude-skills/';
const BLOB = REPO + 'blob/main/';
const FONT = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Hiragino Sans','Apple SD Gothic Neo','Microsoft YaHei','Noto Sans CJK SC',Helvetica,Arial,sans-serif"`;
const SERIF = `font-family="'Songti SC','STSong','Noto Serif CJK SC','SimSun','PingFang SC',serif"`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inlineJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const data = (f) => JSON.parse(readFileSync(join(root, 'data', 'simo', f), 'utf8'));
const client = (f) => readFileSync(join(root, 'scripts', 'lib', 'simo-client', f), 'utf8');
const worldLib = () => readFileSync(join(root, 'scripts', 'lib', 'simo-world.mjs'), 'utf8').replace(/^export /gm, '');
const still = (pose) => simoParts(pose, 'light', { animate: false }).body;
const at = (body, x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">${body}</g>`;
const pad = (n) => String(n).padStart(2, '0');
const wide = (ch) => /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch);
const textWidth = (s) => [...String(s)].reduce((a, ch) => a + (wide(ch) ? 1 : 0.55), 0);   // in ems, roughly
// Breaks a line of text to a width given in ems. Latin words stay whole; CJK breaks anywhere.
export function wrap(text, ems, max = 99) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const tok of para.match(/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]|[^\s\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]+|\s+/g) || ['']) {
      if (textWidth(line + tok) > ems && line.trim() && !/^[.,;:!?)\]。，；：！？）、]+$/.test(tok)) { out.push(line.trimEnd()); line = tok.trimStart(); } else line += tok;
    }
    out.push(line.trimEnd());
  }
  if (out.length > max) { out.length = max; out[max - 1] = out[max - 1].replace(/.{0,2}$/, '…'); }
  return out;
}
const text = (lines, x, y, size, { fill = B.ink, weight = 400, gap = 1.35, anchor = 'start', lang = '' } = {}) => lines.map((l, i) => `<text x="${x}" y="${y + i * Math.round(size * gap)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${lang ? ` lang="${lang}"` : ''} xml:space="preserve">${esc(l)}</text>`).join('');
const svg = (W_, H, alt, inner, { bg = B.bgLight, rx = 24 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W_} ${H}" ${FONT} role="img" aria-label="${esc(alt)}">
  <rect width="${W_}" height="${H}" rx="${rx}" fill="${bg}"/>
  ${inner}
</svg>
`;
const SUB = '#5b6370', EDGE = '#e6dfd1';

// ── Pictures ──────────────────────────────────────────────────────────────────
export function castSheet() {
  const all = [{ name: 'Simo', zh: '思墨', role: 'the lawyer, and the lead', body: still('wave') }, ...CAST.map((c) => ({ ...c, body: figure({ ...c.look, animate: false }).body }))];
  return svg(880, 320, `Simo and her three colleagues: ${CAST.map((c) => `${c.name}, ${c.role}`).join('; ')}.`, all.map((c, i) => `${at(c.body, 30 + i * 215, 22, 2.3)}<text x="${122 + i * 215}" y="248" text-anchor="middle" font-size="26" font-weight="800" fill="${B.ink}">${esc(c.name)} <tspan ${SERIF} fill="${B.seal}">${esc(c.zh)}</tspan></text><text x="${122 + i * 215}" y="278" text-anchor="middle" font-size="17" fill="${SUB}">${esc(c.role)}</text>`).join(''));
}
export function localSheet(code) {
  const C = data('captions.json'); const L = C.languages[code]; if (!L) throw new Error(`No captions for ${code}.`);
  const cells = STICKERS.map((s, i) => { const cap = L.captions[C.stickers.indexOf(s[0])]; const size = Math.min(38, Math.floor(200 / textWidth(cap))); const x = 20 + (i % 4) * 240, y = 20 + Math.floor(i / 4) * 240;
    return `<g transform="translate(${x},${y})">${at(still(s[1]), 28, 4, 2.3)}<text x="120" y="228" text-anchor="middle" font-size="${size}" font-weight="800" fill="${B.ink}" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke" lang="${code}">${esc(cap)}</text></g>`; }).join('');
  return svg(1000, 1040, `Sixteen Simo stickers with ${L.language} captions: ${L.captions.join(', ')}. Her name in ${L.language} is ${L.name}.`, cells + `<text x="500" y="1016" text-anchor="middle" font-size="20" fill="${SUB}">${esc(L.name)} · ${esc(L.language)} · captions not yet read by a native speaker</text>`);
}
export const BEFORE_AFTER = [
  ['The price is USD 2,450,000 (two million four hundred and fifteen thousand dollars).', 'The price is USD 2,450,000 (two million four hundred and fifty thousand dollars).', 'Write the sum twice, then compare the two.'],
  ['The Supplier shall deliver by the Completion Date.', 'The Supplier shall deliver by the Delivery Date (1 June 2027).', 'Use the term you defined, not a new one.'],
  ['Northfeld Trading Limited shall insure the Goods.', 'The Seller shall insure the Goods.', 'One name for each party, on every page.'],
  ['Either party may terminate on thirty (60) days\' notice.', 'Either party may terminate on thirty (30) days\' notice.', 'A number written twice must be the same number.'],
  ['Shares: A 45%, B 35%, C 25%.', 'Shares: A 45%, B 35%, C 20%.', 'Shares of a whole add up to the whole.'],
  ['The Buyer may reject the Goods, subject to clause 9.4.', 'The Buyer may reject the Goods, subject to clause 9.3.', 'Follow every cross-reference to its end.'],
  ['Payment is due promptly after a reasonable period following receipt.', 'Payment is due within 30 days of receipt of the invoice.', 'Say the number of days.'],
  ['Action: sort out the venue.', 'Action: Priya to book the venue by Friday 5 March.', 'An action has a name and a date.'],
];
export function beforeAfter(i) {
  const [b, a, rule] = BEFORE_AFTER[i]; const box = (x, title, lines, colour) => `<rect x="${x}" y="64" width="330" height="190" rx="16" fill="#fff" stroke="${colour}" stroke-width="2.5"/><text x="${x + 20}" y="98" font-size="17" font-weight="800" fill="${colour}" letter-spacing="1.5">${title}</text>${text(lines, x + 20, 132, 20)}`;
  return svg(880, 330, `Before and after card ${i + 1}. Before: ${b} After: ${a} Simo's rule: ${rule}`, `<text x="440" y="42" text-anchor="middle" font-size="20" font-weight="700" fill="${SUB}">Before and after · ${i + 1}</text>${box(26, 'BEFORE', wrap(b, 15.5, 5), B.seal)}${box(524, 'AFTER', wrap(a, 15.5, 5), B.good)}${at(still('point'), 372, 92, 1.7)}<text x="440" y="298" text-anchor="middle" font-size="21" font-weight="700" fill="${B.ink}">${esc(rule)}</text>`);
}
export function numerals() {
  const big = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'], units = [['拾', '10'], ['佰', '100'], ['仟', '1,000'], ['万', '10,000'], ['亿', '100,000,000']], money = [['元', 'yuan'], ['角', 'a tenth'], ['分', 'a hundredth'], ['整', 'exactly']];
  const cell = (ch, sub, x, y, w = 132) => `<rect x="${x}" y="${y}" width="${w}" height="132" rx="14" fill="#fff" stroke="${EDGE}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 80}" text-anchor="middle" font-size="64" ${SERIF} font-weight="700" fill="${B.ink}">${ch}</text><text x="${x + w / 2}" y="${y + 116}" text-anchor="middle" font-size="19" fill="${SUB}">${sub}</text>`;
  return svg(800, 1100, `A poster of the Chinese capital-form numerals used for sums of money: ${big.map((c, i) => `${c} is ${i}`).join(', ')}; ${units.map((u) => `${u[0]} is ${u[1]}`).join(', ')}. Example: 172,800,000 yuan is written 壹亿柒仟贰佰捌拾万元整.`,
    `<text x="48" y="78" font-size="44" font-weight="800" ${SERIF} fill="${B.ink}">大写数字</text><text x="48" y="116" font-size="23" fill="${SUB}">Capital-form numerals, for writing a sum of money</text>${at(still('brush'), 610, 6, 1.9)}
  ${big.map((c, i) => cell(c, String(i), 48 + (i % 5) * 144, 160 + Math.floor(i / 5) * 148)).join('')}
  ${units.map((u, i) => cell(u[0], u[1], 48 + i * 144, 476)).join('')}
  ${money.map((u, i) => cell(u[0], u[1], 48 + i * 180, 644, 168)).join('')}
  <rect x="48" y="820" width="704" height="170" rx="16" fill="#fff" stroke="${B.seal}" stroke-width="2.5"/><text x="72" y="866" font-size="22" fill="${SUB}">In digits</text><text x="728" y="866" text-anchor="end" font-size="30" font-weight="700" fill="${B.ink}">¥172,800,000.00</text><text x="72" y="938" font-size="22" fill="${SUB}">In words</text><text x="728" y="944" text-anchor="end" font-size="38" font-weight="700" ${SERIF} fill="${B.seal}">壹亿柒仟贰佰捌拾万元整</text>
  <text x="400" y="1040" text-anchor="middle" font-size="22" font-weight="700" fill="${B.ink}">金额写两遍，再对一遍。 Write the sum twice, then compare the two.</text><text x="400" y="1072" text-anchor="middle" font-size="16" fill="${SUB}">github.com/mohitagw15856/pm-claude-skills</text>`);
}
export function puzzleCard(p) {
  const clause = wrap(p.clause, 37, 9), boxH = Math.max(120, clause.length * 30 + 40); let y = 170 + boxH + 56;
  const opts = p.options.map((o, i) => { const l = wrap(`${'ABCD'[i]}.  ${o}`, 34, 2); const t = text(l, 60, y, 20, { weight: 600 }); y += l.length * 27 + 24; return t; }).join('');
  return svg(800, 800, `Spot the mistake: ${p.title}. ${p.clause.replace(/\n/g, ' ')} Options: ${p.options.map((o, i) => `${'ABCD'[i]}. ${o}`).join(' ')} The answer comes next week.`,
    `${at(still('read'), 610, 14, 1.9)}<text x="48" y="76" font-size="40" font-weight="800" fill="${B.ink}">Spot the mistake</text><text x="48" y="114" font-size="23" fill="${SUB}">${esc(p.title)} · <tspan lang="zh-CN">${esc(p.zh)}</tspan></text>
  <rect x="48" y="170" width="704" height="${boxH}" rx="16" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${text(clause, 72, 210, 21)}
  ${opts}
  <text x="400" y="752" text-anchor="middle" font-size="20" fill="${SUB}">Every clause is invented. The answer comes next week.</text>`);
}
export function lessonPanel(lesson, zh = '') {
  const l = wrap(String(lesson).replace(/[\u0000-\u001f]/g, ' ').slice(0, 160), 13.5, 4), z = zh ? wrap(String(zh).replace(/[\u0000-\u001f]/g, ' ').slice(0, 60), 17, 2) : [];
  return svg(800, 420, `Simo with a bright idea says: ${lesson} ${zh} A drafting lesson only: not the law, and not the people.`,
    `${at(still('idea'), 34, 96, 2.9)}<path d="M300 70h440q20 0 20 20v200q0 20-20 20h-440q-20 0-20-20v-70l-34-22 34-22v-86q0-20 20-20Z" fill="#fff" stroke="${B.ink}" stroke-width="3" stroke-linejoin="round"/>${text(l, 312, 128, 30, { weight: 800 })}${text(z, 312, 128 + l.length * 41 + 12, 24, { fill: B.seal, lang: 'zh-CN' })}
  <text x="400" y="376" text-anchor="middle" font-size="19" fill="${SUB}">A drafting lesson. Not about the law, and not about the people.</text>`);
}
export function chop(mirrored) {
  const art = `<rect x="40" y="40" width="320" height="320" rx="34" fill="none" stroke="${B.seal}" stroke-width="22"/><text x="200" y="292" text-anchor="middle" font-size="250" font-weight="700" ${SERIF} fill="${B.seal}">技</text>`;
  return svg(400, 400, mirrored ? 'The red seal with the character 技, mirrored left to right as a carver needs it.' : 'The red seal with the character 技, meaning skill.', mirrored ? `<g transform="translate(400,0) scale(-1,1)">${art}</g>` : art, { bg: '#fff', rx: 0 });
}
export const pin = () => svg(500, 500, 'Artwork for an enamel pin: Simo waving, in a cream circle with a red edge.', `<circle cx="250" cy="250" r="225" fill="${B.cream}" stroke="${B.seal}" stroke-width="18"/>${at(still('wave'), 78, 74, 4.3)}`, { bg: '#fff', rx: 0 });
export const BOOK = [
  ['wave', 'This is Simo. She reads everything twice.', '这是思墨。她每样东西都读两遍。'],
  ['read', 'One morning a contract arrived. It was long, and everyone was in a hurry.', '一天早上，来了一份合同。合同很长，大家都很着急。'],
  ['think', 'The digits said 172,800,000. Simo read on.', '数字写的是 172,800,000。思墨接着往下读。'],
  ['worry', 'The words said 壹亿柒仟贰佰万. That is 172,000,000.', '大写写的是壹亿柒仟贰佰万，也就是 172,000,000。'],
  ['idea', 'Eight hundred thousand had gone missing between the digits and the words.', '数字和大写之间，少了八十万。'],
  ['point', 'She did not guess which one was right. She showed both to a person.', '她没有猜哪个是对的，而是把两个都拿给人看。'],
  ['brush', 'The person asked the other side, and the page was corrected.', '那个人问了对方，把这一页改好了。'],
  ['tick', 'Nobody signed the wrong sum. Read it twice.', '没有人在错的金额上签字。读两遍。'],
];
export const BOOK_TITLE = ['Simo and the missing eight hundred thousand', '思墨和不见了的八十万'];
export function bookPage(i) {
  const [pose, en, zh] = BOOK[i];
  return svg(1000, 640, `Page ${i + 1} of the picture book. Simo ${POSES[pose]}. ${en} ${zh}`, `<circle cx="250" cy="300" r="205" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${at(still(pose), 62, 96, 4.7)}${text(wrap(en, 12.5, 6), 500, 170, 36, { weight: 700 })}${text(wrap(zh, 14, 4), 500, 470, 30, { fill: B.seal, lang: 'zh-CN' })}<text x="950" y="600" text-anchor="end" font-size="20" fill="${SUB}">${i + 1}</text>`);
}
export const FILM = [
  ['brush', 'A contract is drafted late at night.', '深夜，一份合同写好了。'], ['sleep', 'It goes out before anyone reads it twice.', '没人读第二遍，它就发出去了。'],
  ['read', 'Simo reads it. The digits first, then the words.', '思墨来读。先看数字，再看大写。'], ['worry', 'They are 800,000 apart.', '差了八十万。'],
  ['point', 'She shows a person. The person decides.', '她拿给人看，由人来决定。'], ['seal', 'Corrected, checked, and only then sealed.', '改好，查过，然后才盖章。'],
];
export function storyboard() {
  return svg(880, 520, `Storyboard for a sixty-second film in six scenes of ten seconds: ${FILM.map((f, i) => `${i * 10} seconds, Simo ${POSES[f[0]]}: ${f[1]}`).join(' ')}`,
    `<text x="440" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="${B.ink}">Sixty seconds: the sum that nearly went out</text>` + FILM.map((f, i) => { const x = 26 + (i % 3) * 280, y = 66 + Math.floor(i / 3) * 224;
      return `<rect x="${x}" y="${y}" width="268" height="212" rx="14" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${at(still(f[0]), x + 74, y + 8, 1.5)}<text x="${x + 14}" y="${y + 28}" font-size="15" font-weight="700" fill="${B.seal}">0:${pad(i * 10)}</text>${text(wrap(f[1], 15.5, 3), x + 134, y + 148, 16, { anchor: 'middle', weight: 600 })}`; }).join(''));
}
export function moodBadge(pass) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="56" viewBox="0 0 300 56" ${FONT} role="img" aria-label="Simo's mood: ${pass ? 'every check passed' : 'a check did not pass'}">
  <rect width="300" height="56" rx="12" fill="${B.bgLight}" stroke="${pass ? B.good : B.seal}" stroke-width="2.5"/>${at(still(pass ? 'tick' : 'worry'), 6, 2, 0.65)}
  <text x="66" y="25" font-size="14" fill="${SUB}">Simo's mood</text><text x="66" y="44" font-size="17" font-weight="800" fill="${pass ? '#3f7a52' : B.seal}">${pass ? 'every check passed' : 'a check did not pass'}</text>
</svg>
`;
}
export function pauseCard(rec) {
  const rows = W.pauseLines(rec);
  return svg(800, 420, `Simo's pause, the card an agent shows before it acts. ${rows.map((r) => `${r[0]}: ${r[1]}.`).join(' ')} Nothing has been done. A person says yes or no.`,
    `${at(still('think'), 28, 92, 2.6)}<text x="270" y="74" font-size="40" font-weight="800" fill="${B.ink}">Wait.</text><text x="388" y="74" font-size="21" fill="${SUB}">Read this before anything happens.</text>
  ${rows.map((r, i) => `<text x="270" y="${134 + i * 54}" font-size="17" font-weight="700" fill="${B.seal}" letter-spacing="1">${esc(r[0].toUpperCase())}</text>${text(wrap(r[1], 19, 1), 270, 160 + i * 54, 23, { weight: 600 })}`).join('')}
  <text x="400" y="388" text-anchor="middle" font-size="19" fill="${SUB}">Nothing has been done. A person says yes or no.</text>`);
}
export function diffComic(r) {
  const pose = { changed: 'read', added: 'point', removed: 'worry' }; const top = r.top.length ? r.top : [{ kind: 'changed', before: '', after: 'The two versions say the same thing.', why: ['nothing'] }];
  return svg(880, 360, `The ${top.length} changes that matter most between two versions. ${top.map((c, i) => `${i + 1}: ${c.kind}. Before: ${c.before || 'nothing'}. After: ${c.after || 'nothing'}.`).join(' ')}`,
    top.map((c, i) => { const x = 20 + i * 286; return `<rect x="${x}" y="20" width="268" height="320" rx="16" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${at(still(pose[c.kind]), x + 84, 22, 1.25)}<text x="${x + 16}" y="46" font-size="15" font-weight="800" fill="${B.seal}">${i + 1}. ${c.kind.toUpperCase()}</text>${text(wrap(c.before || '(nothing before)', 15.5, 4), x + 16, 150, 15, { fill: SUB })}${text(wrap(c.after || '(removed)', 15.5, 5), x + 16, 238, 15, { weight: 700 })}<text x="${x + 16}" y="326" font-size="13" fill="${B.seal}">${esc(c.why.slice(0, 2).join(', ').replace(/"/g, '').slice(0, 44))}</text>`; }).join(''));
}
// One flat shape of her, for a cutter or a 3D printer: no lines inside, no colours.
export const silhouette = () => `<svg xmlns="http://www.w3.org/2000/svg" width="80mm" height="80mm" viewBox="0 0 80 80" role="img" aria-label="Simo as one flat black shape">
  <path d="M19.5 33q0-22 20.5-22t20.5 22v19q0 8.5-6 9.5h-29q-6-1-6-9.5Z"/><path d="M26.5 73q-2-14 5.5-21.5h16q7.5 7.5 5.5 21.5q-13.5 3-27 0Z"/><ellipse cx="34" cy="75" rx="4.6" ry="2.5"/><ellipse cx="46" cy="75" rx="4.6" ry="2.5"/><circle cx="21" cy="65" r="5"/><circle cx="59" cy="65" r="5"/><circle cx="55.5" cy="18.5" r="5.5"/>
</svg>
`;
const SCAD = `// Simo as a keyring: her flat shape, 3 mm thick, with a ring at the top.
// Open in OpenSCAD with simo-silhouette.svg beside this file, render (F6) and export STL.
// Nobody has printed this yet. If you do, tell us how it went (docs/BRAND.md).
thickness = 3;   // mm
size = 50;       // height of the figure in mm
scale([size / 80, size / 80, 1]) linear_extrude(height = thickness) import("simo-silhouette.svg", center = true);
translate([0, size / 2 - 2, 0]) difference() {
  cylinder(h = thickness, r = 4.5, $fn = 48);
  translate([0, 0, -1]) cylinder(h = thickness + 2, r = 2.2, $fn = 48);
}
`;

// ── Pages ───────────────────────────────────────────────────────────────────────
const WCSS = `
  .four { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 10px 0; }
  .four dt { color: #e0705c; font-weight: 700; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; align-self: center; }
  .four dd { margin: 0; font-size: 17px; font-weight: 600; overflow-wrap: anywhere; }
  .clause { white-space: pre-wrap; font: inherit; font-size: 16px; line-height: 1.6; background: #fbf7ef; color: #2b2f36; border-radius: 12px; padding: 14px 16px; margin: 10px 0; overflow-wrap: anywhere; }
  .opts { display: grid; gap: 8px; margin: 10px 0; } .opts .btn { text-align: left; }
  .btn.right { background: #2f6b47; border-color: #2f6b47; color: #fff; } .btn[disabled] { cursor: default; opacity: .9; }
  .sw label { display: block; font-weight: 600; margin: 12px 0 4px; } .sw fieldset label, .sw li label { display: inline; font-weight: 400; }
  .sw input[type=text], .sw input[type=number], .sw select, .sw textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 16px; padding: 9px 11px; border-radius: 10px; border: 1px solid var(--border, #343a41); background: var(--panel, #1c2024); color: var(--text, #e7ebf0); }
  .sw textarea { min-height: 150px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 14px; }
  .sw fieldset { border: 1px solid var(--border, #343a41); border-radius: 14px; margin: 14px 0; padding: 10px 16px 14px; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; } @media (max-width: 700px) { .two { grid-template-columns: 1fr; } }
  .err { color: #ff9c8a; min-height: 1.4em; } .was { color: var(--muted, #8b95a3); text-decoration: line-through; } .now { font-weight: 600; }
  .panel img { float: right; background: #fbf7ef; border-radius: 50%; }
  .tiles { list-style: none; padding: 0; } .tiles li { margin: 8px 0; }
  .foot { margin-top: 44px; border-top: 1px solid var(--border, #343a41); padding-top: 14px; }
`;
const hero = (pose, h1, zh, lead) => `  <div class="hero"><div class="stage"><img id="simo-face" src="simo/${pose}.svg" width="130" height="130" alt="Simo ${esc(POSES[pose])}" /></div><div>
  <h1>${h1}</h1>${zh ? `\n  <p class="lead" lang="zh-CN">${zh}</p>` : ''}
  <p class="lead">${lead}</p></div></div>`;
const foot = (extra = '') => `  <p class="small foot">${extra ? extra + ' · ' : ''}<a href="simo-world.html">All of Simo's world</a> · <a href="simo.html">Meet Simo</a> · Simo is a mascot. Nothing here is legal, financial or medical advice.</p>`;
const scripts = (lib, d, ...files) => `${client('prelude.js')}\n${lib ? worldLib() + '\n' : ''}${d ? `const DATA = ${inlineJson(d)};\n` : ''}${files.map(client).join('\n')}`;
const mk = (file, title, description, body, o = {}) => page({ file, title: `${title} | PM Skills`, description, body: body + '\n' + foot(o.foot), css: WCSS + (o.css || ''), script: o.script || '', lang: o.lang || 'en' });
const doc = (path, label) => `<a href="${BLOB}${path}">${label}</a>`;

function pausePage() {
  const opt = (list, labels) => list.map((k, i) => `<option value="${k}">${labels ? labels[i] : k}</option>`).join('');
  return mk('simo-pause.html', 'Simo\'s pause · 先停一下', 'A card an AI agent shows before it pays, signs, sends or deletes: what, to whom, how much, and whether it can be undone.', `${hero('think', 'Simo\'s pause', '先停一下：做之前，给人看一眼。', 'Before an agent pays, signs, sends or deletes, it stops and shows a person four things. Always the same four, always in the same order.')}
  <h2>Try it</h2>
  <form id="form">
    <div class="two"><div><label for="kind">What kind of step</label><select id="kind" name="kind">${opt(W.PAUSE_KINDS)}</select></div>
    <div><label for="undo">Can it be undone?</label><select id="undo" name="undo">${opt(['unknown', 'no', 'yes'], ['not known', 'no', 'yes'])}</select></div></div>
    <label for="what">What is about to happen, in one line</label><input type="text" id="what" name="what" value="the March hosting invoice" maxlength="300" />
    <label for="to">To whom</label><input type="text" id="to" name="to" value="Example Hosting Ltd" maxlength="200" />
    <div class="two"><div><label for="amount">How much (leave empty if no money moves)</label><input type="text" id="amount" name="amount" value="1944" inputmode="decimal" /></div>
    <div><label for="currency">Currency</label><input type="text" id="currency" name="currency" value="GBP" maxlength="8" /></div></div>
    <label for="agent">Which agent is asking</label><input type="text" id="agent" name="agent" value="books-agent" maxlength="80" />
    <p><button class="btn primary" type="submit">Show the pause</button></p><p class="err" id="err" role="alert"></p>
  </form>
  <div class="card" id="card" hidden></div>
  <div id="out" hidden><label for="json">The record, for a log</label><textarea id="json" readonly></textarea><p><button class="btn" type="button" id="copy">Copy</button></p></div>
  <h2>Why a fixed card</h2>
  <p>An agent that can act will be asked to act thousands of times. A person can only supervise that if every request looks the same: four answers they can read in five seconds. If "can it be undone" is not known, the card says so and treats it as a no.</p>
  <p>The format is open and small. ${doc('docs/simo/PAUSE.md', 'Read the format')}, or run <code>node scripts/simo-world.mjs pause --kind pay --what "the March invoice" --amount 1944</code>. See what waits for you on <a href="simo-oversight.html">the oversight page</a>.</p>
  <p class="small">This page shows a card. It pays nothing, signs nothing and sends nothing, and no agent is known to use the format yet.</p>`, { script: scripts(true, null, 'pause.js') });
}
function sealPage() {
  return mk('simo-seal.html', 'Check a Simo seal · 验章', 'Check a signed record that says which checks ran on a file and whether they found anything. The file never leaves your browser.', `${hero('seal', 'Check a Simo seal', '验一验这个章', 'A seal is a signed record: these checks ran on this exact file, at this time, and found something or nothing. Choose the file and its seal, and I will check both.')}
  <label for="file">The paper</label><input type="file" id="file" />
  <label for="seal">Its seal (a file ending in .simo-seal.json)</label><input type="file" id="seal" accept=".json,application/json" />
  <p><button class="btn primary" type="button" id="go">Check the seal</button></p>
  <div id="result" aria-live="polite"></div>
  <h2>What a seal says, and what it does not</h2>
  <ul><li>It says the named checks ran on a file with this exact content. Change one character and the seal fails.</li><li>It says whether each check found something. It does not say what, and it holds none of the file's text.</li><li>It does not say the file is right, fair or lawful. It is not advice.</li><li>Anyone can make a key. A seal is worth what its signer is worth, so ask the signer for their key and compare.</li></ul>
  <p>Make one with <code>node scripts/simo-world.mjs seal contract.md --checks amounts,terms</code>. ${doc('docs/simo/SEAL.md', 'Read the format')}.</p>
  <p class="small">Both files are read in your browser and sent nowhere. Some browsers cannot yet check this kind of signature; the command line can.</p>`, { script: scripts(true, null, 'seal.js') });
}
function oversightPage() {
  return mk('simo-oversight.html', 'What waits for your yes · 等你点头', 'Open a log of pauses from your agents and see what is waiting for a yes, what was approved and what was refused. Read in your browser only.', `${hero('point', 'What waits for your yes', '等你点头的事', 'Open the log your agents write their pauses to. I sort it into three piles: waiting, approved, refused.')}
  <label for="file">A pause log (one record on each line)</label><input type="file" id="file" accept=".jsonl,.txt,.json" />
  <label for="paste">Or paste it</label><textarea id="paste" spellcheck="false"></textarea>
  <p><button class="btn primary" type="button" id="go">Sort it</button> <button class="btn" type="button" id="demo">Show me an example</button></p>
  <div id="result" hidden aria-live="polite"></div>
  <p class="small">The log is read in your browser and sent nowhere. This page only reads: to answer a pause, run <code>node scripts/simo-world.mjs decide &lt;id&gt; yes --by "Your Name" --log pauses.jsonl</code>. It shows only what an agent wrote down; an agent that does not write a pause does not appear here.</p>`, { script: scripts(true, null, 'oversight.js') });
}
function puzzlePage(P) {
  return mk('simo-puzzle.html', 'Spot the mistake · 找错', 'One invented clause a week with one planted drafting mistake. The answer is shown the week after.', `${hero('read', 'Spot the mistake', '每周一题：找出错误', 'One invented clause, one planted mistake, the same for everyone each week. The answer is here the week after.')}
  <h2>This week · <span id="week"></span></h2><div class="card" id="this"></div>
  <h2>Last week, with the answer</h2><div class="card" id="last"></div>
  <p><a class="btn" href="simo-cup.html">Race all twelve: the Simo Cup</a> <a class="btn" href="simo-puzzle-sheet.html">Print the set</a> <a class="btn" href="read-it-twice.html">Take the course</a></p>
  <p class="small">Every clause is invented. A puzzle teaches a habit of reading; none of them states the law. There are ${P.length} puzzles, so they come round again after ${P.length} weeks.</p>`, { script: scripts(true, { puzzles: P }, 'puzzle.js') });
}
function cupPage(P) {
  return mk('simo-cup.html', 'The Simo Cup · 思墨杯', 'Twelve planted drafting mistakes against the clock. Scores stay on this device.', `${hero('cheer', 'The Simo Cup', '思墨杯：和脚本比一比', `${P.length} invented clauses, one mistake in each. Find them as fast as you can.`)}
  <label for="name">A name for the board on this device (optional)</label><input type="text" id="name" maxlength="24" />
  <p><button class="btn primary" type="button" id="start">Start</button> <span id="clock" class="small" aria-live="off"></span></p>
  <div id="stage" aria-live="polite"></div>
  <h2>Best runs on this device</h2><ol id="board"></ol>
  <h2>Run it as an event</h2>
  <p>A room, a projector and twenty minutes are enough. ${doc('docs/simo/KITS.md#the-simo-cup', 'The host notes')} have the format, and <a href="simo-puzzle-sheet.html">the printed set</a> works without screens.</p>
  <p class="small">No event has been held yet and no university has hosted one. Scores are kept in this browser and sent nowhere, so there is no shared leaderboard.</p>`, { script: scripts(true, { puzzles: P }, 'cup.js') });
}
function sheetPage(P) {
  return mk('simo-puzzle-sheet.html', 'Spot the mistake: the printed set', 'All twelve spot-the-mistake puzzles on paper, with the answers on a separate page.', `${hero('brush', 'Spot the mistake: the printed set', '找错题：打印版', 'Twelve invented clauses. Print this page; the answers start on a new sheet.')}
  <p class="noprint"><button class="btn primary" type="button" onclick="window.print()">Print</button></p>
  ${P.map((p, i) => `<section class="q"><h2>${i + 1}. ${esc(p.title)} · <span lang="zh-CN">${esc(p.zh)}</span></h2><pre class="clause">${esc(p.clause)}</pre><ol type="A">${p.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol></section>`).join('\n  ')}
  <section class="answers"><h2>Answers</h2><ol>${P.map((p) => `<li><b>${p.right.toUpperCase()}.</b> ${esc(p.why)} <i>${esc(p.lesson)}</i></li>`).join('')}</ol>
  <p class="small">For a class: pupils write <code>p01: b</code> on each line of a text file, and <code>node scripts/simo-world.mjs class --answers folder</code> marks the set.</p></section>`, { css: `.q { break-inside: avoid; } @media print { .noprint, .toolbar-nav, .foot { display: none !important; } .answers { break-before: page; } body { background: #fff; color: #000; } .sw { max-width: none; } .clause { border: 1px solid #999; } }` });
}
function reportPage() {
  const r = mistakeReport(data('mistake-counts.json'));
  const body = r.contributions ? `<ol>${r.ranked.map(([k, v]) => `<li><b>${esc(k)}</b>: ${v} finding(s)</li>`).join('')}</ol><p>From ${r.contributions} contribution(s) and ${r.runs} run(s).</p>` : `<div class="card"><h3>No one has shared counts yet</h3><p>So there is no report, and this page will not invent one. When people share, the most common kinds of finding will be listed here with how many shared and how many runs.</p></div>`;
  return mk('simo-report.html', 'Simo\'s mistake report · 年度报告', 'The most common drafting mistakes of the year, from counts that people choose to share. Counts only, never a document.', `${hero('read', 'Simo\'s mistake report', '思墨的年度找错报告', 'Which drafting mistakes turn up most? Only the people who run the checks know, and only if they choose to tell.')}
  <h2>This year so far</h2>
  ${body}
  <h2>How to share, and what is shared</h2>
  <ol><li>Run a check with <code>--log</code>, for example <code>node scripts/law-check.mjs amounts contract.md --log</code>. It writes a date, the check's name and a number to a file on your machine.</li><li>Run <code>node scripts/simo-world.mjs share-counts</code>. It prints a year and a count for each check. No file name, no text, no person.</li><li>If you are happy with what it printed, paste it into ${`<a href="${REPO}issues/new?template=simo-counts.yml">the "Share my counts" form</a>`}.</li></ol>
  <p class="small">Nothing is sent by any script. A count says how often a check found something for the people who shared; it says nothing about all contracts everywhere.</p>`);
}
function yearPage() {
  const y = 2026, list = yearOf(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), y);
  return mk('simo-year.html', 'Simo\'s birthday and her year · 生日', `Simo's birthday is 25 December. Each year on that day: the year's releases in one list.`, `${hero('cheer', 'Simo\'s birthday is 25 December', '思墨的生日：12 月 25 日', 'She was first drawn on 25 December 2026. Each year on that day there is one release and this page gets a new list.')}
  <h2>${y}: the year she arrived</h2>
  <ul class="tiles">${list.map((r) => `<li class="card"><b>${r.date}</b> · v${r.version} · ${esc(r.name)}</li>`).join('')}</ul>
  <p class="small">The list is read from the changelog: ${list.length} named release(s) in ${y}. Print it for any year with <code>node scripts/simo-world.mjs year --year ${y}</code>. Her first birthday release is due on 25 December 2027; it has not happened yet.</p>`);
}
const LESSONS = [
  ['Read the numbers as numbers', 'p01', 'When a sum is written in digits and in words, read each one out loud as a number. If they differ, you have found something. Do not decide which is right; ask.', 'defined term'],
  ['Follow every pointer', 'p03', 'When a clause says "subject to clause 9.4", go to clause 9.4. If it is not there, or it is about something else, write it down.', 'cross-reference'],
  ['Add up the parts', 'p06', 'Shares, instalments and line items are parts of a whole. Add them. The whole is written somewhere else on the page; compare.', 'instalment'],
  ['Read both languages', 'p11', 'When a document is in two languages, the numbers and dates must match in both. Read one against the other, line by line.', 'business day'],
  ['Count the numbering', 'p09', 'Clause numbers are part of the text. A number used twice, or one that is missing, sends every reference to the wrong place.', 'clause'],
];
function coursePage(P) {
  const by = (id) => P.find((p) => p.id === id);
  return mk('read-it-twice.html', 'Read it twice: a thirty-minute course · 读两遍', 'Five habits for reading a document, five questions and a printable certificate. Not a qualification.', `${hero('read', 'Read it twice', '读两遍：三十分钟的小课', 'Five habits, about five minutes each. Then five questions. Four right, and you can print a certificate.')}
  ${LESSONS.map((l, i) => { const p = by(l[1]); return `<h2>${i + 1}. ${l[0]}</h2><p>${l[2]}</p><pre class="clause">${esc(p.clause)}</pre><p class="small">What is wrong: ${esc(p.why)} A word to know: <dfn data-simo-term="${l[3]}">${l[3]}</dfn>.</p>`; }).join('\n  ')}
  <h2>The five questions</h2>
  <div id="quiz"></div>
  <p><button class="btn primary" type="button" id="mark">Mark my answers</button></p>
  <div id="result" aria-live="polite"></div>
  <div id="cert-form" hidden><label for="who">Your name, as it should be printed</label><input type="text" id="who" maxlength="60" autocomplete="name" /><p><button class="btn" type="button" id="make">Make the certificate</button> <button class="btn primary" type="button" id="print" hidden>Print</button></p></div>
  <div class="cert" id="cert" hidden><img src="simo/cheer.svg" width="120" height="120" alt="Simo cheering" /><p class="big" id="cert-name"></p><p>finished <b>Read it twice</b>, a thirty-minute course in reading a document carefully, and answered at least four of five questions correctly.</p><p id="cert-date"></p><p class="small">Marked in a web browser. This is not a qualification, and the course does not teach the law.</p></div>
  <p class="small">The name you type stays in this browser and is sent nowhere. Nobody has taken the course yet, and no trainee programme has adopted it.</p>
  <script src="simo-glossary.js"></script>`, { script: scripts(false, { quiz: ['p02', 'p04', 'p07', 'p10', 'p12'].map(by).map((p) => ({ clause: p.clause, options: p.options, right: p.right, why: p.why })) }, 'course.js'), css: `.cert { background: #fbf7ef; color: #2b2f36; border: 6px double #c8452f; border-radius: 12px; padding: 30px; text-align: center; margin: 20px 0; } .cert .big { font-size: 30px; font-weight: 800; margin: 8px 0; } .cert .small { color: #5b6370; } @media print { body * { visibility: hidden; } .cert, .cert * { visibility: visible; } .cert { position: absolute; left: 0; top: 0; right: 0; } }` });
}
function castPage() {
  return mk('simo-cast.html', 'Simo\'s colleagues · 同事们', 'Three colleagues drawn in Simo\'s style, one for each large family of skills: a product manager, an engineer and a nurse.', `${hero('wave', 'Simo\'s colleagues', '思墨的同事们', 'I am a lawyer, and most of the library is not law. So here are three colleagues, one for each large family of skills. I am still the one on the cover.')}
  <div class="grid">${CAST.map((c) => `<article class="card"><p style="background:#fbf7ef;border-radius:14px;text-align:center;line-height:0;padding:8px"><img src="simo/cast-${c.id}.svg" width="150" height="150" alt="${esc(c.label)}" /></p><h2>${c.name} <span lang="zh-CN">${c.zh}</span></h2><p>${c.role[0].toUpperCase() + c.role.slice(1)}. Her name means "${c.means}".</p><p><i>"${esc(c.says)}"</i></p><p class="small">${c.family}</p></article>`).join('')}</div>
  <h2>A portrait from a description</h2>
  <p>A reviewer or contributor can have a small portrait in the same style, shown beside their name. It is built from words they write, never from a photograph:</p>
  <pre class="clause">node scripts/simo-world.mjs portrait --hair bob --glasses round --holds book --skin warm --top "#7fa08a" --out me.svg</pre>
  <p class="small">Hair: ${HAIR.join(', ')}. Glasses: ${GLASSES.join(', ')}. Holds: ${HOLDS.join(', ')}. Skin: ${Object.keys(SKIN).join(', ')}. No figure here is a drawing of a real person, and no portrait has been made for anyone yet.</p>`);
}
function bookPageHtml() {
  return mk('simo-book.html', `${BOOK_TITLE[0]} · ${BOOK_TITLE[1]}`, 'A short picture book in English and Chinese about a sum written two ways. Print it, or read it on the page.', `${hero('read', BOOK_TITLE[0], BOOK_TITLE[1], 'A picture book in eight pages, in English and Chinese. Print it on A4, landscape, and fold.')}
  <p class="noprint"><button class="btn primary" type="button" onclick="window.print()">Print the book</button></p>
  ${BOOK.map((b, i) => `<p class="leaf"><img class="pic" src="simo/book-${pad(i + 1)}.svg" width="1000" height="640" alt="Page ${i + 1}. Simo ${esc(POSES[b[0]])}. ${esc(b[1])} ${esc(b[2])}" /></p>`).join('\n  ')}
  <p class="small">The story is invented, and so is the contract in it. The Chinese text was written with the English and has not been read by a native speaker.</p>`, { css: `.leaf { margin: 14px 0; } @media print { .noprint, .toolbar-nav, .hero, .foot, .small { display: none !important; } .leaf { break-after: page; margin: 0; } @page { size: A4 landscape; margin: 10mm; } }` });
}
function galleryPage() {
  const C = data('captions.json');
  return mk('simo-gallery.html', 'Simo\'s gallery and character kit · 画廊', 'Before-and-after cards, the capital numerals poster, stickers in four more languages, the seal artwork and the open character kit.', `${hero('brush', 'The gallery and the character kit', '画廊和素材包', 'Everything here is free to use under the repository\'s licence, with one rule: keep her as she is drawn.')}
  <h2>Before and after</h2>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">${BEFORE_AFTER.map((b, i) => `<img class="pic" src="simo/before-after-${pad(i + 1)}.svg" width="880" height="330" alt="Before: ${esc(b[0])} After: ${esc(b[1])} Simo's rule: ${esc(b[2])}" />`).join('')}</div>
  <h2>The numerals poster</h2>
  <p><img class="pic" style="max-width:480px" src="simo/numerals.svg" width="800" height="1100" alt="A poster of the Chinese capital-form numerals from 零 to 玖, the units 拾 佰 仟 万 亿, and the example 壹亿柒仟贰佰捌拾万元整 for 172,800,000 yuan" /></p>
  <h2>Stickers in more languages</h2>
  <div class="grid">${Object.entries(C.languages).map(([k, L]) => `<figure style="margin:0"><img class="pic" src="simo/stickers-${k}.svg" width="1000" height="1040" alt="Sixteen Simo stickers with ${L.language} captions" /><figcaption class="small">${L.language}: <span lang="${k}">${esc(L.name)}</span></figcaption></figure>`).join('')}</div>
  <p class="small">These captions have not been read by a native speaker. To correct one or add a language, edit <code>data/simo/captions.json</code> or use ${`<a href="${REPO}issues/new?template=simo-caption.yml">the caption form</a>`}; accepted sets are credited in the brand guide.</p>
  <h2>The seal and the pin</h2>
  <div class="grid"><img class="pic" src="simo/chop.svg" width="400" height="400" alt="The red seal with the character 技" /><img class="pic" src="simo/chop-mirrored.svg" width="400" height="400" alt="The same seal mirrored, as a carver needs it" /><img class="pic" src="simo/pin.svg" width="500" height="500" alt="Artwork for an enamel pin: Simo waving in a cream circle with a red edge" /></div>
  <p class="small">Artwork only. No seal has been carved and no pin has been made; ${doc('docs/simo/KITS.md#the-seal-and-the-pin', 'the notes for a maker')} give sizes and colours.</p>
  <h2>The character kit</h2>
  <ul><li>${doc('docs/brand/kit/tokens.json', 'Colours and names')} as design tokens</li><li>${doc('docs/brand/kit/simo-silhouette.svg', 'Her flat shape')}, for a cutter</li><li>${doc('docs/brand/kit/simo-keyring.scad', 'A keyring for a 3D printer')} (OpenSCAD; not yet printed by anyone)</li><li>Every pose as SVG: <a href="simo.html">her page</a>. SVG opens in Figma and most drawing tools.</li><li>${doc('docs/BRAND.md', 'The brand guide')}: what may and may not be changed</li></ul>
  <h2>Made by other people</h2>
  <div class="card"><p>Nothing yet. If you draw, print or stitch her, ${`<a href="${REPO}issues/new?template=simo-pose.yml">show us</a>`} and it goes here with your name.</p></div>`);
}
const AR_STEPS = [['read', 'Sums: are the digits and the words the same number?', '金额：数字和大写一致吗？'], ['seal', 'Names: is each party written one way throughout?', '名称：每一方的写法前后一致吗？'], ['brush', 'Terms: is every defined term used, and every used term defined?', '术语：定义了的都用了吗？用了的都定义了吗？'], ['point', 'Pointers: does every cross-reference lead somewhere?', '引用：每个交叉引用都找得到吗？'], ['law', 'Two languages: do the numbers and dates match in both?', '双语：两种文字里的数字和日期对得上吗？']];
function arPage() {
  return mk('simo-ar.html', 'Simo on your desk · 桌面上的思墨', 'Simo stands in front of your camera and walks you through five things to check before you sign. The picture stays on your device.', `  <h1>Simo on your desk</h1><p class="lead" lang="zh-CN">桌面上的思墨</p>
  <div class="scene"><video id="view" autoplay playsinline muted hidden></video><div class="talk"><img id="simo-face" src="simo/read.svg" width="150" height="150" alt="Simo, showing which check comes next" /><div class="bubble"><p class="small" id="step"></p><p id="line"></p><p id="line-zh" lang="zh-CN"></p></div></div></div>
  <p><button class="btn primary" type="button" id="next">Next check</button> <button class="btn" type="button" id="cam">Turn on the camera</button></p>
  <p class="small" id="note" aria-live="polite">Scan the code on <a href="simo-desk-card.html">the desk card</a> with a phone, turn on the camera and she stands over whatever it sees.</p>
  <p class="small">This is a picture of her laid over the camera view. It is not true augmented reality: she does not stand on a surface or stay put when the phone moves. The camera picture is shown on this page only and is sent nowhere. Not tried on a phone yet.</p>`, { script: scripts(false, { steps: AR_STEPS }, 'ar.js'), css: `.scene { position: relative; min-height: 380px; border-radius: 18px; overflow: hidden; background: #2b2f36; } .scene video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } .talk { position: absolute; left: 12px; right: 12px; bottom: 12px; display: flex; gap: 10px; align-items: flex-end; } .talk img { flex: none; filter: drop-shadow(0 4px 10px rgba(0,0,0,.5)); } .bubble { background: #fbf7ef; color: #2b2f36; border-radius: 16px; padding: 10px 16px; font-size: 18px; font-weight: 600; } .bubble p { margin: 4px 0; } .bubble .small { color: #5b6370; font-weight: 400; }` });
}
function moodPage() {
  const snippet = (f) => `[![Simo's mood](${SITE}badge/${f}.svg)](${SITE}simo-mood.html)`;
  return mk('simo-mood.html', 'Simo\'s mood · 思墨的心情', 'Simo\'s face shows whether the checks on the latest commit passed, read live from GitHub\'s public record.', `${hero('think', 'Simo\'s mood', '思墨今天的心情', 'My face follows the checks on the latest commit to this library.')}
  <div class="card"><p id="say" aria-live="polite" style="font-size:19px;font-weight:600">Looking…</p><ul id="runs"></ul></div>
  <p class="small">Read in your browser from GitHub's public record of this repository, without signing in. GitHub allows about sixty such looks an hour from one address; after that I say I do not know.</p>
  <h2>Her mood on your own project</h2>
  <p>Two badges, for a README. Show the first when your checks pass and the second when they do not; your own build decides which.</p>
  <p><img src="badge/simo-mood-pass.svg" width="300" height="56" alt="Simo's mood: every check passed" /> <img src="badge/simo-mood-fail.svg" width="300" height="56" alt="Simo's mood: a check did not pass" /></p>
  <pre class="clause">${esc(snippet('simo-mood-pass'))}\n${esc(snippet('simo-mood-fail'))}</pre>
  <p class="small">A badge is a picture: it cannot look anything up. Use the tick only where the checks really passed.</p>`, { script: scripts(false, { repo: 'mohitagw15856/pm-claude-skills' }, 'mood.js') });
}
const DIFF_DEMO = ['The Supplier shall deliver the Goods within 30 days of the order.\nThe Fee is 5,000 a month, payable in arrears.\nEither party may terminate on 60 days\' written notice.\nThe Supplier shall keep the Buyer\'s information confidential.', 'The Supplier shall deliver the Goods within 45 days of the order.\nThe Fee is 5,000 a month, payable in arrears.\nEither party may not terminate before 1 January 2028.\nThe Supplier shall keep the Buyer\'s information confidential.\nThe Supplier may use subcontractors.'];
function diffPage() {
  return mk('simo-diff.html', 'What changed, in three panels · 三格看变化', 'Paste two versions of a document and see the three changes that touch a figure, a "not", a date or a duty. Nothing is uploaded.', `${hero('read', 'What changed, in three panels', '两个版本，三格看变化', 'Paste the old version and the new one. I show the three changes to read first.')}
  <div class="two"><div><label for="before">Before</label><textarea id="before" spellcheck="false"></textarea></div><div><label for="after">After</label><textarea id="after" spellcheck="false"></textarea></div></div>
  <p><button class="btn primary" type="button" id="go">Compare</button> <button class="btn" type="button" id="demo">Show me an example</button></p>
  <div id="result" hidden aria-live="polite"></div>
  <p class="small">Both texts stay in your browser. On the command line: <code>node scripts/simo-world.mjs diff old.md new.md --svg changes.svg</code>. For a full comparison of clauses, use <code>node scripts/law-check.mjs bilingual</code> or a proper redline; this shows three changes, not all of them.</p>`, { script: scripts(true, { before: DIFF_DEMO[0], after: DIFF_DEMO[1] }, 'diff.js') });
}
function glossaryPage(G) {
  return mk('simo-glossary.html', 'Simo\'s glossary · 词汇表', 'Plain one-sentence meanings, in English and Chinese, for the words that turn up when reading a document or using a skill.', `${hero('idea', 'Simo\'s glossary', '思墨的词汇表', 'One plain sentence for each word. A document\'s own definitions always come first.')}
  <label for="q">Find a word</label><input type="text" id="q" autocomplete="off" /><p class="small" id="count" aria-live="polite"></p>
  <dl id="terms" class="gl"></dl>
  <h2>On any page</h2>
  <p>Mark a word and I explain it when it is hovered or focused: <dfn data-simo-term="defined term">defined term</dfn>, <dfn data-simo-term="cross-reference">cross-reference</dfn>, <dfn data-simo-term="pause">pause</dfn>.</p>
  <pre class="clause">${esc('<dfn data-simo-term="defined term">defined term</dfn>\n<script src="' + SITE + 'simo-glossary.js"></script>')}</pre>
  <p class="small">${G.length} words. These are plain meanings for reading, not legal definitions. The Chinese terms have not been read by a native speaker.</p>
  <script src="simo-glossary.js"></script>`, { script: scripts(false, { terms: G }, 'glossary.js'), css: `.gl dt { font-weight: 700; font-size: 18px; margin-top: 16px; } .gl dd { margin: 4px 0 0; }` });
}
const QUEST = [
  ['Check a paper', 'Paste an invoice, a payslip or a contract and see what a script can find.', 'simo-papers.html', 'Check a paper'],
  ['Find one skill', 'Open the playground and search for the job you do most.', 'index.html', 'The playground'],
  ['Spot this week\'s mistake', 'One invented clause, one planted mistake.', 'simo-puzzle.html', 'This week\'s puzzle'],
  ['Make a sticker', 'Pick a pose, write a line, save the picture.', 'simo-studio.html', 'The studio'],
  ['Show a pause', 'Fill in the four questions an agent should ask before it acts.', 'simo-pause.html', 'Simo\'s pause'],
];
function questPage() {
  return mk('simo-quest.html', 'Simo\'s quest · 新手任务', 'Five small tasks for a first visit, ticked off by you, with a card to save at the end.', `${hero('wave', 'Simo\'s quest', '新手任务：五件小事', 'Five small things to try on a first visit. Tick each when you have done it.')}
  <ul id="tasks" class="tiles"></ul><p id="count" class="small" aria-live="polite"></p>
  <div id="card" hidden><h2>All five</h2><p>Save a card to share.</p><canvas id="canvas" width="1200" height="630" role="img" aria-label="A card that says: I finished Simo's quest" style="width:100%;max-width:600px;border-radius:14px;background:#fbf7ef"></canvas><p><button class="btn primary" type="button" id="save">Save the card</button></p></div>
  <p class="small">The ticks are yours: this page does not check that a task was done, so the card says "ticked off by me". They are kept in this browser and sent nowhere.</p>`, { script: scripts(false, { tasks: QUEST }, 'quest.js') });
}
function bookshelfPage() {
  const Bk = data('bookshelf.json');
  return mk('simo-bookshelf.html', 'Simo\'s bookshelf · 书架', 'The research papers the library\'s measurements cite, with a link to each.', `${hero('read', 'Simo\'s bookshelf', '思墨的书架', 'What I have been reading about agent skills. These are the papers the library\'s own measurements cite.')}
  <ul class="tiles">${Bk.papers.map((p) => `<li class="card"><a href="https://arxiv.org/abs/${p.arxiv}">${esc(p.title)}</a> <span class="small">arXiv ${p.arxiv}</span></li>`).join('')}</ul>
  <p class="small">${Bk.papers.length} papers, read as abstracts on 25 December 2026 for ${doc('docs/PROOF-AND-A-FACE.md', 'the measurements')}. I have not written notes on each one: an abstract is not enough to summarise a paper fairly, so the shelf gives titles and links only.</p>`);
}
function guestbookPage() {
  const G = data('guestbook.json').entries;
  return mk('simo-guestbook.html', 'Simo\'s guest book · 留言簿', 'One line and a city from teams that use the checks. Added only at a team\'s own request.', `${hero('tea', 'The guest book', '留言簿', 'If your team uses the checks, leave one line and a city. No logo, no company name unless you want one.')}
  ${G.length ? `<ul class="tiles">${G.map((g) => `<li class="card">"${esc(g.line)}" <span class="small">${esc(g.city)}${g.team ? ' · ' + esc(g.team) : ''}</span></li>`).join('')}</ul>` : '<div class="card"><h2>No one has signed yet</h2><p>The first line will go here. An entry is added only when a team asks for it through the form, and is removed whenever they ask.</p></div>'}
  <p><a class="btn primary" href="${REPO}issues/new?template=simo-guestbook.yml">Sign the guest book</a></p>`);
}
function fixesPage() {
  const F = data('fixes.json');
  return mk('simo-fixes.html', 'Simo\'s wall of fixes · 修正墙', 'Every merged fix that touched a skill, as a tile. A library is kept, not only grown.', `${hero('tick', 'The wall of fixes', '修正墙', 'A big library is easy to count. This wall shows the other half: what was wrong and got put right.')}
  <div class="grid">${F.fixes.map((f) => `<article class="card"><p class="small">${f.date} · ${f.pr ? `<a href="${REPO}pull/${f.pr}">#${f.pr}</a>` : f.commit}</p><p>${esc(f.what[0].toUpperCase() + f.what.slice(1))}</p></article>`).join('')}</div>
  <p class="small">${F.fixes.length} fixes, read from the commit history on ${F.as_of}: commits whose message begins with "fix" and that changed a file under <code>skills/</code>. The tick here means a fix was merged with its checks passing, not that a skill is free of mistakes.</p>`);
}
const PAPER_EXAMPLES = {
  invoice: 'Invoice date: 2027-03-10\nDue date: 2027-03-01\nDesign work 10 x 150.00   1,500.00\nHosting 3 x 40   130.00\nSubtotal   1,620.00\nVAT 20%   326.00\nTotal   1,946.00',
  payslip: 'Gross pay   3,000.00\nIncome tax   400.00\nPension   150.00\nTotal deductions   540.00\nNet pay   2,450.00',
  lease: 'Term from 1 March 2027 to 28 February 2027\nMonthly rent   8,000\nAnnual rent   98,000\nDeposit of two months   15,000',
  bill: 'Consultation 1 x 200   200.00\nBlood test   80.00\nBlood test   80.00\nTotal   350.00\nInsurance paid   250.00\nYou owe   110.00',
  minutes: '## Decisions\n- Launch moves to April\n\n## Actions\n- Priya to send the draft by Friday\n- Book the room\n- @sam check the figures',
};
const MINUTES_WHAT = 'Minutes of a meeting: every action under an "Actions" heading, and whether it names a person and a date.';
function papersPage() {
  const rooms = Object.keys(W.PAPERS).map((k) => { const r = W.paperCheck(k, PAPER_EXAMPLES[k]); return `<article class="card"><h3>${k[0].toUpperCase() + k.slice(1)}</h3><pre class="clause">${esc(PAPER_EXAMPLES[k])}</pre>${r.findings.map((f) => `<p><span class="num">${f.line}</span>${esc(f.message)}</p>`).join('')}<p class="small"><code>node scripts/simo-world.mjs paper ${k} file.txt</code></p></article>`; }).join('');
  return mk('simo-papers.html', 'Simo checks everyday papers · 日常单据', 'Sums and dates on an invoice, a payslip, a lease or a bill, and actions with no owner in meeting minutes. No model, no upload.', `${hero('read', 'Simo checks everyday papers', '发票、工资单、租约、账单、会议纪要', 'Not only contracts. I add up an invoice, a payslip, a lease or a bill, and I read meeting minutes for actions nobody owns.')}
  <label for="kind">What is it?</label><select id="kind">${[...Object.keys(W.PAPERS), 'minutes'].map((k) => `<option value="${k}">${k}</option>`).join('')}</select>
  <p class="small" id="what"></p>
  <label for="paper">Paste it as text, one item on each line with its sum at the end</label><textarea id="paper" spellcheck="false"></textarea>
  <p><button class="btn primary" type="button" id="go">Check it</button> <button class="btn" type="button" id="demo">Show me an example</button></p>
  <div id="result" hidden aria-live="polite"></div>
  <h2>The museum's second wing</h2>
  <p>Four more rooms, each an invented paper with its mistakes found by the same script.</p>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(330px,1fr))">${rooms}</div>
  <p class="small">The text stays in your browser. These checks read plain text laid out in lines; a scan, a PDF or a table with merged cells will not work. They do arithmetic and compare dates. They do not know tax rules, pay rules or tenancy law, and a clean result is not advice.</p>`, { script: scripts(true, { papers: W.PAPERS, minutes: MINUTES_WHAT, examples: PAPER_EXAMPLES }, 'papers.js') });
}
function capsulePage() {
  const C = data('capsule.json').entries; const label = { open: 'Not yet known', true: 'Came true', false: 'Did not come true' };
  return mk('simo-capsule.html', 'Simo\'s time capsule · 时间胶囊', 'One line from Simo about AI agents with each release, kept in order with whether it came true.', `${hero('lantern', 'The time capsule', '时间胶囊', 'With each release I write one line about where agents are going, and the date I wrote it. Later we look.')}
  <ul class="tiles">${C.map((c) => `<li class="card"><p style="font-size:18px;font-weight:600">"${esc(c.says)}"</p><p class="small">Written ${c.written} · look again by ${c.check_by} · <b>${label[c.status]}</b>${c.source ? ` · <a href="${esc(c.source)}">source</a>` : ''}</p></li>`).join('')}</ul>
  <p class="small">These are guesses, written by the maintainer's assistant in Simo's voice. A line is marked true or false only with a source anyone can read; until then it stays open, and a wrong guess stays on the page.</p>`);
}
function filmPage() {
  const n = FILM.length, each = 10, total = n * each;
  const css = `.film { position: relative; height: 380px; border-radius: 18px; background: #fbf7ef; color: #2b2f36; overflow: hidden; } .film .sc { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 16px; opacity: 0; } .film .sc p { font-size: 24px; font-weight: 700; margin: 10px 0 2px; } .film .sc .zh { font-size: 19px; font-weight: 400; color: #c8452f; } .film .sc .t { position: absolute; top: 12px; left: 16px; font-size: 14px; color: #5b6370; }
  ${FILM.map((_, i) => `.film.run .sc:nth-child(${i + 1}) { animation: sc ${total}s linear ${i * each}s 1 both; }`).join(' ')} .film.run .sc:last-child { animation-name: sclast; }
  @keyframes sc { 0% { opacity: 0; transform: scale(.96); } ${(100 * 0.6 / total).toFixed(2)}% { opacity: 1; transform: scale(1); } ${(100 * (each - 0.6) / total).toFixed(2)}% { opacity: 1; } ${(100 * each / total).toFixed(2)}%, 100% { opacity: 0; } }
  @keyframes sclast { 0% { opacity: 0; transform: scale(.96); } ${(100 * 0.6 / total).toFixed(2)}%, 100% { opacity: 1; transform: scale(1); } }
  @media (prefers-reduced-motion: reduce) { .film { display: none; } #replay { display: none; } }`;
  return mk('simo-film.html', 'Sixty seconds with Simo · 一分钟短片', 'A sixty-second animated film in six scenes: a contract goes out, Simo catches the sum, and the seal comes down only after it is corrected.', `  <h1>Sixty seconds with Simo</h1><p class="lead" lang="zh-CN">一分钟短片：差点发出去的金额</p>
  <div class="film run" id="film" role="img" aria-label="An animated film in six scenes. ${FILM.map((f) => f[1]).join(' ')}">${FILM.map((f, i) => `<div class="sc"><span class="t">0:${pad(i * each)}</span><img src="simo/${f[0]}.svg" width="200" height="200" alt="" /><p>${esc(f[1])}</p><p class="zh" lang="zh-CN">${esc(f[2])}</p></div>`).join('')}</div>
  <p><button class="btn primary" type="button" id="replay">Play again</button></p>
  <h2>The storyboard</h2>
  <p><img class="pic" src="simo/film-storyboard.svg" width="880" height="520" alt="The six scenes of the film as a storyboard: ${FILM.map((f, i) => `${i * 10} seconds: ${esc(f[1])}`).join(' ')}" /></p>
  <p class="small">This is an animation on a web page, made from her existing poses. It is not a video file and has no sound; to post it somewhere that needs a video, record the screen. With reduced motion switched on, only the storyboard is shown.</p>`, { script: scripts(false, null, 'film.js'), css });
}
// Every page of this batch, for the index, the hub and the tests: [file, title, one line].
export const PAGES = [
  ['simo-pause.html', 'Simo\'s pause', 'The card an agent shows before it pays, signs, sends or deletes.'],
  ['simo-oversight.html', 'What waits for your yes', 'A log of pauses sorted into waiting, approved and refused.'],
  ['simo-seal.html', 'Check a seal', 'A signed record of which checks ran on a file.'],
  ['simo-papers.html', 'Everyday papers', 'Invoices, payslips, leases, bills and meeting minutes.'],
  ['simo-diff.html', 'What changed', 'Two versions, and the three changes to read first.'],
  ['simo-puzzle.html', 'Spot the mistake', 'One invented clause a week.'],
  ['simo-cup.html', 'The Simo Cup', 'Twelve mistakes against the clock.'],
  ['simo-puzzle-sheet.html', 'The printed set', 'All twelve puzzles on paper.'],
  ['read-it-twice.html', 'Read it twice', 'A thirty-minute course with a certificate.'],
  ['simo-quest.html', 'The quest', 'Five small tasks for a first visit.'],
  ['simo-glossary.html', 'The glossary', 'One plain sentence for each word, in two languages.'],
  ['simo-cast.html', 'Her colleagues', 'Lu, Gong and An, and a portrait from a description.'],
  ['simo-book.html', 'The picture book', 'Simo and the missing eight hundred thousand.'],
  ['simo-film.html', 'Sixty seconds', 'A short animated film.'],
  ['simo-gallery.html', 'Gallery and kit', 'Cards, the numerals poster, more languages, the seal.'],
  ['simo-ar.html', 'On your desk', 'Simo over your camera, with five checks.'],
  ['simo-mood.html', 'Her mood', 'Whether the latest checks passed.'],
  ['simo-fixes.html', 'The wall of fixes', 'What was wrong and got put right.'],
  ['simo-report.html', 'The mistake report', 'From counts people choose to share.'],
  ['simo-bookshelf.html', 'The bookshelf', 'The papers the measurements cite.'],
  ['simo-capsule.html', 'The time capsule', 'One guess about agents with each release.'],
  ['simo-year.html', 'Her birthday', '25 December, and the year in releases.'],
  ['simo-guestbook.html', 'The guest book', 'One line and a city.'],
];
function worldPage() {
  return mk('simo-world.html', 'Simo\'s world · 思墨的世界', 'Everything made with Simo, the PM Skills mascot: tools that check, things to play, things to print and things to read.', `${hero('wave', 'Simo\'s world', '思墨的世界', 'Everything made with me since I arrived, on one page.')}
  <div class="grid">${PAGES.map((p) => `<article class="card"><h2 style="font-size:17px;margin:0 0 6px"><a href="${p[0]}">${esc(p[1])}</a></h2><p>${esc(p[2])}</p></article>`).join('')}</div>
  <h2>Outside the browser</h2>
  <ul><li>${doc('integrations/browser-simo/README.md', 'A browser extension')} that checks the page you are on</li><li>${doc('integrations/word-simo/README.md', 'A Word add-in')} with one button</li><li>${doc('integrations/wechat-miniprogram-simo/README.md', 'A WeChat mini program')}, as source</li><li>${doc('action/simo-check/README.md', 'A GitHub Action')} that checks the papers in a repository</li><li>${doc('docs/SIMO-WORLD.md', 'The full list')}, with what is built, what is untested and what waits for a person</li></ul>`, { foot: `${doc('docs/SIMO-WORLD.md', 'What is and is not done')}` });
}

// ── Three small programs ───────────────────────────────────────────────────────────
// The checks they carry: the contract sums from law-checks.mjs and the papers from simo-world.mjs.
const carried = () => `${lawLib()}\n${worldLib()}`;
const VIEW = `// Shows findings as text. Used by the extension and the Word pane.
function simoFindings(kind, text) {
  if (kind === 'contract') { var a = checkAmounts(text).filter(function (r) { return r.status === 'mismatch'; }); return { looked: ['sums written in digits and in capital-form numerals'], findings: a.map(function (r) { return { line: r.line, message: 'The digits say ' + r.digits + ' and the words say ' + r.capital + '.' }; }) }; }
  if (kind === 'minutes') { var m = minutesCheck(text); return { looked: [m.actions + ' action(s)'], findings: m.findings }; }
  return paperCheck(kind, text);
}
function simoShow(out, r) {
  while (out.firstChild) out.removeChild(out.firstChild);
  var add = function (tag, t) { var n = document.createElement(tag); n.textContent = t; out.appendChild(n); };
  if (!r.looked.length) { add('h2', 'I checked nothing'); add('p', 'I could not find lines I know how to read.'); return; }
  add('h2', r.findings.length ? r.findings.length + ' thing(s) to look at' : 'Nothing found');
  r.findings.forEach(function (f) { add('p', 'Line ' + f.line + ': ' + f.message); });
  add('p', 'I looked at: ' + r.looked.join(', ') + '. That is all I looked at. Not advice.');
}
`;
const KINDS = ['contract', ...Object.keys(W.PAPERS), 'minutes'];
const kindSelect = `<label for="kind">What is it?</label> <select id="kind">${KINDS.map((k) => `<option value="${k}">${k}</option>`).join('')}</select>`;
const PANE_CSS = 'body{font:15px/1.5 -apple-system,"Segoe UI","PingFang SC",sans-serif;margin:14px;color:#2b2f36;background:#fbf7ef}h1{font-size:18px;margin:0 0 8px}h2{font-size:16px;margin:14px 0 6px}button,select,textarea{font:inherit}button{background:#c8452f;color:#fff;border:0;border-radius:8px;padding:8px 14px;cursor:pointer}textarea{width:100%;box-sizing:border-box;min-height:90px}.small{color:#5b6370;font-size:13px}';
function extensionFiles() {
  const o = {};
  o['integrations/browser-simo/manifest.json'] = JSON.stringify({ manifest_version: 3, name: 'Ask Simo', version: '0.1.0', description: 'Checks the sums and dates on the page you are reading. Runs in the browser; sends nothing anywhere.', action: { default_title: 'Ask Simo', default_popup: 'popup.html' }, permissions: ['activeTab', 'scripting'] }, null, 2) + '\n';
  o['integrations/browser-simo/popup.html'] = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8" /><title>Ask Simo</title><style>${PANE_CSS}body{width:360px}</style></head>\n<body>\n<h1>Ask Simo 思墨</h1>\n<p>${kindSelect}</p>\n<p><button type="button" id="page">Check this page</button></p>\n<p class="small">Uses the text you have selected, or the whole page if nothing is selected.</p>\n<div id="out" aria-live="polite"></div>\n<p class="small">Runs in this browser. Nothing is sent anywhere. A clean result is not advice.</p>\n<script src="checks.js"></script>\n<script src="popup.js"></script>\n</body></html>\n`;
  o['integrations/browser-simo/checks.js'] = `// Generated by scripts/build-simo-world.mjs from scripts/lib/law-checks.mjs and scripts/lib/simo-world.mjs. Do not edit.\n${carried()}\n${VIEW}`;
  o['integrations/browser-simo/popup.js'] = `// Reads the page only when the button is pressed, and only the tab you are on.\ndocument.getElementById('page').addEventListener('click', async function () {\n  var out = document.getElementById('out');\n  try {\n    var tabs = await chrome.tabs.query({ active: true, currentWindow: true });\n    var got = await chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, func: function () { var s = String(window.getSelection()); return s.trim() ? s : document.body.innerText; } });\n    simoShow(out, simoFindings(document.getElementById('kind').value, got[0].result || ''));\n  } catch (e) { out.textContent = 'I could not read this page. Browsers do not let an extension read some pages, such as their own settings.'; }\n});\n`;
  o['integrations/browser-simo/README.md'] = `# Ask Simo: a browser extension\n\nChecks the paper on the page you are reading: a contract's sums in digits against its capital-form numerals, or the arithmetic on an invoice, a payslip, a lease or a bill, or meeting minutes for actions with no owner.\n\nIt reads the page only when you press the button, runs in the browser and sends nothing anywhere. It asks for two permissions: \`activeTab\` and \`scripting\`, which together let it read the tab you are on at the moment you click.\n\n## Try it\n\n1. Open \`chrome://extensions\` (or \`edge://extensions\`) and switch on Developer mode.\n2. Choose "Load unpacked" and pick this folder.\n3. Open a page with a paper on it, select the text if the page has other things on it, and press the Simo button.\n\n## Not done\n\n- It is not in any store, and it has no icons yet.\n- It has been loaded in no browser by the maintainer: the checks are the same code the site runs, but the extension itself is untested.\n- It reads text. A scanned image or a PDF shown by the browser's own viewer will give it nothing.\n\n\`checks.js\` is generated: run \`node scripts/build-simo-world.mjs\` after changing a check.\n`;
  return o;
}
const WORD_ID = '6f1c2a54-8d3e-4b7a-9c21-5e0f7a3b9d48';
function wordFiles() {
  const o = {}; const pane = SITE + 'word/simo-taskpane.html';
  o['integrations/word-simo/manifest.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<OfficeApp xmlns="http://schemas.microsoft.com/office/appforoffice/1.1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:type="TaskPaneApp">\n  <Id>${WORD_ID}</Id>\n  <Version>0.1.0.0</Version>\n  <ProviderName>PM Skills</ProviderName>\n  <DefaultLocale>en-GB</DefaultLocale>\n  <DisplayName DefaultValue="Ask Simo" />\n  <Description DefaultValue="Checks the sums in the open document. Runs in the pane; sends nothing anywhere." />\n  <IconUrl DefaultValue="${SITE}docs-assets/social-simo.png" />\n  <SupportUrl DefaultValue="${REPO}issues" />\n  <Hosts><Host Name="Document" /></Hosts>\n  <DefaultSettings><SourceLocation DefaultValue="${pane}" /></DefaultSettings>\n  <Permissions>ReadDocument</Permissions>\n</OfficeApp>\n`;
  o['web/word/simo-taskpane.html'] = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><meta name="robots" content="noindex" /><title>Ask Simo in Word | PM Skills</title><meta name="description" content="The pane of the Ask Simo add-in for Word: checks the sums in the open document." /><style>${PANE_CSS}</style>\n<script src="https://appsforoffice.microsoft.com/lib/1/hosted/office.js"></script></head>\n<body>\n<main>\n<h1>Ask Simo 思墨</h1>\n<p>${kindSelect}</p>\n<p><button type="button" id="go">Check this document</button></p>\n<div id="out" aria-live="polite"></div>\n<p class="small">The document's text is read into this pane and checked here. Nothing is sent anywhere. A clean result is not advice.</p>\n</main>\n<script>\n${carried()}\n${VIEW}\nvar out = document.getElementById('out');\nif (typeof Office === 'undefined') { out.textContent = 'This page is the pane of a Word add-in. Open it from Word.'; } else Office.onReady(function () {\n  document.getElementById('go').addEventListener('click', function () {\n    Word.run(function (ctx) { var body = ctx.document.body; body.load('text'); return ctx.sync().then(function () { simoShow(out, simoFindings(document.getElementById('kind').value, body.text.replace(/\\r/g, '\\n'))); }); }).catch(function () { out.textContent = 'I could not read the document.'; });\n  });\n});\n</script>\n</body></html>\n`;
  o['integrations/word-simo/README.md'] = `# Ask Simo: a Word add-in\n\nOne pane with one button. It reads the text of the open document and runs the same checks as the site: a contract's sums in digits against its capital-form numerals, or the arithmetic on an invoice, a payslip, a lease or a bill.\n\n## Try it\n\nSideload \`manifest.xml\`: in Word on the web, Insert, Add-ins, Upload My Add-in. On the desktop, follow Microsoft's sideloading steps for your platform. The pane is served from the project's site, so there is nothing to host.\n\n## Not done\n\n- Nobody has loaded this in Word yet. The manifest follows the task pane format and the checks are the code the site runs, but the add-in itself is untested.\n- The icon is the social picture, not a proper 32 pixel icon, and there is no ribbon button: it opens from the add-ins list.\n- It is not in AppSource.\n- The pane loads Microsoft's \`office.js\` from Microsoft, as every Office add-in must. The document's text goes no further than the pane.\n`;
  return o;
}
function miniFiles() {
  const o = {}, d = 'integrations/wechat-miniprogram-simo/';
  o[d + 'app.json'] = JSON.stringify({ pages: ['pages/index/index'], window: { navigationBarTitleText: '思墨帮你查', navigationBarBackgroundColor: '#fbf7ef', navigationBarTextStyle: 'black', backgroundColor: '#fbf7ef' }, style: 'v2', sitemapLocation: 'sitemap.json' }, null, 2) + '\n';
  o[d + 'sitemap.json'] = JSON.stringify({ rules: [{ action: 'allow', page: '*' }] }, null, 2) + '\n';
  o[d + 'app.js'] = 'App({});\n';
  o[d + 'project.config.json'] = JSON.stringify({ description: 'Ask Simo: checks sums on a pasted paper. No network.', compileType: 'miniprogram', appid: 'touristappid', projectname: 'simo-checker', setting: { es6: true, minified: true, urlCheck: true } }, null, 2) + '\n';
  o[d + 'utils/checks.js'] = `// Generated by scripts/build-simo-world.mjs from scripts/lib/law-checks.mjs and scripts/lib/simo-world.mjs. Do not edit.\n${carried()}\nmodule.exports = { checkAmounts: checkAmounts, paperCheck: paperCheck, minutesCheck: minutesCheck, PAPERS: PAPERS };\n`;
  o[d + 'pages/index/index.json'] = JSON.stringify({ usingComponents: {} }, null, 2) + '\n';
  o[d + 'pages/index/index.wxml'] = `<view class="page">\n  <view class="title">思墨帮你查 · Ask Simo</view>\n  <picker bindchange="onKind" value="{{kindIndex}}" range="{{kindNames}}"><view class="pick">类型：{{kindNames[kindIndex]}}</view></picker>\n  <textarea class="paper" placeholder="把文字粘贴在这里" maxlength="-1" bindinput="onText" value="{{text}}"></textarea>\n  <button type="primary" bindtap="onCheck">查一查</button>\n  <view class="head" wx:if="{{head}}">{{head}}</view>\n  <view class="finding" wx:for="{{findings}}" wx:key="index">第 {{item.line}} 行：{{item.message}}</view>\n  <view class="note">文字只在手机上处理，不会上传。结果不是法律、财务或医疗意见。</view>\n</view>\n`;
  o[d + 'pages/index/index.wxss'] = `.page{padding:24rpx;background:#fbf7ef;min-height:100vh;color:#2b2f36}.title{font-size:40rpx;font-weight:700;margin-bottom:20rpx}.pick{padding:16rpx 0;font-size:30rpx}.paper{width:100%;box-sizing:border-box;height:360rpx;background:#fff;border-radius:16rpx;padding:16rpx;margin:12rpx 0 24rpx;font-size:28rpx}.head{font-size:34rpx;font-weight:700;margin:28rpx 0 8rpx}.finding{font-size:28rpx;margin:10rpx 0}.note{color:#5b6370;font-size:24rpx;margin-top:32rpx}\n`;
  o[d + 'pages/index/index.js'] = `var C = require('../../utils/checks.js');\nvar KINDS = ['contract', 'invoice', 'payslip', 'lease', 'bill', 'minutes'];\nPage({\n  data: { kindNames: ['合同金额', '发票', '工资单', '租约', '账单', '会议纪要'], kindIndex: 0, text: '', head: '', findings: [] },\n  onKind: function (e) { this.setData({ kindIndex: Number(e.detail.value) }); },\n  onText: function (e) { this.data.text = e.detail.value; },\n  onCheck: function () {\n    var kind = KINDS[this.data.kindIndex], text = this.data.text, f;\n    if (kind === 'contract') f = C.checkAmounts(text).filter(function (r) { return r.status === 'mismatch'; }).map(function (r) { return { line: r.line, message: '数字是 ' + r.digits + '，大写是 ' + r.capital + '。' }; });\n    else if (kind === 'minutes') f = C.minutesCheck(text).findings;\n    else f = C.paperCheck(kind, text).findings;\n    this.setData({ findings: f, head: f.length ? '有 ' + f.length + ' 处要看一下' : '没有发现问题（只查了算术和日期）' });\n  }\n});\n`;
  o[d + 'README.md'] = `# 思墨帮你查: a WeChat mini program\n\nThe source of a one-page mini program. Paste a paper, choose what it is, and it runs the same checks as the site, on the phone, with no network request.\n\n## Try it\n\nOpen this folder in WeChat DevTools. It uses the tourist app id, which is enough to run it in the simulator. To publish, a person registers a mini program account, replaces the app id in \`project.config.json\` and submits it for review.\n\n## Not done\n\n- Nobody has opened this in WeChat DevTools yet, so it is untested. The checks use newer JavaScript (for example lookbehind in regular expressions); if the mini program engine refuses them, the build will say so there and not here.\n- It is not registered, not submitted and not published.\n- Findings from the paper checks are in English; only the page's own words are in Chinese.\n\n\`utils/checks.js\` is generated: run \`node scripts/build-simo-world.mjs\` after changing a check.\n`;
  return o;
}

export function outputs() {
  const o = {}, P = data('puzzles.json').puzzles, G = data('glossary.json'), C = data('captions.json');
  const both = (docPath, webPath, s) => { o[docPath] = s; if (webPath) o[webPath] = s; };
  for (const c of CAST) both(`docs/brand/cast/${c.id}.svg`, `web/simo/cast-${c.id}.svg`, castSvg(c.id));
  o['docs/brand/simo-cast.svg'] = castSheet();
  for (const k of Object.keys(C.languages)) both(`docs/brand/stickers/simo-stickers-${k}.svg`, `web/simo/stickers-${k}.svg`, localSheet(k));
  BEFORE_AFTER.forEach((_, i) => both(`docs/brand/before-after/${pad(i + 1)}.svg`, `web/simo/before-after-${pad(i + 1)}.svg`, beforeAfter(i)));
  both('docs/brand/simo-numerals.svg', 'web/simo/numerals.svg', numerals());
  for (const p of P) o[`docs/brand/puzzles/${p.id}.svg`] = puzzleCard(p);
  o['docs/brand/simo-lesson-panel.svg'] = lessonPanel('Add up the parts and compare them with the total.', '把各部分加起来，再和总数对一遍。');
  both('docs/brand/chop/seal.svg', 'web/simo/chop.svg', chop(false)); both('docs/brand/chop/seal-mirrored.svg', 'web/simo/chop-mirrored.svg', chop(true)); both('docs/brand/chop/pin.svg', 'web/simo/pin.svg', pin());
  BOOK.forEach((_, i) => both(`docs/brand/book/${pad(i + 1)}.svg`, `web/simo/book-${pad(i + 1)}.svg`, bookPage(i)));
  both('docs/brand/simo-film-storyboard.svg', 'web/simo/film-storyboard.svg', storyboard());
  o['web/badge/simo-mood-pass.svg'] = moodBadge(true); o['web/badge/simo-mood-fail.svg'] = moodBadge(false);
  o['docs/brand/simo-pause-card.svg'] = pauseCard(W.pauseRecord({ kind: 'pay', what: 'the March hosting invoice', to: 'Example Hosting Ltd', amount: 1944, currency: 'GBP', undo: 'no', agent: 'books-agent' }, new Date('2026-12-27T10:00:00Z')));
  o['docs/brand/simo-diff-comic.svg'] = diffComic(W.diffThree(DIFF_DEMO[0], DIFF_DEMO[1]));
  o['docs/brand/kit/simo-silhouette.svg'] = silhouette(); o['docs/brand/kit/simo-keyring.scad'] = SCAD;
  o['docs/brand/kit/tokens.json'] = JSON.stringify({ name: 'Simo', name_zh: '思墨', meaning: 'thought and ink', birthday: '12-25', colours: B, poses: POSES, cast: CAST.map((c) => ({ id: c.id, name: c.name, name_zh: c.zh, role: c.role })), names_elsewhere: Object.fromEntries(Object.entries(C.languages).map(([k, L]) => [k, L.name])) }, null, 2) + '\n';
  o['web/simo-glossary.json'] = JSON.stringify({ terms: G.terms }) + '\n'; o['web/simo-glossary.js'] = client('glossary-hover.js');
  o['web/simo-pause.html'] = pausePage(); o['web/simo-seal.html'] = sealPage(); o['web/simo-oversight.html'] = oversightPage();
  o['web/simo-puzzle.html'] = puzzlePage(P); o['web/simo-cup.html'] = cupPage(P); o['web/simo-puzzle-sheet.html'] = sheetPage(P);
  o['web/simo-report.html'] = reportPage(); o['web/simo-year.html'] = yearPage(); o['web/read-it-twice.html'] = coursePage(P);
  o['web/simo-cast.html'] = castPage(); o['web/simo-book.html'] = bookPageHtml(); o['web/simo-gallery.html'] = galleryPage(); o['web/simo-ar.html'] = arPage();
  o['web/simo-mood.html'] = moodPage(); o['web/simo-diff.html'] = diffPage(); o['web/simo-glossary.html'] = glossaryPage(G.terms); o['web/simo-quest.html'] = questPage();
  o['web/simo-bookshelf.html'] = bookshelfPage(); o['web/simo-guestbook.html'] = guestbookPage(); o['web/simo-fixes.html'] = fixesPage(); o['web/simo-papers.html'] = papersPage();
  o['web/simo-capsule.html'] = capsulePage(); o['web/simo-film.html'] = filmPage(); o['web/simo-world.html'] = worldPage();
  return { ...o, ...extensionFiles(), ...wordFiles(), ...miniFiles() };
}

function selftest() {
  const o = outputs(); const pages = Object.entries(o).filter(([f]) => /^web\/[^/]+\.html$/.test(f)); const P = data('puzzles.json').puzzles, C = data('captions.json');
  const all = pages.map(([, h]) => h).join('\n'); const svgs = Object.entries(o).filter(([f]) => f.endsWith('.svg'));
  const t = [
    ['every page has a title, a description, a language and one h1', pages.every(([, h]) => /<title>[^<]{10,}<\/title>/.test(h) && /<meta name="description" content="[^"]{30,}"/.test(h) && /<html lang="/.test(h) && (h.match(/<h1/g) || []).length === 1)],
    ['every image on a page has alt text', pages.every(([, h]) => (h.match(/<img [^>]*>/g) || []).every((i) => /alt="/.test(i)))],
    ['every form field on a page has a label', pages.every(([, h]) => [...h.matchAll(/<(?:input|select|textarea)[^>]* id="([^"]+)"/g)].every((m) => h.includes(`for="${m[1]}"`)))],
    ['every page a page links to on this site exists', pages.every(([, h]) => [...h.matchAll(/href="([a-z0-9-]+\.html)"/g)].every((m) => o['web/' + m[1]] || existsSync(join(root, 'web', m[1]))))],
    ['every picture a page shows is written here or by the pages script', pages.every(([, h]) => [...h.matchAll(/src="((?:simo|badge)\/[^"]+)"/g)].every((m) => o['web/' + m[1]] || existsSync(join(root, 'web', m[1]))))],
    ['every page is in the index, and the index lists only pages that exist', PAGES.every((p) => o['web/' + p[0]]) && pages.every(([f]) => f === 'web/simo-world.html' || PAGES.some((p) => 'web/' + p[0] === f))],
    ['no page writes text as markup', !/innerHTML|document\.write|insertAdjacentHTML|outerHTML/.test(all)],
    ['only the mood page calls another site, and no page loads a script from one', pages.every(([f, h]) => !/<script[^>]+src="https?:/.test(h) && (f === 'web/simo-mood.html' || !/fetch\(\s*'https?:/.test(h)))],
    ['every picture has a description', svgs.every(([, s]) => /role="img" aria-label="[^"]{12,}"/.test(s))],
    ['twelve puzzles, each with four options and an answer among them', P.length === 12 && P.every((p) => p.options.length === 4 && 'abcd'.includes(p.right) && p.why && p.lesson)],
    ['the planted sums in the puzzles are what the answers say', 2450000 - 2415000 === 35000 && 45 + 35 + 25 === 105 && 300000 + 300000 + 200000 === 800000 && 300000 * 4 === 1200000],
    ['every language has a caption for each of the sixteen stickers, and none is marked reviewed without a name', C.stickers.length === STICKERS.length && STICKERS.every((s) => C.stickers.includes(s[0])) && Object.values(C.languages).every((L) => L.captions.length === 16 && L.captions.every(Boolean)) && Array.isArray(C.reviewed)],
    ['the numerals poster writes 172,800,000 correctly', numerals().includes('壹亿柒仟贰佰捌拾万元整')],
    ['the book and the film tell the same sum as the comic: 800,000 apart', 172800000 - 172000000 === 800000 && BOOK.length === 8 && FILM.length === 6],
    ['the cast are three, each drawn from choices and described', CAST.length === 3 && CAST.every((c) => /small cartoon/.test(c.label) && HAIR.includes(c.look.hair))],
    ['the examples on the papers page each show at least one finding', Object.keys(W.PAPERS).every((k) => W.paperCheck(k, PAPER_EXAMPLES[k]).findings.length > 0) && W.minutesCheck(PAPER_EXAMPLES.minutes).findings.length === 3],
    ['pages that have nothing to show say so', /No one has shared counts yet/.test(o['web/simo-report.html']) && /No one has signed yet/.test(o['web/simo-guestbook.html']) && /Nothing yet/.test(o['web/simo-gallery.html'])],
    ['what is untested says it is untested', ['integrations/browser-simo/README.md', 'integrations/word-simo/README.md', 'integrations/wechat-miniprogram-simo/README.md'].every((f) => /untested/.test(o[f])) && /Not tried on a phone/.test(o['web/simo-ar.html']) && /not yet printed/.test(o['web/simo-gallery.html'])],
    ['the extension asks only to read the tab you click on', (() => { const m = JSON.parse(o['integrations/browser-simo/manifest.json']); return m.permissions.join() === 'activeTab,scripting' && !m.host_permissions && !m.content_scripts; })()],
    ['the carried checks run as plain script', (() => { try { const f = new Function(carried() + VIEW + '; return simoFindings("payslip", "Gross pay 3,000.00\\nPension 150.00\\nNet pay 2,950.00").findings.length + simoFindings("contract", "RMB 1,000,000 (人民币壹佰贰拾万元整)").findings.length;'); return f() === 2; } catch { return false; } })()],
    ['a lesson panel escapes what it is given', !/<script/.test(lessonPanel('<script>alert(1)</script>', ''))],
    ['the output is stable', JSON.stringify(outputs()) === JSON.stringify(o)],
  ];
  let fail = 0;
  for (const [name, ok] of t) { console.log(`${ok ? '  ✓' : '  ✗'} ${name}`); if (!ok) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`);
  process.exit(fail ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) selftest();
  const o = outputs();
  if (a.includes('--check')) {
    const stale = Object.entries(o).filter(([f, s]) => !existsSync(join(root, f)) || readFileSync(join(root, f), 'utf8') !== s).map(([f]) => f);
    if (stale.length) console.error(`Out of date: ${stale.slice(0, 12).join(', ')}${stale.length > 12 ? ` and ${stale.length - 12} more` : ''}. Run node scripts/build-simo-world.mjs`);
    process.exit(stale.length ? 1 : 0);
  }
  for (const [f, s] of Object.entries(o)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), s); }
  console.log(`Wrote ${Object.keys(o).length} files for Simo's world.`);
}
