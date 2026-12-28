#!/usr/bin/env node
// Land several contributors' pull requests as one change, so the generated files are rebuilt once.
//
//   node scripts/land-prs.mjs 616 617              merge both into a new branch, rebuild, and stop before the commit
//   node scripts/land-prs.mjs 616 617 --dry-run    print the plan and change nothing
//   node scripts/land-prs.mjs --selftest
//
// Why: two requests that each add a skill both edit the same count lines (DISAMBIGUATION.md,
// conformance/badge.json, evals/coverage-baseline.json), so the second always conflicts, and a
// fork's branch rarely carries the regenerated catalogue. Those files are written by scripts, so
// a conflict in one is settled by taking either side and regenerating. Anything else that
// conflicts is a real conflict and stops the run for a person.
//
// It leaves the result staged and prints the credit lines for the commit message. It does not
// commit, push or merge: the maintainer reads the diff first.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// Files a script writes. A conflict here is settled by regeneration, never by hand.
export const GENERATED = [/^DISAMBIGUATION\.md$/, /^SKILLS\.md$/, /^PACKS\.md$/, /^CHEATSHEET\.md$/, /^conformance\/badge\.json$/, /^evals\/coverage-baseline\.json$/, /^evals\/routing\/.*results\.json$/, /^data\/(?:library-facts|skills-index\.min|model-guidance)\.json$/, /^docs\/(?:LIBRARY-FACTS|ROUTING|ROUTING-500|MODEL-GUIDANCE|RETIREMENT-CANDIDATES)\.md$/, /^exports\//, /^web\//, /^starters\//, /^python\/pm_skills\/skills\.json$/, /^docs\/readme-assets\//, /^integrations\/jev\/index\.json$/, /^site\/tech-tree\/data\.json$/];
export const isGenerated = (f) => GENERATED.some((rx) => rx.test(f));
export const AFTER = ['scripts/regen.mjs', 'scripts/sync-counts.mjs', 'scripts/check-eval-coverage.mjs', 'scripts/build-starters.mjs'];
export const credit = (login, id) => `Co-authored-by: ${login} <${id}+${login}@users.noreply.github.com>`;
// evals/cases.json is hand-edited by every contributor, each appending cases. Keep both sides' additions.
export function unionCases(ours, theirs) { const seen = new Set(ours.cases.map((c) => JSON.stringify(c))); return { ...ours, cases: [...ours.cases, ...theirs.cases.filter((c) => !seen.has(JSON.stringify(c)))] }; }
export function plan(prs, branch) { return [`git checkout -b ${branch}`, ...prs.flatMap((n) => [`git fetch origin pull/${n}/head:land-${n}`, `git merge --no-edit land-${n}   (generated files in conflict: take theirs, regenerate later)`]), ...AFTER.map((s) => `node ${s}`), 'git add -A', 'npm run check   (run it yourself, then commit with the credit lines)']; }

const sh = (cmd, args, o = {}) => execFileSync(cmd, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, ...o });
function selftest() {
  const t = []; const ok = (n, c) => t.push([n, !!c]);
  ok('count files and built pages are generated', ['DISAMBIGUATION.md', 'conformance/badge.json', 'evals/coverage-baseline.json', 'web/index.html', 'exports/cursor/README.md'].every(isGenerated));
  ok('a skill and the eval cases are not', !isGenerated('skills/x/SKILL.md') && !isGenerated('evals/cases.json') && !isGenerated('README.md'));
  ok('a credit line uses the no-reply address', credit('ada', 42) === 'Co-authored-by: ada <42+ada@users.noreply.github.com>');
  ok('cases from both sides are kept once', unionCases({ cases: [{ skill: 'a', input: '1' }] }, { cases: [{ skill: 'a', input: '1' }, { skill: 'b', input: '2' }] }).cases.length === 2);
  ok('the plan fetches and merges each request, then regenerates once', (() => { const p = plan([1, 2], 'b'); return p.filter((l) => /git merge/.test(l)).length === 2 && p.filter((l) => /regen\.mjs/.test(l)).length === 1 && !p.some((l) => /git (?:commit|push)/.test(l)); })());
  const bad = t.filter((x) => !x[1]); for (const [n, p] of t) console.log(`${p ? '✓' : '✗'} ${n}`); console.log(`${t.length - bad.length} of ${t.length} cases pass.`); return bad.length === 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2); if (a.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const prs = a.filter((x) => /^\d+$/.test(x)).map(Number); const bi = a.indexOf('--branch'); const branch = bi > -1 ? a[bi + 1] : `community/land-${prs.join('-')}`;
  if (!prs.length) { console.error('Usage: node scripts/land-prs.mjs <pr> [<pr> …] [--branch name] [--dry-run]'); process.exit(2); }
  if (a.includes('--dry-run')) { console.log(plan(prs, branch).map((l) => '  ' + l).join('\n')); process.exit(0); }
  if (sh('git', ['status', '--porcelain']).trim()) { console.error('The working tree has changes. Commit or stash them first.'); process.exit(1); }
  sh('git', ['checkout', '-q', '-b', branch]); const credits = [];
  for (const n of prs) {
    sh('git', ['fetch', '-q', 'origin', `pull/${n}/head:land-${n}`]);
    try { sh('git', ['merge', '-q', '--no-edit', `land-${n}`]); }
    catch {
      const conflicted = sh('git', ['diff', '--name-only', '--diff-filter=U']).trim().split('\n').filter(Boolean); const real = [];
      for (const f of conflicted) {
        if (isGenerated(f)) { sh('git', ['checkout', '--theirs', '--', f]); sh('git', ['add', '--', f]); }
        else if (f === 'evals/cases.json') { const ours = JSON.parse(sh('git', ['show', `:2:${f}`])), theirs = JSON.parse(sh('git', ['show', `:3:${f}`])); writeFileSync(join(root, f), JSON.stringify(unionCases(ours, theirs), null, 2) + '\n'); sh('git', ['add', '--', f]); }
        else real.push(f);
      }
      if (real.length) { console.error(`#${n} conflicts in files a person must settle:\n${real.map((f) => '  ' + f).join('\n')}\nSettle them, run "git commit", then run the steps below by hand:\n${AFTER.map((s) => '  node ' + s).join('\n')}`); process.exit(1); }
      sh('git', ['commit', '-q', '--no-edit']);
    }
    try { const who = JSON.parse(sh('gh', ['pr', 'view', String(n), '--json', 'author'])).author.login; const id = sh('gh', ['api', `users/${who}`, '--jq', '.id']).trim(); credits.push(credit(who, id)); } catch { credits.push(`(could not read the author of #${n}: add the credit line by hand)`); }
    console.log(`Merged #${n}.`);
  }
  for (const s of AFTER) { try { sh(process.execPath, [join(root, s)], { stdio: ['ignore', 'pipe', 'pipe'] }); console.log(`Ran ${s}.`); } catch (e) { console.error(`${s} failed:\n${String(e.stderr || e.stdout || e.message).split('\n').slice(-8).join('\n')}`); process.exit(1); } }
  sh('git', ['add', '-A']);
  console.log(`\nStaged on ${branch}. Next: npm run check, read the diff, then commit with these lines at the end of the message:\n\n${[...new Set(credits)].join('\n')}\n\nThank each contributor on their own request and say which pull request carried their work.`);
}
