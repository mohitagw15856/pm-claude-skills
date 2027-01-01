#!/usr/bin/env node
// Simo's kit: every picture that puts the mascot to work, drawn from scripts/lib/mascot.mjs.
//
//   docs/readme-assets/simo-says-<key>{,-light}.svg   Simo explaining a README section in one line
//   docs/readme-assets/simo-explains{,-light}.svg     what a skill is, in three animated steps
//   docs/brand/stickers/NN-<name>.svg, simo-stickers.svg   sixteen stickers with Chinese captions
//   docs/brand/comics/<name>.svg                      four-panel strips, one drafting mistake each
//   docs/brand/rules/rule-NN.svg                      Simo's rules, one card each
//   docs/brand/release/<version>.svg                  one picture per release, same layout
//   docs/brand/simo-papercraft.svg                    an A4 sheet that folds into a desk figure
//   web/badge/checked-by-simo{,-zh}.svg               a badge for a paper a check was run on
//   web/docs-assets/social-<page>.svg                 link previews for Simo's pages
//
//   node scripts/build-simo-kit.mjs            write them
//   node scripts/build-simo-kit.mjs --check    exit 1 if any is out of date
//   node scripts/build-simo-kit.mjs --png      also write the PNG stickers, emoji, avatar and previews (needs a browser)
//   node scripts/build-simo-kit.mjs --selftest
//
// Zero dependencies for everything but --png.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { simoParts, BRAND as B, POSES } from './lib/mascot.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONT = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei','Noto Sans CJK SC',Helvetica,Arial,sans-serif"`;
const SERIF = `font-family="'Songti SC','STSong','Noto Serif CJK SC','SimSun','PingFang SC',serif"`;
const REPO = 'github.com/mohitagw15856/pm-claude-skills';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const still = (pose, theme = 'light') => simoParts(pose, theme, { animate: false }).body;
const at = (body, x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">${body}</g>`;
const seal = (x, y, size, rot = -6) => `<g transform="rotate(${rot} ${x + size / 2} ${y + size / 2})"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size / 5}" fill="${B.seal}"/><text x="${x + size / 2}" y="${y + size * 0.8}" text-anchor="middle" font-size="${size * 0.74}" font-weight="700" fill="${B.cream}" ${SERIF}>技</text></g>`;

// ── 1. Simo explains a README section ───────────────────────────────────────
export const SAYS = {
  meet: ['wave', 'I am Simo. I read everything twice.', 'Click a picture to see my page, my comics, my stickers and my rules.'],
  what: ['idea', 'A skill is one page of notes.', 'Your AI reads it, then works like someone who has done the job before.'],
  install: ['point', 'One line installs it.', 'It only copies text files. Delete them and it is gone.'],
  try: ['wave', 'Paste this and watch three skills load.', 'One request in plain words, three finished documents back.'],
  agents: ['cheer', 'I work with the agent you already use.', 'Claude, ChatGPT, Gemini, Cursor, Codex and the ones you text.'],
  law: ['law', 'For legal teams, in English and 中文.', 'Forty-nine skills. They state no law and can run on your own machine.'],
  demo: ['read', 'Same question, two answers.', 'Left: a generic AI. Right: the same AI after reading one skill.'],
  path: ['wave', 'Hi, I am Simo. Which one sounds like you?', 'Each card opens three starter skills with a prompt you can copy.'],
  can: ['brush', 'Tell me the job, not the tool.', 'Open the table to see what each bundle gives you and what you bring.'],
  zh: ['tea', '中文用户从这里开始。', '三个入门技能，每个都附一句可以直接复制的提问。'],
  new: ['seal', 'New this release.', 'The full list is one click away. I keep the old ones too.'],
  trust: ['tick', 'I count. I do not guess.', 'Every number here comes from a script you can run yourself.'],
  faq: ['think', 'People ask me these.', 'Short answers. Open one.'],
  next: ['idea', 'Where this is going.', 'Fewer claims, more measurements, and tools that need no model.'],
  help: ['cheer', 'Want to help?', 'Fix a skill, add one, or draw me a new pose.'],
};
export function says(key, theme) {
  const [pose, title, line] = SAYS[key]; const dark = theme === 'dark';
  const p = simoParts(pose, theme); const W = 880, H = 124;
  const fill = dark ? '#1d2128' : '#ffffff', edge = dark ? '#3a4150' : '#e6dfd1', ink = dark ? '#e7ebf0' : B.ink, sub = dark ? '#aab3c0' : '#5b6370';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="Simo says: ${esc(title)} ${esc(line)}">
  <style>${p.css}</style>
  <path d="M146 62l-18 8 18 8Z" fill="${fill}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>
  <rect x="144" y="16" width="${W - 160}" height="92" rx="20" fill="${fill}" stroke="${edge}" stroke-width="2"/>
  <path d="M145 56v28" stroke="${fill}" stroke-width="4"/>
  <text x="172" y="56" font-size="25" font-weight="700" fill="${ink}">${esc(title)}</text>
  <text x="172" y="88" font-size="18" fill="${sub}">${esc(line)}</text>
  ${at(p.body, 6, 6, 1.4)}
</svg>
`;
}

// ── 2. What a skill is, in three steps ──────────────────────────────────────
const STEPS = [['1', 'You ask', '"Check this lease before I sign."'], ['2', 'Your AI opens one skill', 'A page of notes on how to do that job.'], ['3', 'A careful answer', 'Ranked risks, what to ask for, what it costs.']];
export function explains(theme) {
  const dark = theme === 'dark'; const p = simoParts('point', theme); const W = 880, H = 250;
  const card = dark ? '#1d2128' : '#ffffff', edge = dark ? '#3a4150' : '#e6dfd1', ink = dark ? '#e7ebf0' : B.ink, sub = dark ? '#aab3c0' : '#5b6370';
  const cols = [B.sky, B.sage, B.blossom];
  const cardAt = (i) => {
    const x = 150 + i * 244; const [n, t, d] = STEPS[i]; const words = d.split(' '); const lines = ['']; for (const w of words) { if ((lines[lines.length - 1] + ' ' + w).length > 23) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); }
    return `<g class="st st${i + 1}"><rect x="${x}" y="58" width="226" height="170" rx="18" fill="${card}" stroke="${edge}" stroke-width="2"/><circle cx="${x + 34}" cy="92" r="17" fill="${cols[i]}"/><text x="${x + 34}" y="99" text-anchor="middle" font-size="19" font-weight="800" fill="${B.ink}">${n}</text><text x="${x + 20}" y="140" font-size="18" font-weight="700" fill="${ink}">${esc(t)}</text>${lines.map((l, j) => `<text x="${x + 20}" y="${166 + j * 22}" font-size="15" fill="${sub}">${esc(l)}</text>`).join('')}</g>${i < 2 ? `<path d="M${x + 229} 143h12m-5-5l5 5-5 5" fill="none" stroke="${sub}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`;
  };
  const css = `${p.css}@keyframes st{0%,100%{opacity:.35}12%,30%{opacity:1}42%{opacity:.35}}.st{animation:st 7.5s ease-in-out infinite}.st2{animation-delay:2.5s}.st3{animation-delay:5s}@media (prefers-reduced-motion: reduce){.st{animation:none!important;opacity:1!important}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="Simo explains how a skill works in three steps. One: you ask, for example check this lease before I sign. Two: your AI opens one skill, a page of notes on how to do that job. Three: a careful answer comes back, with ranked risks, what to ask for and what it costs.">
  <style>${css}</style>
  <text x="150" y="36" font-size="24" font-weight="800" fill="${ink}">How a skill works</text>
  ${STEPS.map((_, i) => cardAt(i)).join('')}
  ${at(p.body, 4, 78, 1.7)}
</svg>
`;
}

// ── 3. Stickers ─────────────────────────────────────────────────────────────
export const STICKERS = [
  ['hello', 'wave', '你好', 'Hello'], ['got-it', 'tick', '收到', 'Got it'], ['again', 'read', '再看一遍', 'Reading it again'], ['sealed', 'seal', '已盖章', 'Sealed'],
  ['thinking', 'think', '我想想', 'Let me think'], ['not-right', 'worry', '这里不对', 'Something is off'], ['great', 'cheer', '太好了', 'Brilliant'], ['night', 'sleep', '晚安', 'Good night'],
  ['idea', 'idea', '有了', 'I have it'], ['look', 'point', '看这里', 'Look here'], ['tea', 'tea', '喝口茶', 'Tea first'], ['fair', 'law', '要公平', 'Fair is fair'],
  ['draft', 'brush', '我来写', 'I will draft it'], ['new-year', 'envelope', '恭喜发财', 'Happy New Year'], ['lantern', 'lantern', '元宵快乐', 'Happy Lantern Festival'], ['mid-autumn', 'mooncake', '中秋快乐', 'Happy Mid-Autumn'],
];
const stickerBody = (pose, zh) => `${at(still(pose), 28, 4, 2.3)}<text x="120" y="228" text-anchor="middle" font-size="${zh.length > 3 ? 34 : 38}" font-weight="800" fill="${B.ink}" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${esc(zh)}</text>`;
export function sticker([, pose, zh, en]) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240" ${FONT} role="img" aria-label="Sticker: Simo ${esc(POSES[pose])}, with the caption ${esc(zh)} (${esc(en)})">
  ${stickerBody(pose, zh)}
</svg>
`;
}
export function stickerSheet() {
  const W = 1000, H = 1040;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="Sixteen Simo stickers with Chinese captions: ${STICKERS.map((s) => `${s[2]} (${s[3]})`).join(', ')}">
  <rect width="${W}" height="${H}" rx="24" fill="${B.bgLight}"/>
  ${STICKERS.map((s, i) => `<g transform="translate(${20 + (i % 4) * 240},${20 + Math.floor(i / 4) * 255})">${stickerBody(s[1], s[2])}</g>`).join('\n  ')}
</svg>
`;
}

// ── 4. Comics: one drafting mistake per strip ───────────────────────────────
export const COMICS = [
  ['sum-in-words', 'The sum in words', '大写金额', [
    ['read', 'The digits say|¥172,800,000.', '数字写的是 ¥172,800,000。'], ['think', 'The words say|壹亿柒仟贰佰万.', '大写却是壹亿柒仟贰佰万。'],
    ['worry', 'They are 800,000|apart.', '差了八十万。'], ['tick', 'Found before|anyone signed.', '签字前发现了。']]],
  ['two-languages', 'Two languages', '中英文不一致', [
    ['read', 'English: reply|within 21 days.', '英文：21 天内答复。'], ['read', 'Chinese: reply|within 14 日.', '中文：14 日内答复。'],
    ['worry', 'Which one|counts?', '以哪个为准？'], ['point', 'Ask now,|not after signing.', '签字前问清楚。']]],
  ['two-spellings', 'One party, two spellings', '一家公司，两种写法', [
    ['read', 'Page 1: Halden|Earthworks.', '第 1 页：Halden。'], ['read', 'Page 9: Haldon|Earthworks.', '第 9 页：Haldon。'],
    ['think', 'One company,|or two?', '一家还是两家？'], ['seal', 'One name on|every page.', '全文统一名称。']]],
  ['working-days', 'Five working days', '五个工作日', [
    ['read', 'Notice is due in|5 working days.', '5 个工作日内发出通知。'], ['lantern', 'A holiday sits|in the middle.', '中间赶上假期。'],
    ['think', 'So count on the|right calendar.', '要按对的日历数。'], ['tick', 'Now the date|is certain.', '日期确定了。']]],
];
export function comic([, en, zh, panels]) {
  const W = 880, H = 330;
  const alt = `A four-panel comic, ${en}. ${panels.map((p, i) => `Panel ${i + 1}: Simo ${POSES[p[0]]}. ${p[1].replace(/\|/g, ' ')}`).join(' ')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="${esc(alt)}">
  <rect width="${W}" height="${H}" rx="20" fill="${B.bgLight}"/>
  <text x="24" y="40" font-size="23" font-weight="800" fill="${B.ink}">${esc(en)} · ${esc(zh)}</text>
  <text x="${W - 24}" y="38" text-anchor="end" font-size="14" fill="${B.ink}" opacity=".55">Simo 思墨 checks a contract</text>
  ${panels.map(([pose, e, z], i) => { const x = 20 + i * 212; const el = e.split('|'); return `<rect x="${x}" y="58" width="204" height="252" rx="14" fill="#fff" stroke="#e6dfd1" stroke-width="2"/><circle cx="${x + 20}" cy="78" r="11" fill="${[B.sky, B.sage, B.sun, B.blossom][i]}"/><text x="${x + 20}" y="83" text-anchor="middle" font-size="13" font-weight="800" fill="${B.ink}">${i + 1}</text>${at(still(pose), x + 38, 66, 1.6)}${el.map((l, j) => `<text x="${x + 102}" y="${222 + j * 21}" text-anchor="middle" font-size="16" font-weight="700" fill="${B.ink}">${esc(l)}</text>`).join('')}<text x="${x + 102}" y="${222 + el.length * 21 + 6}" text-anchor="middle" font-size="14" fill="#5b6370">${esc(z)}</text>`; }).join('\n  ')}
</svg>
`;
}

// ── 5. Simo's rules ─────────────────────────────────────────────────────────
// Habits of careful drafting. None of them states the law.
export const RULES = [
  ['read', 'Write the sum twice,|then compare the two.', '金额写两遍，再对一遍。'],
  ['seal', 'One name for each party,|on every page.', '每一方只用一个名称，全文一致。'],
  ['brush', 'Define it, then use it.|Use it, then define it.', '定义了就要用，用了就要定义。'],
  ['point', 'Every "see clause 12"|should lead somewhere.', '每一处"见第 12 条"都要有去处。'],
  ['law', 'Two languages, one meaning.|Check both.', '两种语言，一个意思，两边都要看。'],
  ['idea', 'A date is clearer|than "soon".', '写明日期，胜过"尽快"。'],
  ['lantern', 'Count working days|on the right calendar.', '工作日要按对的日历数。'],
  ['tea', 'Read the numbers|aloud once.', '把数字念一遍。'],
  ['think', 'Say who does it,|not only what is done.', '写清楚谁来做，不只写做什么。'],
  ['tick', 'Keep the last version.|Say what changed.', '保留上一版，写明改了什么。'],
  ['worry', 'Do not send what the|reader does not need.', '对方不需要的资料，不要发。'],
  ['wave', 'When you are not sure,|say so.', '不确定，就写不确定。'],
];
export function rule(i) {
  const [pose, en, zh] = RULES[i]; const W = 800, H = 420; const lines = en.split('|');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="Simo's rule number ${i + 1}: ${esc(en.replace(/\|/g, ' '))} ${esc(zh)}">
  <rect width="${W}" height="${H}" rx="24" fill="${B.bgLight}"/>
  <circle cx="160" cy="220" r="150" fill="${[B.sage, B.sky, B.blossom, B.sun][i % 4]}" opacity=".45"/>
  ${at(still(pose), 30, 90, 3.2)}
  <text x="330" y="96" font-size="19" font-weight="700" fill="${B.seal}" letter-spacing="1">SIMO'S RULE No. ${i + 1} · 思墨的规矩</text>
  ${lines.map((l, j) => `<text x="330" y="${160 + j * 46}" font-size="35" font-weight="800" fill="${B.ink}">${esc(l)}</text>`).join('')}
  <text x="330" y="${160 + lines.length * 46 + 10}" font-size="25" fill="${B.ink}" opacity=".8">${esc(zh)}</text>
  ${seal(330, 330, 40)}
  <text x="386" y="358" font-size="17" fill="${B.ink}" opacity=".55">${REPO}</text>
</svg>
`;
}

// ── 6. One picture per release ──────────────────────────────────────────────
export const RELEASES = [
  ['v94.0.0', 'Proof and a face', ['The library measured, with no model', 'An English routing benchmark', 'A mascot for the project']],
  ['v95.0.0', 'Simo everywhere', ['Ask Simo: the checker has a face', 'Stickers, comics, rules and a studio', 'A shorter README that she explains']],
  ['v96.0.0', 'Simo\'s world', ['The pause: an agent asks before it acts', 'Invoices, payslips, leases and bills', 'Puzzles, a course and three colleagues']],
  ['v97.0.0', 'Simo\'s office', ['Twenty rooms, from a trial to a tea break', 'A routing test on 500 requests', 'A sponsor room, and a pledge on what money never buys']],
  ['v98.0.0', 'Widgets, and what is proven', ['Widget prompts with an honest test status', 'One limits file, and a check that keeps it', 'Skills counted by the evidence behind them']],
  ['v98.2.0', 'First run, and a tidier house', ['Start from the file in your hand', 'Transcripts and tracker exports, read with no model', 'Every action pinned, 79 workflows down to 73']],
  ['v98.1.0', 'Sixty-five widget prompts', ['Fifty more prompts, in folders by theme', 'A page for each one, and a gallery', 'Ready is not tested: one of 65 run on a phone']],
];
export function releaseArt([version, name, bullets]) {
  const W = 1280, H = 640;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="PM Skills ${version}, ${esc(name)}: ${esc(bullets.join('; '))}. Simo cheers.">
  <rect width="${W}" height="${H}" fill="${B.bgLight}"/>
  <circle cx="262" cy="330" r="240" fill="${B.sage}" opacity=".45"/><circle cx="1170" cy="96" r="120" fill="${B.sky}" opacity=".5"/><circle cx="1080" cy="610" r="150" fill="${B.blossom}" opacity=".4"/>
  ${at(still('cheer'), 40, 92, 5.5)}
  <rect x="560" y="96" width="${version.length * 21 + 44}" height="54" rx="27" fill="${B.seal}"/><text x="582" y="133" font-size="30" font-weight="800" fill="${B.cream}">${version}</text>
  <text x="560" y="250" font-size="84" font-weight="800" fill="${B.ink}" letter-spacing="-2">${esc(name)}</text>
  ${bullets.map((b, i) => `<circle cx="574" cy="${318 + i * 54}" r="8" fill="${B.good}"/><text x="598" y="${328 + i * 54}" font-size="31" fill="${B.ink}" opacity=".85">${esc(b)}</text>`).join('')}
  ${seal(564, 500, 54)}<text x="642" y="537" font-size="25" fill="${B.ink}" opacity=".6">${REPO}</text>
</svg>
`;
}

// ── 7. Link previews for Simo's own pages ───────────────────────────────────
export const PAGES = {
  'ask-simo': ['read', 'Ask Simo to check it', 'Drop a contract. Five checks, no model, no upload.', '把合同拖进来 · 不用模型，不上传'],
  'simo-museum': ['worry', 'The mistake museum', 'Ten kinds of drafting mistake a script can catch.', '十种脚本能查出的起草错误'],
  'simo-studio': ['brush', 'Make your own Simo', 'Pick a pose, add a line, save the picture.', '选姿势，写一句话，保存图片'],
  hongbao: ['envelope', 'Simo has a red envelope for you', 'Open it for one skill picked for you.', '打开红包，领一个技能'],
};
export function pageCard(key) {
  const [pose, title, line, zh] = PAGES[key]; const W = 1280, H = 640;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="${esc(title)}. ${esc(line)} Simo, the PM Skills mascot, ${esc(POSES[pose])}.">
  <rect width="${W}" height="${H}" fill="${B.bgLight}"/>
  <circle cx="262" cy="330" r="240" fill="${B.sage}" opacity=".45"/><circle cx="1170" cy="96" r="120" fill="${B.sky}" opacity=".5"/><circle cx="1080" cy="610" r="150" fill="${B.blossom}" opacity=".4"/>
  ${at(still(pose), 40, 92, 5.5)}
  <text x="560" y="${title.length > 22 ? 226 : 232}" font-size="${title.length > 22 ? 52 : 70}" font-weight="800" fill="${B.ink}" letter-spacing="-1">${esc(title)}</text>
  <text x="564" y="296" font-size="30" fill="${B.ink}" opacity=".82">${esc(line)}</text>
  <text x="564" y="346" font-size="30" fill="${B.ink}" opacity=".82">${esc(zh)}</text>
  ${seal(564, 486, 54)}<text x="642" y="523" font-size="25" fill="${B.ink}" opacity=".6">PM Skills · ${REPO}</text>
</svg>
`;
}

// ── 8. A badge for a paper a check was run on ───────────────────────────────
export function badge(zh) {
  const label = zh ? '思墨查过' : 'checked by Simo', sub = zh ? '脚本检查 · 非法律意见' : 'a script check, not legal advice'; const W = zh ? 250 : 344;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="36" viewBox="0 0 ${W} 36" ${FONT} role="img" aria-label="${zh ? '思墨查过：脚本检查，非法律意见' : 'Checked by Simo: a script check, not legal advice'}">
  <rect width="${W}" height="36" rx="8" fill="${B.robe}"/><rect x="${zh ? 110 : 152}" width="${W - (zh ? 110 : 152)}" height="36" rx="8" fill="${B.seal}"/><rect x="${zh ? 110 : 152}" width="10" height="36" fill="${B.seal}"/>
  <g transform="translate(4,-2) scale(.48)">${still('wave', 'dark')}</g>
  <text x="42" y="23" font-size="14" font-weight="700" fill="#fff">${label}</text>
  <text x="${zh ? 120 : 162}" y="23" font-size="${zh ? 12 : 11}" fill="#fff">${sub}</text>
</svg>
`;
}

// ── 9. A sheet that folds into a figure for a desk ──────────────────────────
export function papercraft() {
  // A4 in millimetres. A tent card: fold on the dashed line and stand it up.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297" ${FONT} role="img" aria-label="A printable sheet that folds into a small standing Simo for a desk. Cut along the solid line, fold along the dashed line, and stand it up like a tent. Simo is on the front and the red seal is on the back.">
  <rect width="210" height="297" fill="#fff"/>
  <text x="105" y="16" text-anchor="middle" font-size="6" font-weight="800" fill="${B.ink}">A Simo for your desk · 桌上的思墨</text>
  <text x="105" y="24" text-anchor="middle" font-size="3.6" fill="${B.ink}">1. Print at 100%.  2. Cut along the solid line.  3. Fold along the dashed line.  4. Stand it up like a tent.</text>
  <rect x="45" y="32" width="120" height="250" rx="3" fill="${B.bgLight}" stroke="${B.ink}" stroke-width=".5"/>
  <path d="M45 157h120" stroke="${B.ink}" stroke-width=".4" stroke-dasharray="2.5 2"/>
  <g transform="rotate(180 105 94.500)"><circle cx="105" cy="92" r="34" fill="${B.blossom}" opacity=".4"/>${seal(85, 68, 40, 0)}<text x="105" y="124" text-anchor="middle" font-size="4.6" font-weight="700" fill="${B.ink}">I check before you sign.</text><text x="105" y="131" text-anchor="middle" font-size="3.4" fill="${B.ink}" opacity=".7">${REPO}</text></g>
  <circle cx="105" cy="222" r="46" fill="${B.sage}" opacity=".45"/>
  ${at(still('wave'), 55, 166, 1.25)}
  <text x="105" y="276" text-anchor="middle" font-size="5" font-weight="700" fill="${B.ink}">Simo 思墨</text>
</svg>
`;
}

export function outputs() {
  const o = {};
  for (const k of Object.keys(SAYS)) { o[`docs/readme-assets/simo-says-${k}.svg`] = says(k, 'dark'); o[`docs/readme-assets/simo-says-${k}-light.svg`] = says(k, 'light'); }
  o['docs/readme-assets/simo-explains.svg'] = explains('dark'); o['docs/readme-assets/simo-explains-light.svg'] = explains('light');
  STICKERS.forEach((s, i) => { o[`docs/brand/stickers/${String(i + 1).padStart(2, '0')}-${s[0]}.svg`] = sticker(s); });
  o['docs/brand/simo-stickers.svg'] = stickerSheet();
  for (const c of COMICS) o[`docs/brand/comics/${c[0]}.svg`] = comic(c);
  RULES.forEach((_, i) => { o[`docs/brand/rules/rule-${String(i + 1).padStart(2, '0')}.svg`] = rule(i); });
  for (const r of RELEASES) o[`docs/brand/release/${r[0]}.svg`] = releaseArt(r);
  for (const k of Object.keys(PAGES)) o[`web/docs-assets/social-${k}.svg`] = pageCard(k);
  o['web/badge/checked-by-simo.svg'] = badge(false); o['web/badge/checked-by-simo-zh.svg'] = badge(true);
  o['docs/brand/simo-papercraft.svg'] = papercraft();
  return o;
}

function selftest() {
  const o = outputs(); const all = Object.values(o);
  const sum = (s) => { const d = { 壹: 1, 贰: 2, 叁: 3, 肆: 4, 伍: 5, 陆: 6, 柒: 7, 捌: 8, 玖: 9 }; let total = 0, section = 0, n = 0; for (const c of s) { if (d[c]) n = d[c]; else if (c === '仟') { section += n * 1000; n = 0; } else if (c === '佰') { section += n * 100; n = 0; } else if (c === '拾') { section += n * 10; n = 0; } else if (c === '亿') { total += (section + n) * 1e8; section = 0; n = 0; } else if (c === '万') { total += (section + n) * 1e4; section = 0; n = 0; } } return total + section + n; };
  const t = [
    ['every picture has a label for screen readers', all.every((s) => /role="img" aria-label="[^"]{10,}"/.test(s))],
    ['every animated picture stops for people who ask for less motion', all.filter((s) => /@keyframes/.test(s)).every((s) => /prefers-reduced-motion/.test(s))],
    ['no picture loads anything from outside itself', all.every((s) => !/href=|url\(|<image|<script|@import/.test(s))],
    ['there are sixteen stickers, each with its own caption', STICKERS.length === 16 && new Set(STICKERS.map((s) => s[2])).size === 16 && new Set(STICKERS.map((s) => s[0])).size === 16],
    ['every pose a picture uses exists', [...Object.values(SAYS), ...Object.values(PAGES)].every((s) => POSES[s[0]]) && STICKERS.every((s) => POSES[s[1]]) && RULES.every((r) => POSES[r[0]]) && COMICS.every((c) => c[3].length === 4 && c[3].every((p) => POSES[p[0]]))],
    ['the sum in the first comic really is 800,000 apart', 172800000 - sum('壹亿柒仟贰佰万') === 800000],
    ['no rule or comic says what the law is', ![...RULES.map((r) => r[1]), ...COMICS.flatMap((c) => c[3].map((p) => p[1]))].some((s) => /\b(law|legal|illegal|statute|court|liable|void|invalid)\b/i.test(s))],
    ['no em dash in any picture', all.every((s) => !s.includes('\u2014'))],
    ['the badge says it is a script check and not legal advice', o['web/badge/checked-by-simo.svg'].includes('not legal advice') && o['web/badge/checked-by-simo-zh.svg'].includes('非法律意见')],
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
    if (stale.length) console.error(`Out of date: ${stale.join(', ')}. Run node scripts/build-simo-kit.mjs`);
    process.exit(stale.length ? 1 : 0);
  }
  for (const [f, s] of Object.entries(o)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), s); }
  console.log(`Wrote ${Object.keys(o).length} pictures for Simo's kit.`);
  if (a.includes('--png')) {
    const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
    const browser = await pw.chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const shot = async (svg, w, h, file, clear) => {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.setContent(`<html><body style="margin:0;background:${clear ? 'transparent' : '#fff'}">${svg.replace(/<svg /, `<svg style="display:block;width:${w}px;height:${h}px" `)}</body></html>`);
      mkdirSync(dirname(join(root, file)), { recursive: true });
      await page.screenshot({ path: join(root, file), omitBackground: !!clear });
      await page.close();
    };
    let n = 0;
    for (const [i, s] of STICKERS.entries()) { await shot(sticker(s), 240, 240, `docs/brand/stickers/png/${String(i + 1).padStart(2, '0')}-${s[0]}.png`, true); n++; }
    for (const p of Object.keys(POSES)) { await shot(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">${still(p)}</svg>`, 128, 128, `docs/brand/emoji/simo_${p}.png`, true); n++; }
    await shot(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${B.sage}"/>${still('wave')}</svg>`, 460, 460, 'docs/brand/simo-avatar.png'); n++;
    for (const k of Object.keys(PAGES)) { await shot(pageCard(k), 1280, 640, `web/docs-assets/social-${k}.png`); n++; }
    for (const r of RELEASES) { await shot(releaseArt(r), 1280, 640, `docs/brand/release/${r[0]}.png`); n++; }
    await browser.close();
    console.log(`Wrote ${n} PNG files.`);
  }
}
