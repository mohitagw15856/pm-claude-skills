#!/usr/bin/env node
// Which scheduled workflows are failing quietly.
//
// A scheduled workflow that fails sends no pull request red and blocks nothing, so it can
// stay broken for weeks: the weekly digest failed four Mondays running before anyone looked.
// This lists every workflow whose last two scheduled runs both failed.
//
//   node scripts/workflow-health.mjs                 last 30 days
//   node scripts/workflow-health.mjs --days 60
//   node scripts/workflow-health.mjs --open-issue    also open one issue, unless one is already open
//   node scripts/workflow-health.mjs --json
//   node scripts/workflow-health.mjs --selftest
//
// Read-only unless --open-issue is given. Needs the gh CLI signed in (or GH_TOKEN in Actions).
// Exit code 1 means at least one scheduled workflow is failing.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = 'mohitagw15856/pm-claude-skills';
export const TITLE = 'Scheduled workflows are failing';

// Runs in any order; a workflow is failing when its newest `streak` finished runs all failed.
export function failing(runs, streak = 2) {
  const by = new Map();
  for (const r of runs) {
    if (!r || !r.name || !r.conclusion) continue;            // still running, or malformed
    if (r.conclusion === 'cancelled' || r.conclusion === 'skipped') continue;
    (by.get(r.name) || by.set(r.name, []).get(r.name)).push(r);
  }
  const out = [];
  for (const [name, list] of by) {
    list.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    const recent = list.slice(0, streak);
    if (recent.length < streak || !recent.every((r) => r.conclusion === 'failure')) continue;
    let n = 0; while (n < list.length && list[n].conclusion === 'failure') n++;
    out.push({ name, failures_in_a_row: n, since: list[n - 1].created_at.slice(0, 10), last: list[0].created_at.slice(0, 10), url: list[0].html_url || '' });
  }
  return out.sort((a, b) => b.failures_in_a_row - a.failures_in_a_row || a.name.localeCompare(b.name));
}
export function body(list, days) {
  return [`These scheduled workflows failed on their last two runs or more (looked back ${days} days). A scheduled failure blocks nothing, so it is easy to miss.`, '',
    '| Workflow | Failures in a row | Failing since | Last run |', '|---|---:|---|---|',
    ...list.map((w) => `| ${w.name} | ${w.failures_in_a_row} | ${w.since} | ${w.url ? `[${w.last}](${w.url})` : w.last} |`), '',
    'Found by `node scripts/workflow-health.mjs`. Close this issue when they pass; the weekly check opens a new one only if none is open.'].join('\n');
}

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  FAIL ${label}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`); } };
  const r = (name, created_at, conclusion) => ({ name, created_at, conclusion, html_url: `u/${created_at}` });
  const runs = [
    r('digest', '2026-12-07T07:00:00Z', 'failure'), r('digest', '2026-12-14T07:00:00Z', 'failure'), r('digest', '2026-12-21T07:00:00Z', 'failure'), r('digest', '2026-11-30T07:00:00Z', 'success'),
    r('flaky', '2026-12-20T07:00:00Z', 'failure'), r('flaky', '2026-12-21T07:00:00Z', 'success'),
    r('once', '2026-12-21T07:00:00Z', 'failure'),
    r('recovering', '2026-12-19T07:00:00Z', 'failure'), r('recovering', '2026-12-20T07:00:00Z', 'failure'), r('recovering', '2026-12-21T07:00:00Z', null),
    r('stopped', '2026-12-20T07:00:00Z', 'success'), r('stopped', '2026-12-21T07:00:00Z', 'cancelled'),
  ];
  const f = failing(runs);
  eq('three failures in a row are reported with the first failing day', f.find((w) => w.name === 'digest'), { name: 'digest', failures_in_a_row: 3, since: '2026-12-07', last: '2026-12-21', url: 'u/2026-12-21T07:00:00Z' });
  eq('a failure followed by a pass is not failing', f.some((w) => w.name === 'flaky'), false);
  eq('one failure alone is not enough', f.some((w) => w.name === 'once'), false);
  eq('a run still in progress is ignored, so two finished failures count', f.some((w) => w.name === 'recovering'), true);
  eq('a cancelled run does not count as a failure', f.some((w) => w.name === 'stopped'), false);
  eq('the longest streak is listed first', f.map((w) => w.name), ['digest', 'recovering']);
  eq('the issue body names each workflow', body(f, 30).includes('| digest | 3 | 2026-12-07 |'), true);
  console.log(fails ? `workflow-health selftest: ${fails} failed` : 'workflow-health selftest: 7/7 passed');
  return fails ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest());
  const i = argv.indexOf('--days'); const days = i >= 0 && Number.isInteger(Number(argv[i + 1])) && Number(argv[i + 1]) > 0 ? Number(argv[i + 1]) : 30;
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  let runs;
  try {
    const out = execFileSync('gh', ['api', '--paginate', `repos/${REPO}/actions/runs?per_page=100&event=schedule&created=%3E%3D${since}`, '--jq', '.workflow_runs[] | {name, created_at, conclusion, html_url}'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
    runs = out.split('\n').filter(Boolean).map((l) => JSON.parse(l));
  } catch (e) { console.error(`Could not read the runs from GitHub: ${String(e.stderr || e.message).trim().split('\n')[0]}`); process.exit(2); }
  const list = failing(runs);
  if (argv.includes('--json')) { console.log(JSON.stringify(list, null, 2)); process.exit(list.length ? 1 : 0); }
  if (!list.length) { console.log(`No scheduled workflow has failed twice running (${runs.length} scheduled runs since ${since}).`); process.exit(0); }
  console.log(`${list.length} scheduled workflow(s) failing (${runs.length} scheduled runs since ${since}):\n`);
  for (const w of list) console.log(`  ${String(w.failures_in_a_row).padStart(3)} in a row since ${w.since}  ${w.name}`);
  if (argv.includes('--open-issue')) {
    try {
      const open = execFileSync('gh', ['issue', 'list', '--repo', REPO, '--state', 'open', '--search', `"${TITLE}" in:title`, '--json', 'number', '--jq', 'length'], { encoding: 'utf8' }).trim();
      if (open === '0') { execFileSync('gh', ['issue', 'create', '--repo', REPO, '--title', TITLE, '--body', body(list, days)], { stdio: 'inherit' }); }
      else console.log('\nAn issue is already open; none was added.');
    } catch (e) { console.error(`Could not open the issue: ${String(e.stderr || e.message).trim().split('\n')[0]}`); }
  }
  process.exit(1);
}
