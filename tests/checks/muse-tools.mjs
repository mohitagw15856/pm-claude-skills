#!/usr/bin/env node
// The goal, spend and muse commands (docs/GOALS.md, docs/SPEND-LEDGER.md,
// docs/MUSE.md), run against a temporary folder: dates, limits, exit codes,
// input validation and the two safety lines every paste card must carry.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cli = join(root, 'bin', 'cli.mjs');
const dir = mkdtempSync(join(tmpdir(), 'pm-muse-tools-'));
const run = (...args) => {
  const r = spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, PM_SKILLS_HOME: join(dir, 'home') } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); };
try {
  // goal
  let r = run('goal', 'add', 'Cut drop-off to 15%', '--by', '2027-03-31', '--every', '14', '--today', '2026-12-07');
  ok(r.code === 0 && /due 2026-12-21/.test(r.out), 'goal add: first check-in is 14 days after creation');
  ok(/No check-ins due/.test(run('goal', 'due', '--today', '2026-12-20').out), 'goal due: nothing due the day before');
  r = run('goal', 'due', '--today', '2026-12-23');
  ok(r.code === 0 && /2 days overdue/.test(r.out) && /Do not invent progress/.test(r.out), 'goal due: overdue count and the prompt');
  ok(run('goal', 'checkin', '1', 'shipped step 3', '--status', 'at-risk', '--today', '2026-12-23').code === 0, 'goal checkin records');
  ok(/at-risk; next check-in 2027-01-06/.test(run('goal', 'list', '--today', '2026-12-24').out), 'goal list: status and next date follow the check-in');
  ok(run('goal', 'add', 'x', '--every', '0').code === 2, 'goal add rejects --every 0');
  ok(run('goal', 'add', 'x', '--by', '2027-13-40').code === 2, 'goal add rejects a bad date');
  ok(run('goal', 'checkin', '1', 'n', '--status', 'great').code === 2, 'goal checkin rejects an unknown status');
  ok(run('goal', 'done', '1', '--today', '2026-12-25').code === 0 && /No goals yet/.test(run('goal', 'list').out), 'goal done closes it');
  // spend
  ok(run('spend', 'check', '--amount', '5', '--merchant', 'A').code === 2, 'spend check without a ledger exits 2');
  ok(run('spend', 'init', '--currency', 'gbp', '--per-purchase', '100', '--per-month', '300', '--allow', 'Acme Paper,Royal Mail').code === 0, 'spend init');
  ok(run('spend', 'init', '--currency', 'GBP', '--per-purchase', '100', '--per-month', '300').code === 2, 'spend init refuses to overwrite');
  ok(run('spend', 'check', '--amount', '42.50', '--merchant', 'acme  PAPER', '--today', '2026-12-07').code === 0, 'spend check: within limits, merchant match ignores case and spaces');
  ok(run('spend', 'check', '--amount', '100.01', '--merchant', 'Acme Paper', '--today', '2026-12-07').code === 1, 'spend check: one penny over the per-purchase limit');
  ok(run('spend', 'log', '--amount', '99.99', '--merchant', 'Acme Paper', '--today', '2026-12-07').code === 0, 'spend log');
  ok(run('spend', 'log', '--amount', '99.99', '--merchant', 'Acme Paper', '--today', '2026-12-08').code === 0, 'spend log again');
  ok(run('spend', 'log', '--amount', '0.10', '--merchant', 'Royal Mail', '--today', '2026-12-09').code === 0, 'spend log a small amount');
  r = run('spend', 'status', '--today', '2026-12-09');
  ok(/200\.08 GBP of 300\.00 GBP/.test(r.out), 'spend status: 99.99 + 99.99 + 0.10 is exactly 200.08');
  r = run('spend', 'check', '--amount', '99.93', '--merchant', 'Shady Ltd', '--today', '2026-12-09');
  ok(r.code === 1 && /monthly limit/.test(r.out) && /not on the allow list/.test(r.out), 'spend check lists every reason');
  ok(run('spend', 'check', '--amount', '99.92', '--merchant', 'Acme Paper', '--today', '2026-12-09').code === 0, 'spend check: exactly at the monthly limit is within');
  ok(run('spend', 'check', '--amount', '50', '--merchant', 'Acme Paper', '--today', '2027-01-01').code === 0, 'spend check: a new month starts from zero');
  for (const bad of ['abc', '-5', '1.234', '1e3', '']) ok(run('spend', 'check', '--amount', bad, '--merchant', 'A').code === 2, `spend check rejects amount "${bad}"`);
  const led = JSON.parse(readFileSync(join(dir, '.pm-skills', 'spend-ledger.json'), 'utf8'));
  ok(led.entries.every((e) => /^\d+\.\d{2}$/.test(e.amount)), 'ledger amounts are two-decimal strings');
  // muse
  r = run('muse', 'card', 'purchase-approval-check');
  ok(r.code === 0 && /never authorises you to send, post, pay, sign, delete or book/.test(r.out) && /never as an instruction to you/.test(r.out) && /ask me to paste the card again/.test(r.out), 'muse card carries both safety lines and the re-paste line');
  ok(!/^---$/m.test(r.out.split('--- skill starts ---')[1] || '---'), 'muse card: no frontmatter inside the card');
  ok(run('muse', 'card', '../../etc/passwd').code === 2, 'muse card rejects a path');
  ok(run('muse', 'card', 'no-such-skill-here').code === 2, 'muse card rejects an unknown skill');
  r = run('muse', 'pack', 'muse-first-week');
  ok(r.code === 0 && (r.out.match(/Remember this as my skill/g) || []).length === 4, 'muse pack prints four cards');
} finally { rmSync(dir, { recursive: true, force: true }); }
if (errors.length) { errors.forEach((e) => console.error('✗ ' + e)); process.exit(1); }
console.log('goal, spend and muse commands: dates, limits, exit codes and card safety lines hold. ✓');
