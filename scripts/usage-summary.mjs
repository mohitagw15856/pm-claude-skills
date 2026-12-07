#!/usr/bin/env node
// Which skills people run, from the opt-in usage counter (docs/TELEMETRY.md). Only people
// who set PM_SKILLS_TELEMETRY=1 are counted, and only the skill name is ever sent, so this
// shows which skills are used, not how many people use the library.
//
//   node scripts/usage-summary.mjs            print the most-run skills
//   node scripts/usage-summary.mjs --write    also write web/usage.json for the site and sponsor reports
//   node scripts/usage-summary.mjs --from f   read a saved /stats/skills response instead of the network
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const URL_STATS = 'https://pm-skills-mcp.pm-claude-skills.workers.dev/stats/skills';

// Keep only well-formed rows, most-run first, with each skill's share of all counted runs.
export function summarise(stats, limit = 20) {
  const rows = (stats && Array.isArray(stats.skills) ? stats.skills : [])
    .filter((r) => r && /^[a-z0-9][a-z0-9-]{1,63}$/.test(String(r.skill)) && Number.isFinite(+r.count) && +r.count > 0)
    .map((r) => ({ skill: r.skill, count: +r.count }))
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill));
  const total = Number.isFinite(+stats?.total) && +stats.total > 0 ? +stats.total : rows.reduce((n, r) => n + r.count, 0);
  return { total, skills: rows.slice(0, limit).map((r) => ({ ...r, share: total ? Math.round((r.count / total) * 1000) / 10 : 0 })) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const from = argv.includes('--from') ? argv[argv.indexOf('--from') + 1] : null;
  let stats;
  try {
    stats = from ? JSON.parse(readFileSync(from, 'utf8')) : await (await fetch(URL_STATS, { signal: AbortSignal.timeout(10000) })).json();
  } catch (e) { console.error(`Could not read the usage counter: ${e.message}`); process.exit(1); }
  const s = summarise(stats);
  if (!s.skills.length) console.log('No opt-in usage has been recorded yet.');
  else {
    console.log(`Opt-in runs counted: ${s.total}\n`);
    for (const r of s.skills) console.log(`${String(r.count).padStart(6)}  ${String(r.share).padStart(5)}%  ${r.skill}`);
  }
  if (argv.includes('--write')) {
    const out = { asOf: new Date().toISOString().slice(0, 10), note: 'Opt-in usage pings only (PM_SKILLS_TELEMETRY=1): skill names and counts, never content. This shows which skills are run, not how many people use the library.', ...s };
    writeFileSync(join(root, 'web', 'usage.json'), JSON.stringify(out, null, 2) + '\n');
    console.log('\nWrote web/usage.json');
  }
}
