#!/usr/bin/env node
// Prebuilt pocket cards: 25 cards, each a skill cut to under 1,500 characters, as plain
// text in cards/ (shipped in the npm package) and as one page, web/cards.html,
// with a copy button and a QR code per card that opens it on a phone.
//
//   node scripts/build-cards.mjs           write cards/*.txt, cards/README.md and web/cards.html
//   node scripts/build-cards.mjs --check   fail if cards/*.txt are out of date (no QR library needed)
//
// The QR codes use the qrcode devDependency. Without it the page is left as it is.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { pocket } from '../bin/muse.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mohitagw15856.github.io/pm-claude-skills';
export const CARD_SKILLS = [
  'text-agent-setup', 'agent-wallet-setup', 'purchase-approval-check', 'send-approval-check', 'action-receipt',
  'agent-inbox-rules', 'business-call-brief', 'third-party-consent-check', 'agent-memory-audit', 'agent-scheduled-task-spec',
  'long-task-handoff', 'agent-metrics-verifier', 'morning-brief-designer', 'interrupt-rules', 'end-of-day-report',
  'weekly-rollup', 'inbox-triage-live', 'meeting-notes', 'executive-summary', 'prd-template',
  'user-story-writer', 'competitive-analysis', 'standing-orders', 'content-calendar', 'creator-weekly-review',
];
export const CARD_SKILLS_ZH = [
  'cn-ai-assistant-setup', 'cn-agent-errand-brief', 'cn-agent-payment-limits', 'cn-parents-ai-assistant-guide',
  'cn-help-parents-admin', 'cn-weekly-report', 'cn-fupan', 'cn-year-end-review',
  'cn-prd-review', 'cn-official-document', 'cn-labour-contract-decoder', 'cn-customer-service-scripts',
];
const dir = join(root, 'cards');
const zhDir = join(dir, 'zh');
const zhCards = CARD_SKILLS_ZH.map((name) => ({ name, text: pocket(name, { zh: true }) }));
const cards = CARD_SKILLS.map((name) => ({ name, text: pocket(name) }));
const over = [...cards, ...zhCards].filter((c) => c.text.length > 1500);
if (over.length) { console.error('Over 1,500 characters: ' + over.map((c) => c.name).join(', ')); process.exit(1); }
const readme = `# Pocket cards

Pocket cards (${cards.length} of them) cut to fit a short message: each file is under 1,500 characters and is pasted whole into an agent that has no skill upload. Every card opens with the rule that the skill never authorises sending, paying or booking.

Print one: \`npx pm-claude-skills agents cards <skill>\`. Make one for any other skill: \`npx pm-claude-skills agents card <skill> --pocket\`. On a phone: ${SITE}/cards.html

Built by \`scripts/build-cards.mjs\` from the skills; do not edit by hand.

${cards.map((c) => `- [${c.name}](${c.name}.txt) (${c.text.length} characters)`).join('\n')}
`;

if (process.argv.includes('--check')) {
  const old = (d, c) => !existsSync(join(d, c.name + '.txt')) || readFileSync(join(d, c.name + '.txt'), 'utf8') !== c.text + '\n';
  const stale = [...cards.filter((c) => old(dir, c)), ...zhCards.filter((c) => old(zhDir, c))];
  const extra = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.txt') && !CARD_SKILLS.includes(f.replace(/\.txt$/, ''))) : [];
  if (stale.length || extra.length) { console.error(`cards/ is out of date (${[...stale.map((c) => c.name), ...extra].join(', ')}). Run: node scripts/build-cards.mjs`); process.exit(1); }
  console.log(`Pocket cards: ${cards.length} in English and ${zhCards.length} in Chinese, each under 1,500 characters and current. ✓`);
  process.exit(0);
}

mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (f.endsWith('.txt')) rmSync(join(dir, f));
for (const c of cards) writeFileSync(join(dir, c.name + '.txt'), c.text + '\n');
writeFileSync(join(dir, 'README.md'), readme);
mkdirSync(zhDir, { recursive: true });
for (const f of readdirSync(zhDir)) if (f.endsWith('.txt')) rmSync(join(zhDir, f));
for (const c of zhCards) writeFileSync(join(zhDir, c.name + '.txt'), c.text + '\n');
writeFileSync(join(zhDir, 'README.md'), `# 中文技能卡\n\n${zhCards.length} 张技能卡，每张不超过 1500 个字符，整段粘贴到没有“上传技能”功能的 AI 助理里即可。每张卡开头都写明：技能不授权助理自行发送、付款、下单或预约，也不索取验证码。\n\n技能正文是英文说明加中文输出结构，助理会用简体中文回答。手机上打开：${SITE}/cards-zh.html\n\n由 \`scripts/build-cards.mjs\` 生成，请勿手工修改。\n\n${zhCards.map((c) => `- [${c.name}](${c.name}.txt)（${c.text.length} 字符）`).join('\n')}\n`);

let QRCode = null;
try { QRCode = createRequire(import.meta.url)('qrcode'); } catch { /* the page is skipped */ }
if (!QRCode) { console.log(`Wrote ${cards.length} cards. web/cards.html left as it is: the qrcode package is not installed.`); process.exit(0); }
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const title = (n) => n.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const blocks = [];
for (const c of cards) {
  const svg = (await QRCode.toString(`${SITE}/cards.html#${c.name}`, { type: 'svg', errorCorrectionLevel: 'M', margin: 1, color: { dark: '#111111', light: '#ffffff' } })).replace(/<\?xml[^>]*>\s*/, '').replace('<svg ', `<svg role="img" aria-label="QR code that opens the ${esc(title(c.name))} card on a phone" `);
  blocks.push(`  <section class="pc" id="${c.name}" aria-labelledby="h-${c.name}">
    <div class="pc-top"><h2 id="h-${c.name}">${esc(title(c.name))}</h2><span class="n">${c.text.length} characters</span></div>
    <div class="pc-body"><pre id="t-${c.name}" tabindex="0">${esc(c.text)}</pre><div class="qr">${svg}</div></div>
    <button type="button" class="copy" data-for="t-${c.name}">Copy card</button> <button type="button" class="copy img" data-for="t-${c.name}" data-title="${esc(title(c.name))}">Save as image</button> <a href="skill/${c.name}.html">Full skill</a>
  </section>`);
}
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Pocket cards: AI agent skills you can paste from your phone | PM Skills</title>
<meta name="description" content="Twenty-five skills cut to under 1,500 characters each, ready to paste into Meta Muse, ChatGPT Dots, Gemini or an agent you text. Scan a code, copy the card, paste it. Every card says the skill never authorises sending, paying or booking." />
<link rel="canonical" href="${SITE}/cards.html" />
<link rel="stylesheet" href="styles.css" />
<style>
  .pk-wrap { max-width: 900px; margin: 0 auto; padding: 22px 22px 70px; }
  .pk-wrap h1 { font-size: 30px; margin-bottom: 6px; }
  .lead { color: var(--muted); line-height: 1.6; }
  .note { border: 1px solid var(--border); border-left: 4px solid var(--accent); border-radius: 10px; padding: 10px 14px; background: var(--panel); margin: 14px 0; line-height: 1.6; }
  .pc { border: 1px solid var(--border); border-radius: 12px; background: var(--panel); padding: 12px 14px; margin: 14px 0; }
  .pc-top { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; flex-wrap: wrap; }
  .pc h2 { font-size: 17px; margin: 0; }
  .pc .n { font-size: 12px; color: var(--muted); }
  .pc-body { display: flex; gap: 14px; align-items: flex-start; margin: 8px 0; }
  .pc pre { flex: 1; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; font-family: ui-monospace, monospace; font-size: 12px; line-height: 1.5; background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; margin: 0; max-height: 220px; overflow-y: auto; }
  .qr { flex: none; width: 116px; height: 116px; background: #fff; border-radius: 8px; padding: 4px; }
  .qr svg { display: block; width: 100%; height: 100%; }
  .copy { font: inherit; font-size: 13px; padding: 6px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: inherit; cursor: pointer; }
  @media (max-width: 560px) { .qr { display: none; } }
</style>
</head>
<body>
<nav class="toolbar-nav" id="toolbar" aria-label="Tools"></nav>
<main class="pk-wrap">
  <h1>Pocket cards</h1>
  <p class="lead">${cards.length} cards, each one a skill cut to under 1,500 characters so it fits a single message. Paste one into an agent that has no skill upload, such as Meta Muse, ChatGPT Dots, Gemini or an assistant you text. On a computer, scan the code to open the same card on your phone.</p>
  <div class="note"><b>Honest status:</b> a pocket card is a cut. It keeps what the skill is for, what to ask you, the sections to produce and three checks; the full skill is one link away. None of these cards has been run on a named agent by the maintainer. Every card opens with the rule that the skill never authorises sending, paying or booking.</div>
  <p class="lead">Any other skill: <code>npx pm-claude-skills agents card &lt;skill&gt; --pocket</code>. All agents and routes: <a href="agents.html">agents.html</a>.</p>
${blocks.join('\n')}
</main>
<script src="nav.js" defer></script>
<script>
  // Save a card as a 1080 x 1440 image (3:4, the shape social apps such as Xiaohongshu use), drawn in the browser.
  document.querySelectorAll('.img').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = document.getElementById(b.getAttribute('data-for')).textContent;
      var c = document.createElement('canvas'); c.width = 1080; c.height = 1440;
      var x = c.getContext('2d');
      x.fillStyle = '#fbf7ef'; x.fillRect(0, 0, 1080, 1440);
      x.fillStyle = '#1b1a19'; x.font = 'bold 54px system-ui, sans-serif'; x.textBaseline = 'top';
      x.fillText(b.getAttribute('data-title'), 70, 70, 940);
      x.fillStyle = '#b4532a'; x.fillRect(70, 150, 120, 6);
      var size = 30, lines;
      var wrap = function () {
        x.font = size + 'px system-ui, sans-serif'; lines = [];
        text.split('\\n').forEach(function (para) {
          var line = '';
          Array.from(para).forEach(function (ch) { if (x.measureText(line + ch).width > 940 && line) { lines.push(line); line = ch.trim() ? ch : ''; } else { line += ch; } });
          lines.push(line); lines.push('');
        });
      };
      wrap();
      while (lines.length * size * 1.5 > 1130 && size > 16) { size -= 2; wrap(); }
      x.fillStyle = '#1b1a19';
      lines.forEach(function (l, i) { x.fillText(l, 70, 190 + i * size * 1.5); });
      x.fillStyle = '#6b6862'; x.font = '26px system-ui, sans-serif';
      x.fillText('PM Skills · mohitagw15856.github.io/pm-claude-skills', 70, 1360, 940);
      var a = document.createElement('a'); a.download = b.getAttribute('data-for').slice(2) + '.png'; a.href = c.toDataURL('image/png'); a.click();
    });
  });
  document.querySelectorAll('.copy:not(.img)').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.getElementById(b.getAttribute('data-for')).textContent;
      navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy card'; }, 1500); }, function () { b.textContent = 'Select the text and copy it'; });
    });
  });
</script>
</body>
</html>
`;
writeFileSync(join(root, 'web', 'cards.html'), html);
const ZH_TITLES = { 'cn-fupan': '复盘', 'cn-customer-service-scripts': '客服话术' };
const zhTitle = (name) => { if (ZH_TITLES[name]) return ZH_TITLES[name]; const m = readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8').match(/^#\s+.*?[（(]([^)）]+)[)）]\s*$/m); return m ? m[1] : name; };
const zhBlocks = [];
for (const c of zhCards) {
  const tt = zhTitle(c.name);
  const svg = (await QRCode.toString(`${SITE}/cards-zh.html#${c.name}`, { type: 'svg', errorCorrectionLevel: 'M', margin: 1, color: { dark: '#111111', light: '#ffffff' } })).replace(/<\?xml[^>]*>\s*/, '').replace('<svg ', `<svg role="img" aria-label="扫码在手机上打开“${esc(tt)}”技能卡" `);
  zhBlocks.push(`  <section class="pc" id="${c.name}" aria-labelledby="h-${c.name}">
    <div class="pc-top"><h2 id="h-${c.name}">${esc(tt)}</h2><span class="n">${c.text.length} 字符</span></div>
    <div class="pc-body"><pre id="t-${c.name}" tabindex="0">${esc(c.text)}</pre><div class="qr">${svg}</div></div>
    <button type="button" class="copy" data-for="t-${c.name}">复制技能卡</button> <button type="button" class="copy img" data-for="t-${c.name}" data-title="${esc(tt)}">保存为图片</button> <a href="skill/${c.name}.html">完整技能</a>
  </section>`);
}
const zhHtml = html
  .replace('<html lang="en">', '<html lang="zh-CN">')
  .replace(/<title>[^<]*<\/title>/, '<title>中文技能卡：扫码复制，粘贴到豆包、元宝、千问、Kimi | PM Skills</title>')
  .replace(/<meta name="description" content="[^"]*" \/>/, '<meta name="description" content="十二张中文技能卡，每张不超过 1500 字符：个人 AI 助理上手、让 AI 办事的交代清单、支付限额、帮爸妈防骗、周报、复盘、述职。扫码在手机上打开，复制后粘贴到 AI 助理里。每张卡都写明技能不授权助理自行付款或下单。" />')
  .replace(`${SITE}/cards.html" />`, `${SITE}/cards-zh.html" />`)
  .replace(/<h1>[\s\S]*?(?=\n  <section|\n<\/main>)/, `<h1>中文技能卡</h1>
  <p class="lead">${zhCards.length} 张技能卡，每张不超过 1500 个字符，一条消息就能发完。粘贴到没有“上传技能”功能的 AI 助理里，例如豆包、元宝、千问或 Kimi。在电脑上看时，用手机扫码打开同一张卡，再点“复制技能卡”。</p>
  <div class="note"><b>如实说明：</b>技能卡是删减版，保留了用途、要问你的信息、输出结构和三条自查，完整技能点链接可看。技能正文是英文说明加中文输出结构，助理会用简体中文回答。维护者没有在上面任何一款助理里实测过这些卡。每张卡开头都写明：技能不授权助理自行发送、付款、下单或预约，也不向你索取验证码或密码。</div>
  <p class="lead">其他技能：<code>npx pm-claude-skills agents card &lt;技能名&gt; --zh</code>。全部助理与接入方式：<a href="agents-zh.html">agents-zh.html</a>。English: <a href="cards.html">cards.html</a>。</p>`)
  .replace(blocks.join('\n'), zhBlocks.join('\n'))
  .replace(/setTimeout\(function \(\) \{ b\.textContent = 'Copy card'/, "setTimeout(function () { b.textContent = '复制技能卡'").replace("'Copied'", "'已复制'").replace("'Select the text and copy it'", "'请手动选中文字复制'");
writeFileSync(join(root, 'web', 'cards-zh.html'), zhHtml);
console.log(`Wrote ${zhCards.length} Chinese cards and web/cards-zh.html.`);
console.log(`Wrote ${cards.length} cards (longest ${Math.max(...cards.map((c) => c.text.length))} characters) and web/cards.html.`);
