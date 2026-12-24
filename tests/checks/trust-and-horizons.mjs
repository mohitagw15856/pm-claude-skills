#!/usr/bin/env node
// The v92 "trust and horizons" tools (docs/TRUST-AND-HORIZONS.md). Each has its own
// selftest and, where it writes a file, a --check that the file is up to date. This
// runs them all, so one test covers the lot and no gate was added for contributors.
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [
  ['redact.mjs', '--selftest'], ['privileged-check.mjs', '--selftest'], ['run-matter.mjs', '--selftest'],
  ['check-law-authority.mjs', '--selftest'], ['check-law-authority.mjs', '--check'],
  ['check-receipts.mjs', '--selftest'],
  ['arbitration-rules.mjs', '--selftest'], ['arbitration-rules.mjs', '--check'],
  ['verify-cn-sources.mjs', '--check'],
  ['build-legal-glossary.mjs', '--check'], ['law-guidance.mjs', '--check'],
  ['recalls.mjs', '--selftest'], ['recalls.mjs', '--check'],
  ['authority-check.mjs', '--selftest'], ['skill-fork.mjs', '--selftest'], ['approval-inbox.mjs', '--selftest'],
  ['verify-skill.mjs', '--selftest'],
  ['expectations.mjs', '--selftest'], ['expectations.mjs', '--check'],
  ['build-injection-bench.mjs', '--check'], ['check-injection.mjs', '--cases', 'evals/injection-bench/cases.json'],
  ['day-one-report.mjs', '--selftest'], ['day-one-report.mjs', '--check'],
  ['time-capsule.mjs', '--selftest'], ['time-capsule.mjs', '--check'],
  ['sheet-skill.mjs', '--selftest'],
  ['action-recipes.mjs', '--selftest'], ['action-recipes.mjs', '--check'],
  ['community-scores.mjs', '--selftest'], ['community-scores.mjs', '--check'],
  ['score-image-inputs.mjs', '--selftest'], ['score-image-inputs.mjs', '--check'],
  ['build-skill-app.mjs', '--selftest'], ['build-skill-app.mjs', '--check'],
  ['build-matter-pack.mjs', '--selftest'], ['build-matter-pack.mjs', '--check'],
  ['build-law-whitepaper.mjs', '--check'], ['build-sealed-page.mjs', '--check'],
];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, 'scripts', script), ...args], { cwd: root, stdio: 'pipe', timeout: 120000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stderr || e.stdout || e.message).trim().split('\n').slice(0, 6).join('\n')}`); }
}
if (failed.length) { console.error(`Trust and horizons: ${failed.length} of ${RUNS.length} failed.\n\n${failed.join('\n\n')}`); process.exit(1); }
console.log(`Trust and horizons: ${RUNS.length} selftests and freshness checks pass. ✓`);
