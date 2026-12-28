#!/usr/bin/env node
// The v93 "sharp tools" (docs/SHARP-TOOLS.md). Each has its own selftest and, where
// it writes a file, a --check that the file is up to date. This runs them all and
// then asserts that the mistakes planted in the sample papers are still found, so
// one test covers the release and no gate was added for contributors.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../../scripts/lib/law-checks.mjs';
import { beforeAfter } from '../../scripts/export-standalone.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [
  ['law-check.mjs', '--selftest'],
  ['build-law-checker-page.mjs', '--selftest'], ['build-law-checker-page.mjs', '--check'],
  ['matter-memory.mjs', '--selftest'], ['run-matter.mjs', '--selftest'], ['check-receipts.mjs', '--selftest'],
  ['sign-output.mjs', '--selftest'],
  ['matter-map.mjs', '--selftest'], ['matter-map.mjs', '--check'],
  ['matter-replay.mjs', '--selftest'], ['matter-mcp.mjs', '--selftest'],
  ['inbox-serve.mjs', '--selftest'], ['approval-cards.mjs', '--selftest'], ['build-supervisor-board.mjs', '--selftest'],
  ['disagree.mjs', '--selftest'], ['wechat-summary.mjs', '--selftest'], ['house-style.mjs', '--selftest'],
  ['negotiate.mjs', '--selftest'],
  ['drift-alarm.mjs', '--selftest'], ['drift-alarm.mjs', '--check'],
  ['law-reviewers.mjs', '--selftest'], ['law-reviewers.mjs', '--check'],
  ['build-warranty-cards.mjs', '--selftest'], ['build-warranty-cards.mjs', '--check'],
  ['beijing-models.mjs', '--selftest'], ['beijing-models.mjs', '--check'],
  ['export-standalone.mjs', '--selftest'], ['offline-kit.mjs', '--selftest'],
  ['build-dictation-page.mjs', '--check'],
  ['build-advice-styles.mjs', '--selftest'], ['build-advice-styles.mjs', '--check'],
];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, 'scripts', script), ...args], { cwd: root, stdio: 'pipe', timeout: 120000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stderr || e.stdout || e.message).trim().split('\n').slice(0, 6).join('\n')}`); }
}

// The planted mistakes, as each sample matter's README promises.
const paper = (...p) => readFileSync(join(root, 'examples', 'matters', ...p), 'utf8');
const planted = [];
const expect = (what, ok) => { if (!ok) planted.push(what); };
{
  const memo = paper('selwa-corridor', '02-head-office-instruction-zh.md'), sub = paper('selwa-corridor', '03-subcontract-chain.md');
  const am = L.checkAmounts(memo);
  expect('Selwa 02: the capital-form sum that does not match its figure', am.length === 1 && am[0].status === 'mismatch' && am[0].capitalFen === 17200000000 && am[0].digitsFen === 17280000000);
  expect('Selwa 02: the mobile number', L.scanPersonal(memo).found.some((f) => f.type === 'mainland mobile number'));
  const s = L.splitBilingual(sub), d = L.diffVersions(s.en, s.zh);
  expect('Selwa 03: clause 11, 21 days against 14, and nothing else', d.differences.length === 1 && d.differences[0].clause === '11' && d.differences[0].only_in_a.join() === '21' && d.differences[0].only_in_b.join() === '14' && !d.only_in_a.length && !d.only_in_b.length);
  const e = L.checkEntities(sub);
  expect('Selwa 03: the wrong check character', e.codes.length === 1 && e.codes[0].valid === false && e.codes[0].expected_last === '3');
  expect('Selwa 03: the subcontractor spelled two ways', e.name_variants.some((v) => /Halden/.test(v.a + v.b) && /Haldon/.test(v.a + v.b)));
}
{
  const c = paper('lantern-quay', '01-sale-contract-bilingual.md');
  const s = L.splitBilingual(c), d = L.diffVersions(s.en, s.zh);
  expect('Lantern Quay 01: the delivery date, and nothing else', d.differences.length === 1 && d.differences[0].kind === 'dates' && d.differences[0].only_in_a.join() === '2025-09-30' && d.differences[0].only_in_b.join() === '2025-10-30');
  expect('Lantern Quay 01: the price in words matches', L.checkAmounts(c).length === 1 && L.checkAmounts(c)[0].status === 'match');
  expect('Lantern Quay 04: a valid credit code', L.checkEntities(paper('lantern-quay', '04-internal-note-zh.md')).codes[0].valid === true);
}
{
  const ex = (f) => readFileSync(join(root, 'examples', 'standalone', 'bilingual-diff', 'example', f), 'utf8');
  const d = L.diffVersions(ex('en.md'), ex('zh.md'));
  expect('bilingual-diff example: three differences and a renumbered clause', d.differences.length === 3 && d.only_in_a.join() === '5' && d.only_in_b.join() === '6');
  expect('docs/readme-assets/bilingual-diff.svg is the exporter\'s picture', readFileSync(join(root, 'docs', 'readme-assets', 'bilingual-diff.svg'), 'utf8') === beforeAfter());
}
{
  // The holiday calendar: every listed holiday and adjusted working day falls in its own year, and adjusted days are weekends.
  const cal = JSON.parse(readFileSync(join(root, 'data', 'cn-holidays.json'), 'utf8'));
  for (const [y, v] of Object.entries(cal.years)) {
    expect(`cn-holidays ${y}: dates in the year, adjusted days on weekends`, v.holidays.every((d) => d.startsWith(y)) && v.workdays.every((d) => d.startsWith(y) && [0, 6].includes(new Date(d + 'T00:00:00Z').getUTCDay())) && new Set(v.holidays).size === v.holidays.length);
  }
  expect('cn-holidays is marked unverified until someone compares it with the notices', cal.verified === false);
}

if (failed.length || planted.length) {
  console.error(`Sharp tools: ${failed.length} of ${RUNS.length} runs failed, ${planted.length} planted-error checks failed.\n\n${[...failed, ...planted.map((p) => 'NOT FOUND: ' + p)].join('\n\n')}`);
  process.exit(1);
}
console.log(`Sharp tools: ${RUNS.length} selftests and freshness checks pass, and all planted errors are found. ✓`);
