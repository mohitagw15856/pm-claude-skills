#!/usr/bin/env node
// The "proof and a face" batch (docs/PROOF-AND-A-FACE.md): every new tool's selftest
// and freshness check, the description budget, and a few facts the documents state.
// One test covers the batch; no gate was added for contributors.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [
  ['library-facts.mjs', '--selftest'], ['library-facts.mjs', '--check'],
  ['routing-eval.mjs', '--selftest'], ['routing-eval.mjs', '--check'],
  ['instruction-coverage.mjs', '--selftest'], ['instruction-coverage.mjs', '--check'],
  ['novelty.mjs', '--selftest'], ['paired-bench.mjs', '--selftest'],
  ['long-run.mjs', '--selftest'],
  ['build-compat.mjs', '--selftest'], ['build-compat.mjs', '--check'],
  ['build-mascot.mjs', '--selftest'], ['build-mascot.mjs', '--check'],
];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, 'scripts', script), ...args], { cwd: root, stdio: 'pipe', timeout: 120000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stderr || e.stdout || e.message).trim().split('\n').slice(0, 6).join('\n')}`); }
}
const wrong = [];
const expect = (what, ok) => { if (!ok) wrong.push(what); };
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
const json = (...p) => JSON.parse(read(...p));
{
  const cases = json('evals', 'routing', 'en.json').cases;
  expect('every routing request names a skill that exists, once', cases.length === 60 && cases.every((c) => existsSync(join(root, 'skills', c.expected, 'SKILL.md'))) && new Set(cases.map((c) => c.prompt)).size === cases.length);
  const tasks = json('evals', 'paired', 'tasks.json').tasks;
  // A verifier may only look for something the papers hold, or a paired pass would mean nothing.
  for (const t of tasks) {
    const papers = t.papers.map((p) => read(p)).join('\n');
    for (const c of t.verify) if (c.type === 'contains_any') expect(`paired task ${t.id}: one of ${c.value.join(' / ')} is in its papers`, c.value.some((v) => papers.includes(v)) || /prevail|equally/.test(c.value.join(' ')));
  }
  const f = json('data', 'library-facts.json');
  expect('no skill folder holds an image', f.images.skills_with_images === 0);
  expect('no skill bundles a script that reaches the network or the shell', f.trust.counts[4] === 0);
  const ledger = read('docs', 'PROOF-AND-A-FACE.md');
  expect('the ledger lists twenty numbered items', [...ledger.matchAll(/^\| (\d+) \|/gm)].map((m) => +m[1]).join() === Array.from({ length: 20 }, (_, i) => i + 1).join());
  const r = json('evals', 'routing', 'en-results.json');
  const pct = (v) => (v * 100).toFixed(1) + '%';
  expect('the routing figures quoted in the ledger and the README are the measured ones', ledger.includes(pct(r.keyword.top1)) && ledger.includes(pct(r.top1)) && ledger.includes(pct(r.top5)) && read('README.md').includes(Math.round(r.top5 * 100) + '%'));
  const cov = json('evals', 'instruction-coverage.json');
  expect('the coverage figures quoted in the ledger are the measured ones', ledger.includes(`${cov.instructions} instructions`) && ledger.includes(`${cov.followed} followed`) && ledger.includes(`other ${cov.needs_a_reader} need a reader`));
  expect('the social image and the site icon exist', existsSync(join(root, 'web', 'docs-assets', 'social-simo.png')) && existsSync(join(root, 'web', 'simo.svg')));
  expect('the page for the owner is still empty: nobody filled it in for them', /\| 1 \| \| \|/.test(read('docs', 'START-WITH-TWELVE.md')));
}
if (failed.length || wrong.length) {
  console.error(`Proof and a face: ${failed.length} of ${RUNS.length} runs failed, ${wrong.length} facts wrong.\n\n${[...failed, ...wrong.map((w) => 'WRONG: ' + w)].join('\n\n')}`);
  process.exit(1);
}
console.log(`Proof and a face: ${RUNS.length} selftests and freshness checks pass, and the quoted figures match the measurements. ✓`);
