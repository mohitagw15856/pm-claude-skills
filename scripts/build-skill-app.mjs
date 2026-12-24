#!/usr/bin/env node
// Skill apps: a skill as a small form instead of a prompt. Each field is one of
// the skill's own "Required Inputs", so a person who has never written a prompt
// fills in boxes and gets the request built for them. The page makes no network
// request (the same seal as web/sealed.html): it runs on the browser's built-in
// model when there is one, and otherwise copies the finished request.
//
//   node scripts/build-skill-app.mjs                 write web/apps/<skill>.html for the skills in APPS, and web/apps/index.html
//   node scripts/build-skill-app.mjs --check         fail if any is out of date
//   node scripts/build-skill-app.mjs --selftest
//
// To add one, add its name to APPS. The skill needs a "## Required Inputs" section
// with one bullet for each input.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'web', 'apps');
const APPS = ['meeting-notes', 'stakeholder-update', 'prd-template', 'incident-postmortem', 'lease-decoder', 'law-claim-notice-drafter'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => s.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();

export function inputs(text) {
  const m = /^##\s+Required Inputs\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/m.exec(text);
  if (!m) return [];
  // A bullet is "**Label** hint" or, in the plainer style, "Label: hint".
  const bullet = (l) => /^\s*[-*]\s+\*\*(.+?)\*\*\s*(.*)$/.exec(l) || /^\s*[-*]\s+([^:：]{3,70})(?:[:：]\s*(.*))?$/.exec(l);
  return m[1].split('\n').map(bullet).filter(Boolean).map((x, i) => {
    const label = plain(x[1]).replace(/[:：]\s*$/, '');
    const hint = plain(x[2] || '').replace(/^[\s:：—-]+/, '').replace(/^\((.*)\)$/, '$1');
    // A field that asks for pasted material gets a large box.
    const long = /paste|transcript|notes|text|document|letter|clause|extract|describe|draft/i.test(label + ' ' + hint);
    return { id: 'f' + i, label, hint, long };
  });
}

const SCRIPT = (skill, fields) => `
const SKILL = ${JSON.stringify(skill).replace(/</g, '\\u003c')};
const FIELDS = ${JSON.stringify(fields.map((f) => ({ id: f.id, label: f.label }))).replace(/</g, '\\u003c')};
const $ = (id) => document.getElementById(id);
const say = (t) => { $('status').textContent = t; };
const request = () => FIELDS.map((f) => { const v = $(f.id).value.trim(); return v ? f.label + ':\\n' + v : ''; }).filter(Boolean).join('\\n\\n');
const filled = () => { if (request()) return true; say('Fill in at least one box first.'); return false; };
(async () => {
  let s = 'absent';
  if ('LanguageModel' in self) { try { s = await self.LanguageModel.availability(); } catch (e) {} }
  if (s === 'absent' || s === 'unavailable') { $('run').hidden = true; say('This browser has no built-in model. Fill in the boxes, copy the request, and paste it into the model you use.'); }
  else say(s === 'available' ? 'This browser has a built-in model ready. Nothing you type leaves this tab.' : 'Pressing Run lets the browser download its built-in model first.');
})();
$('copy').addEventListener('click', async () => {
  if (!filled()) return;
  const full = SKILL + '\\n\\n---\\n\\n' + request();
  try { await navigator.clipboard.writeText(full); say('Copied: the instructions and what you entered. Paste it into your model.'); }
  catch (e) { $('out').textContent = full; say('Could not reach the clipboard, so the request is shown below. Select it and copy.'); }
});
let busy = false;
$('run').addEventListener('click', async () => {
  if (busy || !filled()) return;
  busy = true; $('out').textContent = ''; say('Working on this device…');
  try {
    const session = await self.LanguageModel.create({ initialPrompts: [{ role: 'system', content: SKILL }] });
    let shown = '';
    for await (const chunk of session.promptStreaming(request())) { shown = chunk.startsWith(shown) && shown ? chunk : shown + chunk; $('out').textContent = shown; }
    if (session.destroy) session.destroy();
    say('Done. A small on-device model misses more than a large one: read it before you rely on it.');
  } catch (e) { say('The built-in model could not finish: ' + (e && e.message ? e.message : 'unknown error') + '. Copy the request instead.'); }
  finally { busy = false; }
});
`;

const STYLE = `
  :root { --bg: #fbfaf7; --panel: #ffffff; --text: #1f2328; --muted: #5b6470; --border: #d8dce1; --accent: #1f6f5c; }
  @media (prefers-color-scheme: dark) { :root { --bg: #14171a; --panel: #1c2024; --text: #e8eaed; --muted: #a3acb6; --border: #343a41; --accent: #5cc2a6; } }
  body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.65 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 22px 22px 70px; }
  h1 { font-size: 26px; line-height: 1.25; margin: 10px 0 8px; }
  h2 { font-size: 18px; margin: 28px 0 8px; }
  a { color: var(--accent); }
  .muted { color: var(--muted); font-size: 14px; }
  label { display: block; font-weight: 600; font-size: 14.5px; margin: 16px 0 4px; }
  .hint { color: var(--muted); font-size: 13.5px; margin: 0 0 6px; }
  input, textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 15px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--panel); color: var(--text); }
  textarea { min-height: 150px; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; margin: 18px 0 10px; }
  button { font: inherit; font-size: 15px; padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border); background: var(--panel); color: var(--text); cursor: pointer; }
  button.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  @media (prefers-color-scheme: dark) { button.primary { color: #0d1512; } }
  button:focus-visible, input:focus-visible, textarea:focus-visible, a:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; background: var(--panel); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; font: 14.5px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; min-height: 60px; }
  li { margin: 6px 0; }
`;

const csp = (script) => `default-src 'none'; script-src ${script ? `'sha256-${createHash('sha256').update(script).digest('base64')}'` : "'none'"}; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; form-action 'none'; base-uri 'none'`;

export function page(name, text) {
  const fields = inputs(text);
  if (!fields.length) throw new Error(`${name}: no "## Required Inputs" bullets, so there is nothing to build a form from.`);
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const title = ((/^#\s+(.+)$/m.exec(text.slice(fm ? fm[0].length : 0)) || [])[1] || name).replace(/\s+Skill$/i, '').trim();
  const script = SCRIPT(text, fields);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="${esc(csp(script))}" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="referrer" content="no-referrer" />
<title>${esc(title)}: fill in the boxes | PM Skills</title>
<meta name="description" content="${esc(title)} as a form. Fill in the boxes and the request is built for you. The page makes no network request." />
<link rel="canonical" href="https://mohitagw15856.github.io/pm-claude-skills/apps/${esc(name)}.html" />
<style>${STYLE}</style>
</head>
<body>
<main>
  <p class="muted"><a href="index.html">Skill apps</a> · PM Skills</p>
  <h1>${esc(title)}</h1>
  <p>Fill in what you have. Leave a box empty if you do not know; the skill marks what it had to assume. This page cannot send what you type anywhere.</p>
${fields.map((f) => `  <label for="${f.id}">${esc(f.label)}</label>${f.hint ? `\n  <p class="hint" id="${f.id}h">${esc(f.hint)}</p>` : ''}
  <${f.long ? 'textarea' : 'input type="text"'} id="${f.id}"${f.hint ? ` aria-describedby="${f.id}h"` : ''} autocomplete="off"${f.long ? '></textarea>' : ' />'}`).join('\n')}
  <div class="row">
    <button id="run" class="primary" type="button">Run on this device</button>
    <button id="copy" type="button">Copy the request</button>
  </div>
  <p id="status" role="status" aria-live="polite">Checking this browser…</p>
  <h2>Answer</h2>
  <pre id="out" tabindex="0" aria-label="Answer"></pre>
  <p class="muted">Built from the skill's own list of inputs (<code>skills/${esc(name)}/SKILL.md</code>). The answer comes from a model and is not reviewed by anyone.</p>
</main>
<script>${script}</script>
</body>
</html>
`;
}

export function index(items) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="${esc(csp(''))}" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Skill apps: a skill as a form | PM Skills</title>
<meta name="description" content="A few skills as small forms: fill in the boxes instead of writing a prompt. No network requests." />
<link rel="canonical" href="https://mohitagw15856.github.io/pm-claude-skills/apps/index.html" />
<style>${STYLE}</style>
</head>
<body>
<main>
  <p class="muted"><a href="../index.html">PM Skills</a></p>
  <h1>Skill apps</h1>
  <p>A skill as a form. Each box is one thing the skill needs; fill them in and the request is built for you. These pages make no network request: they use the model built into your browser when there is one, and otherwise hand you the finished request to paste into the model you use.</p>
  <ul>
${items.map((i) => `    <li><a href="${esc(i.name)}.html">${esc(i.title)}</a> <span class="muted">(${i.fields} boxes)</span></li>`).join('\n')}
  </ul>
  <p class="muted">These are a first few, generated from each skill's own "Required Inputs". Any skill with that section can have one.</p>
</main>
</body>
</html>
`;
}

function selftest() {
  const t = '---\nname: x\n---\n# Demo Thing Skill\n\n## Required Inputs\n\nIntro line.\n- **Title and date**\n- **Raw notes** (paste <them> here)\n- **Type:** one of a / b\n- not a field\n\n## Next\n- **Nope**\n';
  const f = inputs(t); const p = page('x', t);
  const ok = [
    f.length === 4 && f[3].label === 'not a field' && f[0].label === 'Title and date' && !f[0].long && f[1].long && f[1].hint === 'paste <them> here' && f[2].label === 'Type' && f[2].hint === 'one of a / b',
    inputs('# no section').length === 0,
    p.includes('<title>Demo Thing: fill in the boxes') && p.includes('<textarea id="f1" aria-describedby="f1h"') && p.includes('<input type="text" id="f0"'),
    p.includes('paste &lt;them&gt; here') && !p.includes('<them>'),
    /script-src 'sha256-[A-Za-z0-9+/=]+'/.test(p) && p.includes("connect-src 'none'"),
    (() => { try { page('y', '# none'); return false; } catch (e) { return true; } })(),
    index([{ name: 'x', title: 'Demo', fields: 3 }]).includes('<a href="x.html">Demo</a>'),
    page('x', t) === p,
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`build-skill-app selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`build-skill-app selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('build-skill-app.mjs')) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const files = []; const items = [];
    for (const name of APPS) {
      const text = readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8');
      const html = page(name, text);
      files.push([join(OUT, name + '.html'), html]);
      items.push({ name, title: (/<h1>(.*?)<\/h1>/.exec(html) || [])[1].replace(/&amp;/g, '&'), fields: inputs(text).length });
    }
    files.push([join(OUT, 'index.html'), index(items)]);
    if (process.argv.includes('--check')) {
      const stale = files.filter(([f, h]) => !existsSync(f) || readFileSync(f, 'utf8') !== h).map(([f]) => f);
      if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/build-skill-app.mjs`); process.exit(1); }
      console.log(`skill apps: ${APPS.length} up to date ✓`);
    } else { mkdirSync(OUT, { recursive: true }); for (const [f, h] of files) writeFileSync(f, h); console.log(`skill apps: wrote ${APPS.length} forms and an index to web/apps/ (${items.map((i) => `${i.name} ${i.fields}`).join(', ')})`); }
  }
}
