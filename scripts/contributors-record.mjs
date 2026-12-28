#!/usr/bin/env node
// The contributors record (the all-contributors table in the README is a separate thing,
// kept by scripts/build-contributors.mjs): who outside the maintainer had a pull request merged, and what it was.
//
//   node scripts/contributors-record.mjs --refresh   fetch from GitHub (needs the gh CLI), then write
//   node scripts/contributors-record.mjs             rewrite the pages from data/contributors.json
//   node scripts/contributors-record.mjs --check     fail if the pages are out of date with the data
//   node scripts/contributors-record.mjs --selftest
//
// Writes docs/CONTRIBUTORS.md and web/contributors.json (read by web/contributors.html).
// A pull request counts when it came from a fork and was merged. Bots are left out. People
// who helped in other ways (reviews, issues, translations checked) are listed in data/contributors.json
// under "thanks", added by hand.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'mohitagw15856/pm-claude-skills';
const DATA = join(ROOT, 'data', 'contributors.json');
const MD = join(ROOT, 'docs', 'CONTRIBUTORS.md');
const WEB = join(ROOT, 'web', 'contributors.json');
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const clean = (s) => String(s).replace(/[\r\n|]+/g, ' ').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 140);

// Work that landed through a maintainer's batch pull request shows as "closed" on the contributor's
// own request, so it is missed by the list of merged requests. The squash commit credits them in a
// "Co-authored-by" line with their GitHub no-reply address; read those too. Pure.
export function coAuthored(commits, owner) {
  const out = [];
  for (const c of commits || []) {
    const lines = String(c.message || '').split('\n'); const num = (lines[0].match(/\(#(\d+)\)\s*$/) || [])[1];
    if (!num || !/^\d{4}-\d{2}-\d{2}/.test(String(c.date))) continue;
    for (const l of lines) {
      const m = l.match(/^Co-authored-by:\s*[^<]*<(?:\d+\+)?([A-Za-z0-9-]+)@users\.noreply\.github\.com>\s*$/i);
      if (!m || m[1] === owner || /\[bot\]$/.test(m[1]) || !LOGIN.test(m[1])) continue;
      out.push({ number: Number(num), title: lines[0].replace(/\s*\(#\d+\)\s*$/, ''), author: { login: m[1] }, isCrossRepository: true, mergedAt: String(c.date) });
    }
  }
  return out;
}

// Group merged fork pull requests by author. Pure, so it can be tested without the network.
export function group(prs, owner) {
  const by = new Map();
  for (const p of prs) {
    const login = p && p.author && p.author.login;
    if (!p.isCrossRepository || !login || login === owner || !LOGIN.test(login) || /\[bot\]$/.test(login) || (p.author.is_bot === true)) continue;
    if (!Number.isInteger(p.number) || !/^\d{4}-\d{2}-\d{2}/.test(String(p.mergedAt))) continue;
    if (!by.has(login)) by.set(login, []);
    by.get(login).push({ number: p.number, title: clean(p.title), merged: String(p.mergedAt).slice(0, 10) });
  }
  return [...by.entries()].map(([login, list]) => {
    list.sort((a, b) => a.merged.localeCompare(b.merged) || a.number - b.number);
    return { login, count: list.length, first: list[0].merged, latest: list[list.length - 1].merged, pulls: list };
  }).sort((a, b) => b.count - a.count || a.first.localeCompare(b.first) || a.login.localeCompare(b.login));
}

export function renderMarkdown(d) {
  const total = d.people.reduce((n, p) => n + p.count, 0);
  const lines = [
    '# Contributors', '',
    `${d.people.length} people outside the maintainer have had ${total} pull requests merged, as of ${d.asOf}. Thank you.`, '',
    'This page is written by `scripts/contributors-record.mjs` from the repository\'s pull request history. To check any line, open the pull request number.', '',
    '| Contributor | Merged | First | What they did |', '|---|---:|---|---|',
  ];
  for (const p of d.people) {
    const what = p.pulls.slice(0, 3).map((x) => `${x.title} ([#${x.number}](https://github.com/${REPO}/pull/${x.number}))`).join('; ') + (p.pulls.length > 3 ? `; and ${p.pulls.length - 3} more` : '');
    lines.push(`| [${p.login}](https://github.com/${p.login}) | ${p.count} | ${p.first} | ${what} |`);
  }
  if (d.thanks && d.thanks.length) {
    lines.push('', '## Also thanks to', '');
    for (const t of d.thanks) lines.push(`- [${t.login}](https://github.com/${t.login}): ${clean(t.for)}${t.ref ? ` ([#${t.ref}](https://github.com/${REPO}/issues/${t.ref}))` : ''}`);
  }
  lines.push('', '## How to join this list', '', 'Open a pull request: a fix, a skill, a translation correction. [CONTRIBUTING.md](../CONTRIBUTING.md) has the steps, and [what we accept](SKILL-ACCEPTANCE.md) says what a new skill needs.', '');
  return lines.join('\n');
}

const outputs = (d) => ({ md: renderMarkdown(d), web: JSON.stringify({ _comment: 'Built by scripts/contributors-record.mjs. Do not edit by hand.', asOf: d.asOf, people: d.people, thanks: d.thanks || [] }, null, 2) + '\n' });

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };
  const pr = (number, login, mergedAt, extra = {}) => ({ number, title: `fix ${number}`, mergedAt, isCrossRepository: true, author: { login }, ...extra });
  const people = group([pr(5, 'bea', '2026-07-02T00:00:00Z'), pr(3, 'bea', '2026-07-01T00:00:00Z'), pr(9, 'al', '2026-06-01T00:00:00Z'), pr(10, 'owner', '2026-06-01T00:00:00Z'),
    pr(11, 'dependabot[bot]', '2026-06-01T00:00:00Z'), pr(12, 'inrepo', '2026-06-01T00:00:00Z', { isCrossRepository: false }), pr(13, 'x y', '2026-06-01T00:00:00Z'),
    pr(14, 'zed', '2026-08-01T00:00:00Z', { title: 'a | b\n<script>' })], 'owner');
  eq('people are grouped, sorted by count then first date; owner, bots and branch pull requests are left out', people.map((p) => [p.login, p.count, p.first]), [['bea', 2, '2026-07-01'], ['al', 1, '2026-06-01'], ['zed', 1, '2026-08-01']]);
  eq('pull requests are in date order', people[0].pulls.map((x) => x.number), [3, 5]);
  eq('titles cannot break the table or carry markup', people[2].pulls[0].title, 'a b script');
  const md = renderMarkdown({ asOf: '2026-11-30', people, thanks: [{ login: 'cy', for: 'reviewed the Spanish README', ref: 537 }] });
  eq('the page states the totals and links each pull request', [md.includes('3 people outside the maintainer have had 4 pull requests merged'), md.includes('[#3](https://github.com/' + REPO + '/pull/3)'), md.includes('reviewed the Spanish README ([#537]')], [true, true, true]);
  eq('a co-author line on a batch commit is credited, and the maintainer and bots are not', coAuthored([{ date: '2026-12-27T10:00:00Z', message: 'community: batch (#620)\n\nCo-authored-by: a <1+ada-l@users.noreply.github.com>\nCo-authored-by: me <2+me@users.noreply.github.com>\nCo-Authored-By: Claude <noreply@anthropic.com>' }], 'me').map((x) => [x.author.login, x.number]), [['ada-l', 620]]);
  console.log(fails ? `contributors-record selftest: ${fails} failure(s)` : 'contributors-record selftest: 5 passed ✓');
  return fails ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest());
  let d = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : { asOf: null, people: [], thanks: [] };
  if (argv.includes('--refresh')) {
    const prs = JSON.parse(execFileSync('gh', ['pr', 'list', '--repo', REPO, '--state', 'merged', '--limit', '5000', '--json', 'number,title,author,isCrossRepository,mergedAt'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
    const owner = REPO.split('/')[0];
    let log = ''; try { log = execFileSync('git', ['log', 'origin/main', '-i', '--grep=users.noreply.github.com', '--format=%cI%x1f%B%x1e'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); } catch { /* a shallow clone has no history: merged requests only */ }
    const have = new Set(prs.map((p) => `${p.author && p.author.login} ${p.number}`));
    const extra = coAuthored(log.split('\x1e').map((r) => r.trim()).filter(Boolean).map((r) => { const [date, message] = r.split('\x1f'); return { date, message }; }), owner).filter((p) => !have.has(`${p.author.login} ${p.number}`));
    d = { _comment: 'Written by scripts/contributors-record.mjs --refresh. "thanks" is kept by hand: people who helped without a merged pull request.', asOf: new Date().toISOString().slice(0, 10), people: group([...prs, ...extra], owner), thanks: d.thanks || [] };
    writeFileSync(DATA, JSON.stringify(d, null, 2) + '\n');
  }
  if (!d.asOf) { console.error('No data yet. Run: node scripts/contributors-record.mjs --refresh'); process.exit(1); }
  const out = outputs(d);
  if (argv.includes('--check')) {
    const stale = [[MD, out.md], [WEB, out.web]].filter(([f, text]) => !existsSync(f) || readFileSync(f, 'utf8') !== text).map(([f]) => f.replace(ROOT + '/', ''));
    if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/contributors-record.mjs`); process.exit(1); }
    console.log(`Contributors: ${d.people.length} people, pages up to date. ✓`);
    process.exit(0);
  }
  writeFileSync(MD, out.md); writeFileSync(WEB, out.web);
  console.log(`Wrote docs/CONTRIBUTORS.md and web/contributors.json: ${d.people.length} people, ${d.people.reduce((n, p) => n + p.count, 0)} pull requests.`);
}
