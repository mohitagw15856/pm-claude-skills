#!/usr/bin/env node
// Demo clips: one short animated SVG per skill, showing a request, the skill that loads
// and the sections it produces. Every word comes from the skill's own SKILL.md (its first
// trigger phrase and the headings of its output section), so a clip cannot promise
// something the skill does not do. They are illustrations, not recordings of a model run,
// and the page says so.
//
//   node scripts/build-demo-clips.mjs           write web/clips/<skill>.svg and web/clips.html
//   node scripts/build-demo-clips.mjs --check   exit 1 if any of them is out of date
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mohitagw15856.github.io/pm-claude-skills';
export const CLIPS = ['prd-template', 'lease-decoder', 'user-interview-synthesis', 'stakeholder-update', 'launch-readiness', 'pricing-strategy', 'competitor-teardown', 'code-review-checklist', 'agent-wallet-setup', 'resume'];
// Chinese clips, drawn from the Chinese translation of each skill.
export const CLIPS_ZH = ['cn-weekly-report', 'cn-fupan', 'cn-year-end-review', 'cn-jargon-translator', 'cn-shuzhi-deck', 'cn-year-end-bonus', 'cn-next-year-plan', 'exam-study-plan', 'summarize-anything', 'cn-promotion-defence'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clean = (s) => String(s).replace(/\[[^\]]*\]\([^)]*\)/g, '').replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim();
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/[\s,;:.]+$/, '') + '…' : s);

const section = (text, re) => {
  // A "## " line inside a code fence is part of a template, not the start of a new section.
  const lines = text.split('\n'); const out = []; let on = false; let fence = false;
  for (const l of lines) {
    if (/^\s*```/.test(l)) { fence = !fence; continue; }
    if (!fence && /^## /.test(l)) { if (on) break; on = re.test(l); continue; }
    if (on) out.push(l);
  }
  return out;
};

// The request a person might type, and the sections the skill says it produces.
export function clipData(name, text, { zh = false } = {}) {
  const title = clean((text.match(/^# (.+)$/m) || [, name])[1]).replace(/ Skill$/, '');
  const triggers = section(text, /^## (Example Trigger|示例触发语)/i).map((l) => (l.match(/^[-*]\s+["“]?(.+?)["”]?\s*$/) || [])[1]).filter(Boolean);
  // Prefer a phrase with no [placeholder] in it, so the request reads as something a person typed.
  const trigger = triggers.find((x) => !/[\[\]]/.test(x)) || triggers[0];
  const body = section(text, /^## (Output|Template Structure|Update Structure|输出)/i);
  let parts = body.filter((l) => /^#{2,4} /.test(l)).map((l) => clean(l));
  const bold = body.map((l) => (l.match(/^\*\*(?:\d+\.\s*)?([^*]+)\*\*/) || [])[1]).filter(Boolean).map(clean);
  if (parts.length < 3 && bold.length > parts.length) parts = bold;
  if (parts.length < 3) parts = [...parts, ...body.map((l) => (l.match(/^\|\s*([^|]+?)\s*\|/) || [])[1]).filter((c) => c && !/^[-:\s]+$/.test(c)).map(clean)];
  parts = [...new Set(parts.map((p) => p.replace(/^\d+[.)]\s*/, '').replace(/\[.*$/, '').replace(/[:：]\s*$/, '').trim()).filter((p) => p.length > 2))].slice(0, 5).map((p) => cut(zh ? p.replace(/\s*[（(][^）)]*[A-Za-z][^）)]*[）)]\s*$/, '') : p, zh ? 24 : 44));
  // Chinese characters are about twice as wide, so the limits are halved.
  return { name, title: zh ? title.replace(/\s*[（(][^）)]*[）)]\s*$/, '') : title, request: cut(clean(trigger || (zh ? `帮我做一份${title}。` : `Help me with ${title.toLowerCase()}.`)), zh ? 30 : 58), parts };
}

export function clipSvg({ name, title, request, parts }) {
  const W = 640; const H = 150 + parts.length * 30;
  const total = 3 + parts.length * 0.6 + 4; // seconds for one loop
  const at = (sec) => `${((sec / total) * 100).toFixed(1)}%`;
  const frames = (i, start) => `@keyframes k${i}{0%,${at(start)}{opacity:0}${at(start + 0.35)},96%{opacity:1}100%{opacity:0}}`;
  const rows = parts.map((p, i) => `<g class="a${i + 2}"><text x="44" y="${158 + i * 30}" class="ok">✓</text><text x="66" y="${158 + i * 30}" class="t">${esc(p)}</text></g>`);
  const css = [
    'text{font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif}',
    '.bg{fill:#ffffff}.pn{fill:#f6f8fa;stroke:#d0d7de}.t{fill:#1f2328;font-size:14px}.m{fill:#656d76;font-size:12px}.ok{fill:#1a7f37;font-size:14px;font-weight:700}.sk{fill:#8250df;font-size:13px;font-family:ui-monospace,Menlo,monospace}.h{fill:#1f2328;font-size:15px;font-weight:700}',
    '@media (prefers-color-scheme: dark){.bg{fill:#0d1117}.pn{fill:#161b22;stroke:#30363d}.t,.h{fill:#e6edf3}.m{fill:#8b949e}.ok{fill:#3fb950}.sk{fill:#d2a8ff}}',
    frames(0, 0.2), frames(1, 1.4),
    ...parts.map((_, i) => frames(i + 2, 2.4 + i * 0.6)),
    ...Array.from({ length: parts.length + 2 }, (_, i) => `.a${i}{animation:k${i} ${total.toFixed(1)}s linear infinite}`),
    '@media (prefers-reduced-motion: reduce){[class^="a"]{animation:none;opacity:1}}',
  ].join('');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">`,
    `<title id="t">${esc(title)}: what the skill produces</title>`,
    `<desc id="d">A request, "${esc(request)}", loads the ${esc(name)} skill, which produces: ${esc(parts.join('; '))}. An illustration from the skill's own text, not a recorded model run.</desc>`,
    `<style>${css}</style>`,
    `<rect class="bg" width="${W}" height="${H}" rx="14"/>`,
    `<rect class="pn" x="16" y="16" width="${W - 32}" height="${H - 32}" rx="10"/>`,
    `<g class="a0"><text x="36" y="50" class="m">You</text><text x="36" y="74" class="h">${esc(request)}</text></g>`,
    `<g class="a1"><text x="36" y="112" class="m">Your assistant loads</text><text x="186" y="112" class="sk">${esc(name)}</text><text x="36" y="132" class="m">and returns</text></g>`,
    ...rows,
    '</svg>',
  ].join('\n') + '\n';
}

export function build() {
  const clips = CLIPS.map((name) => clipData(name, readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8')));
  const files = new Map(clips.map((c) => [join('web', 'clips', `${c.name}.svg`), clipSvg(c)]));
  const zhClips = CLIPS_ZH.filter((name) => existsSync(join(root, 'skills-i18n', 'zh', name, 'SKILL.md'))).map((name) => clipData(name, readFileSync(join(root, 'skills-i18n', 'zh', name, 'SKILL.md'), 'utf8'), { zh: true })).filter((c) => c.parts.length >= 2);
  for (const c of zhClips) files.set(join('web', 'clips', `zh-${c.name}.svg`), clipSvg(c));
  const zhCards = zhClips.map((c) => `  <section class="dm" lang="zh-CN">
    <h2>${esc(c.title)}</h2>
    <img src="clips/zh-${c.name}.svg" width="640" height="${150 + c.parts.length * 30}" loading="lazy" alt="${esc(`一句请求“${c.request}”调用 ${c.name} 技能，产出：${c.parts.join('；')}。`)}" />
    <p><a href="index.html?skill=${c.name}">▶ 在线试用</a> · <a href="skill/${c.name}.html">查看技能</a></p>
  </section>`);
  const cards = clips.map((c) => `  <section class="dm">
    <h2>${esc(c.title)}</h2>
    <img src="clips/${c.name}.svg" width="640" height="${150 + c.parts.length * 30}" loading="lazy" alt="${esc(`A request, "${c.request}", loads the ${c.name} skill, which produces: ${c.parts.join('; ')}.`)}" />
    <p><a href="index.html?skill=${c.name}">▶ Run it in the playground</a> · <a href="skill/${c.name}.html">Read the skill</a></p>
  </section>`);
  files.set(join('web', 'clips.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Skill clips: what ten AI skills produce, at a glance | PM Skills</title>
<meta name="description" content="Short animated clips showing a plain request, the skill it loads and the sections that come back, for a PRD, a lease, a postmortem, pricing and more. Drawn from each skill's own text." />
<link rel="canonical" href="${SITE}/clips.html" />
<link rel="stylesheet" href="styles.css" />
<style>
  .dm-wrap { max-width: 720px; margin: 0 auto; padding: 22px 22px 70px; }
  .dm-wrap h1 { font-size: 30px; margin-bottom: 6px; }
  .lead { color: var(--muted); line-height: 1.6; }
  .note { border: 1px solid var(--border); border-left: 4px solid var(--accent); border-radius: 10px; padding: 10px 14px; background: var(--panel); margin: 14px 0; line-height: 1.6; }
  .dm { margin: 26px 0; }
  .dm h2 { font-size: 18px; margin: 0 0 8px; }
  .dm img { display: block; width: 100%; height: auto; border-radius: 14px; }
</style>
</head>
<body>
<nav class="toolbar-nav" id="toolbar" aria-label="Tools"></nav>
<main class="dm-wrap">
  <h1>Skill clips</h1>
  <p class="lead">A plain request, the skill it loads, and the sections that come back. One clip for each of ten skills people start with.</p>
  <div class="note"><b>What these are:</b> illustrations built from each skill's own text: the request is one of its trigger phrases and the ticks are the headings of its output section. They are not recordings of a model run. To see real output, run the skill in the playground, or watch the recorded <a href="demos.html">demo videos</a>.</div>
${cards.join('\n')}
  <h2 id="zh" lang="zh-CN">中文技能</h2>
  <p class="lead" lang="zh-CN">同样的画法，文字来自每个技能的中文版。</p>
${zhCards.join('\n')}
  <p class="lead">Embed a clip in your own page or README: <code>${SITE}/clips/&lt;skill&gt;.svg</code>.</p>
</main>
<script src="nav.js" defer></script>
</body>
</html>
`);
  return files;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  // One clip for any skill, on demand: --skill <name> [--zh] [--out file.svg]. Prints the SVG without --out.
  const at = process.argv.indexOf('--skill');
  if (at !== -1) {
    const name = String(process.argv[at + 1] || '');
    const zh = process.argv.includes('--zh');
    const file = zh ? join(root, 'skills-i18n', 'zh', name, 'SKILL.md') : join(root, 'skills', name, 'SKILL.md');
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || !existsSync(file)) { console.error(`No ${zh ? 'Chinese version of a ' : ''}skill named ${name}.`); process.exit(1); }
    const svg = clipSvg(clipData(name, readFileSync(file, 'utf8'), { zh }));
    const outAt = process.argv.indexOf('--out');
    if (outAt !== -1 && process.argv[outAt + 1]) { writeFileSync(process.argv[outAt + 1], svg); console.log(`Wrote ${process.argv[outAt + 1]}`); } else process.stdout.write(svg);
    process.exit(0);
  }
  const files = build();
  const stale = [...files].filter(([f, text]) => !existsSync(join(root, f)) || readFileSync(join(root, f), 'utf8') !== text).map(([f]) => f);
  if (process.argv.includes('--check')) {
    if (stale.length) { console.error(`Demo clips out of date: ${stale.join(', ')}. Run: node scripts/build-demo-clips.mjs`); process.exit(1); }
    console.log(`Demo clips: ${files.size - 1} clips and the page match the skills. ✓`);
  } else {
    mkdirSync(join(root, 'web', 'clips'), { recursive: true });
    for (const [f, text] of files) writeFileSync(join(root, f), text);
    console.log(`Wrote ${files.size - 1} demo clips and web/clips.html (${stale.length} changed).`);
  }
}
