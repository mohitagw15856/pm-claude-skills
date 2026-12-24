#!/usr/bin/env node
// A fork of a skill that keeps following the original. You edit your copy; when
// the library corrects or improves the skill, `update` merges that change into
// yours, the way git merges two people's edits to one file. Your wording is kept
// where you changed it, the library's where it changed, and a line both changed
// is shown to you to decide. Nothing of yours is overwritten without your say.
//
//   node scripts/skill-fork.mjs start prd-template --to ./my-skills/prd-template
//   node scripts/skill-fork.mjs status ./my-skills/prd-template
//   node scripts/skill-fork.mjs update ./my-skills/prd-template
//   node scripts/skill-fork.mjs --selftest
//
//   --from <folder>   where the library's skills are (default: this checkout's skills/)
//
// How it works: `start` keeps a copy of the original beside yours in
// .upstream/SKILL.md. `update` runs a three-way merge of your file, that copy
// and the current original. A clean merge replaces your SKILL.md (the previous
// one is kept as SKILL.md.before-update) and moves the baseline forward. A
// conflict leaves your file alone and writes SKILL.md.merge with both versions
// marked; fix it, rename it over SKILL.md, then run `update --resolved`.
// Needs git on the path (for `git merge-file`). No network.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sha = (x) => createHash('sha256').update(x).digest('hex');
const paths = (dir) => ({ mine: join(dir, 'SKILL.md'), base: join(dir, '.upstream', 'SKILL.md'), meta: join(dir, '.upstream', 'fork.json'), merge: join(dir, 'SKILL.md.merge'), before: join(dir, 'SKILL.md.before-update') });

export function start(skill, dir, from) {
  if (!NAME.test(skill || '')) throw new Error('Name the skill, for example prd-template.');
  const src = join(from, skill, 'SKILL.md');
  if (!existsSync(src)) throw new Error(`No skill named ${skill} in ${from}.`);
  if (existsSync(dir) && readdirSync(dir).length) throw new Error(`${dir} is not empty. Choose a new folder; nothing was written.`);
  const p = paths(dir);
  mkdirSync(dirname(p.base), { recursive: true });
  copyFileSync(src, p.mine); copyFileSync(src, p.base);
  writeFileSync(p.meta, JSON.stringify({ skill, base_sha256: sha(readFileSync(src)) }, null, 2) + '\n');
  return p;
}

export function status(dir, from) {
  const p = paths(dir);
  if (!existsSync(p.meta) || !existsSync(p.base) || !existsSync(p.mine)) throw new Error(`${dir} is not a fork made by skill-fork.mjs start.`);
  const meta = JSON.parse(readFileSync(p.meta, 'utf8'));
  if (!NAME.test(meta.skill || '')) throw new Error('fork.json names no valid skill.');
  const theirs = join(from, meta.skill, 'SKILL.md');
  const base = readFileSync(p.base, 'utf8');
  return {
    skill: meta.skill, p, theirs,
    upstream_gone: !existsSync(theirs),
    you_changed: readFileSync(p.mine, 'utf8') !== base,
    upstream_changed: existsSync(theirs) && readFileSync(theirs, 'utf8') !== base,
  };
}

export function update(dir, from, { resolved = false } = {}) {
  const s = status(dir, from);
  if (s.upstream_gone) return { result: 'upstream-gone', ...s };
  if (resolved) {
    if (/^(<<<<<<<|=======|>>>>>>>)( |$)/m.test(readFileSync(s.p.mine, 'utf8'))) return { result: 'still-conflicted', ...s };
    copyFileSync(s.theirs, s.p.base);
    writeFileSync(s.p.meta, JSON.stringify({ skill: s.skill, base_sha256: sha(readFileSync(s.theirs)) }, null, 2) + '\n');
    return { result: 'resolved', ...s };
  }
  if (!s.upstream_changed) return { result: 'up-to-date', ...s };
  const r = spawnSync('git', ['merge-file', '-p', '-L', 'yours', '-L', 'original', '-L', 'library', s.p.mine, s.p.base, s.theirs], { encoding: 'utf8' });
  if (r.error) throw new Error('git is needed for the merge and was not found on the path.');
  if (r.status < 0 || r.status > 127) throw new Error(`git merge-file failed: ${r.stderr}`);
  if (r.status > 0) { writeFileSync(s.p.merge, r.stdout); return { result: 'conflict', conflicts: r.status, ...s }; }
  copyFileSync(s.p.mine, s.p.before);
  writeFileSync(s.p.mine, r.stdout);
  copyFileSync(s.theirs, s.p.base);
  writeFileSync(s.p.meta, JSON.stringify({ skill: s.skill, base_sha256: sha(readFileSync(s.theirs)) }, null, 2) + '\n');
  return { result: 'merged', ...s };
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'fork-'));
  try {
    const lib = join(tmp, 'lib'); const fork = join(tmp, 'mine');
    mkdirSync(join(lib, 'demo'), { recursive: true });
    const v1 = '---\nname: demo\n---\n\nIntro line.\n\n## Steps\n\n1. First.\n2. Second.\n\n## Checks\n\n- One\n';
    writeFileSync(join(lib, 'demo', 'SKILL.md'), v1);
    start('demo', fork, lib);
    const mine = join(fork, 'SKILL.md');
    const ok = [];
    ok.push(update(fork, lib).result === 'up-to-date');
    writeFileSync(mine, v1.replace('Intro line.', 'Intro line, in our house style.'));           // you edit the top
    writeFileSync(join(lib, 'demo', 'SKILL.md'), v1.replace('- One\n', '- One\n- Two\n'));         // the library edits the bottom
    const m = update(fork, lib);
    const merged = readFileSync(mine, 'utf8');
    ok.push(m.result === 'merged' && merged.includes('house style') && merged.includes('- Two') && existsSync(join(fork, 'SKILL.md.before-update')));
    ok.push(update(fork, lib).result === 'up-to-date' && status(fork, lib).you_changed);
    writeFileSync(join(lib, 'demo', 'SKILL.md'), readFileSync(join(lib, 'demo', 'SKILL.md'), 'utf8').replace('1. First.', '1. First, carefully.'));
    writeFileSync(mine, merged.replace('1. First.', '1. First of all.'));                           // both edit the same line
    const before = readFileSync(mine, 'utf8');
    const c = update(fork, lib);
    ok.push(c.result === 'conflict' && c.conflicts === 1 && readFileSync(mine, 'utf8') === before && readFileSync(join(fork, 'SKILL.md.merge'), 'utf8').includes('<<<<<<< yours'));
    writeFileSync(mine, readFileSync(join(fork, 'SKILL.md.merge'), 'utf8'));
    ok.push(update(fork, lib, { resolved: true }).result === 'still-conflicted');
    writeFileSync(mine, before.replace('1. First of all.', '1. First of all, carefully.'));
    ok.push(update(fork, lib, { resolved: true }).result === 'resolved' && update(fork, lib).result === 'up-to-date');
    ok.push((() => { try { start('demo', fork, lib); return false; } catch { return true; } })());
    ok.push((() => { try { start('../etc', join(tmp, 'x'), lib); return false; } catch { return true; } })());
    rmSync(join(lib, 'demo'), { recursive: true });
    ok.push(update(fork, lib).result === 'upstream-gone');
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`skill-fork selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`skill-fork selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('skill-fork.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] ? argv[i + 1] : ''; };
  const from = resolve(arg('from') || join(root, 'skills'));
  try {
    if (argv.includes('--selftest')) selftest();
    else if (argv[0] === 'start') {
      if (!arg('to')) throw new Error('Say where: --to <new folder>.');
      const p = start(argv[1], resolve(arg('to')), from);
      console.log(`Forked ${argv[1]} to ${p.mine}. Edit it freely; run "skill-fork.mjs update ${arg('to')}" to take the library's later changes.`);
    } else if (argv[0] === 'status') {
      const s = status(resolve(argv[1] || '.'), from);
      console.log(`${s.skill}: you have ${s.you_changed ? 'changed' : 'not changed'} your copy; the library has ${s.upstream_gone ? 'removed the skill' : s.upstream_changed ? 'changed it since' : 'not changed it since'}.`);
    } else if (argv[0] === 'update') {
      const r = update(resolve(argv[1] || '.'), from, { resolved: argv.includes('--resolved') });
      const say = {
        'up-to-date': 'Nothing to take: the library has not changed this skill since your fork was last updated.',
        merged: 'Merged. Your edits are kept and the library\'s changes are in. Your previous file is SKILL.md.before-update.',
        conflict: `${r.conflicts} place(s) where you and the library changed the same lines. Your SKILL.md is untouched. Open SKILL.md.merge, choose what to keep, save it as SKILL.md, then run update --resolved.`,
        resolved: 'Recorded. The baseline is now the library\'s current text.',
        'still-conflicted': 'SKILL.md still has conflict markers (<<<<<<<). Finish choosing, then run update --resolved again.',
        'upstream-gone': 'The library no longer has this skill. Your copy is untouched.',
      };
      console.log(say[r.result]);
      if (r.result === 'conflict' || r.result === 'still-conflicted') process.exit(1);
    } else { console.error('Usage: skill-fork.mjs start <skill> --to <folder> | status <folder> | update <folder> [--resolved] | --selftest   [--from <skills folder>]'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(2); }
}
