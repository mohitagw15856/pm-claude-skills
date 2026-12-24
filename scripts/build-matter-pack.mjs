#!/usr/bin/env node
// A sample matter as one page a partner can read or print: the papers first, then
// every published output, unedited, each with the model that wrote it. One file,
// no scripts, made for "Save as PDF" and for passing round.
//
//   node scripts/build-matter-pack.mjs            write web/matters/<matter>.html for every matter with outputs
//   node scripts/build-matter-pack.mjs --check    fail if any is out of date
//   node scripts/build-matter-pack.mjs --selftest
//
// Built from examples/matters/<matter>: README.md, the numbered papers, outputs/.
// Run it again after a matter run adds outputs (scripts/matter-overnight.mjs does).
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:]|$)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1');
}

// Enough Markdown for these papers and outputs: headings, paragraphs, lists,
// tables, quotes and fenced blocks. Everything is escaped; links become plain text.
export function md(text, shift = 0) {
  const lines = String(text).replace(/\r\n/g, '\n').split('\n');
  const out = []; let i = 0;
  const close = [];
  const flush = () => { while (close.length) out.push(close.pop()); };
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) {
      flush(); const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; out.push(`<pre>${esc(buf.join('\n'))}</pre>`); continue;
    }
    if (/^\s*\|.*\|\s*$/.test(l) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) {
      flush();
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(l); i += 2; const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push(`<div class="tw"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    let m;
    if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) { flush(); const n = Math.min(6, m[1].length + shift); out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
    if ((m = /^\s*(?:[-*]|\d+[.)])\s+(.*)$/.exec(l))) {
      const tag = /^\s*\d/.test(l) ? 'ol' : 'ul';
      if (close[close.length - 1] !== `</${tag}>`) { flush(); out.push(`<${tag}>`); close.push(`</${tag}>`); }
      out.push(`<li>${inline(m[1].replace(/^\[[ xX]\]\s*/, ''))}</li>`); i++; continue;
    }
    if ((m = /^>\s?(.*)$/.exec(l))) { flush(); const buf = []; while (i < lines.length && /^>/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, '')); out.push(`<blockquote>${buf.map(inline).join('<br>')}</blockquote>`); continue; }
    if (!l.trim() || /^-{3,}$/.test(l.trim())) { flush(); i++; continue; }
    flush(); const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|>|\s*(?:[-*]|\d+[.)])\s|\s*\|)/.test(lines[i])) buf.push(lines[i++]);
    if (buf.length) out.push(`<p>${buf.map(inline).join('<br>')}</p>`); else i++;
  }
  flush();
  return out.join('\n');
}

export function pack(name, dir) {
  const readme = readFileSync(join(dir, 'README.md'), 'utf8');
  const title = (/^#\s+(.+)$/m.exec(readme) || [])[1] || name;
  const papers = readdirSync(dir).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
  const od = join(dir, 'outputs');
  const outputs = existsSync(od) ? readdirSync(od).filter((f) => f.endsWith('.md') && f !== 'README.md').sort() : [];
  const tasks = JSON.parse(readFileSync(join(dir, 'tasks.json'), 'utf8')).tasks;
  const total = Object.keys(tasks).length;
  const id = (f) => f.replace(/\.md$/, '').replace(/[^a-z0-9-]/gi, '-');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}: the papers and the outputs in one file | PM Skills</title>
<meta name="description" content="An invented matter in full: the papers, then the unedited output of each legal skill run against them on a laptop model. One page, made to print." />
<link rel="canonical" href="https://mohitagw15856.github.io/pm-claude-skills/matters/${esc(name)}.html" />
<meta name="robots" content="noindex" />
<style>
  body { margin: 0; background: #fbfaf7; color: #1f2328; font: 15.5px/1.65 Georgia, "Songti SC", "Noto Serif CJK SC", serif; }
  main { max-width: 900px; margin: 0 auto; padding: 24px 26px 80px; }
  h1 { font-size: 28px; line-height: 1.25; margin: 6px 0 10px; }
  h2 { font-size: 21px; margin: 44px 0 10px; padding-top: 14px; border-top: 2px solid #1f2328; }
  h3 { font-size: 17.5px; margin: 30px 0 8px; }
  h4, h5, h6 { font-size: 15.5px; margin: 20px 0 6px; }
  .note { font: 14px/1.6 system-ui, sans-serif; color: #4a525b; }
  .warn { border: 1px solid #b08a2e; background: #fff8e6; border-radius: 8px; padding: 10px 16px; font: 14.5px/1.6 system-ui, sans-serif; }
  nav ol { columns: 2; font: 14px/1.7 system-ui, sans-serif; }
  nav a { color: #1f5fa8; }
  .tw { overflow-x: auto; }
  table { border-collapse: collapse; font: 13.5px/1.5 system-ui, sans-serif; margin: 12px 0; width: 100%; }
  th, td { border: 1px solid #c9ced4; padding: 6px 9px; text-align: left; vertical-align: top; }
  th { background: #eef0f2; }
  blockquote { margin: 12px 0; padding: 6px 16px; border-left: 3px solid #9aa3ad; color: #3d444c; font: 14px/1.6 system-ui, sans-serif; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; background: #f1f2f4; border-radius: 6px; padding: 10px 14px; font: 13px/1.55 ui-monospace, Menlo, monospace; }
  code { font: 13px ui-monospace, Menlo, monospace; }
  section { break-inside: auto; }
  @media print { body { background: #fff; font-size: 11.5pt; } main { max-width: none; padding: 0; } nav { display: none; } h2 { break-before: page; } a { color: inherit; text-decoration: none; } }
</style>
</head>
<body>
<main>
  <p class="note">PM Skills · sample matter pack · print or "Save as PDF" from your browser</p>
  <h1>${esc(title)}</h1>
  <p class="warn"><strong>Read this first.</strong> The matter is invented. The outputs below were written by a small model on a laptop and are published exactly as written, mistakes included. No lawyer has reviewed them. They show what the skills produce, not what a finished document looks like. ${outputs.length} of the ${total} skills in this matter's task list have an output so far.</p>
  <nav aria-label="Contents">
    <h2 id="contents">Contents</h2>
    <ol>
      <li><a href="#about">About the matter</a></li>
      ${papers.map((f) => `<li><a href="#paper-${id(f)}">Paper ${esc(f.slice(0, 2))}: ${esc(f.slice(3, -3).replace(/-/g, ' '))}</a></li>`).join('\n      ')}
      ${outputs.map((f) => `<li><a href="#out-${id(f)}">${esc(f.slice(0, -3))}</a></li>`).join('\n      ')}
    </ol>
  </nav>
  <section id="about">
    <h2>About the matter</h2>
${md(readme.replace(/^#\s+.+$/m, ''), 2)}
  </section>
${papers.map((f) => `  <section id="paper-${id(f)}">
    <h2>Paper ${esc(f.slice(0, 2))}</h2>
${md(readFileSync(join(dir, f), 'utf8'), 2)}
  </section>`).join('\n')}
${outputs.map((f) => { const skill = f.slice(0, -3); return `  <section id="out-${id(f)}">
    <h2>Output: ${esc(skill)}</h2>
    <p class="note"><strong>Asked:</strong> ${esc((tasks[skill] && tasks[skill].ask) || 'not recorded')}</p>
${md(readFileSync(join(od, f), 'utf8').replace(/^#\s+.+$/m, ''), 2)}
  </section>`; }).join('\n')}
</main>
</body>
</html>
`;
  return { html, outputs: outputs.length, papers: papers.length };
}

function matters() {
  const base = join(root, 'examples', 'matters');
  return readdirSync(base).filter((m) => /^[a-z0-9-]+$/.test(m) && existsSync(join(base, m, 'tasks.json')) && existsSync(join(base, m, 'README.md'))).sort().map((m) => [m, join(base, m)]);
}

function selftest() {
  const h = md('# T\n\nPara **bold** and `code` <script>x</script>\n\n- a\n- [ ] b\n\n1. one\n\n| A | B |\n|---|---|\n| 1 | [x](http://e.example) |\n\n> q1\n> q2\n\n```\n<raw>\n```\n', 2);
  const ok = [
    h.includes('<h3>T</h3>'), h.includes('<strong>bold</strong>') && h.includes('<code>code</code>'),
    !h.includes('<script>') && h.includes('&lt;script&gt;'),
    h.includes('<ul>\n<li>a</li>\n<li>b</li>\n</ul>') && h.includes('<ol>\n<li>one</li>\n</ol>'),
    h.includes('<th scope="col">A</th>') && h.includes('<td>x</td>') && !h.includes('http://e.example'),
    h.includes('<blockquote>q1<br>q2</blockquote>') && h.includes('<pre>&lt;raw&gt;</pre>'),
    md('###### deep', 3).includes('<h6>'),
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`build-matter-pack selftest failed at check ${bad + 1}\n${h}`); process.exit(1); }
  console.log(`build-matter-pack selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('build-matter-pack.mjs')) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const stale = [];
    for (const [name, dir] of matters()) {
      const p = pack(name, dir);
      if (!p.outputs) continue; // a matter with no outputs yet has nothing to show
      const out = join(root, 'web', 'matters', name + '.html');
      if (process.argv.includes('--check')) { if (!existsSync(out) || readFileSync(out, 'utf8') !== p.html) stale.push(out); }
      else { mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, p.html); console.log(`Wrote ${out}: ${p.papers} papers, ${p.outputs} outputs, ${Math.round(p.html.length / 1024)} KB`); }
    }
    if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/build-matter-pack.mjs`); process.exit(1); }
    if (process.argv.includes('--check')) console.log('matter packs: up to date ✓');
  }
}
