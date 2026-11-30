#!/usr/bin/env node
// Evidence pack: a dated snapshot of this project's public, checkable figures, with the
// source of each one, written as a document that can be printed or attached.
//
// Made for the moments someone has to prove what the project is: a visa endorsement, a
// job application, a sponsor conversation. Every figure is fetched when the script runs
// and carries the address where a third party can check it. Nothing is estimated, and a
// figure that could not be fetched is shown as "not available", never filled in.
//
//   node scripts/evidence-pack.mjs                 write docs/evidence/evidence-YYYY-MM-DD.md and .html
//   node scripts/evidence-pack.mjs --out some/dir  write somewhere else
//   node scripts/evidence-pack.mjs --selftest
//
// Needs the gh CLI signed in (for GitHub figures). npm figures come from the public npm
// API. The pack states facts about the project. It does not describe any person's own
// contribution: that section is left for the maintainer to write.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'mohitagw15856/pm-claude-skills';
const PACKAGE = 'pm-claude-skills';
const fmt = (n) => (n == null ? 'not available' : Number(n).toLocaleString('en-GB'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function gh(args) {
  try { return JSON.parse(execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })); } catch { return null; }
}
async function getJson(url) {
  try { const r = await fetch(url); return r.ok ? await r.json() : null; } catch { return null; }
}

export function render(d) {
  const row = (label, value, source) => `| ${label} | ${value} | ${source} |`;
  const lines = [
    `# Evidence pack: PM Skills`,
    '',
    `Snapshot taken ${d.date}. Every figure below was read from the named source on that date and can be checked there by anyone. Figures that could not be read are marked "not available".`,
    '',
    `Repository: https://github.com/${REPO}`,
    '',
    '## Adoption',
    '',
    '| Measure | Figure | Where to check |',
    '|---|---:|---|',
    row('GitHub stars', fmt(d.stars), `https://github.com/${REPO}/stargazers`),
    row('Forks', fmt(d.forks), `https://github.com/${REPO}/forks`),
    row('npm downloads, last 30 days', fmt(d.npmMonth), `https://www.npmjs.com/package/${PACKAGE}`),
    row('npm downloads, last 7 days', fmt(d.npmWeek), `https://www.npmjs.com/package/${PACKAGE}`),
    row('npm downloads, last 12 months', fmt(d.npmYear), `https://api.npmjs.org/downloads/point/last-year/${PACKAGE}`),
    '',
    '## Community',
    '',
    '| Measure | Figure | Where to check |',
    '|---|---:|---|',
    row('Contributors with commits', fmt(d.contributors), `https://github.com/${REPO}/graphs/contributors`),
    row('Merged pull requests from outside contributors (forks)', fmt(d.externalMerged), `https://github.com/${REPO}/pulls?q=is%3Apr+is%3Amerged`),
    row('Distinct outside contributors with a merged pull request', fmt(d.externalAuthors), `https://github.com/${REPO}/pulls?q=is%3Apr+is%3Amerged`),
    row('Merged pull requests in total', fmt(d.mergedTotal), `https://github.com/${REPO}/pulls?q=is%3Apr+is%3Amerged`),
    row('Issues opened by people other than the maintainer', fmt(d.externalIssues), `https://github.com/${REPO}/issues?q=is%3Aissue`),
    '',
    '## Releases and scope',
    '',
    '| Measure | Figure | Where to check |',
    '|---|---:|---|',
    row('Published releases', fmt(d.releases), `https://github.com/${REPO}/releases`),
    row('Latest release', d.latestRelease ? `${esc(d.latestRelease.tag)} on ${d.latestRelease.date}` : 'not available', `https://github.com/${REPO}/releases/latest`),
    row('Repository created', d.created || 'not available', `https://github.com/${REPO}`),
    row('Skills in the library', fmt(d.skills), `https://github.com/${REPO}/tree/main/skills`),
    row('Bundles', fmt(d.bundles), `https://github.com/${REPO}/tree/main/plugins`),
    row('Languages with translated skills', fmt(d.languages), `https://github.com/${REPO}/tree/main/skills-i18n`),
    row('Licence', d.licence || 'not available', `https://github.com/${REPO}/blob/main/LICENSE`),
    '',
    '## Commercial',
    '',
  ];
  if (d.sponsors && d.sponsors.length) {
    lines.push('| Sponsor | Placement | Since | Where to check |', '|---|---|---|---|');
    for (const s of d.sponsors) lines.push(`| ${esc(s.name)} | ${esc(s.tier || s.placement || '')} | ${esc(s.since || '')} | https://github.com/${REPO}/blob/main/SPONSORS.md |`);
    lines.push('', 'Contracts and invoices are held privately by the maintainer and are not part of this public pack.');
  } else lines.push('No sponsor is recorded in sponsors.json.');
  lines.push('', '## Published material', '');
  if (d.videos && d.videos.length) for (const v of d.videos) lines.push(`- Demo video, ${esc(v.title || v.skill)} (published ${esc(v.published || 'date not recorded')}): https://www.youtube.com/watch?v=${v.id}`);
  else lines.push('- No demo videos are recorded in web/demos.json.');
  lines.push(`- Documentation site: https://mohitagw15856.github.io/pm-claude-skills/`, `- Package registry page: https://www.npmjs.com/package/${PACKAGE}`);
  lines.push(
    '', '## What this pack does not show', '',
    '- **Personal contribution.** These are facts about the project. What any one person decided, built or led is not stated here and has to be written, and evidenced, separately.',
    '- **Who the users are.** Stars and downloads count events, not people or organisations. Named users need their own statements.',
    '- **Quality.** Adoption figures say the work is used, not that it is good.',
    '', '## Maintainer statement (to be written by the maintainer)', '',
    '[What I personally decided, built and led on this project, with dates, and what was done by contributors or with AI assistance.]',
    '',
  );
  return lines.join('\n');
}

export function toHtml(markdown, date) {
  const out = []; let table = false;
  const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(https?:\/\/[^\s|<]+)/g, '<a href="$1">$1</a>');
  for (const line of markdown.split('\n')) {
    if (/^\|[\s:|-]+\|$/.test(line)) continue;
    if (line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (!table) { out.push('<table><thead><tr>' + cells.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>'); table = true; }
      else out.push('<tr>' + cells.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>');
      continue;
    }
    if (table) { out.push('</tbody></table>'); table = false; }
    if (line.startsWith('# ')) out.push(`<h1>${inline(line.slice(2))}</h1>`);
    else if (line.startsWith('## ')) out.push(`<h2>${inline(line.slice(3))}</h2>`);
    else if (line.startsWith('- ')) out.push(`<p class="li">• ${inline(line.slice(2))}</p>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  if (table) out.push('</tbody></table>');
  return `<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Evidence pack ${esc(date)}</title><meta name="robots" content="noindex"><style>body{font:15px/1.5 system-ui,sans-serif;max-width:860px;margin:32px auto;padding:0 20px;color:#111;background:#fff}h1{font-size:24px}h2{font-size:18px;margin-top:28px;break-after:avoid}table{border-collapse:collapse;width:100%;margin:8px 0;break-inside:avoid}th,td{border:1px solid #bbb;padding:6px 8px;text-align:left;vertical-align:top;overflow-wrap:anywhere;font-size:13px}th{background:#f2f2f2}a{color:#0b57d0}.li{margin:4px 0}@media print{a{color:#000;text-decoration:none}body{margin:0}}</style></head><body>\n${out.join('\n')}\n</body></html>\n`;
}

function selftest() {
  let fails = 0;
  const ok = (label, cond) => { if (!cond) { fails++; console.error(`  ✗ ${label}`); } };
  const md = render({ date: '2026-11-29', stars: 1616, forks: 0, npmMonth: null, sponsors: [{ name: 'A <b>', tier: 'README banner', since: '2026-11-25' }], videos: [] });
  ok('figures are grouped and zero is shown as zero', md.includes('| GitHub stars | 1,616 |') && md.includes('| Forks | 0 |'));
  ok('a missing figure says so', md.includes('| npm downloads, last 30 days | not available |'));
  ok('sponsor names are escaped', md.includes('A &lt;b&gt;') && !md.includes('A <b>'));
  ok('the personal contribution caveat is present', md.includes('Personal contribution'));
  const html = toHtml(md, '2026-11-29');
  ok('tables and links are rendered', html.includes('<table>') && html.includes(`<a href="https://github.com/${REPO}/stargazers">`));
  ok('escaped text stays escaped in the page', html.includes('A &amp;lt;b&amp;gt;') || html.includes('A &lt;b&gt;'));
  ok('no script can come from the data', !/<script/i.test(html));
  console.log(fails ? `evidence-pack selftest: ${fails} failure(s)` : 'evidence-pack selftest: 7 passed ✓');
  return fails ? 1 : 0;
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) return selftest();
  const date = new Date().toISOString().slice(0, 10);
  const repo = gh(['api', `repos/${REPO}`]);
  const contributors = gh(['api', `repos/${REPO}/contributors?per_page=100`, '--paginate']);
  const prs = gh(['pr', 'list', '--state', 'merged', '--limit', '3000', '--json', 'number,author,isCrossRepository']);
  const releases = gh(['api', `repos/${REPO}/releases?per_page=100`, '--paginate']);
  const issues = gh(['issue', 'list', '--state', 'all', '--limit', '3000', '--json', 'author']);
  const owner = REPO.split('/')[0];
  const external = prs ? prs.filter((p) => p.isCrossRepository) : null;
  const read = (p) => { try { return JSON.parse(readFileSync(join(ROOT, p), 'utf8')); } catch { return null; } };
  const sponsors = read('sponsors.json'); const demos = read('web/demos.json'); const market = read('.claude-plugin/marketplace.json');
  let skills = null; let languages = null;
  // The catalogue count (retired names excluded) is the figure the README states.
  const catalogue = read('web/skills.json');
  try { const { readdirSync } = await import('node:fs'); skills = catalogue && Array.isArray(catalogue.skills) ? catalogue.skills.filter((x) => !x.deprecated).length : readdirSync(join(ROOT, 'skills')).filter((s) => existsSync(join(ROOT, 'skills', s, 'SKILL.md'))).length; languages = readdirSync(join(ROOT, 'skills-i18n')).filter((l) => readdirSync(join(ROOT, 'skills-i18n', l)).some((n) => existsSync(join(ROOT, 'skills-i18n', l, n, 'SKILL.md')))).length; } catch { /* leave unknown */ }
  const point = async (range) => { const j = await getJson(`https://api.npmjs.org/downloads/point/${range}/${PACKAGE}`); return j && Number.isFinite(j.downloads) ? j.downloads : null; };
  const data = {
    date,
    stars: repo ? repo.stargazers_count : null, forks: repo ? repo.forks_count : null,
    created: repo ? String(repo.created_at).slice(0, 10) : null, licence: repo && repo.license ? repo.license.spdx_id : null,
    contributors: Array.isArray(contributors) ? contributors.length : null,
    mergedTotal: prs ? prs.length : null, externalMerged: external ? external.length : null,
    externalAuthors: external ? new Set(external.map((p) => p.author && p.author.login).filter(Boolean)).size : null,
    externalIssues: issues ? issues.filter((i) => i.author && i.author.login !== owner && !/\[bot\]$|^app\//.test(i.author.login)).length : null,
    releases: Array.isArray(releases) ? releases.filter((r) => !r.draft).length : null,
    latestRelease: Array.isArray(releases) && releases.length ? { tag: releases[0].tag_name, date: String(releases[0].published_at).slice(0, 10) } : null,
    skills, bundles: market && Array.isArray(market.plugins) ? market.plugins.length : null, languages,
    npmWeek: await point('last-week'), npmMonth: await point('last-month'), npmYear: await point('last-year'),
    sponsors: sponsors ? sponsors.sponsors : [], videos: demos ? demos.videos : [],
  };
  const outDir = resolve(argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : join(ROOT, 'docs', 'evidence'));
  mkdirSync(outDir, { recursive: true });
  const md = render(data);
  writeFileSync(join(outDir, `evidence-${date}.md`), md);
  writeFileSync(join(outDir, `evidence-${date}.html`), toHtml(md, date));
  console.log(`Wrote ${join(outDir, `evidence-${date}.md`)} and .html. Open the .html and print it to save a PDF.`);
  const missing = Object.entries(data).filter(([, v]) => v === null).map(([k]) => k);
  if (missing.length) console.log(`Not available this run: ${missing.join(', ')}`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(await main());
