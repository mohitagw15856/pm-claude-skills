#!/usr/bin/env node
// The "prove it, shrink it" batch (docs/TWENTY.md): the new measurements are up to date and pass
// their own tests, the month-end checks find every planted mistake, the README stayed short,
// and the documents say what is true. One test covers the batch.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [
  ['prove-more.mjs', '--selftest'], ['prove-more.mjs', '--check'],
  ['listing-census.mjs', '--selftest'], ['listing-census.mjs', '--check'],
  ['workflow-health.mjs', '--selftest'], ['close-check.mjs', '--selftest'], ['check-listing.mjs', '--selftest'],
];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, 'scripts', script), ...args], { cwd: root, stdio: 'pipe', timeout: 180000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stderr || e.stdout || e.message).trim().split('\n').slice(0, 6).join('\n')}`); }
}
const wrong = [];
const expect = (what, ok) => { if (!ok) wrong.push(what); };
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
const json = (...p) => JSON.parse(read(...p));
{
  // The ledger.
  const ledger = read('docs', 'TWENTY.md');
  const STATUS = ['Built, waits for people', 'Built, not yet run', 'Built', 'Partly', 'Already in place', 'Not built'];
  const rows = [...ledger.matchAll(new RegExp(`^\\| \\d+ \\| [^|]+ \\| (${STATUS.join('|')}) \\|`, 'gm'))].map((m) => m[1]);
  expect(`the ledger has a row for each of the twenty (now ${rows.length})`, rows.length === 20);
  for (const s of STATUS) { const n = rows.filter((r) => r === s).length; expect(`the ledger's count of "${s}" matches its rows (${n})`, new RegExp(`^\\| ${s} \\| ${n} \\|$`, 'm').test(ledger)); }
  expect('the ledger says no model was called and no skill was changed', /No model was called/.test(ledger) && /No skill was added, changed or removed/.test(ledger));
  expect('every local link in the ledger resolves', [...ledger.matchAll(/\]\((?!http)([^)#]+)/g)].every((m) => existsSync(join(root, 'docs', m[1]))));

  // The measurements say what they are.
  const ab = json('evals', 'routing', 'abstain-results.json'), tw = json('evals', 'routing', 'two-skill-results.json'), lad = json('data', 'proven-ladder.json').ladder;
  expect('the abstention set holds forty requests and none names an expected skill', ab.cases === 40 && json('evals', 'routing', 'abstain.json').cases.every((c) => c.prompt && !c.expected));
  expect('every two-skill request names two different skills that exist', tw.cases === 30 && json('evals', 'routing', 'two-skill.json').cases.every((c) => c.expected.length === 2 && c.expected[0] !== c.expected[1] && c.expected.every((s) => existsSync(join(root, 'skills', s, 'SKILL.md')))));
  expect('the abstention and two-skill pages say who wrote the requests', /written for this test by the maintainers' assistant/.test(read('docs', 'ABSTAIN.md')) && /written by the maintainers' assistant/.test(read('docs', 'TWO-SKILL.md')));
  expect('the proven ladder never grows as the evidence gets stronger than a test case', lad.length === 6 && lad[1].count <= lad[0].count && lad[5].count <= lad[4].count && lad[4].count <= lad[1].count);
  expect('the README quotes the ladder as measured', read('README.md').includes(`${lad[1].count.toLocaleString('en-GB')} of the ${lad[0].count.toLocaleString('en-GB')} live ones`) && /Measured, not claimed/.test(read('README.md')));

  // The sealed set stays sealed.
  const sealedLog = existsSync(join(root, 'evals', 'routing', 'sealed-log.json')) ? read('evals', 'routing', 'sealed-log.json') : '{"runs":[]}';
  expect('the sealed log holds results and never a request', !/"prompt"/.test(sealedLog) && JSON.parse(sealedLog).runs.every((r) => /^[0-9a-f]{64}$/.test(r.sha256)));
  let refused = false;
  try { execFileSync(process.execPath, [join(root, 'scripts', 'prove-more.mjs'), 'sealed', join(root, 'evals', 'routing', 'en.json')], { cwd: root, stdio: 'pipe' }); } catch { refused = true; }
  expect('the sealed scorer refuses a file inside the repository', refused);

  // The census names nobody against a finding.
  const census = json('data', 'listing-census.json');
  expect('the census lists repositories and commits, and findings only as totals', census.repositories.length === census.totals.read && census.repositories.every((r) => Object.keys(r).sort().join() === 'commit,repo' && /^[0-9a-f]{40}$/.test(r.commit)));
  expect('the census page says nobody checked the matches by hand', /nobody checked them by hand/.test(read('docs', 'reports', 'listing-census.md')));
  expect('the standard has a row for every key the script prints', await import(join(root, 'scripts', 'check-listing.mjs')).then((m) => Object.keys(m.RULES).every((k) => read('docs', 'LISTING-STANDARD.md').includes(`\`${k}\``))));

  // The month-end checks find every planted mistake.
  const close = (...a) => JSON.parse(execFileSync(process.execPath, [join(root, 'scripts', 'close-check.mjs'), ...a, '--json'], { cwd: root, encoding: 'utf8' })).map((f) => f.kind);
  const fx = (f) => join('tests', 'fixtures', 'close', f);
  expect('balance finds the swapped digits', close('balance', fx('trial-balance.csv')).includes('out-of-balance'));
  expect('journal finds the unbalanced, one-sided and late entries', ['entry-out-of-balance', 'one-sided', 'outside-period'].every((k) => close('journal', fx('journal.csv'), '--period', '2027-01').includes(k)));
  expect('reconcile finds the late, missing and unknown items', ['timing', 'not-in-bank', 'not-in-ledger'].every((k) => close('reconcile', fx('ledger.csv'), fx('bank.csv')).includes(k)));
  expect('rollforward finds both accounts', ['does-not-roll', 'missing-from-closing'].every((k) => close('rollforward', fx('opening.csv'), fx('movements.csv'), fx('closing.csv')).includes(k)));
  expect('duplicates finds all three kinds', ['same-number', 'number-written-two-ways', 'same-day-same-amount'].every((k) => close('duplicates', fx('invoices.csv')).includes(k)));
  expect('foots finds the wrong total', close('foots', fx('report.md')).includes('does-not-foot'));
  expect('the close page says it states no rule and has seen no real month-end', /None states an accounting rule/.test(read('docs', 'CLOSE-CHECK.md')) && /Nobody has yet run it on a real month-end/.test(read('docs', 'CLOSE-CHECK.md')));

  // The usage log: off by default, name only, nothing else.
  const U = await import(join(root, 'bin', 'usage.mjs'));
  const dir = mkdtempSync(join(tmpdir(), 'usage-test-')); const file = join(dir, 'u.jsonl');
  try {
    expect('the log is off unless switched on', U.record('prd-template', { env: { PM_SKILLS_USAGE_FILE: file } }) === false && !existsSync(file));
    const on = { PM_SKILLS_USAGE_FILE: file, PM_SKILLS_USAGE_LOG: '1' };
    U.record(U.skillFromEvent('{"tool_name":"Skill","tool_input":{"skill":"pm-writers:notes-humanizer","args":"my private request"}}'), { env: on, now: new Date('2027-01-02T03:04:05Z') });
    U.record(U.skillFromEvent('{"tool_name":"Bash","tool_input":{"command":"ls"}}'), { env: on });
    U.record('../../etc/passwd', { env: on });
    const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
    expect('one line is written: the time and the skill name, and nothing of the request', text === '{"ts":"2027-01-02T03:04:05.000Z","skill":"notes-humanizer"}\n');
    const sum = U.summarise(U.parse(text + 'not json\n{"ts":"2027-01-03T00:00:00Z","skill":"notes-humanizer"}\n'));
    expect('a damaged line is skipped and uses are counted', sum.uses === 2 && sum.skills[0].last.startsWith('2027-01-03'));
    expect('what may be shared has counts and no times', JSON.stringify(U.shareable(sum)) === '{"spec":"pm-skills-usage/1","note":"Counts only. No times, requests or outputs.","skills":{"notes-humanizer":2}}');
    expect('unused lists what the log never saw', U.unused(['a-skill', 'notes-humanizer'], U.parse(text)).join() === 'a-skill');
  } finally { rmSync(dir, { recursive: true, force: true }); }
  expect('the usage code has no network call in it', !/fetch\(|https?:\/\/|node:https?|node:net/.test(read('bin', 'usage.mjs')));

  // Shrink: the README stayed short and the root did not grow back.
  const readme = read('README.md');
  expect(`the README is under 150 lines (now ${readme.split('\n').length - 1})`, readme.split('\n').length - 1 < 150);
  expect('the README points to the tour, and the tour to the README', /docs\/TOUR\.md/.test(readme) && /\.\.\/README\.md/.test(read('docs', 'TOUR.md')));
  const top = new Set(execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean).map((f) => f.split('/')[0]));
  expect(`the top level has at most 114 tracked entries (now ${top.size})`, top.size <= 114);
  expect('the moved files are where the tidy page says', ['docs/BRAIN.md', 'docs/CHEATSHEET.md', 'docs/TIERS.md', 'docs/WORKFLOWS.md', 'integrations/box/README.md', 'examples/standalone', 'docs/growth'].every((f) => existsSync(join(root, f))) && !existsSync(join(root, 'BRAIN.md')));
  expect('v100 is a notice and says nothing has been removed yet', /No new skill, bundle, page, surface or mascot feature/.test(read('docs', 'V100.md')) && /Nothing has been removed yet/.test(read('docs', 'V100.md')));
  expect('the diary and the rating rounds are empty and say so', /Status: not started/.test(read('docs', 'diary', 'README.md')) && /\*\*None\.\*\* No round has been run/.test(read('docs', 'RATING-ROUNDS.md')));
  expect('the weekly digest no longer needs the untracked file', /fromSkillFiles\(loadSkills\(root\)\)/.test(read('scripts', 'build-ledger.mjs')) && /node web\/build-skills\.mjs/.test(read('.github', 'workflows', 'morning-show.yml')));
}
if (failed.length || wrong.length) {
  for (const f of failed) console.error(`✗ ${f}\n`);
  for (const w of wrong) console.error(`✗ ${w}`);
  process.exit(1);
}
console.log(`The twenty: ${RUNS.length} selftests and freshness checks pass, the planted mistakes are found, and the documents match what was built. ✓`);
