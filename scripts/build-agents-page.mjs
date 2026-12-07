#!/usr/bin/env node
// The agents pages, built from data/agents.json and data/tested-on.json:
// web/agents.html (English) and web/agents-zh.html (Chinese). One row per agent:
// what it is, how a skill reaches it, and what is known, with the source and date.
//
//   node scripts/build-agents-page.mjs           write both pages
//   node scripts/build-agents-page.mjs --check   fail if either page is out of date
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mohitagw15856.github.io/pm-claude-skills';
const REPO = 'https://github.com/mohitagw15856/pm-claude-skills';
const reg = JSON.parse(readFileSync(join(root, 'data', 'agents.json'), 'utf8'));
const tested = JSON.parse(readFileSync(join(root, 'data', 'tested-on.json'), 'utf8')).reports || [];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = (src) => (/^https:\/\//.test(src) ? `<a href="${esc(src)}" rel="noopener">${esc(new URL(src).hostname.replace(/^www\./, ''))}</a>` : `<a href="${REPO}/blob/main/${esc(src)}">${esc(src)}</a>`);

const T = {
  en: {
    lang: 'en', file: 'agents.html', other: ['agents-zh.html', '中文'],
    title: 'AI agent apps compared: how to give skills to Gemini, ChatGPT Dots, Meta Muse, Perplexity and more | PM Skills',
    desc: 'How to give professional skills to the AI agent apps people are using now: Meta Muse, ChatGPT Dots, Tasks in Gemini, Perplexity Computer, Claude Duet, Grok, text agents and four Chinese assistants. Every fact has a source, a date and a confidence level.',
    h1: 'Agent apps, and how a skill reaches each',
    lead: 'An agent that acts for you needs habits a chat assistant does not: a yes before every charge, a receipt after every action, limits on what it may share. This page lists the agent apps the library is set up for, and the route by which a skill gets into each one.',
    note: '<b>Honest status:</b> the maintainer has not run anything here on these agents. Most facts below come from one third-party source and say so; the vendor\'s own page is the authority. If you try a skill on one, <a href="' + REPO + '/issues/new?template=tested-on-agent.yml">tell us what happened</a>.',
    routes: 'Three routes', routesBody: '<b>Paste card:</b> the skill as text you paste into a chat, opening with "remember this" and a rule that it never authorises sending, paying or booking. Works anywhere. <b>Folder:</b> a command that installs skill folders where a vendor\'s coding tool reads them. <b>Connector:</b> the hosted MCP server, <code>' + esc(reg.connector) + '</code>, for agents that accept custom connectors.',
    cols: ['Agent', 'What it is', 'Acts for you', 'How a skill reaches it'], known: 'What is known', guide: 'Guide', read: 'read',
    conf: { official: 'official', repo: 'from this repository', reported: 'reported', single: 'one source, unconfirmed' },
    paste: (id) => `Paste card: <code>npx pm-claude-skills agents card &lt;skill&gt; --for ${id}</code>`, nopaste: 'No paste route', folder: 'Folder', connector: { yes: 'Connector: supported', reported: 'Connector: reported, unverified', unknown: '' },
    cardsH: 'Cards for your phone', cardsBody: 'Twenty-five skills cut to under 1,500 characters, each with a QR code: <a href="cards.html">pocket cards</a>. In Chinese: <a href="cards-zh.html">中文技能卡</a>.',
    testedH: 'Tested by people', none: 'No reports yet. The first one is listed here with a link to its issue.', tcols: ['Agent', 'Skill', 'Route', 'Result', 'Report'],
    foot: 'The registry behind this page is <a href="' + REPO + '/blob/main/data/agents.json">data/agents.json</a>. Corrections with a source are welcome by pull request. The guide: <a href="' + REPO + '/blob/main/docs/AGENT-APPS.md">docs/AGENT-APPS.md</a>.',
    ctx: 'Context',
  },
  zh: {
    lang: 'zh-CN', file: 'agents-zh.html', other: ['agents.html', 'English'],
    title: 'AI 助理怎么装技能：豆包、元宝、千问、Kimi 与海外智能体对照 | PM Skills',
    desc: '把专业技能交给会办事的 AI 助理：豆包小豆、元宝小元、千问、Kimi Work，以及 Meta Muse、ChatGPT Dots、Gemini 等。每条信息都标注来源、日期和可信程度。',
    h1: 'AI 助理与技能的接入方式',
    lead: '会替你办事的 AI 助理，需要聊天助手用不到的习惯：付款前先问、办完给回执、不乱给别人你的信息。这一页列出本技能库支持的 AI 助理，以及技能进入每一款助理的方式。',
    note: '<b>如实说明：</b>维护者没有在下面任何一款助理里实测过。大部分信息只来自一个第三方来源，并已标明；一切以厂商官方页面为准。如果你试用了，<a href="' + REPO + '/issues/new?template=tested-on-agent.yml">欢迎告诉我们结果</a>。',
    routes: '三种接入方式', routesBody: '<b>技能卡：</b>把技能变成一段文字粘贴到对话里，开头写明“请记住”，并规定技能不授权助理自行发送、付款或预约，也不索取验证码。任何助理都能用。<b>技能文件夹：</b>用一条命令把技能装到厂商编程工具读取的目录。<b>连接器：</b>托管的 MCP 服务 <code>' + esc(reg.connector) + '</code>，适用于支持自定义连接器的助理（国内访问可能不稳定，见 <a href="' + REPO + '/blob/main/docs/CHINA.md">国内使用说明</a>）。',
    cols: ['助理', '类型', '能否代办', '技能怎么装进去'], known: '已知信息', guide: '说明', read: '查阅于',
    conf: { official: '官方', repo: '来自本仓库文档', reported: '多方报道', single: '单一来源，未证实' },
    paste: (id) => `技能卡：<code>npx pm-claude-skills agents card &lt;技能名&gt; --for ${id}</code>`, nopaste: '不适用粘贴', folder: '技能文件夹', connector: { yes: '连接器：支持', reported: '连接器：有报道，未证实', unknown: '' },
    cardsH: '手机上用的技能卡', cardsBody: '十二张中文技能卡，每张不超过 1500 字符，带二维码：<a href="cards-zh.html">中文技能卡</a>。英文二十五张：<a href="cards.html">pocket cards</a>。',
    testedH: '用户实测', none: '还没有实测报告。第一份报告会连同议题链接列在这里。', tcols: ['助理', '技能', '方式', '结果', '报告'],
    foot: '本页数据来自 <a href="' + REPO + '/blob/main/data/agents.json">data/agents.json</a>，欢迎附上来源提交修正。中文说明：<a href="' + REPO + '/blob/main/docs/zh/agent-apps.md">docs/zh/agent-apps.md</a>。',
    ctx: '背景',
  },
};

function page(t) {
  // The Chinese page lists the Chinese assistants first.
  const agents = t.lang === 'zh-CN' ? [...reg.agents.filter((a) => a.region === 'cn'), ...reg.agents.filter((a) => a.region !== 'cn')] : reg.agents;
  const rows = agents.map((a) => {
    const how = [a.routes.paste ? t.paste(a.id) : t.nopaste, a.routes.folder ? `${t.folder}: <code>${esc(a.routes.folder)}</code>` : '', t.connector[a.routes.connector] || ''].filter(Boolean).join('<br>');
    const facts = a.facts.map((f) => `<li>${esc(f.claim)} <span class="src">(${t.conf[f.confidence] || esc(f.confidence)}, ${t.read} ${esc(f.checked)}: ${link(f.source)})</span></li>`).join('');
    return `    <tr id="${a.id}"><th scope="row"><a href="agent/${a.id}.html">${esc(a.name)}</a><br><span class="mk">${esc(a.maker)}</span></th><td>${esc(a.kind)}</td><td>${esc(a.acts)}</td><td>${how}${a.hub ? `<br>${t.guide}: ${link(a.hub)}` : ''}</td></tr>
    <tr class="fx"><td colspan="4"><b>${t.known}:</b><ul>${facts}</ul></td></tr>`;
  }).join('\n');
  const ctx = (reg.context || []).map((f) => `<li>${esc(f.claim)} <span class="src">(${t.conf[f.confidence]}, ${t.read} ${esc(f.checked)}: ${link(f.source)})</span></li>`).join('');
  const trows = tested.map((r) => `<tr><td>${esc(r.agent)}</td><td>${esc(r.skill)}</td><td>${esc(r.route)}</td><td>${esc(r.result)}</td><td><a href="${esc(r.issue)}">#${esc(String(r.issue).split('/').pop())}</a></td></tr>`).join('');
  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}" />
<link rel="canonical" href="${SITE}/${t.file}" />
<link rel="stylesheet" href="styles.css" />
<style>
  .ag-wrap { max-width: 980px; margin: 0 auto; padding: 22px 22px 70px; }
  .ag-wrap h1 { font-size: 30px; margin-bottom: 6px; }
  .ag-wrap h2 { font-size: 20px; margin: 28px 0 8px; }
  .lead, .muted { color: var(--muted); line-height: 1.6; }
  .note { border: 1px solid var(--border); border-left: 4px solid var(--accent); border-radius: 10px; padding: 10px 14px; background: var(--panel); margin: 14px 0; line-height: 1.6; }
  .tw { overflow-x: auto; }
  table.ag { border-collapse: collapse; width: 100%; font-size: 14px; }
  table.ag th, table.ag td { border: 1px solid var(--border); padding: 8px 10px; text-align: left; vertical-align: top; line-height: 1.5; }
  table.ag thead th { background: var(--panel); }
  .mk, .src { color: var(--muted); font-weight: normal; font-size: 12px; }
  tr.fx td { background: var(--panel); font-size: 13px; }
  tr.fx ul { margin: 4px 0 0; padding-left: 18px; }
  code { font-family: ui-monospace, monospace; font-size: 12px; overflow-wrap: anywhere; }
</style>
</head>
<body>
<nav class="toolbar-nav" id="toolbar" aria-label="Tools"></nav>
<main class="ag-wrap">
  <h1>${t.h1}</h1>
  <p class="lead">${t.lead} <a href="${t.other[0]}">${t.other[1]}</a></p>
  <div class="note">${t.note}</div>
  <h2>${t.routes}</h2>
  <p class="lead">${t.routesBody}</p>
  <div class="tw" tabindex="0" role="region" aria-label="${esc(t.h1)}">
  <table class="ag">
    <thead><tr>${t.cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>
  </div>
${ctx ? `  <h2>${t.ctx}</h2>\n  <ul class="lead">${ctx}</ul>\n` : ''}  <h2>${t.cardsH}</h2>
  <p class="lead">${t.cardsBody}</p>
  <h2>${t.testedH}</h2>
${trows ? `  <div class="tw" tabindex="0" role="region" aria-label="${esc(t.testedH)}"><table class="ag"><thead><tr>${t.tcols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${trows}</tbody></table></div>` : `  <p class="lead">${t.none}</p>`}
  <p class="muted">${t.foot}</p>
</main>
<script src="nav.js" defer></script>
</body>
</html>
`;
}

// One landing page per agent (web/agent/<id>.html): what it is, how to give it a
// skill, the starter packs that suit it, and the dated facts, with FAQ markup.
const packs = JSON.parse(readFileSync(join(root, 'data', 'agent-packs.json'), 'utf8')).packs;
const descOfSkill = (name) => { const m = readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8').match(/^description:\s*"?(.*?)"?\s*$/m); return m ? m[1].split(/(?<=[.:])\s+(?=Use when|Produces|Distinct)/)[0].replace(/^Use when asked[^.]*?, or /, '').slice(0, 200) : ''; };
function packsFor(a) {
  if (a.region === 'cn') return ['china'];
  if (a.kind === 'text-thread agent') return ['text-agent', 'staying-safe'];
  if (a.kind === 'computer agent' || a.kind === 'autonomous task agent' || a.kind === 'work agent') return ['research', 'staying-safe'];
  if (a.kind === 'enterprise agent management') return [];
  return ['first-week', 'staying-safe', 'family'];
}
const ENTERPRISE = ['agent-fleet-cost-review', 'byo-agent-policy', 'agent-access-policy-writer'];
function landing(a) {
  const cn = a.region === 'cn';
  const mine = packsFor(a).map((id) => packs.find((p) => p.id === id)).filter(Boolean);
  const skillList = mine.length ? [...new Set(mine.flatMap((p) => p.skills))] : ENTERPRISE;
  const plain = a.name.replace(/\s*\(.*\)$/, '');
  const title = cn ? `${plain} 技能卡：把专业技能交给${plain} | PM Skills` : `Skills for ${a.name}: paste cards, starter packs and safety rules | PM Skills`;
  const desc = cn ? `给${plain}装技能的方法：复制技能卡粘贴到对话里。附上手、办事、支付限额和帮爸妈防骗四张卡，以及每条信息的来源和日期。` : `How to give ${a.name} professional skills: paste cards you copy into a chat, starter packs for the first week, and rules for approvals and payments. Facts are dated and sourced; not run on ${a.name} by the maintainer.`;
  const how = a.routes.paste ? `npx pm-claude-skills agents card &lt;skill&gt; --for ${a.id}` : '';
  const faq = cn
    ? [[`${plain}能上传技能文件吗？`, `本页没有查到官方的技能上传方式。通用做法是把技能卡粘贴到对话里，让它记住。`], [`技能卡会让${plain}自己付款或下单吗？`, '不会。每张卡开头都写明：技能不授权助理自行发送、付款、下单或预约，每次都要先问你，也不索取验证码或密码。'], ['这些内容在这款助理上实测过吗？', '没有。维护者没有实测过，欢迎提交实测报告。']]
    : [[`Can I upload a skill file to ${a.name}?`, a.routes.folder ? `A coding tool from the same vendor reads skill folders: ${a.routes.folder}. For the agent app itself, no upload route was confirmed, so paste a card into a chat.` : 'No upload route was confirmed for it. The route that works with any agent is a paste card: the skill as text you paste into a chat and ask it to remember.'], [`Will a skill let ${a.name} pay or send without asking?`, 'No. Every card opens with the rule that the skill never authorises sending, posting, paying, signing, deleting or booking; the agent must ask first, every time.'], [`Has this been tested on ${a.name}?`, 'Not by the maintainer. The facts on this page are dated and sourced, and tester reports are listed on the agents page when they arrive.']];
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, an]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: an } })) };
  const t = cn ? T.zh : T.en;
  return `<!DOCTYPE html>
<html lang="${cn ? 'zh-CN' : 'en'}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${SITE}/agent/${a.id}.html" />
<link rel="stylesheet" href="../styles.css" />
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>
  .al-wrap { max-width: 860px; margin: 0 auto; padding: 22px 22px 70px; }
  .al-wrap h1 { font-size: 30px; margin-bottom: 6px; }
  .al-wrap h2 { font-size: 20px; margin: 26px 0 8px; }
  .lead, .muted { color: var(--muted); line-height: 1.6; }
  .note { border: 1px solid var(--border); border-left: 4px solid var(--accent); border-radius: 10px; padding: 10px 14px; background: var(--panel); margin: 14px 0; line-height: 1.6; }
  .cmd { display: block; font-family: ui-monospace, monospace; font-size: 13px; background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; margin: 8px 0; overflow-x: auto; white-space: nowrap; }
  .al-wrap li { line-height: 1.6; margin: 4px 0; }
  .src { color: var(--muted); font-size: 12px; }
</style>
</head>
<body>
<nav class="toolbar-nav" id="toolbar" aria-label="Tools"></nav>
<main class="al-wrap">
  <h1>${cn ? `给${esc(plain)}装上专业技能` : `Skills for ${esc(a.name)}`}</h1>
  <p class="lead">${esc(a.name)} (${esc(a.maker)}): ${esc(a.kind)}. ${cn ? '能否代办' : 'Acts for you'}: ${esc(a.acts)}.</p>
  <div class="note">${t.note}</div>
  <h2>${cn ? '怎么把技能装进去' : 'How to give it a skill'}</h2>
${how ? `  <code class="cmd" tabindex="0">${how}</code>\n  <p class="lead">${cn ? '把输出的文字整段粘贴到对话里，等它回复“已记住”。加 <code>--pocket</code> 得到一条消息就能发完的短卡。手机上直接用：<a href="../cards-zh.html">中文技能卡</a>。' : 'Paste the text it prints into a chat and wait for the one-line confirmation. Add <code>--pocket</code> for a card that fits one short message. On a phone, copy one from the <a href="../cards.html">pocket cards</a> page, or use the "Copy as paste card" button on any <a href="../index.html">skill page</a>.'}</p>` : `  <p class="lead">${cn ? '这不是可以粘贴技能的对话式助理。' : 'This is not something you paste a skill into; the skills below are for the people who manage it.'}</p>`}
${a.routes.folder ? `  <p class="lead">${t.folder}: <code>${esc(a.routes.folder)}</code></p>\n` : ''}${t.connector[a.routes.connector] ? `  <p class="lead">${t.connector[a.routes.connector]} (<code>${esc(reg.connector)}</code>)</p>\n` : ''}  <h2>${cn ? '先装这几张' : 'Start with these'}</h2>
${mine.map((p) => `  <p class="lead"><b>${esc(p.title)}.</b> ${esc(p.for)} <code>npx pm-claude-skills agents pack ${p.id} --pocket</code></p>`).join('\n')}
  <ul>
${skillList.map((s) => `    <li><a href="../skill/${s}.html">${s}</a>: ${esc(descOfSkill(s))}</li>`).join('\n')}
  </ul>
  <h2>${t.known}</h2>
  <ul>
${a.facts.map((f) => `    <li>${esc(f.claim)} <span class="src">(${t.conf[f.confidence] || esc(f.confidence)}, ${t.read} ${esc(f.checked)}: ${link(f.source)})</span></li>`).join('\n')}
  </ul>
  <h2>${cn ? '常见问题' : 'Questions'}</h2>
${faq.map(([q, an]) => `  <h3>${esc(q)}</h3>\n  <p class="lead">${esc(an)}</p>`).join('\n')}
  <p class="muted">${cn ? '全部助理' : 'All agents'}: <a href="../${t.file}">${t.file}</a></p>
</main>
<script src="../nav.js" defer></script>
</body>
</html>
`;
}
const out = [...Object.values(T).map((t) => [join(root, 'web', t.file), page(t)]), ...reg.agents.map((a) => [join(root, 'web', 'agent', a.id + '.html'), landing(a)])];
if (process.argv.includes('--check')) {
  const stale = out.filter(([p, html]) => !existsSync(p) || readFileSync(p, 'utf8') !== html).map(([p]) => p.replace(root + '/', ''));
  if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/build-agents-page.mjs`); process.exit(1); }
  console.log(`Agents pages: ${reg.agents.length} agents in English and Chinese, and a landing page for each, current. ✓`);
  process.exit(0);
}
mkdirSync(join(root, 'web', 'agent'), { recursive: true });
for (const f of readdirSync(join(root, 'web', 'agent'))) if (f.endsWith('.html') && !reg.agents.some((a) => a.id + '.html' === f)) rmSync(join(root, 'web', 'agent', f));
for (const [p, html] of out) writeFileSync(p, html);
console.log(`Wrote web/agents.html, web/agents-zh.html and ${reg.agents.length} pages in web/agent/ (${tested.length} tester reports).`);
