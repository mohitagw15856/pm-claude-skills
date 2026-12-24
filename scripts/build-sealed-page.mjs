#!/usr/bin/env node
// The sealed page (web/sealed.html): a handful of skills running on the model
// built into the visitor's own browser, on a page whose Content Security Policy
// forbids every network request. The playground already runs a model in the
// browser (WebLLM on WebGPU); what is new here is the seal. The page's script has
// no way to send what you paste anywhere: no fetch, no image, no form, no frame.
// That is a claim a reader can check in the browser's own tools, not a promise.
//
//   node scripts/build-sealed-page.mjs            write web/sealed.html
//   node scripts/build-sealed-page.mjs --check    fail if it is out of date
//
// The skills' text is embedded at build time, because a sealed page cannot fetch
// it. Edit SKILLS below to change which ones; run `npm run regen` after editing
// any of them. The script's hash goes into the policy, so nothing else can run.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'web', 'sealed.html');
const SKILLS = ['meeting-notes', 'law-chinese-document-summary', 'law-governing-language-check', 'law-claim-notice-drafter', 'law-translation-review'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function load(name) {
  const text = readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8');
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const title = (/^#\s+(.+)$/m.exec(text.slice(fm ? fm[0].length : 0)) || [])[1] || name;
  return { name, title: title.trim(), body: text };
}

const SCRIPT = (data) => `
const SKILLS = ${JSON.stringify(data).replace(/</g, '\\u003c')};
const $ = (id) => document.getElementById(id);
const say = (t) => { $('status').textContent = t; };
const sel = $('skill');
for (const s of SKILLS) { const o = document.createElement('option'); o.value = s.name; o.textContent = s.title; sel.appendChild(o); }
const current = () => SKILLS.find((s) => s.name === sel.value);
const fullPrompt = () => current().body + '\\n\\n---\\n\\n' + $('input').value;

async function modelState() {
  if (!('LanguageModel' in self)) return 'absent';
  try { return await self.LanguageModel.availability(); } catch (e) { return 'absent'; }
}
const STATE = {
  absent: 'This browser has no built-in model. Use "Copy the full request" and paste it into a model on your own machine.',
  unavailable: 'This browser has a built-in model, but this device cannot run it. Use "Copy the full request" instead.',
  downloadable: 'This browser can run a built-in model once it has downloaded it. Pressing Run starts that download; the browser fetches the model, not this page.',
  downloading: 'The browser is downloading its built-in model. Try again when it has finished.',
  available: 'This browser has a built-in model ready. Nothing you paste leaves this tab.',
};
modelState().then((s) => { say(STATE[s] || STATE.absent); $('run').disabled = s === 'absent' || s === 'unavailable'; });

let busy = false;
$('run').addEventListener('click', async () => {
  if (busy) return;
  const text = $('input').value.trim();
  if (!text) { say('Paste or dictate something first.'); return; }
  busy = true; $('run').disabled = true; $('out').textContent = ''; say('Working on this device…');
  try {
    const session = await self.LanguageModel.create({ initialPrompts: [{ role: 'system', content: current().body }] });
    let shown = '';
    for await (const chunk of session.promptStreaming(text)) {
      // Older browsers send the whole answer so far each time; newer ones send only the new part.
      shown = chunk.startsWith(shown) && shown ? chunk : shown + chunk;
      $('out').textContent = shown;
    }
    if (session.destroy) session.destroy();
    say('Done. A small on-device model misses more than a large one: treat this as a first read.');
  } catch (e) {
    say('The built-in model could not finish: ' + (e && e.message ? e.message : 'unknown error') + '. The text may be too long for it; try a shorter passage, or copy the full request.');
  } finally { busy = false; $('run').disabled = false; }
});

$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(fullPrompt()); say('Copied: the skill and your text, ready to paste into a model on your own machine.'); }
  catch (e) { $('out').textContent = fullPrompt(); say('Could not reach the clipboard, so the full request is shown below. Select it and copy.'); }
});
$('clear').addEventListener('click', () => { $('input').value = ''; $('out').textContent = ''; say('Cleared. Nothing was stored: this page keeps no copy.'); });

// Speech is offered only when the browser can recognise it on the device. The
// usual browser speech service sends audio to the browser maker, which would
// break the promise this page makes, so without on-device support the buttons stay hidden.
const SR = self.SpeechRecognition || self.webkitSpeechRecognition;
const localSpeech = !!SR && 'processLocally' in SR.prototype;
let rec = null;
function stopMic() { if (rec) { try { rec.stop(); } catch (e) {} rec = null; } $('mic').textContent = 'Dictate'; $('meet').textContent = 'Start meeting notes'; }
function startMic(stamp) {
  rec = new SR();
  rec.processLocally = true; rec.continuous = true; rec.interimResults = false; rec.lang = $('lang').value;
  rec.onresult = (ev) => {
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      if (!ev.results[i].isFinal) continue;
      const line = ev.results[i][0].transcript.trim();
      if (line) $('input').value += (stamp ? '[' + new Date().toTimeString().slice(0, 5) + '] ' : '') + line + '\\n';
    }
  };
  rec.onerror = (ev) => { say(ev.error === 'language-not-supported' ? 'This browser has no on-device speech pack for that language. Choose another, or type instead.' : 'The microphone stopped: ' + ev.error + '.'); stopMic(); };
  rec.onend = () => { if (rec) stopMic(); };
  rec.start();
  say('Listening on this device. Press the button again to stop.');
}
if (localSpeech) {
  $('speech').hidden = false;
  $('mic').addEventListener('click', () => { if (rec) { stopMic(); return; } startMic(false); $('mic').textContent = 'Stop dictating'; });
  $('meet').addEventListener('click', () => {
    if (rec) { stopMic(); say('Stopped. Press Run to turn the transcript into notes.'); return; }
    sel.value = 'meeting-notes'; startMic(true); $('meet').textContent = 'Stop meeting notes';
  });
} else { $('nospeech').hidden = false; }
`;

export function build() {
  const data = SKILLS.map(load);
  const script = SCRIPT(data);
  const hash = createHash('sha256').update(script).digest('base64');
  const csp = `default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; connect-src 'none'; img-src 'none'; media-src 'none'; font-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta http-equiv="Content-Security-Policy" content="${esc(csp)}" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="referrer" content="no-referrer" />
<title>Sealed page: a skill on your browser's own model, with the network shut | PM Skills</title>
<meta name="description" content="Run a skill on the model built into your browser, on a page that is not allowed to make any network request. Paste, dictate or take meeting notes; nothing leaves the tab, and you can check that yourself." />
<link rel="canonical" href="https://mohitagw15856.github.io/pm-claude-skills/sealed.html" />
<style>
  :root { --bg: #fbfaf7; --panel: #ffffff; --text: #1f2328; --muted: #5b6470; --border: #d8dce1; --accent: #1f6f5c; }
  @media (prefers-color-scheme: dark) { :root { --bg: #14171a; --panel: #1c2024; --text: #e8eaed; --muted: #a3acb6; --border: #343a41; --accent: #5cc2a6; } }
  body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.65 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 860px; margin: 0 auto; padding: 22px 22px 70px; }
  h1 { font-size: 26px; line-height: 1.25; margin: 10px 0 8px; }
  h2 { font-size: 18px; margin: 30px 0 8px; }
  p, li { font-size: 15.5px; }
  .muted { color: var(--muted); font-size: 14px; }
  label { display: block; font-weight: 600; font-size: 14.5px; margin: 16px 0 6px; }
  select, textarea { width: 100%; box-sizing: border-box; font: inherit; font-size: 15px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--panel); color: var(--text); }
  textarea { min-height: 220px; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 14px 0; }
  button { font: inherit; font-size: 15px; padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border); background: var(--panel); color: var(--text); cursor: pointer; }
  button.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  @media (prefers-color-scheme: dark) { button.primary { color: #0d1512; } }
  button:disabled { opacity: .55; cursor: default; }
  button:focus-visible, select:focus-visible, textarea:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  #status { min-height: 24px; font-size: 14.5px; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; background: var(--panel); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; font: 14.5px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; min-height: 60px; }
  code { font: 13.5px ui-monospace, SFMono-Regular, Menlo, monospace; overflow-wrap: anywhere; }
  .box { border: 1px solid var(--border); border-radius: 12px; background: var(--panel); padding: 4px 18px; margin: 14px 0; }
</style>
</head>
<body>
<main>
  <p class="muted">PM Skills · sealed page</p>
  <h1>A skill on your browser's own model, with the network shut</h1>
  <p>Paste a document, dictate, or take notes in a meeting. The skill runs on the model built into this browser. This page is not allowed to make a network request of any kind, so what you put here cannot leave the tab.</p>

  <label for="skill">Skill</label>
  <select id="skill"></select>

  <label for="input">Your text</label>
  <textarea id="input" spellcheck="false" placeholder="Paste here. Nothing is sent anywhere."></textarea>

  <div class="row">
    <button id="run" class="primary" type="button" disabled>Run on this device</button>
    <button id="copy" type="button">Copy the full request</button>
    <button id="clear" type="button">Clear</button>
  </div>

  <div id="speech" class="row" hidden>
    <button id="mic" type="button">Dictate</button>
    <button id="meet" type="button">Start meeting notes</button>
    <label for="lang" style="margin:0">Spoken language</label>
    <select id="lang" style="width:auto">
      <option value="en-GB">English (UK)</option>
      <option value="en-US">English (US)</option>
      <option value="cmn-Hans-CN">中文（普通话）</option>
    </select>
  </div>
  <p id="nospeech" class="muted" hidden>The microphone is switched off here. This browser cannot recognise speech on the device, and its usual speech service sends audio to the browser maker's servers, which would break what this page promises. Type or paste instead.</p>

  <p id="status" role="status" aria-live="polite">Checking this browser…</p>

  <h2>Answer</h2>
  <pre id="out" tabindex="0" aria-label="Answer"></pre>

  <h2>Check the seal yourself</h2>
  <div class="box">
    <ol>
      <li>Open the browser's developer tools and choose the Network tab.</li>
      <li>Paste some text and press Run. No request appears.</li>
      <li>In the Console, type <code>fetch('https://example.com')</code>. The browser refuses it and names the policy below.</li>
    </ol>
  </div>
  <p>The policy this page sets on itself:</p>
  <pre>${esc(csp.replace(/; /g, ';\n'))}</pre>
  <p class="muted">What the seal covers: this page's own script. It cannot fetch, load an image, post a form or open a frame, and only the one script whose hash is in the policy can run. What it does not cover: a browser extension you have installed, and the browser itself (which downloads its built-in model the first time, and may report usage to its maker as your settings allow). Before recording a meeting, tell the people in it. The answer comes from a small model and is not reviewed by anyone.</p>

  <h2>Which skills are here</h2>
  <p>${data.length} are embedded, because a sealed page cannot fetch the rest: ${data.map((s) => esc(s.title)).join(', ')}. For the whole library, with a larger model that also runs in your browser, use the playground's in-browser option on a normal page.</p>
</main>
<script>${script}</script>
</body>
</html>
`;
}

if (process.argv[1] && process.argv[1].endsWith('build-sealed-page.mjs')) {
  const html = build();
  if (process.argv.includes('--check')) {
    if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== html) { console.error(`Out of date: ${OUT}. Run: node scripts/build-sealed-page.mjs`); process.exit(1); }
    console.log('sealed page: up to date ✓');
  } else { writeFileSync(OUT, html); console.log(`Wrote ${OUT} (${Math.round(html.length / 1024)} KB, ${SKILLS.length} skills embedded)`); }
}
