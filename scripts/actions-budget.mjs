#!/usr/bin/env node
// How many GitHub Actions runs this repository starts per day, and which workflows start them.
//
// The account was once flagged after a day with more than 200 runs. This reports the daily
// count over a recent window, names the busiest workflows, and exits 1 if any day went over
// the budget, so a spike is seen before it becomes a problem.
//
//   node scripts/actions-budget.mjs                     last 7 days, budget 120 runs a day
//   node scripts/actions-budget.mjs --days 14 --budget 100
//   node scripts/actions-budget.mjs --json
//   node scripts/actions-budget.mjs --selftest
//
// Read-only. Needs the gh CLI signed in. It starts no runs of its own and is not run in CI.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = 'mohitagw15856/pm-claude-skills';

// Count runs by UTC day and by workflow. Pure, so it can be tested without the network.
export function summarise(runs, budget) {
  const byDay = new Map(); const byWorkflow = new Map(); const byEvent = new Map();
  for (const r of runs) {
    const day = String(r.created_at || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    byDay.set(day, (byDay.get(day) || 0) + 1);
    const name = String(r.name || 'unnamed');
    byWorkflow.set(name, (byWorkflow.get(name) || 0) + 1);
    const ev = String(r.event || 'unknown');
    byEvent.set(ev, (byEvent.get(ev) || 0) + 1);
  }
  const sorted = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, count]) => ({ name, count }));
  const days = [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([day, count]) => ({ day, count, over: count > budget }));
  const total = days.reduce((n, d) => n + d.count, 0);
  return { total, budget, days, peak: days.reduce((best, d) => (!best || d.count > best.count ? d : best), null), over: days.filter((d) => d.over), workflows: sorted(byWorkflow), events: sorted(byEvent) };
}

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };
  const run = (created_at, name, event = 'push') => ({ created_at, name, event });
  const s = summarise([run('2026-11-01T01:00:00Z', 'A'), run('2026-11-01T23:59:59Z', 'B'), run('2026-11-01T12:00:00Z', 'A', 'schedule'), run('2026-11-02T00:00:00Z', 'A'), run('bad', 'A'), {}], 2);
  eq('runs are counted by UTC day, and a day over budget is marked', s.days, [{ day: '2026-11-01', count: 3, over: true }, { day: '2026-11-02', count: 1, over: false }]);
  eq('the peak day and the total', [s.peak.day, s.total, s.over.length], ['2026-11-01', 4, 1]);
  eq('workflows are ranked by count', s.workflows, [{ name: 'A', count: 3 }, { name: 'B', count: 1 }]);
  eq('triggers are ranked by count', s.events, [{ name: 'push', count: 3 }, { name: 'schedule', count: 1 }]);
  eq('no runs gives an empty report, not an error', [summarise([], 10).total, summarise([], 10).peak], [0, null]);
  console.log(fails ? `actions-budget selftest: ${fails} failure(s)` : 'actions-budget selftest: 5 passed ✓');
  return fails ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest());
  const num = (flag, def) => { const i = argv.indexOf(flag); const v = i >= 0 ? Number(argv[i + 1]) : def; if (!Number.isInteger(v) || v < 1) { console.error(`${flag} must be a whole number above 0`); process.exit(2); } return v; };
  const days = num('--days', 7); const budget = num('--budget', 120);
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  let runs;
  try {
    const out = execFileSync('gh', ['api', '--paginate', `repos/${REPO}/actions/runs?per_page=100&created=%3E%3D${since}`, '--jq', '.workflow_runs[] | {created_at, name, event}'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
    runs = out.split('\n').filter(Boolean).map((l) => JSON.parse(l));
  } catch (e) { console.error(`Could not read the runs from GitHub: ${String(e.stderr || e.message).trim().split('\n')[0]}`); process.exit(2); }
  const s = summarise(runs, budget);
  if (argv.includes('--json')) { console.log(JSON.stringify(s, null, 2)); process.exit(s.over.length ? 1 : 0); }
  console.log(`Actions runs since ${since} (UTC days): ${s.total} in total, budget ${budget} a day\n`);
  for (const d of s.days) console.log(`  ${d.day}  ${String(d.count).padStart(4)}  ${'█'.repeat(Math.ceil(d.count / 5))}${d.over ? '  over budget' : ''}`);
  console.log('\nBusiest workflows:');
  for (const w of s.workflows.slice(0, 12)) console.log(`  ${String(w.count).padStart(4)}  ${w.name}`);
  console.log('\nBy trigger:');
  for (const e of s.events) console.log(`  ${String(e.count).padStart(4)}  ${e.name}`);
  if (s.over.length) { console.log(`\n${s.over.length} day(s) over the budget of ${budget}. Look at the busiest workflows above before the next batch of pull requests.`); process.exit(1); }
  console.log(`\nEvery day is within the budget. Peak: ${s.peak ? `${s.peak.count} on ${s.peak.day}` : 'no runs'}.`);
}
