#!/usr/bin/env node
// Finish the legal measurement in one command, on a model on your own machine.
// It is long (hours on a laptop), so it prints the plan and stops unless you pass --yes.
//
//   node scripts/matter-overnight.mjs --model gemma3:12b --judge-model qwen2.5:14b          the plan and a time estimate
//   node scripts/matter-overnight.mjs --model gemma3:12b --judge-model qwen2.5:14b --yes    run it
//
//   --matter   which sample matter (default kestrel-ridge)
//   --compare  how many skills to run again with no skill loaded, for the blind comparison (default 12)
//
// Steps, each of which skips work already done, so a run that stops can be started again:
//   1. every skill in the matter that has no output yet, with the skill loaded
//   2. the first --compare skills again with no skill loaded
//   3. the blind comparison by the judge model, then the measurement page
//   4. the authority report, the receipts check, the matter pack and the white paper
//
// Free: nothing leaves the machine and no API key is used. The judge should be a
// different model from the writer. Close other heavy programs first.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };

export function plan(matterDir, compare) {
  const tasks = Object.keys(JSON.parse(readFileSync(join(matterDir, 'tasks.json'), 'utf8')).tasks);
  const done = (d) => (existsSync(join(matterDir, d)) ? readdirSync(join(matterDir, d)).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => f.slice(0, -3)) : []);
  const withSkill = new Set(done('outputs'));
  const bare = new Set(done('outputs-bare'));
  const toRun = tasks.filter((t) => !withSkill.has(t));
  const compareSet = [...tasks].sort().slice(0, Math.max(0, compare));
  const toBare = compareSet.filter((t) => !bare.has(t));
  // Seconds per output, from the headers of the outputs already written.
  const secs = [];
  for (const t of withSkill) {
    const m = /in (\d+) seconds/.exec(readFileSync(join(matterDir, 'outputs', t + '.md'), 'utf8').slice(0, 400));
    if (m) secs.push(Number(m[1]));
  }
  const each = secs.length ? Math.round(secs.reduce((a, b) => a + b, 0) / secs.length) : 180;
  return { tasks: tasks.length, toRun, compareSet, toBare, each, minutes: Math.round(((toRun.length + toBare.length) * each + compareSet.length * each) / 60) };
}

function main() {
  const matter = arg('matter', 'kestrel-ridge');
  if (!/^[a-z0-9-]+$/.test(matter)) { console.error('--matter must be a folder name.'); process.exit(2); }
  const matterDir = join(root, 'examples', 'matters', matter);
  if (!existsSync(join(matterDir, 'tasks.json'))) { console.error(`No tasks.json in ${matterDir}`); process.exit(2); }
  const compare = Number(arg('compare', '12'));
  if (!Number.isFinite(compare) || compare < 0) { console.error('--compare must be a number, 0 or more.'); process.exit(2); }
  const p = plan(matterDir, compare);
  const model = arg('model', ''); const judge = arg('judge-model', '');
  console.log(`Matter ${matter}: ${p.tasks} skills in tasks.json.`);
  console.log(`  1. ${p.toRun.length} still to run with the skill loaded`);
  console.log(`  2. ${p.toBare.length} to run with no skill loaded (of ${p.compareSet.length} chosen for the comparison)`);
  console.log(`  3. blind comparison of ${p.compareSet.length} pair(s) by the judge model`);
  console.log(`  4. reports rebuilt`);
  console.log(`About ${p.each} seconds per output on the model used so far: roughly ${p.minutes} minutes in all. A judge model is usually slower than that.`);
  if (!process.argv.includes('--yes')) { console.log('\nNothing was run. Add --yes to start, with --model and --judge-model.'); return; }
  if (!model || !judge) { console.error('Name both models: --model <writer> --judge-model <a different model>.'); process.exit(2); }
  if (model === judge) { console.error('The judge must be a different model from the writer.'); process.exit(2); }
  const node = (args) => { console.log(`\n$ node ${args.join(' ')}`); return spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' }).status === 0; };
  const steps = [
    ['scripts/run-matter.mjs', '--matter', matter, '--model', model, '--privileged'],
    ...(p.compareSet.length ? [['scripts/run-matter.mjs', '--matter', matter, '--model', model, '--privileged', '--bare', '--skills', p.compareSet.join(',')]] : []),
    ['scripts/judge-matter.mjs', '--judge-model', judge],
    ['scripts/judge-matter.mjs', '--report'],
    ['scripts/check-law-authority.mjs'],
    ['scripts/check-receipts.mjs'],
    ['scripts/build-matter-pack.mjs'],
    ['scripts/build-law-whitepaper.mjs'],
  ];
  for (const s of steps) {
    if (!existsSync(join(root, s[0]))) { console.log(`skip ${s[0]}: not in this checkout`); continue; }
    if (!node(s)) { console.error(`\nStopped at: node ${s.join(' ')}. Fix that and run the same command again; finished work is kept.`); process.exit(1); }
  }
  console.log('\nDone. Read docs/LEGAL-MEASUREMENT.md and docs/LEGAL-AUTHORITY.md, then commit examples/matters, evals and docs.');
}

if (process.argv[1] && process.argv[1].endsWith('matter-overnight.mjs')) main();
