#!/usr/bin/env node
// Topic pages: web/topic/<id>.html and web/topic/index.html, from data/topics.json.
// Each page lists a handful of skills for one job, with links to run them free in the
// playground. A topic page can carry one labelled sponsor (sponsors.json, placement
// "topic-page", "topic": <id>); without one it says the place is open.
//
//   node scripts/build-topic-pages.mjs           write the pages
//   node scripts/build-topic-pages.mjs --check   exit 1 if a page is out of date or a skill is missing
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mohitagw15856.github.io/pm-claude-skills';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escUrl = (s) => String(s).replace(/"/g, '%22').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s/g, '%20');

function skillInfo(name) {
  const file = join(root, 'skills', name, 'SKILL.md');
  if (!existsSync(file)) throw new Error(`data/topics.json names a skill that does not exist: ${name}`);
  const text = readFileSync(file, 'utf8');
  const title = ((text.match(/^# (.+)$/m) || [, name])[1]).replace(/ Skill$/, '').trim();
  const raw = (text.match(/^description:\s*(.+)$/m) || [, ''])[1].trim().replace(/^["']|["']$/g, '');
  const first = raw.split(/(?<=[.!?])\s/)[0];
  return { name, title, summary: first.length > 220 ? first.slice(0, 217).replace(/\s+\S*$/, '') + '…' : first };
}

const shell = ({ title, description, canonical, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${canonical}" />
<link rel="stylesheet" href="../styles.css" />
<style>
  .tp-wrap { max-width: 780px; margin: 0 auto; padding: 22px 22px 70px; }
  .tp-wrap h1 { font-size: 30px; margin-bottom: 6px; }
  .lead { color: var(--muted); line-height: 1.6; }
  .sp { border: 1px dashed var(--border); border-radius: 10px; padding: 10px 14px; margin: 14px 0; line-height: 1.6; font-size: 14px; }
  .sk { border: 1px solid var(--border); border-radius: 12px; background: var(--panel); padding: 12px 16px; margin: 12px 0; }
  .sk h2 { font-size: 17px; margin: 0 0 4px; }
  .sk p { margin: 4px 0; line-height: 1.6; }
</style>
</head>
<body>
<nav class="toolbar-nav" id="toolbar" aria-label="Tools"></nav>
<main class="tp-wrap">
${body}
</main>
<script src="../nav.js" defer></script>
</body>
</html>
`;

export function build() {
  const { topics } = JSON.parse(readFileSync(join(root, 'data', 'topics.json'), 'utf8'));
  const sponsors = (JSON.parse(readFileSync(join(root, 'sponsors.json'), 'utf8')).sponsors || []).filter((s) => s && s.placement === 'topic-page' && /^https:\/\//.test(String(s.url || '')));
  const files = new Map();
  for (const t of topics) {
    if (!/^[a-z0-9-]+$/.test(t.id)) throw new Error(`bad topic id: ${t.id}`);
    const skills = t.skills.map(skillInfo);
    const sp = sponsors.find((s) => s.topic === t.id);
    const sponsorBox = sp
      ? `  <p class="sp"><b>Sponsored by <a href="${escUrl(sp.url)}" rel="sponsored noopener">${esc(sp.name)}</a>.</b>${sp.text ? ` ${esc(sp.text)}` : ''} The sponsor did not choose or write the skills on this page.</p>`
      : '  <p class="sp">This page has no sponsor. One company can hold it: see the <a href="../sponsor.html">sponsor page</a>.</p>';
    const cards = skills.map((s) => `  <section class="sk">
    <h2>${esc(s.title)}</h2>
    <p>${esc(s.summary)}</p>
    <p><a href="../index.html?skill=${s.name}">▶ Run it free in the playground</a> · <a href="../skill/${s.name}.html">Read the skill</a></p>
  </section>`).join('\n');
    files.set(join('web', 'topic', `${t.id}.html`), shell({
      title: `${t.title}: free AI skills you can run now | PM Skills`,
      description: `${t.lead} Free, open-source skills for Claude, ChatGPT, Gemini, Cursor and Codex, each runnable in the browser.`,
      canonical: `${SITE}/topic/${t.id}.html`,
      body: `  <h1>${esc(t.title)}</h1>\n  <p class="lead">${esc(t.lead)}</p>\n${sponsorBox}\n${cards}\n  <p class="lead">Install them all: <code>npx pm-claude-skills add --skills ${t.skills.join(',')}</code> · <a href="index.html">All topics</a></p>`,
    }));
  }
  files.set(join('web', 'topic', 'index.html'), shell({
    title: 'AI skills by topic | PM Skills',
    description: 'Free AI skills grouped by the job you have: research, images and video, code review and testing, founders, AI agents and launch.',
    canonical: `${SITE}/topic/index.html`,
    body: `  <h1>Skills by topic</h1>\n  <p class="lead">A handful of skills for each job, every one runnable free in the browser.</p>\n${topics.map((t) => `  <section class="sk"><h2><a href="${t.id}.html">${esc(t.title)}</a></h2><p>${esc(t.lead)}</p></section>`).join('\n')}`,
  }));
  return files;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = build();
  const stale = [...files].filter(([f, text]) => !existsSync(join(root, f)) || readFileSync(join(root, f), 'utf8') !== text).map(([f]) => f);
  if (process.argv.includes('--check')) {
    if (stale.length) { console.error(`Topic pages out of date: ${stale.join(', ')}. Run: node scripts/build-topic-pages.mjs`); process.exit(1); }
    console.log(`Topic pages: ${files.size - 1} topics and the index match the data. ✓`);
  } else {
    mkdirSync(join(root, 'web', 'topic'), { recursive: true });
    for (const [f, text] of files) writeFileSync(join(root, f), text);
    console.log(`Wrote ${files.size - 1} topic pages and the index (${stale.length} changed).`);
  }
}
