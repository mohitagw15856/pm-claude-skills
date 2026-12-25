#!/usr/bin/env node
// A map of a contract or a whole matter folder: who owes what to whom and by when,
// and every date in the papers on one timeline. Read off the text with patterns,
// not by a model, so each row names the paper and line it came from and nothing is
// invented. It will miss obligations that are not phrased as "X shall": it is an
// index for a reader, not a substitute for reading.
//
//   node scripts/matter-map.mjs <file-or-folder> [--json] [--out map.html] [--ics dates.ics]
//   node scripts/matter-map.mjs --build      write web/matters/kestrel-ridge-map.html from the sample matter
//   node scripts/matter-map.mjs --check      fail if that page is out of date
//   node scripts/matter-map.mjs --selftest
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, basename, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractFacts, tidy, toIcs } from './lib/law-checks.mjs';
import { sealedPage, esc, inlineJson } from './lib/sealed-shell.mjs';
import { readPaper } from './law-check.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAMPLE = join(root, 'examples', 'matters', 'kestrel-ridge');
const PAGE = join(root, 'web', 'matters', 'kestrel-ridge-map.html');
const NOT_ACTORS = new Set(['It', 'This', 'That', 'Each', 'Either', 'Neither', 'Any', 'Such', 'There', 'These', 'Those', 'Nothing', 'No', 'Which', 'Who', 'He', 'She', 'They', 'We', 'You']);
const DUTY = /\b((?:[Tt]he|[Ee]ach|[Ee]ither)\s+)?([A-Z][A-Za-z]+(?:\s[A-Z][A-Za-z]+)?)\s+(shall not|shall|must not|must|undertakes to|agrees to|is to|will)\s+([^.;\n]{6,})/g;
const DUTY_ZH = /(甲方|乙方|丙方|发包人|承包人|分包人|业主|雇主|买方|卖方|出借人|借款人|担保人|申请人|被申请人|[\u4e00-\u9fff]{1,4}方)(应当|不得|应|须)([^。；\n]{2,})/g;
const WHEN = /\b(?:within|not later than|no later than|not less than|at least)\s+(?:\w+\s+)?\(?\d+\)?\s+(?:calendar |working |business |clear )?(?:days?|weeks?|months?|years?)(?:\s+(?:after|of|from|before|prior to)\s+[^,.;]{0,70})?|\b(?:by|before|on or before|no later than)\s+\d{1,2}\s+\w+\s+\d{4}|[^，。；]{0,12}?(?:\d+|[一二三四五六七八九十]+)\s*(?:个)?(?:日|天|个月|月|年|工作日)内/i;

export function mapText(text, source) {
  const t = tidy(text), duties = [], dates = [];
  const lines = t.split('\n');
  lines.forEach((line, i) => {
    for (const m of line.matchAll(DUTY)) {
      if (NOT_ACTORS.has(m[2].split(' ')[0])) continue;
      const rest = m[4].trim();
      const when = (WHEN.exec(rest) || [''])[0].trim();
      duties.push({ who: m[2], must: /not/.test(m[3]) ? 'must not' : 'must', what: (m[3] + ' ' + rest).slice(0, 200), when, date: extractFacts(rest).dates[0] || '', source, line: i + 1 });
    }
    for (const m of line.matchAll(DUTY_ZH)) {
      const rest = m[3].trim();
      duties.push({ who: m[1], must: m[2] === '不得' ? 'must not' : 'must', what: (m[2] + rest).slice(0, 120), when: (WHEN.exec(rest) || [''])[0].trim(), date: extractFacts(rest).dates[0] || '', source, line: i + 1 });
    }
    const found = extractFacts(line.replace(/^[\s#>*_]*\d+(?:\.\d+)*[.\s]/, ' ')).dates;
    for (const d of found) dates.push({ date: d, source, line: i + 1, context: line.replace(/[*_#>]/g, '').trim().slice(0, 160) });
  });
  return { duties, dates };
}

export function buildMap(papers) {
  const all = { papers: [], duties: [], dates: [] };
  for (const p of papers) { const r = mapText(p.text, p.name); all.papers.push({ name: p.name, duties: r.duties.length, dates: r.dates.length }); all.duties.push(...r.duties); all.dates.push(...r.dates); }
  const counts = new Map();
  for (const d of all.duties) counts.set(d.who, (counts.get(d.who) || 0) + 1);
  // Someone who appears once is more likely a stray capital than a party.
  const actors = [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([name, duties]) => ({ name, duties }));
  const names = actors.map((a) => a.name);
  all.duties = all.duties.filter((d) => names.includes(d.who)).map((d) => ({ ...d, to: names.find((n) => n !== d.who && new RegExp(hasWord(n)).test(d.what)) || '' }));
  all.actors = actors;
  all.dates.sort((a, b) => a.date.localeCompare(b.date) || a.source.localeCompare(b.source));
  const links = new Map();
  for (const d of all.duties) if (d.to) { const k = d.who + '\u0001' + d.to; links.set(k, (links.get(k) || 0) + 1); }
  all.links = [...links].map(([k, n]) => ({ from: k.split('\u0001')[0], to: k.split('\u0001')[1], duties: n }));
  return all;
}
const hasWord = (n) => (/[\u4e00-\u9fff]/.test(n) ? n : `\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);

export async function readPapers(target) {
  const t = resolve(target);
  const files = statSync(t).isDirectory()
    ? readdirSync(t).filter((f) => /\.(md|txt|docx)$/i.test(f) && !/^readme\.md$/i.test(f)).sort().map((f) => join(t, f))
    : [t];
  const out = [];
  for (const f of files) out.push({ name: basename(f), text: await readPaper(f) });
  return out;
}

function svg(map) {
  const n = map.actors.length;
  if (!n) return '';
  const W = 640, H = 360, cx = W / 2, cy = H / 2, R = Math.min(130, 60 + n * 14);
  const pos = new Map(map.actors.map((a, i) => { const ang = (2 * Math.PI * i) / n - Math.PI / 2; return [a.name, { x: Math.round(cx + R * 1.6 * Math.cos(ang)), y: Math.round(cy + R * Math.sin(ang)) }]; }));
  const max = Math.max(1, ...map.links.map((l) => l.duties));
  const lines = map.links.map((l) => { const a = pos.get(l.from), b = pos.get(l.to); return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="currentColor" stroke-opacity="0.35" stroke-width="${(1 + (5 * l.duties) / max).toFixed(1)}"><title>${esc(l.from)} owes ${esc(l.to)}: ${l.duties}</title></line>`; });
  const nodes = map.actors.map((a) => { const p = pos.get(a.name); const r = 16 + Math.min(18, a.duties); return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="var(--panel)" stroke="var(--accent)" stroke-width="2"></circle><text x="${p.x}" y="${p.y + r + 16}" text-anchor="middle" font-size="13" fill="currentColor">${esc(a.name)}</text><text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">${a.duties}</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`Who owes duties to whom: ${map.links.map((l) => `${l.from} to ${l.to}, ${l.duties}`).join('; ') || 'no links found'}`)}" style="width:100%;height:auto;color:var(--text)">${lines.join('')}${nodes.join('')}</svg>`;
}

const SCRIPT = (map) => `
const DUTIES = ${inlineJson(map.duties)};
const body = document.getElementById('rows'), status = document.getElementById('status');
function show(who) {
  body.textContent = '';
  const rows = DUTIES.filter((d) => !who || d.who === who || d.to === who);
  for (const d of rows) {
    const tr = document.createElement('tr');
    for (const v of [d.who, d.must + ': ' + d.what, d.to, d.when || d.date, d.source + ', line ' + d.line]) { const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }
    body.appendChild(tr);
  }
  status.textContent = rows.length + ' of ' + DUTIES.length + ' shown' + (who ? ' for ' + who : '') + '.';
  for (const b of document.querySelectorAll('button[data-who]')) b.setAttribute('aria-pressed', String(b.dataset.who === who));
}
for (const b of document.querySelectorAll('button[data-who]')) b.addEventListener('click', () => show(b.dataset.who));
show('');
`;

export function page(map, { title, intro, canonical = '' }) {
  const body = `  <p class="muted">PM Skills · matter map · read off the papers by pattern, not by a model</p>
  <h1>${esc(title)}</h1>
  <p>${esc(intro)}</p>
  <p class="muted">${map.papers.length} papers, ${map.duties.length} duties found, ${map.dates.length} dated lines. A duty phrased some other way than "X shall" or "X must" is not here: use this to find your way around the papers, not in place of reading them.</p>

  <h2>Who owes duties to whom</h2>
  ${svg(map) || '<p>No parties with two or more duties were found.</p>'}
  <p class="muted">The number in each circle is how many duties that party carries. A thicker line means more duties between the two.</p>

  <h2>Duties</h2>
  <div class="row"><button type="button" data-who="" aria-pressed="true">Everyone</button>${map.actors.map((a) => `<button type="button" data-who="${esc(a.name)}" aria-pressed="false">${esc(a.name)} (${a.duties})</button>`).join('')}</div>
  <p id="status" role="status" aria-live="polite"></p>
  <div style="overflow-x:auto"><table><thead><tr><th scope="col">Who</th><th scope="col">Duty, as the paper words it</th><th scope="col">To</th><th scope="col">When</th><th scope="col">Where</th></tr></thead><tbody id="rows"></tbody></table></div>

  <h2>Every date in the papers</h2>
  <div style="overflow-x:auto"><table><thead><tr><th scope="col">Date</th><th scope="col">Line</th><th scope="col">Where</th></tr></thead><tbody>
${map.dates.map((d) => `  <tr><td>${esc(d.date)}</td><td>${esc(d.context)}</td><td>${esc(d.source)}, line ${d.line}</td></tr>`).join('\n')}
  </tbody></table></div>
  <p class="muted">Built by <code>node scripts/matter-map.mjs</code>. This page cannot make a network request; its policy is below.</p>
  <pre>{{CSP}}</pre>`;
  return sealedPage({ title: `${title} | PM Skills`, description: intro.slice(0, 250), canonical, css: '\n  button[aria-pressed="true"] { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }\n  td { overflow-wrap: anywhere; }\n', body, script: SCRIPT(map) });
}

const samplePage = async () => page(buildMap(await readPapers(SAMPLE)), {
  title: 'Kestrel Ridge: the matter on one page',
  intro: 'The invented Kestrel Ridge wind farm dispute, mapped from its nine papers: which party carries which duty, to whom and by when, and every date on one timeline. Each row names the paper and the line it came from.',
  canonical: 'https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge-map.html',
});

if (process.argv[1] && process.argv[1].endsWith('matter-map.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  try {
    if (argv.includes('--selftest')) {
      const m = buildMap([{ name: 'a.md', text: '**4.1** The Contractor shall give notice to the Employer within 28 days after the event.\nThe Contractor shall not assign. The Employer shall pay the Contractor by 1 March 2026.\nThe Employer must give access.\nIt shall be noted. The Engineer shall certify.' }, { name: 'b.md', text: '乙方应在10日内通知甲方。乙方不得转包。甲方应付款。甲方须配合。\n会议于2026年3月5日举行。' }]);
      const html = page(m, { title: 'T', intro: 'I' });
      const ok = [
        m.actors.map((a) => a.name).sort().join() === 'Contractor,Employer,乙方,甲方' && !m.actors.some((a) => a.name === 'Engineer' || a.name === 'It'),
        m.duties.find((d) => d.who === 'Contractor' && d.to === 'Employer').when === 'within 28 days after the event',
        m.duties.some((d) => d.must === 'must not' && d.who === 'Contractor') && m.duties.some((d) => d.who === '乙方' && d.must === 'must not'),
        m.duties.find((d) => d.who === 'Employer' && d.date === '2026-03-01').line === 2 && m.dates.map((d) => d.date).join() === '2026-03-01,2026-03-05',
        m.links.some((l) => l.from === 'Contractor' && l.to === 'Employer') && m.duties.find((d) => d.who === '乙方' && d.to === '甲方').when.includes('10日内'),
        html.includes("connect-src 'none'") && html.includes('<svg') && !html.includes('</script><script'),
      ];
      const bad = ok.findIndex((x) => !x);
      if (bad > -1) { console.error(`matter-map selftest failed at check ${bad + 1}`); process.exit(1); }
      console.log(`matter-map selftest: ${ok.length} checks passed`);
    } else if (argv.includes('--build') || argv.includes('--check')) {
      const html = await samplePage();
      if (argv.includes('--check')) { if (!existsSync(PAGE) || readFileSync(PAGE, 'utf8') !== html) { console.error('web/matters/kestrel-ridge-map.html is out of date: run node scripts/matter-map.mjs --build'); process.exit(1); } console.log('web/matters/kestrel-ridge-map.html is up to date'); }
      else { writeFileSync(PAGE, html); console.log(`Wrote ${PAGE} (${Math.round(html.length / 1024)} KB)`); }
    } else if (argv[0] && !argv[0].startsWith('--')) {
      const map = buildMap(await readPapers(argv[0]));
      if (arg('ics')) writeFileSync(arg('ics'), toIcs(map.dates.map((d) => ({ name: d.context.slice(0, 80), due: d.date, warn_on: d.date, days: 0, unit: 'calendar', from: d.source, start: d.date }))));
      if (arg('out')) { writeFileSync(arg('out'), page(map, { title: `Map of ${basename(resolve(argv[0]), extname(argv[0]))}`, intro: 'Who owes what to whom and by when, and every date in the papers, read off the text by pattern. Each row names the paper and line it came from.' })); console.log(`Wrote ${arg('out')}`); }
      else if (argv.includes('--json')) console.log(JSON.stringify(map, null, 2));
      else { console.log(`${map.papers.length} papers, ${map.duties.length} duties, ${map.dates.length} dated lines\n`); for (const a of map.actors) console.log(`${a.name}: ${a.duties} duties`); console.log(''); for (const d of map.duties.filter((x) => x.when || x.date).slice(0, 40)) console.log(`${d.who} -> ${d.to || '?'}  ${d.when || d.date}  (${d.source}:${d.line})`); }
    } else { console.error('Give a file or a folder. See the top of scripts/matter-map.mjs.'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
