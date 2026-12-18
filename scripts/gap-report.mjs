#!/usr/bin/env node
// What people looked for and did not find: the backlog for new skills.
//
// Two sources, both optional:
//   1. the hosted server's /stats/gaps counter (search_skills queries with no match)
//   2. open "skill request" issues on GitHub, ranked by thumbs-up (needs the gh CLI)
//
//   node scripts/gap-report.mjs                 # this month and last, from the server
//   node scripts/gap-report.mjs --issues        # add open skill-request issues
//   node scripts/gap-report.mjs --json
//   node scripts/gap-report.mjs --file <gaps.json>   # read a saved /stats/gaps reply instead
//
// A query that now matches a skill by name is dropped, so the list shrinks as the
// library grows. Nothing here writes to the repo.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const URL_GAPS = 'https://pm-skills-mcp.pm-claude-skills.workers.dev/stats/gaps';

// Merge the monthly counters into one ranked list, dropping queries a skill now answers.
export function rank(months, skillNames = []) {
  const names = skillNames.map((n) => n.toLowerCase());
  const total = new Map();
  for (const [month, rows] of Object.entries(months || {})) {
    for (const r of rows || []) {
      const q = String(r.query || '').trim().toLowerCase();
      if (!q) continue;
      const e = total.get(q) || { query: q, count: 0, months: [] };
      e.count += Number(r.count) || 0;
      if (!e.months.includes(month)) e.months.push(month);
      total.set(q, e);
    }
  }
  const answered = (q) => { const slug = q.replace(/\s+/g, '-'); return names.some((n) => n === slug || n.includes(slug)); };
  return [...total.values()].filter((e) => !answered(e.query)).sort((a, b) => b.count - a.count || a.query.localeCompare(b.query));
}

function issues() {
  const r = spawnSync('gh', ['issue', 'list', '--label', 'skill-request', '--state', 'open', '--limit', '100', '--json', 'number,title,reactionGroups'], { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) return { error: (r.stderr || 'gh failed').trim().split('\n')[0] };
  const rows = JSON.parse(r.stdout || '[]').map((i) => ({
    number: i.number, title: i.title,
    votes: (i.reactionGroups || []).filter((g) => g.content === 'THUMBS_UP').reduce((a, g) => a + ((g.users && g.users.totalCount) || 0), 0),
  }));
  return { rows: rows.sort((a, b) => b.votes - a.votes || a.number - b.number) };
}

async function main() {
  const argv = process.argv.slice(2);
  const file = argv.includes('--file') ? argv[argv.indexOf('--file') + 1] : null;
  let data;
  if (file) data = JSON.parse(readFileSync(file, 'utf8'));
  else {
    try { const r = await fetch(URL_GAPS); if (!r.ok) throw new Error(`HTTP ${r.status}`); data = await r.json(); }
    catch (e) { data = { months: {}, note: `could not read ${URL_GAPS} (${e.message})` }; }
  }
  const names = readdirSync(join(root, 'skills')).filter((d) => existsSync(join(root, 'skills', d, 'SKILL.md')));
  const gaps = rank(data.months, names);
  const iss = argv.includes('--issues') ? issues() : null;
  if (argv.includes('--json')) { console.log(JSON.stringify({ gaps, issues: iss && iss.rows ? iss.rows : [], note: data.note || '' }, null, 2)); return; }
  console.log('Searches that found nothing (search_skills on the hosted server)\n');
  if (!gaps.length) console.log('  none recorded' + (data.note && !Object.keys(data.months || {}).length ? `: ${data.note}` : ''));
  for (const g of gaps.slice(0, 40)) console.log(`  ${String(g.count).padStart(4)}  ${g.query}  (${g.months.sort().join(', ')})`);
  if (iss) {
    console.log('\nOpen skill requests, by thumbs-up\n');
    if (iss.error) console.log(`  could not list issues: ${iss.error}`);
    else if (!iss.rows.length) console.log('  none open');
    else for (const i of iss.rows.slice(0, 40)) console.log(`  ${String(i.votes).padStart(4)}  #${i.number}  ${i.title}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await main();
