#!/usr/bin/env node
// Simo's pages on the site, and the pictures of her that other pages use.
//
//   web/simo/<pose>.svg         every pose, for any page to show
//   web/simo/*.svg              the comics, rule cards and sticker sheet, copied from the kit
//   web/simo.html               meet Simo: what she is for and everything made with her
//   web/simo-museum.html        ten kinds of drafting mistake a script can catch
//   web/simo-studio.html        pick a pose, add a line, save the picture
//   web/hongbao.html            open a red envelope, get one skill
//   web/simo-desk-card.html     a printable A5 card with the five checks and a QR code
//   web/simo-briefing.html      slides for the twenty-minute briefing in docs/law/CHAMBER-BRIEFING.md
//   web/404.html                the page for an address that is not there
//
//   node scripts/build-simo-pages.mjs [--check | --selftest]
//
// Zero dependencies. The QR code is data/simo-qr.json, made once.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { simoSvg, simoParts, BRAND as B, POSES, FESTIVE } from './lib/mascot.mjs';
import { COMICS, RULES, STICKERS, comic, rule, stickerSheet } from './build-simo-kit.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mohitagw15856.github.io/pm-claude-skills/';
const REPO = 'https://github.com/mohitagw15856/pm-claude-skills/';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inlineJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const img = (pose, size, alt = '') => `<img src="simo/${pose}.svg" width="${size}" height="${size}" alt="${esc(alt)}" />`;

const CSS = `
  .sw { max-width: 920px; margin: 0 auto; padding: 26px 22px 80px; }
  .sw h1 { font-size: 30px; line-height: 1.2; margin: 6px 0 8px; }
  .sw h2 { font-size: 20px; margin: 34px 0 10px; }
  .sw p, .sw li { line-height: 1.65; }
  .lead { color: var(--muted, #8b95a3); font-size: 17px; }
  .hero { display: flex; gap: 20px; align-items: center; flex-wrap: wrap; }
  .stage { flex: none; background: #fbf7ef; border-radius: 50%; padding: 10px; line-height: 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
  .card { border: 1px solid var(--border, #343a41); border-radius: 16px; background: var(--panel, #1c2024); padding: 16px 18px; }
  .card h3 { margin: 0 0 6px; font-size: 17px; }
  .card p { margin: 6px 0; font-size: 15px; }
  .card code, .sw code { font-size: 13px; overflow-wrap: anywhere; }
  .num { display: inline-block; min-width: 1.7em; text-align: center; background: #c8452f; color: #fbf7ef; border-radius: 6px; font-weight: 700; margin-right: 6px; }
  .small { color: var(--muted, #8b95a3); font-size: 14px; }
  .btn { display: inline-block; border: 1px solid var(--border, #343a41); background: var(--panel, #1c2024); color: var(--text, #e7ebf0); border-radius: 10px; padding: 10px 16px; cursor: pointer; font: inherit; font-size: 15px; text-decoration: none; }
  .btn.primary { background: #c8452f; border-color: #c8452f; color: #fff; }
  .btn:focus-visible, a:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #f2d27a; outline-offset: 2px; }
  .pic { width: 100%; height: auto; border-radius: 14px; background: #fbf7ef; }
  .poses { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; text-align: center; font-size: 13px; }
  .poses div { background: #fbf7ef; color: #2b2f36; border-radius: 14px; padding: 8px 4px; }
`;

export function page({ file, lang = 'en', title, description, body, css = '', script = '', social = 'social-simo', nav = true, base = '', noindex = false }) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
${noindex ? '<meta name="robots" content="noindex" />\n' : `<link rel="canonical" href="${SITE}${file}" />\n`}<meta property="og:title" content="${esc(title.split(' | ')[0])}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:image" content="${SITE}docs-assets/${social}.png" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="${base}simo.svg" type="image/svg+xml" />
<link rel="stylesheet" href="${base}styles.css" />
<style>${CSS}${css}</style>
</head>
<body>
${nav ? '<nav class="toolbar-nav" id="toolbar" aria-label="Tools"></nav>\n' : ''}<main class="sw">
${body}
</main>
${nav ? '<script src="nav.js"></script>\n' : ''}${script ? `<script>\n${script}\n</script>\n` : ''}</body>
</html>
`;
}

// ── The mistake museum ──────────────────────────────────────────────────────
// One room per check in docs/law/CHECKS.md. Every example is invented.
export const MUSEUM = [
  ['The sum in words and the figure disagree', '大写与数字不一致', '人民币壹亿柒仟贰佰万元整（¥172,800,000.00）', 'Reads the sum in capital form and compares it with the digits on the same line.', 'A figure on another line is reported as unpaired, not as wrong.', 'amounts contract.docx', 'worry'],
  ['The two languages give different numbers', '中英文数字不一致', 'Clause 11: "within 21 days" in English, "14 日内" in Chinese.', 'Lines the two versions up clause by clause and compares numbers, dates, percentages and references.', 'It compares numbers, not wording. Two clauses with the same numbers and different meanings pass.', 'bilingual en.docx zh.docx', 'read'],
  ['A reference that leads nowhere', '定义与引用对不上', '"Subject to Clause 27.4", in a contract that ends at Clause 26.', 'Lists defined terms, finds any defined twice or never used, and follows every cross-reference.', '"Possibly undefined" is a guess from capital letters and raises false alarms.', 'terms contract.docx', 'think'],
  ['One party, two spellings', '同一方，两种写法', 'Halden Earthworks on page 1, Haldon Earthworks on page 9.', 'Finds party names written two ways, and checks the last character of a unified social credit code.', 'It confirms the check character. It does not confirm the code belongs to that company.', 'entities contract.docx', 'seal'],
  ['Working days that cross a holiday', '工作日数错了', '"Within ten working days", counted across Spring Festival.', 'Counts working days on the mainland calendar, adjusted weekends (调休) included.', 'The holiday dates have not been compared line by line with the official notices, and a contract may define a day differently.', 'days --from 2027-01-28 --add 10 --unit working', 'lantern'],
  ['Several periods, no calendar', '期限没有排成日历', 'A notice in 28 days, a reply in 42, a claim in 84, all kept in someone\'s head.', 'Turns the periods you type into a calendar file you can open.', 'It counts the periods you enter. It does not know the contract or when time starts.', 'deadlines plan.json --ics deadlines.ics', 'point'],
  ['The translation drops the agreed term', '译文没用约定的术语', 'The glossary says one word for "Employer"; the translation uses another.', 'Checks that each agreed term appears where its source term does.', 'It cannot tell whether the term was used in the right place.', 'glossary source.docx translation.docx --glossary terms.csv', 'brush'],
  ['Exhibit numbers that skip or repeat', '证据编号乱了', 'C-14 appears twice and there is no C-15.', 'Builds a hearing bundle index with exhibit numbers and page ranges.', 'Page counts for anything but a PDF are estimates and are marked so.', 'bundle exhibits/ --prefix C --out bundle/', 'law'],
  ['The new party is already on your list', '对方其实已在名单里', 'A new instruction against a company you acted for under a slightly different name.', 'Compares a name with your own list, allowing for spelling and company suffixes.', 'A Chinese name and an English name are linked only by an alias on your list. It is a first pass, not a clearance.', 'conflicts "New Party Ltd" --list parties.csv', 'worry'],
  ['A paper leaves with a mobile number in it', '文件带着个人信息发出去', 'A witness list with identity numbers, attached to an email to the other side.', 'Finds identity, mobile and bank card numbers and email addresses before a paper is sent.', 'It does not find names or addresses.', 'outbound paper.docx', 'read'],
];
function museum() {
  const body = `  <div class="hero"><div class="stage">${img('worry', 120, 'Simo looking worried')}</div><div>
  <h1>The mistake museum · 错误博物馆</h1>
  <p class="lead">Ten kinds of drafting mistake that a script can catch, with no model in it. Every example is invented. None of this says what the law is.</p></div></div>
  <p><a class="btn primary" href="law-checker.html">Ask Simo to check your own paper</a> <a class="btn" href="simo.html">Meet Simo</a></p>
  <div class="grid">
${MUSEUM.map(([t, zh, ex, does, limit, cmd, pose], i) => `  <article class="card"><div style="float:right;line-height:0;background:#fbf7ef;border-radius:50%">${img(pose, 56)}</div><h2 style="margin:0 0 6px;font-size:17px"><span class="num">${i + 1}</span>${esc(t)}</h2>
    <p lang="zh-CN" class="small">${esc(zh)}</p>
    <p><strong>For example.</strong> ${esc(ex)}</p>
    <p><strong>What the check does.</strong> ${esc(does)}</p>
    <p><strong>What it cannot do.</strong> ${esc(limit)}</p>
    <p class="small"><code>node scripts/law-check.mjs ${esc(cmd)}</code></p></article>`).join('\n')}
  </div>
  <p class="small">The first four and the last run in the browser on <a href="law-checker.html">the checker page</a>. All ten run from a terminal: <a href="${REPO}blob/main/docs/law/CHECKS.md">the ten checks</a>.</p>`;
  return page({ file: 'simo-museum.html', title: 'The mistake museum: ten drafting mistakes a script can catch | PM Skills', description: 'Ten kinds of drafting mistake, each with an invented example, the check that finds it and what that check cannot do. No model and no legal advice.', body, social: 'social-simo-museum' });
}

// ── The studio ──────────────────────────────────────────────────────────────
function studio() {
  const poses = Object.fromEntries(Object.keys(POSES).map((p) => [p, simoParts(p, 'light', { animate: false }).body]));
  const body = `  <div class="hero"><div class="stage">${img('brush', 110, 'Simo holding a calligraphy brush')}</div><div>
  <h1>Make your own Simo · 做一张你的思墨</h1>
  <p class="lead">Pick a pose, write one short line, save the picture. It is made in your browser; nothing is uploaded.</p></div></div>
  <div class="hero" style="align-items:flex-start;margin-top:18px">
    <canvas id="cv" width="640" height="640" class="pic" style="max-width:340px" role="img" aria-label="Preview of your Simo picture"></canvas>
    <div style="flex:1;min-width:240px">
      <p><label for="pose"><strong>Pose</strong></label><br /><select id="pose" class="btn">${Object.keys(POSES).map((p) => `<option value="${p}">${esc(POSES[p])}</option>`).join('')}</select></p>
      <p><label for="bg"><strong>Background</strong></label><br /><select id="bg" class="btn"><option value="#a8c3a0">Sage</option><option value="#b8d0e8">Pale blue</option><option value="#f2b3bf">Blossom pink</option><option value="#f2d27a">Soft yellow</option><option value="#fbf7ef">Cream</option></select></p>
      <p><label for="cap"><strong>One short line</strong></label><br /><input id="cap" class="btn" style="width:100%;box-sizing:border-box" maxlength="24" value="再看一遍" /></p>
      <p><button id="save" class="btn primary" type="button">Save the picture</button></p>
      <p class="small">Please keep to <a href="${REPO}blob/main/docs/BRAND.md">the brand guide</a>: do not put legal advice in her mouth, and do not use her as the logo of something else.</p>
    </div>
  </div>`;
  const script = `var POSES = ${inlineJson(poses)};
var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
function draw() {
  var bg = document.getElementById('bg').value, cap = document.getElementById('cap').value, pose = document.getElementById('pose').value;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 80 80">' + POSES[pose] + '</svg>';
  var im = new Image();
  im.onload = function () {
    ctx.fillStyle = '#fbf7ef'; ctx.fillRect(0, 0, 640, 640);
    ctx.fillStyle = bg; ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(320, 290, 250, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.drawImage(im, 80, 40, 480, 480);
    ctx.fillStyle = '#2b2f36'; ctx.textAlign = 'center'; ctx.font = '800 52px -apple-system, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif'; ctx.fillText(cap, 320, 580, 600);
    ctx.font = '18px -apple-system, "Segoe UI", sans-serif'; ctx.globalAlpha = .55; ctx.fillText('Simo 思墨 · PM Skills', 320, 622); ctx.globalAlpha = 1;
  };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
['pose', 'bg', 'cap'].forEach(function (id) { document.getElementById(id).addEventListener('input', draw); });
document.getElementById('save').addEventListener('click', function () {
  cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'simo-' + document.getElementById('pose').value + '.png'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); });
});
draw();`;
  return page({ file: 'simo-studio.html', title: 'Make your own Simo: pick a pose, add a line, save the picture | PM Skills', description: 'Choose one of Simo\'s poses and a background, write one short line, and save the picture. Made in your browser; nothing is uploaded.', body, script, social: 'social-simo-studio' });
}

// ── The red envelope ────────────────────────────────────────────────────────
export const GIFTS = [
  ['lease-decoder', 'Read a lease before you sign it', '签租约之前，先读懂它', 'Decode this lease and tell me what to push back on.'],
  ['prd-template', 'Write the product spec', '写一份产品需求文档', 'Write a PRD for a referral feature.'],
  ['meeting-notes', 'Turn a messy meeting into notes', '把会议整理成纪要', 'Turn these notes into decisions and actions.'],
  ['executive-summary', 'Say it in one page', '一页纸讲清楚', 'Summarise this report for the board.'],
  ['okr-builder', 'Set goals you can measure', '定出能衡量的目标', 'Draft OKRs for next quarter from these priorities.'],
  ['risk-register', 'List what could go wrong', '把风险列出来', 'Build a risk register for this launch.'],
  ['nda-analyser', 'Read an NDA with care', '仔细看一份保密协议', 'Analyse this NDA and flag what is unusual.'],
  ['contract-review', 'A first read of a contract', '合同初读', 'Review this contract and summarise the key terms.'],
  ['sop-writer', 'Write down how it is done', '把做法写成流程', 'Write an SOP for customer refunds.'],
  ['incident-postmortem', 'Learn from what broke', '从故障中复盘', 'Write a postmortem for last night\'s outage.'],
  ['user-story-writer', 'Break work into stories', '把工作拆成用户故事', 'Write user stories for password reset.'],
  ['pricing-strategy', 'Decide what to charge', '定价怎么定', 'Design three pricing tiers for this product.'],
  ['onboarding-plan', 'Plan someone\'s first ninety days', '新人前九十天的安排', 'Create a 30/60/90-day plan for a new designer.'],
  ['stakeholder-update', 'Tell people where things stand', '向相关方通报进展', 'Write this week\'s stakeholder update.'],
  ['law-bilingual-clause-aligner', 'Line up two language versions', '中英文条款对照', 'Align these English and Chinese clauses and show where they differ.'],
  ['law-delay-chronology', 'Build a delay chronology', '整理工期延误时间线', 'Build a chronology of delay events from these letters.'],
];
function hongbao() {
  const body = `  <div class="hero"><div class="stage">${img('envelope', 130, 'Simo holding out a red envelope')}</div><div>
  <h1 lang="zh-CN">思墨给你发红包 · Simo has a red envelope for you</h1>
  <p class="lead" lang="zh-CN">红包里没有钱，有一个技能。打开看看是哪一个。<span lang="en"> No money inside: one skill, picked for you.</span></p></div></div>
  <p style="text-align:center;margin:26px 0"><button id="open" type="button" class="env" aria-label="Open the red envelope · 打开红包"><span aria-hidden="true">福</span></button></p>
  <div id="gift" class="card" role="status" aria-live="polite" hidden></div>
  <p class="small" style="text-align:center">The pick is made in your browser from a list of ${GIFTS.length}. Nothing is recorded. <a href="bainian.html" lang="zh-CN">拜年语生成器</a> · <a href="simo.html">Meet Simo</a></p>`;
  const css = `
  .env { width: 150px; height: 200px; border-radius: 16px; border: 3px solid #f2d27a; background: #c8452f; color: #f2d27a; font-size: 72px; font-weight: 800; cursor: pointer; font-family: "Songti SC", "STSong", "Noto Serif CJK SC", serif; }
  .env:focus-visible { outline: 4px solid #f2d27a; outline-offset: 4px; }
  @media (prefers-reduced-motion: no-preference) { .env:hover { transform: rotate(-3deg) scale(1.03); transition: transform .2s; } }
  #gift { max-width: 560px; margin: 0 auto 18px; text-align: center; } #gift h2 { margin: 4px 0; }`;
  const script = `var GIFTS = ${inlineJson(GIFTS)};
var el = function (tag, text) { var e = document.createElement(tag); if (text) e.textContent = text; return e; };
document.getElementById('open').addEventListener('click', function () {
  var g = GIFTS[Math.floor(Math.random() * GIFTS.length)], box = document.getElementById('gift');
  box.textContent = '';
  var zh = el('h2', g[2]); zh.lang = 'zh-CN'; box.appendChild(zh);
  box.appendChild(el('p', g[1]));
  var say = el('p'); say.appendChild(el('strong', 'Say: ')); say.appendChild(el('span', '"' + g[3] + '"')); box.appendChild(say);
  var a = el('a', 'Open the skill · 打开技能'); a.className = 'btn primary'; a.href = '${REPO}blob/main/skills/' + encodeURIComponent(g[0]) + '/SKILL.md'; box.appendChild(a);
  box.hidden = false;
});`;
  return page({ file: 'hongbao.html', lang: 'zh-CN', title: '思墨的红包：打开领一个技能 · Simo\'s red envelope | PM Skills', description: 'Open Simo\'s red envelope for one skill picked for you, with a sentence to say to your AI assistant. 打开红包，领一个技能。', body, css, script, social: 'social-hongbao' });
}

// ── The desk card ───────────────────────────────────────────────────────────
function qrSvg(size) {
  const q = JSON.parse(readFileSync(join(root, 'data', 'simo-qr.json'), 'utf8')); const n = q.size, m = 2;
  let d = ''; q.rows.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x] === '1') d += `M${x + m} ${y + m}h1v1h-1z`; });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${n + m * 2} ${n + m * 2}" role="img" aria-label="QR code for the contract checker page"><rect width="${n + m * 2}" height="${n + m * 2}" fill="#fff"/><path d="${d}" fill="#22252c"/></svg>`;
}
const FIVE = [['The sum in words against the digits', '大写金额与数字'], ['The English version against the Chinese', '中英文两个版本'], ['Defined terms and cross-references', '定义与条款引用'], ['Credit codes and party names', '信用代码与当事方名称'], ['The personal information a paper holds', '文件里的个人信息']];
function deskCard() {
  const body = `  <p class="small noprint">Print this page on A5, or on A4 at two to a sheet. <button class="btn" type="button" id="print">Print</button> <a class="btn" href="simo.html">Meet Simo</a></p>
  <section class="a5">
    <div class="top">${simoSvg('read', 'light', { size: 150, animate: false }).trim()}<div><h1>Before you sign, ask Simo.<br /><span lang="zh-CN">签字之前，让思墨看一遍。</span></h1></div></div>
    <ol>${FIVE.map(([en, zh]) => `<li><strong>${esc(en)}</strong><br /><span lang="zh-CN">${esc(zh)}</span></li>`).join('')}</ol>
    <div class="foot">${qrSvg(130)}<p><strong>Drop the contract on the page.</strong> Five checks run on your own machine. No model, no upload.<br /><span lang="zh-CN">把合同拖进页面，五项检查在本机完成，不用模型，不上传。</span><br /><span class="url">${SITE}law-checker.html</span></p></div>
    <p class="fine">A clean result means these checks found nothing. It is not legal advice and it does not say the document is right.</p>
  </section>`;
  const css = `
  .a5 { background: #fbf7ef; color: #2b2f36; width: 148mm; min-height: 200mm; box-sizing: border-box; padding: 12mm; margin: 12px auto; border-radius: 6px; }
  .a5 .top { display: flex; gap: 6mm; align-items: center; } .a5 h1 { font-size: 21px; margin: 0; } .a5 h1 span { font-size: 18px; font-weight: 600; }
  .a5 ol { padding-left: 22px; margin: 8mm 0; } .a5 li { margin: 3mm 0; font-size: 15px; line-height: 1.4; }
  .a5 .foot { display: flex; gap: 6mm; align-items: center; border-top: 2px solid #c8452f; padding-top: 6mm; } .a5 .foot p { font-size: 13.5px; margin: 0; line-height: 1.5; }
  .a5 .url { font-size: 11px; overflow-wrap: anywhere; } .a5 .fine { font-size: 11px; margin: 6mm 0 0; opacity: .75; }
  @media print { @page { size: A5; margin: 0; } body { background: #fff !important; } nav, .noprint { display: none !important; } .sw { padding: 0; max-width: none; } .a5 { margin: 0; border-radius: 0; } }`;
  return page({ file: 'simo-desk-card.html', title: 'A desk card: before you sign, ask Simo | PM Skills', description: 'A printable A5 card with the five document checks, in English and Chinese, and a QR code to the contract checker.', body, css, script: "document.getElementById('print').addEventListener('click', function () { window.print(); });", social: 'social-ask-simo' });
}

// ── The briefing slides ─────────────────────────────────────────────────────
export const SLIDES = [
  ['wave', 'Four mistakes in one contract', ['A twenty-minute briefing', 'No model is used in the first half']],
  ['read', 'Please find them', ['Two papers are on your table', 'You have four minutes', 'Hands up at one, two, three and four found']],
  ['tick', 'Now a script finds them', ['Both papers go on one page', 'All four appear in about a second', 'The network tab shows that nothing was sent']],
  ['worry', 'What it did not find', ['The Chinese clause that drops a limit', 'The language clause that says something different in each version', 'That part needs a lawyer']],
  ['seal', 'One skill, one output, one warranty card', ['The instructions a model is given', 'What it produced, unedited', 'What it has been tested on, and what it has not']],
  ['think', 'Three questions for any tool', ['Where does the document go?', 'What has it been tested on, and who checked?', 'What does it do when it does not know?']],
  ['law', 'What this is not', ['Not legal advice, and not a source of law', 'No skill has been reviewed by a qualified lawyer yet', 'Not yet measured against asking a model directly']],
  ['point', 'The ask', ['One hour from one qualified lawyer', 'Review one skill and one of its outputs', 'Be named for it']],
];
function briefing() {
  const body = `  <h1 style="font-size:20px">Four mistakes in one contract: briefing slides</h1>
  <p class="small noprint">Slides for <a href="${REPO}blob/main/docs/law/CHAMBER-BRIEFING.md">the twenty-minute briefing</a>. Scroll, or use the arrow keys. A draft: the talk has not been given.</p>
${SLIDES.map(([pose, t, pts], i) => `  <section class="slide" id="s${i + 1}" tabindex="-1"><div class="stage">${img(pose, 190, 'Simo ' + POSES[pose])}</div><div><p class="small">${i + 1} of ${SLIDES.length + 1}</p><h2>${esc(t)}</h2><ul>${pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></section>`).join('\n')}
  <section class="slide" id="s${SLIDES.length + 1}" tabindex="-1"><div style="line-height:0;border-radius:12px;overflow:hidden">${qrSvg(190)}</div><div><p class="small">${SLIDES.length + 1} of ${SLIDES.length + 1}</p><h2>Try it yourself</h2><ul><li>${SITE}law-checker.html</li><li>Free, open source, MIT licence</li><li>It works with no connection once the page is saved</li></ul></div></section>`;
  const css = `
  .sw { max-width: 1100px; }
  .slide { min-height: 82vh; display: flex; gap: 40px; align-items: center; border-bottom: 1px solid var(--border, #343a41); padding: 20px 0; scroll-margin-top: 10px; }
  .slide h2 { font-size: clamp(28px, 4.4vw, 50px); line-height: 1.12; margin: 4px 0 18px; } .slide li { font-size: clamp(18px, 2.3vw, 28px); margin: 10px 0; overflow-wrap: anywhere; }
  @media (max-width: 700px) { .slide { flex-direction: column; align-items: flex-start; gap: 14px; } }
  @media print { nav, .noprint { display: none !important; } .slide { page-break-after: always; min-height: 90vh; } }`;
  const script = `var n = ${SLIDES.length + 1}, at = 1;
document.addEventListener('keydown', function (e) {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'PageDown' && e.key !== 'PageUp') return;
  at = Math.max(1, Math.min(n, at + (e.key === 'ArrowRight' || e.key === 'PageDown' ? 1 : -1)));
  var s = document.getElementById('s' + at); s.scrollIntoView({ block: 'start' }); s.focus({ preventScroll: true }); e.preventDefault();
});`;
  return page({ file: 'simo-briefing.html', title: 'Four mistakes in one contract: slides for a twenty-minute briefing | PM Skills', description: 'Nine slides, led by Simo, for a briefing to a legal committee: find four mistakes by hand, watch a script find them with no model, then ask three questions of any tool.', body, css, script, social: 'social-ask-simo' });
}

// ── Meet Simo ───────────────────────────────────────────────────────────────
function hub() {
  const every = Object.keys(POSES).filter((p) => !FESTIVE.includes(p));
  const body = `  <div class="hero"><div class="stage">${img('wave', 150, 'Simo, the PM Skills mascot, waving hello')}</div><div>
  <h1>Hi, I am Simo <span lang="zh-CN">思墨</span></h1>
  <p class="lead">I am a small lawyer in a black robe. I read everything twice, I say so when I do not know, and I never tell you what the law is.</p>
  <p><a class="btn primary" href="law-checker.html">Ask me to check a contract</a> <a class="btn" href="simo-museum.html">The mistake museum</a> <a class="btn" href="simo-studio.html">Make your own Simo</a></p></div></div>

  <h2>Things to do with me</h2>
  <div class="grid">
    <article class="card"><h3><a href="simo-office.html">Simo's office</a></h3><p>Twenty rooms: the trial of the hype, her dissent, the bar exam for agents, the red pen, the almanac, mahjong and the tea break.</p></article>
    <article class="card"><h3><a href="sponsor-house.html">The sponsor room</a></h3><p>Who keeps the library free: door plates, the lantern wall, red envelopes and the pledge on what money never buys.</p></article>
    <article class="card"><h3><a href="simo-world.html">Simo's world</a></h3><p>Everything else: the pause, everyday papers, the weekly puzzle, the course, her colleagues and the picture book.</p></article>
    <article class="card"><h3><a href="law-checker.html">Ask Simo</a></h3><p>Drop a contract on the page. Five checks, no model, no upload.</p></article>
    <article class="card"><h3><a href="simo-museum.html">The mistake museum</a></h3><p>Ten kinds of drafting mistake a script can catch, and what each check cannot do.</p></article>
    <article class="card"><h3><a href="simo-studio.html">The studio</a></h3><p>Pick a pose, write a line, save the picture for your team's chat.</p></article>
    <article class="card"><h3><a href="hongbao.html" lang="zh-CN">红包 · A red envelope</a></h3><p>Open it for one skill picked for you.</p></article>
    <article class="card"><h3><a href="simo-desk-card.html">A desk card</a></h3><p>Print an A5 card with the five checks and a QR code.</p></article>
    <article class="card"><h3><a href="simo-briefing.html">Briefing slides</a></h3><p>Nine slides for a twenty-minute talk to a legal committee.</p></article>
    <article class="card"><h3><a href="${REPO}blob/main/docs/brand/simo-papercraft.svg">A paper Simo</a></h3><p>One A4 sheet that folds into a figure for your desk.</p></article>
    <article class="card"><h3><a href="${REPO}blob/main/docs/BRAND.md#put-the-badge-on-your-own-paper">The badge</a></h3><p><img src="badge/checked-by-simo.svg" alt="Checked by Simo: a script check, not legal advice" width="344" height="36" style="max-width:100%;height:auto" /></p></article>
  </div>

  <h2>Simo checks a contract</h2>
  <p class="lead">One drafting mistake per strip.</p>
${COMICS.map((c) => `  <p><img class="pic" src="simo/comic-${c[0]}.svg" width="880" height="330" loading="lazy" alt="${esc(`A four-panel comic, ${c[1]}: ${c[3].map((p) => p[1].replace(/\|/g, ' ')).join(' ')}`)}" /></p>`).join('\n')}

  <h2>Simo's rules · <span lang="zh-CN">思墨的规矩</span></h2>
  <p class="lead">Habits of careful drafting. None of them states the law.</p>
  <div class="grid">
${RULES.map((r, i) => `    <img class="pic" src="simo/rule-${String(i + 1).padStart(2, '0')}.svg" width="800" height="420" loading="lazy" alt="${esc(`Simo's rule ${i + 1}: ${r[1].replace(/\|/g, ' ')} ${r[2]}`)}" />`).join('\n')}
  </div>

  <h2>Stickers</h2>
  <p><img class="pic" src="simo/stickers.svg" width="1000" height="1040" loading="lazy" style="max-width:620px" alt="${esc(`Sixteen Simo stickers with Chinese captions: ${STICKERS.map((s) => `${s[2]} (${s[3]})`).join(', ')}`)}" /></p>
  <p class="small">PNG files for chat apps are in <a href="${REPO}tree/main/docs/brand/stickers/png">docs/brand/stickers/png</a>, and emoji-sized ones in <a href="${REPO}tree/main/docs/brand/emoji">docs/brand/emoji</a>.</p>

  <h2>Every pose</h2>
  <div class="poses">${every.map((p) => `<div>${img(p, 80)}<br />${esc(p)}</div>`).join('')}</div>
  <h2>For festivals</h2>
  <div class="poses">${FESTIVE.map((p) => `<div>${img(p, 80)}<br />${esc(p)}</div>`).join('')}</div>
  <p class="small">How to use her, and how not to: <a href="${REPO}blob/main/docs/BRAND.md">the brand guide</a>. Want a new pose? <a href="${REPO}issues/new?template=simo-pose.yml">Propose one</a> and be credited.</p>`;
  return page({ file: 'simo.html', title: 'Meet Simo 思墨, the PM Skills mascot | PM Skills', description: 'Simo is a small cartoon lawyer who reads everything twice. Ask her to check a contract, visit the mistake museum, make your own picture, and see her comics, rules and stickers.', body });
}

// ── The page that is not there ──────────────────────────────────────────────
function notFound() {
  // GitHub Pages serves this for any missing address, at any depth, so every link is absolute.
  const body = `  <div class="hero" style="margin-top:8vh"><div class="stage"><img src="${SITE}simo/think.svg" width="170" height="170" alt="Simo thinking it over" /></div><div>
  <h1>I looked twice. This page is not here.</h1>
  <p class="lead" lang="zh-CN">我看了两遍，这个页面不在这里。</p>
  <p><a class="btn primary" href="${SITE}">The playground</a> <a class="btn" href="${SITE}law-checker.html">Ask Simo to check a contract</a> <a class="btn" href="${SITE}simo.html">Meet Simo</a></p>
  <p class="small">If a link on the site or in the repository brought you here, <a href="${REPO}issues/new">tell us which one</a>.</p></div></div>`;
  return page({ file: '404.html', title: 'This page is not here · 页面不在这里 | PM Skills', description: 'The address you asked for does not exist on the PM Skills site.', body, nav: false, base: SITE, noindex: true });
}

export function outputs() {
  const o = {};
  for (const p of Object.keys(POSES)) o[`web/simo/${p}.svg`] = simoSvg(p, 'light');
  for (const c of COMICS) o[`web/simo/comic-${c[0]}.svg`] = comic(c);
  RULES.forEach((_, i) => { o[`web/simo/rule-${String(i + 1).padStart(2, '0')}.svg`] = rule(i); });
  o['web/simo/stickers.svg'] = stickerSheet();
  o['web/simo.html'] = hub(); o['web/simo-museum.html'] = museum(); o['web/simo-studio.html'] = studio(); o['web/hongbao.html'] = hongbao();
  o['web/simo-desk-card.html'] = deskCard(); o['web/simo-briefing.html'] = briefing(); o['web/404.html'] = notFound();
  return o;
}

function selftest() {
  const o = outputs(); const pages = Object.entries(o).filter(([f]) => f.endsWith('.html'));
  const qr = JSON.parse(readFileSync(join(root, 'data', 'simo-qr.json'), 'utf8'));
  const finder = (x, y) => [0, 1, 2, 3, 4, 5, 6].every((i) => qr.rows[y][x + i] === '1' && qr.rows[y + 6][x + i] === '1' && qr.rows[y + i][x] === '1' && qr.rows[y + i][x + 6] === '1');
  const checks = readFileSync(join(root, 'docs', 'law', 'CHECKS.md'), 'utf8');
  const t = [
    ['every page has a title, a description, a language and one h1', pages.every(([, h]) => /<title>[^<]{10,}<\/title>/.test(h) && /<meta name="description" content="[^"]{30,}"/.test(h) && /<html lang="/.test(h) && (h.match(/<h1/g) || []).length === 1)],
    ['every image on a page has alt text or is marked as decoration', pages.every(([, h]) => (h.match(/<img [^>]*>/g) || []).every((i) => /alt="/.test(i)))],
    ['every page a page links to on this site exists', pages.every(([, h]) => [...h.matchAll(/href="([a-z0-9-]+\.html)"/g)].every((m) => o['web/' + m[1]] || existsSync(join(root, 'web', m[1]))))],
    ['every picture a page shows is written by this script or the kit', pages.every(([, h]) => [...h.matchAll(/src="((?:simo|badge)\/[^"]+)"/g)].every((m) => o['web/' + m[1]] || existsSync(join(root, 'web', m[1]))))],
    ['the museum has one room for each of the ten checks, with its real command', MUSEUM.length === 10 && MUSEUM.every((m) => checks.includes('node scripts/law-check.mjs ' + m[5]))],
    ['every skill in the red envelope exists', GIFTS.every((g) => existsSync(join(root, 'skills', g[0], 'SKILL.md')))],
    ['the red envelope and the studio write text with textContent or a canvas, never as markup', !/innerHTML|document\.write|insertAdjacentHTML/.test(o['web/hongbao.html'] + o['web/simo-studio.html'])],
    ['no page loads a script or a font from another site', pages.every(([, h]) => !/<script[^>]+src="https?:|<link[^>]+href="https?:\/\/(?!mohitagw15856\.github\.io)[^"]+"[^>]*rel="stylesheet"|@import/.test(h))],
    ['the QR code is for the checker page and has its three corner squares', qr.url === SITE + 'law-checker.html' && qr.rows.length === qr.size && finder(0, 0) && finder(qr.size - 7, 0) && finder(0, qr.size - 7)],
    ['the slides say the talk is a draft, and the desk card says a clean result is not advice', o['web/simo-briefing.html'].includes('has not been given') && o['web/simo-desk-card.html'].includes('not legal advice')],
    ['the page for a missing address uses only whole addresses', !/(?:href|src)="(?!https:\/\/)[^"#]/.test(o['web/404.html'])],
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
    if (stale.length) console.error(`Out of date: ${stale.join(', ')}. Run node scripts/build-simo-pages.mjs`);
    process.exit(stale.length ? 1 : 0);
  }
  for (const [f, s] of Object.entries(o)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), s); }
  console.log(`Wrote ${Object.keys(o).length} files for Simo's pages.`);
}
