#!/usr/bin/env node
// Verify the receipts the matter runner writes beside each output
// (<matter>/outputs*/receipts/<skill>.json). A receipt records the hash of the
// output, of the input (the request and the papers) and of the skill text, plus
// the model. This script recomputes each hash from what is on disk.
//
//   node scripts/check-receipts.mjs                 every matter under examples/matters
//   node scripts/check-receipts.mjs --dir <folder>  one outputs folder
//   node scripts/check-receipts.mjs --selftest
//
// An output whose hash does not match its receipt was edited after it was written:
// that fails. A skill or a paper that changed since the run is reported, not failed:
// the receipt is still a true record of what produced that output. Outputs written
// before receipts existed are counted and named as having none.
import { existsSync, readFileSync, readdirSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildInput, receipt } from './run-matter.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sha = (x) => createHash('sha256').update(x).digest('hex');

export function verifyFolder(outDir, { matterDir, tasks, skillsDir } = {}) {
  const res = { ok: 0, edited: [], missing_output: [], skill_changed: [], input_changed: [], without_receipt: [] };
  const rdir = join(outDir, 'receipts');
  const receipts = existsSync(rdir) ? readdirSync(rdir).filter((f) => f.endsWith('.json')) : [];
  const have = new Set(receipts.map((f) => f.slice(0, -5)));
  for (const f of existsSync(outDir) ? readdirSync(outDir) : []) {
    if (f.endsWith('.md') && f !== 'README.md' && !have.has(f.slice(0, -3))) res.without_receipt.push(f.slice(0, -3));
  }
  for (const f of receipts) {
    const name = f.slice(0, -5);
    const r = JSON.parse(readFileSync(join(rdir, f), 'utf8'));
    const out = join(outDir, name + '.md');
    if (!existsSync(out)) { res.missing_output.push(name); continue; }
    if (sha(readFileSync(out, 'utf8')) !== r.output_sha256) { res.edited.push(name); continue; }
    res.ok++;
    const sf = skillsDir && join(skillsDir, name, 'SKILL.md');
    if (r.skill_sha256 && sf && existsSync(sf) && sha(readFileSync(sf, 'utf8')) !== r.skill_sha256) res.skill_changed.push(name);
    if (matterDir && tasks && tasks[name]) {
      try { if (sha(buildInput(matterDir, tasks[name]).text) !== r.input_sha256) res.input_changed.push(name); } catch { res.input_changed.push(name); }
    }
  }
  return res;
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'receipts-'));
  try {
    const out = join(tmp, 'outputs'); mkdirSync(join(out, 'receipts'), { recursive: true });
    const body = '# s\n\nanswer\n';
    writeFileSync(join(out, 'a.md'), body); writeFileSync(join(out, 'b.md'), body); writeFileSync(join(out, 'c.md'), 'old\n');
    const r = receipt({ skill: 'a', skillText: 'T', model: 'm', host: 'localhost', bare: false, input: 'in', output: body, used: [], version: '1' });
    writeFileSync(join(out, 'receipts', 'a.json'), JSON.stringify(r));
    writeFileSync(join(out, 'receipts', 'b.json'), JSON.stringify({ ...r, output_sha256: sha('something else') }));
    writeFileSync(join(out, 'receipts', 'd.json'), JSON.stringify(r));
    const v = verifyFolder(out);
    const ok = [v.ok === 1, v.edited.join() === 'b', v.missing_output.join() === 'd', v.without_receipt.join() === 'c', verifyFolder(join(tmp, 'nope')).ok === 0];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`check-receipts selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`check-receipts selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('check-receipts.mjs')) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const i = process.argv.indexOf('--dir');
    const folders = [];
    if (i > -1 && process.argv[i + 1]) folders.push({ outDir: process.argv[i + 1] });
    else {
      const base = join(root, 'examples', 'matters');
      for (const m of readdirSync(base).sort()) {
        const matterDir = join(base, m); const tf = join(matterDir, 'tasks.json');
        if (!existsSync(tf)) continue;
        const tasks = JSON.parse(readFileSync(tf, 'utf8')).tasks;
        for (const d of readdirSync(matterDir).filter((x) => x.startsWith('outputs')).sort()) folders.push({ outDir: join(matterDir, d), matterDir, tasks, skillsDir: join(root, 'skills') });
      }
    }
    let failed = 0;
    for (const f of folders) {
      const v = verifyFolder(f.outDir, f);
      const label = f.matterDir ? `${basename(f.matterDir)}/${basename(f.outDir)}` : f.outDir;
      console.log(`${label}: ${v.ok} receipt(s) verified, ${v.without_receipt.length} output(s) written before receipts existed`);
      if (v.edited.length) { failed++; console.log(`  ✗ edited after it was written: ${v.edited.join(', ')}`); }
      if (v.missing_output.length) { failed++; console.log(`  ✗ receipt with no output: ${v.missing_output.join(', ')}`); }
      if (v.skill_changed.length) console.log(`  skill text has changed since the run: ${v.skill_changed.join(', ')}`);
      if (v.input_changed.length) console.log(`  papers or request have changed since the run: ${v.input_changed.join(', ')}`);
    }
    if (!folders.length) console.log('No outputs folder found.');
    if (failed) process.exit(1);
  }
}
