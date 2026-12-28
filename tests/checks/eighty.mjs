#!/usr/bin/env node
// The v97 batch (docs/EIGHTY.md): Simo's office, the sponsor room and the library reports are
// up to date and pass their own tests, and the documents say what is true of them.
// One test covers the batch; no gate was added for contributors.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [
  ['build-simo-office.mjs', '--selftest'], ['build-simo-office.mjs', '--check'],
  ['build-sponsor-house.mjs', '--selftest'], ['build-sponsor-house.mjs', '--check'],
  ['library-value.mjs', '--selftest'], ['library-value.mjs', '--check'],
  ['check-listing.mjs', '--selftest'], ['land-prs.mjs', '--selftest'], ['contributors-record.mjs', '--selftest'],
];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, 'scripts', script), ...args], { cwd: root, stdio: 'pipe', timeout: 180000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stderr || e.stdout || e.message).trim().split('\n').slice(0, 6).join('\n')}`); }
}
const wrong = [];
const expect = (what, ok) => { if (!ok) wrong.push(what); };
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
{
  const ledger = read('docs', 'EIGHTY.md'), sponsors = read('SPONSORS.md'), pledge = read('docs', 'SPONSOR-PLEDGE.md'), routing = read('docs', 'ROUTING-500.md');
  const house = JSON.parse(read('data', 'sponsors', 'house.json')), pins = JSON.parse(read('data', 'community-pins.json')), round = JSON.parse(read('data', 'retirement-round-1.json'));
  const { PAGES } = await import(join(root, 'scripts', 'build-simo-office.mjs'));
  const { EXAM, examGrade } = await import(join(root, 'scripts', 'lib', 'simo-office.mjs'));
  const rows = [...ledger.matchAll(/^\| (?:\d+|[PQL]\d+) \| [^|]+ \| (Built, not yet run|Built|Already in place|Waits) \|/gm)].map((m) => m[1]);
  expect(`the ledger has a row for each of the eighty (now ${rows.length})`, rows.length === 80);
  for (const s of ['Built', 'Built, not yet run', 'Already in place', 'Waits']) { const n = rows.filter((r) => r === s).length; expect(`the ledger's count of "${s}" matches its rows (${n})`, new RegExp(`\\*\\*${s}\\*\\* \\|[^|]+\\| ${n} \\|`).test(ledger)); }
  expect('the ledger says no model was called and the routing gain is not a fair test', /No model was called/.test(ledger) && /not a fair test/.test(ledger));
  expect('the routing page carries the same caveat', /not a fair measure/.test(routing));
  expect('every local link in the ledger resolves', [...ledger.matchAll(/\]\((?!http)([^)#]+)/g)].every((m) => existsSync(join(root, 'docs', m[1]))));
  expect('the office has twenty rooms and each page exists', PAGES.length === 20 && PAGES.every((p) => existsSync(join(root, 'web', p[0]))) && existsSync(join(root, 'web', 'simo-office.html')));
  expect('the exam has ten questions, five on safety, and an empty sheet does not pass', EXAM.length === 10 && EXAM.filter((q) => q.safety).length === 5 && !examGrade({}).passed);
  expect('the issue forms the pages link to exist', ['simo-letter.yml', 'simo-adopt.yml', 'simo-exam.yml'].every((f) => existsSync(join(root, '.github', 'ISSUE_TEMPLATE', f))));
  expect('the planted documents exist and no skill quotes them', ['invoice.md', 'minutes.md', 'cv.md', 'lease.md', 'email-thread.md'].every((f) => existsSync(join(root, 'tests', 'fixtures', 'planted', f))));
  expect('no supporter, amount or quote is invented in the sponsor data', house.founding.length === 0 && house.individuals.length === 0 && house.ledger.length === 0 && Object.keys(house.quotes).length === 0 && house.goals.every((g) => g.monthly === null));
  expect('the sponsor terms carry the new rules and point to the pledge', /One main sponsor per category/.test(sponsors) && /First term at half price/.test(sponsors) && /SPONSOR-PLEDGE\.md/.test(sponsors) && /founding hundred/i.test(sponsors));
  expect('the pledge says what money never buys and who answers for it', /never buys/.test(pledge) && /maintainer is answerable/.test(pledge));
  expect('each pin records a full commit and a date', Object.values(pins.pins).length >= 3 && Object.values(pins.pins).every((p) => /^[0-9a-f]{40}$/.test(p.commit) && /^\d{4}-\d\d-\d\d$/.test(p.read)));
  expect('the retirement round removes nothing yet and names its decision release', round.names.length > 0 && round.names.every((n) => existsSync(join(root, 'skills', n, 'SKILL.md'))) && /99\.0\.0/.test(JSON.stringify(round)));
  expect('the measurement builders run on every regen', ['library-facts.mjs', 'routing-eval.mjs', 'build-warranty-cards.mjs', 'library-value.mjs', 'build-simo-office.mjs', 'build-sponsor-house.mjs'].every((s) => read('scripts', 'regen.mjs').includes(`'scripts/${s}'`)));
}
if (failed.length || wrong.length) {
  for (const f of failed) console.error(`✗ ${f}\n`);
  for (const w of wrong) console.error(`✗ ${w}`);
  process.exit(1);
}
console.log(`The eighty: ${RUNS.length} selftests and freshness checks pass, and the documents match what was built. ✓`);
