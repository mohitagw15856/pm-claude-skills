#!/usr/bin/env node
// web/law-checker.html: drop a contract on the page and the document checks run in
// the browser. No model, no upload, no terminal. The page is sealed (see
// scripts/lib/sealed-shell.mjs), so the file cannot leave the tab.
//
// The checks are scripts/lib/law-checks.mjs, inlined as they are, so the page and
// the command line (scripts/law-check.mjs) can never disagree.
//
//   node scripts/build-law-checker-page.mjs            write the page
//   node scripts/build-law-checker-page.mjs --check    fail if it is out of date
//   node scripts/build-law-checker-page.mjs --selftest
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sealedPage, inlineJson } from './lib/sealed-shell.mjs';
import { simoSvg } from './lib/mascot.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'web', 'law-checker.html');
export const libSource = () => readFileSync(join(root, 'scripts', 'lib', 'law-checks.mjs'), 'utf8').replace(/^export /gm, '');

const UI = (calendar) => `
const CAL = makeCalendar(${inlineJson({ years: calendar.years })});
const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const money = (fen) => (fen / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 });
const inflate = async (u8) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());

async function readFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (/\\.docx$/i.test(file.name)) return docxText(bytes, inflate);
  if (/\\.(doc|pdf|wps)$/i.test(file.name)) throw new Error('This page reads .docx, .txt and .md. Save the file as .docx, or paste the text.');
  return new TextDecoder().decode(bytes);
}
function wire(inputId, areaId) {
  $(inputId).addEventListener('change', async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try { $(areaId).value = await readFile(f); say(f.name + ' read on this device. Press Check.'); } catch (e) { say(e.message); }
  });
  const area = $(areaId);
  area.addEventListener('dragover', (ev) => ev.preventDefault());
  area.addEventListener('drop', async (ev) => {
    const f = ev.dataTransfer && ev.dataTransfer.files[0]; if (!f) return;
    ev.preventDefault();
    try { area.value = await readFile(f); say(f.name + ' read on this device. Press Check.'); } catch (e) { say(e.message); }
  });
}
const say = (t) => { $('status').textContent = t; };
// Simo's face follows the result: waving at rest, a tick when nothing is found, worried when something is.
const mood = (m) => { for (const k of ['wave', 'tick', 'worry']) $('simo-' + k).hidden = k !== m; };
wire('fileA', 'a'); wire('fileB', 'b');

function section(title, lines, count) {
  const box = el('section'); box.appendChild(el('h3', title + (count ? ' (' + count + ' to look at)' : '')));
  const ul = el('ul');
  for (const [text, cls] of lines) ul.appendChild(el('li', text, cls));
  box.appendChild(ul); return box;
}
$('check').addEventListener('click', () => {
  const a = $('a').value, b = $('b').value, out = $('out');
  out.textContent = '';
  if (!a.trim()) { say('Paste or drop a document first.'); return; }
  let total = 0;
  const am = checkAmounts(a);
  const amBad = am.filter((x) => x.status !== 'match');
  out.appendChild(section('Amounts in capital form (大写)', am.length ? am.map((x) => [
    'line ' + x.line + ': ' + x.capital + ' = ' + (x.capitalFen === null ? 'unreadable' : money(x.capitalFen)) + (x.status === 'match' ? ', matches ' + x.digits : x.status === 'mismatch' ? ', does not match ' + x.digits + ' (' + money(x.digitsFen) + ')' : x.status === 'unpaired' ? ', no figure beside it on that line' : ''),
    x.status === 'match' ? 'ok' : 'bad']) : [['None found.']], amBad.length));
  total += amBad.length;

  let pair = null;
  if (b.trim()) pair = [a, b];
  else { const s = splitBilingual(a); if (s.en.length > 200 && s.zh.length > 80) pair = [s.en, s.zh]; }
  if (pair) {
    const d = diffVersions(pair[0], pair[1]);
    const lines = [['Aligned by ' + d.aligned_by + '. First version: ' + d.clauses.a + ' clauses; second: ' + d.clauses.b + '.']];
    if (d.only_in_a.length) lines.push(['Clauses only in the first version: ' + d.only_in_a.join(', '), 'bad']);
    if (d.only_in_b.length) lines.push(['Clauses only in the second version: ' + d.only_in_b.join(', '), 'bad']);
    for (const x of d.differences) lines.push([x.clause + ': ' + x.kind + ' differ. Only in the first: ' + (x.only_in_a.join(', ') || 'none') + '. Only in the second: ' + (x.only_in_b.join(', ') || 'none') + '.', 'bad']);
    const n = lines.length - 1;
    if (!n) lines.push(['No differences in numbers, dates, percentages or cross-references.', 'ok']);
    out.appendChild(section('The two language versions', lines, n)); total += n;
  }

  const t = checkTerms(a);
  const tl = [[t.defined.length + ' defined terms, ' + t.clauses_found + ' numbered clauses.']];
  for (const x of t.broken_references) tl.push(['Reference to a clause not in this document: ' + x.reference + ' (line ' + x.line + ')', 'bad']);
  for (const x of t.defined_twice) tl.push(['Defined more than once: ' + x.term + ' (lines ' + x.lines.join(', ') + ')', 'bad']);
  for (const x of t.never_used) tl.push(['Defined but not used again: ' + x.term + ' (line ' + x.line + ')', 'bad']);
  for (const x of t.possibly_undefined.slice(0, 40)) tl.push(['Possibly undefined: ' + x.term + ' (' + x.uses + ' uses, first on line ' + x.first_line + ')']);
  const tn = t.broken_references.length + t.defined_twice.length + t.never_used.length;
  out.appendChild(section('Defined terms and cross-references', tl, tn)); total += tn;

  const e = checkEntities(a);
  const elines = [];
  for (const c of e.codes) elines.push(['line ' + c.line + ': ' + c.code + (c.valid ? ', check character is right' : ', check character is wrong (the first 17 characters call for ' + c.expected_last + ')'), c.valid ? 'ok' : 'bad']);
  for (const v of e.name_variants) elines.push(['Two spellings: ' + v.a + ' / ' + v.b, 'bad']);
  const en = e.codes.filter((c) => !c.valid).length + e.name_variants.length;
  out.appendChild(section('Parties and credit codes', elines.length ? elines : [['No credit codes, and no party name written two ways.']], en)); total += en;

  const p = scanPersonal(a);
  const pl = p.found.map((f) => [f.count + ' x ' + f.type + ': ' + f.examples.join(', '), 'bad']);
  if (p.words_that_suggest_more.length) pl.push(['Words that suggest more: ' + p.words_that_suggest_more.join(', ')]);
  pl.push(['Names and addresses are not detected.']);
  out.appendChild(section('Personal information this paper appears to hold', pl, p.total));
  say(total ? 'Simo found ' + total + ' point(s) to look at. Nothing was sent anywhere.' : 'Simo found nothing with these checks. That is not the same as nothing wrong.');
  mood(total ? 'worry' : 'tick');
  out.focus();
});
$('clear').addEventListener('click', () => { $('a').value = ''; $('b').value = ''; $('out').textContent = ''; say('Cleared.'); mood('wave'); });

$('count').addEventListener('click', () => {
  try {
    const r = addPeriod($('from').value, Number($('n').value || 0), $('unit').value, CAL, { roll: $('unit').value === 'calendar-roll' });
    $('day').textContent = r.date + (r.warnings.length ? '  (' + r.warnings.join(' ') + ')' : '');
  } catch (e) { $('day').textContent = e.message; }
});
`;

export function build() {
  const calendar = JSON.parse(readFileSync(join(root, 'data', 'cn-holidays.json'), 'utf8'));
  const script = libSource() + UI(calendar);
  const face = (pose, hidden) => simoSvg(pose, 'light', { size: 96, animate: false }).trim().replace('<svg ', `<svg id="simo-${pose}"${hidden ? ' hidden' : ''} `);
  const body = `  <p class="muted">PM Skills · Ask Simo · no model, no upload</p>
  <div class="simo">${face('wave')}${face('tick', true)}${face('worry', true)}
  <h1>Ask Simo to check it. Drop a contract here, and five checks run on your own machine.</h1></div>
  <p>Capital-form amounts against the digits, the two language versions against each other, defined terms and cross-references, credit codes and party names, and the personal information a paper holds. There is no model in this page, so there is nothing to make up, and the page is not allowed to make a network request, so the document cannot leave the tab.</p>

  <label for="a">The document (paste, or drop a .docx, .txt or .md file on the box)</label>
  <textarea id="a" spellcheck="false" placeholder="Paste here, or drop a file. Nothing is sent anywhere."></textarea>
  <div class="row"><label for="fileA" style="margin:0">Or choose a file</label> <input id="fileA" type="file" accept=".docx,.txt,.md" /></div>

  <label for="b">The other language version, if it is a separate document (optional)</label>
  <textarea id="b" spellcheck="false" style="min-height:110px" placeholder="Leave empty if the document above holds both languages, or has only one."></textarea>
  <div class="row"><label for="fileB" style="margin:0">Or choose a file</label> <input id="fileB" type="file" accept=".docx,.txt,.md" /></div>

  <div class="row">
    <button id="check" class="primary" type="button">Check</button>
    <button id="clear" type="button">Clear</button>
  </div>
  <p id="status" role="status" aria-live="polite">Ready.</p>
  <div id="out" tabindex="-1" aria-label="Findings"></div>

  <h2>Count working days on the mainland calendar</h2>
  <div class="row">
    <label for="from" style="margin:0">From</label> <input id="from" type="date" style="width:auto" />
    <label for="n" style="margin:0">add</label> <input id="n" type="number" value="10" style="width:90px" />
    <label for="unit" style="margin:0">counted as</label>
    <select id="unit" style="width:auto"><option value="working">working days</option><option value="calendar">calendar days</option><option value="calendar-roll">calendar days, moved on to the next working day</option></select>
    <button id="count" type="button">Count</button>
  </div>
  <p id="day" role="status" aria-live="polite" class="ok"></p>
  <p class="muted">Holidays and adjusted working weekends (调休) for ${Object.keys(calendar.years).join(' and ')}, from the State Council's yearly notice. The dates have not yet been compared line by line against the notice, and the page does not know what your contract or rules mean by a day.</p>

  <h2>What these checks are, and are not</h2>
  <div class="box"><ul>
    <li>They report what the document says and where it disagrees with itself. None of them states what the law is.</li>
    <li>"Possibly undefined" is a guess from capital letters. Expect false alarms; the other findings are exact.</li>
    <li>Word's automatic clause numbers are not part of a file's text, so a .docx with automatic numbering is compared paragraph by paragraph.</li>
    <li>A clean result means these checks found nothing. It does not mean the document is right.</li>
  </ul></div>

  <h2>Check the seal yourself</h2>
  <p>Open the browser's developer tools, choose Network, and press Check: no request appears. In the Console, <code>fetch('https://example.com')</code> is refused. The policy this page sets on itself:</p>
  <pre>{{CSP}}</pre>
  <p class="muted">The same checks run from a terminal with <code>node scripts/law-check.mjs</code>, which also builds deadline calendars, hearing bundle indexes, glossary reports and conflict checks. You can save this page and open it with no connection at all.</p>`;
  return sealedPage({
    title: 'Ask Simo: a contract checker with five checks on your own machine, no model and no upload | PM Skills',
    head: '<meta property="og:title" content="Ask Simo to check it" />\n<meta property="og:image" content="https://mohitagw15856.github.io/pm-claude-skills/docs-assets/social-ask-simo.png" />\n<meta name="twitter:card" content="summary_large_image" />',
    description: 'Drop a contract on the page. Capital-form amounts, bilingual version differences, defined terms, cross-references, credit codes and personal information are checked in your browser. No model, and the page cannot make a network request.',
    canonical: 'https://mohitagw15856.github.io/pm-claude-skills/law-checker.html',
    css: '\n  .simo { display: flex; gap: 14px; align-items: center; } .simo svg { flex: none; } .simo svg[hidden] { display: none; }\n  #out ul { padding-left: 20px; } #out li { margin: 3px 0; overflow-wrap: anywhere; }\n  input[type=file] { font: inherit; font-size: 14px; }\n',
    body, script,
  });
}

if (process.argv[1] && process.argv[1].endsWith('build-law-checker-page.mjs')) {
  if (process.argv.includes('--selftest')) {
    // The inlined library must run as a plain script and still give the same answers.
    const fns = new Function(libSource() + '\nreturn { checkAmounts, usccValid, usccCheckChar, diffVersions, makeCalendar, addPeriod };')();
    const html = build();
    const ok = [
      fns.checkAmounts('人民币壹佰万元整（¥1,000,000.00）')[0].status === 'match',
      fns.usccValid('91110108MA01ABCD5' + fns.usccCheckChar('91110108MA01ABCD5')),
      !/<\/script>[\s\S]*<\/script>/.test(html) && !/\bexport /.test(html.split('<script>')[1]),
      html.includes("connect-src 'none'") && /script-src 'sha256-[A-Za-z0-9+/=]+'/.test(html),
      !/\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(html.split('<script>')[1].split('</script>')[0]),
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`build-law-checker-page selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`build-law-checker-page selftest: ${ok.length} checks passed`);
  } else {
    const html = build();
    if (process.argv.includes('--check')) {
      if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== html) { console.error('web/law-checker.html is out of date: run node scripts/build-law-checker-page.mjs'); process.exit(1); }
      console.log('web/law-checker.html is up to date');
    } else { writeFileSync(OUT, html); console.log(`Wrote ${OUT} (${Math.round(html.length / 1024)} KB)`); }
  }
}
