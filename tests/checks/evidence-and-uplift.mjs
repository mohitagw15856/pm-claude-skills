#!/usr/bin/env node
// Runs the self-tests of the evidence pack and the uplift ledger. No network.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
let status = 0;
for (const script of ['evidence-pack.mjs', 'uplift-ledger.mjs', 'contributors-record.mjs', 'state-of-library.mjs', 'actions-budget.mjs', 'check-slim.mjs', 'measure-local.mjs', 'learning-metrics.mjs', 'selfcheck-examples.mjs']) {
  const r = spawnSync(process.execPath, [join(root, 'scripts', script), '--selftest'], { stdio: 'inherit' });
  if (r.status !== 0) status = 1;
}
process.exit(status);
