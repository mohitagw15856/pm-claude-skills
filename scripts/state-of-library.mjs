#!/usr/bin/env node
// Monthly "state of the library" report: what changed in one calendar month, from the
// repository's own history. Every figure is counted, not estimated, and says where it came from.
//
//   node scripts/state-of-library.mjs                 last full calendar month
//   node scripts/state-of-library.mjs --month 2026-11 a given month
//   node scripts/state-of-library.mjs --selftest
//
// Writes docs/reports/YYYY-MM.md. Needs git, and the gh CLI for pull requests and releases;
// anything gh cannot supply is shown as "not available". Stars and downloads are not included:
// they have no history in the repository, so a past month's value cannot be reconstructed.
// For today's values see docs/evidence/.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'mohitagw15856/pm-claude-skills';
const git = (args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).trim();
const gh = (args) => { try { return JSON.parse(execFileSync('gh', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })); } catch { return null; } };
const na = (v) => (v == null ? 'not available' : Number(v).toLocaleString('en-GB'));

export function monthRange(month) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error(`"${month}" is not a month like 2026-11`);
  const [y, m] = month.split('-').map(Number);
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
  return { start: `${month}-01`, end: `${next}-01`, label: new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) };
}
export function lastFullMonth(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}
const inRange = (iso, r) => typeof iso === 'string' && iso.slice(0, 10) >= r.start && iso.slice(0, 10) < r.end;

export function render(d) {
  const lines = [
    `# State of the library: ${d.label}`, '',
    `What changed in PM Skills during ${d.label}, counted from the repository's history on ${d.generated}.`, '',
    '## In numbers', '',
    '| Measure | This month | Source |', '|---|---:|---|',
    `| Skill folders at the end of the month, including retired names kept for old links | ${na(d.skillsEnd)} | \`skills/\` at the last commit of the month |`,
    `| Skills added | ${na(d.added == null ? null : d.added.length)} | git history |`,
    `| Skills removed or renamed away | ${na(d.removed == null ? null : d.removed.length)} | git history |`,
    `| Bundles at the end of the month | ${na(d.bundlesEnd)} | \`plugins/\` at the last commit of the month |`,
    `| Commits to main | ${na(d.commits)} | git history |`,
    `| Pull requests merged | ${na(d.merged == null ? null : d.merged.length)} | GitHub |`,
    `| Of those, from outside contributors | ${na(d.external == null ? null : d.external.length)} | GitHub (pull requests from forks) |`,
    `| Releases published | ${na(d.releases == null ? null : d.releases.length)} | GitHub |`,
    '',
  ];
  if (d.releases && d.releases.length) {
    lines.push('## Releases', '');
    for (const r of d.releases) lines.push(`- **${r.name || r.tag}** (${r.date}): https://github.com/${REPO}/releases/tag/${r.tag}`);
    lines.push('');
  }
  if (d.external && d.external.length) {
    lines.push('## From outside contributors', '');
    for (const p of d.external) lines.push(`- ${p.title} by [${p.login}](https://github.com/${p.login}) ([#${p.number}](https://github.com/${REPO}/pull/${p.number}))`);
    lines.push('');
  }
  if (d.added && d.added.length) {
    lines.push('## Skills added', '', d.added.map((s) => `\`${s}\``).join(', '), '');
  }
  if (d.removed && d.removed.length) lines.push('## Skills removed or renamed away', '', d.removed.map((s) => `\`${s}\``).join(', '), '');
  lines.push('## What this report does not say', '',
    '- **Use.** Stars, downloads and visits are not here, because the repository holds no history of them. Current values, with sources, are in [the evidence pack](../evidence/).',
    '- **Quality.** A count of skills added says nothing about whether they are good. Measured results are in the [uplift ledger](https://mohitagw15856.github.io/pm-claude-skills/uplift.html) and the [technical report](../papers/skill-evaluation-2026.md).',
    '');
  return lines.join('\n');
}

function skillsAt(commit) {
  if (!commit) return null;
  const out = git(['ls-tree', '-r', '--name-only', commit, '--', 'skills']);
  return new Set(out.split('\n').map((l) => l.match(/^skills\/([^/]+)\/SKILL\.md$/)).filter(Boolean).map((m) => m[1]));
}
function bundlesAt(commit) {
  if (!commit) return null;
  const out = git(['ls-tree', '-r', '--name-only', commit, '--', 'plugins']);
  return new Set(out.split('\n').map((l) => l.match(/^plugins\/([^/]+)\/\.claude-plugin\/plugin\.json$/)).filter(Boolean).map((m) => m[1])).size;
}

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };
  eq('a month becomes a half-open range', monthRange('2026-11'), { start: '2026-11-01', end: '2026-12-01', label: 'November 2026' });
  eq('December rolls into the next year', monthRange('2026-12').end, '2027-01-01');
  let threw = false; try { monthRange('2026-13'); } catch { threw = true; }
  eq('an impossible month is refused', threw, true);
  eq('the last full month, including across a year boundary', [lastFullMonth(new Date(Date.UTC(2026, 11, 3))), lastFullMonth(new Date(Date.UTC(2027, 0, 1)))], ['2026-11', '2026-12']);
  const md = render({ label: 'November 2026', generated: '2026-12-01', skillsEnd: 1414, added: ['a', 'b'], removed: [], bundlesEnd: 174, commits: 0, merged: null, external: null, releases: [{ tag: 'v1', name: 'v1: One', date: '2026-11-02' }] });
  eq('zero is shown as zero and a missing figure says so', [md.includes('| Commits to main | 0 |'), md.includes('| Pull requests merged | not available |'), md.includes('| Skills added | 2 |')], [true, true, true]);
  eq('empty sections are left out', [md.includes('## Releases'), md.includes('## From outside contributors'), md.includes('## Skills removed')], [true, false, false]);
  console.log(fails ? `state-of-library selftest: ${fails} failure(s)` : 'state-of-library selftest: 6 passed ✓');
  return fails ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest());
  const month = argv.includes('--month') ? argv[argv.indexOf('--month') + 1] : lastFullMonth();
  let r;
  try { r = monthRange(String(month)); } catch (e) { console.error(e.message); process.exit(2); }
  const branch = 'origin/main';
  const lastIn = git(['rev-list', '-1', `--before=${r.end}T00:00:00Z`, branch]) || null;
  const lastBefore = git(['rev-list', '-1', `--before=${r.start}T00:00:00Z`, branch]) || null;
  const end = skillsAt(lastIn); const start = skillsAt(lastBefore) || new Set();
  const prs = gh(['pr', 'list', '--repo', REPO, '--state', 'merged', '--limit', '5000', '--json', 'number,title,author,isCrossRepository,mergedAt']);
  const rel = gh(['api', `repos/${REPO}/releases?per_page=100`, '--paginate']);
  const merged = prs ? prs.filter((p) => inRange(p.mergedAt, r)) : null;
  const data = {
    label: r.label, generated: new Date().toISOString().slice(0, 10),
    skillsEnd: end ? end.size : null,
    added: end ? [...end].filter((s) => !start.has(s)).sort() : null,
    removed: end ? [...start].filter((s) => !end.has(s)).sort() : null,
    bundlesEnd: bundlesAt(lastIn),
    commits: lastIn ? Number(git(['rev-list', '--count', '--first-parent', `--since=${r.start}T00:00:00Z`, `--before=${r.end}T00:00:00Z`, branch])) : null,
    merged,
    external: merged ? merged.filter((p) => p.isCrossRepository && p.author && !/\[bot\]$/.test(p.author.login)).sort((a, b) => a.number - b.number).map((p) => ({ number: p.number, login: p.author.login, title: String(p.title).replace(/[\r\n|<>]+/g, ' ').slice(0, 120) })) : null,
    releases: Array.isArray(rel) ? rel.filter((x) => !x.draft && inRange(x.published_at, r)).map((x) => ({ tag: x.tag_name, name: x.name, date: x.published_at.slice(0, 10) })).sort((a, b) => a.date.localeCompare(b.date)) : null,
  };
  const dir = join(ROOT, 'docs', 'reports');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${month}.md`), render(data));
  console.log(`Wrote docs/reports/${month}.md: ${na(data.added && data.added.length)} skills added, ${na(data.merged && data.merged.length)} pull requests merged, ${na(data.releases && data.releases.length)} releases.`);
}
