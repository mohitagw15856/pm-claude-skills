#!/usr/bin/env node
// The plumbing added with the single release workflow: each new script's own
// self-test passes, the release workflow only calls workflows that can be
// called, and every legal skill has a Chinese translation with the same shape.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const node = (...a) => execFileSync(process.execPath, a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

for (const s of ['scripts/run-matter.mjs', 'scripts/judge-matter.mjs', 'scripts/record-signing.mjs', 'scripts/build-single-file-packs.mjs', 'bin/docx.mjs']) {
  assert.match(node(join(root, s), '--selftest'), /passed|ok|✓/i, `${s} --selftest`);
}
assert.match(node(join(root, 'scripts', 'check-community-skills.mjs')), /OK/, 'the community table check passes on the repository');

// Release notes: relative links are found and rewritten to the tag.
const { relativeLinks, absolutise, preflight } = await import(join(root, 'scripts', 'release-create.mjs'));
const notes = 'See [the guide](docs/LAW-FIRMS.md), [site](https://example.org/x) and [top](#top).';
assert.deepEqual(relativeLinks(notes), ['docs/LAW-FIRMS.md']);
const fixed = absolutise(notes, 'owner/repo', 'v1.2.3');
assert.ok(fixed.includes('https://github.com/owner/repo/blob/v1.2.3/docs/LAW-FIRMS.md') && fixed.includes('(#top)') && fixed.includes('https://example.org/x'));
assert.deepEqual(relativeLinks(fixed), []);
const pf = JSON.stringify(preflight({ version: '1.2.3', branch: 'main', dirty: false, behind: 0, tagExists: false, notes, badLinks: relativeLinks(notes) }));
assert.ok(pf.includes('docs/LAW-FIRMS.md'), 'preflight reports the relative link');

// A row outside the community table is an error; a row in a comment or code fence is not.
const { strayRows } = await import(join(root, 'scripts', 'check-community-skills.mjs'));
const lines = ['| Skill | Author |', '|---|---|', '| a | b |', '', 'Text.', '| stray | row |', '<!--', '| example | row |', '-->', '```', '| code | row |', '```'];
const stray = strayRows(lines, 3);
assert.equal(stray.length, 1, 'one stray row');

// The release workflow calls only workflows that declare workflow_call, and none of them
// still starts on a release by itself.
const wf = join(root, '.github', 'workflows');
// True when the workflow's own "on:" block lists "release:" (a job named release does not count).
const onRelease = (y) => {
  let inOn = false;
  for (const l of y.replace(/\r\n/g, '\n').split('\n')) {
    if (/^on:/.test(l)) { inOn = true; continue; }
    if (inOn && /^\S/.test(l)) inOn = false;
    if (inOn && /^ {2}release:/.test(l)) return true;
  }
  return false;
};
const release = readFileSync(join(wf, 'release.yml'), 'utf8');
const called = [...release.matchAll(/uses:\s*\.\/\.github\/workflows\/([\w.-]+\.yml)/g)].map((m) => m[1]);
// Eight since v98.2.0: the four ModelScope publishers became one workflow with four jobs.
assert.ok(called.length >= 8, `release.yml calls ${called.length} workflows`);
assert.ok(called.includes('publish-modelscope.yml'), 'release.yml still publishes to ModelScope');
for (const f of called) {
  const y = readFileSync(join(wf, f), 'utf8');
  assert.match(y, /^\s{2}workflow_call:/m, `${f} can be called`);
  assert.ok(!onRelease(y), `${f} no longer starts on a release by itself`);
}
assert.ok(!existsSync(join(wf, 'publish-tools.yml')), 'publish-tools.yml is folded into npm-publish.yml');
assert.match(readFileSync(join(wf, 'npm-publish.yml'), 'utf8'), /tools-pkg/, 'npm-publish.yml publishes the tools package');
const startOnRelease = readdirSync(wf).filter((f) => f.endsWith('.yml') && onRelease(readFileSync(join(wf, f), 'utf8')));
assert.deepEqual(startOnRelease.sort(), ['npm-publish.yml', 'publish-python.yml', 'release.yml'], `workflows that start on a release: ${startOnRelease.join(', ')}`);

// Every legal skill has a Chinese translation with the same sections, lists and tables.
const law = readdirSync(join(root, 'skills')).filter((n) => n.startsWith('law-'));
assert.ok(law.length >= 49);
const shape = (md) => {
  const b = md.replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
  return [(b.match(/^## /gm) || []).length, (b.match(/^### /gm) || []).length, (b.match(/^- /gm) || []).length, (b.match(/^\|/gm) || []).length].join('/');
};
for (const n of law) {
  const zh = join(root, 'skills-i18n', 'zh', n, 'SKILL.md');
  assert.ok(existsSync(zh), `${n} has a Chinese translation`);
  const t = readFileSync(zh, 'utf8');
  assert.match(t, new RegExp(`^name: ${n}$`, 'm'));
  assert.match(t, /^language: zh$/m);
  assert.equal(shape(t), shape(readFileSync(join(root, 'skills', n, 'SKILL.md'), 'utf8')), `${n}: the translation has the same shape as the source`);
}
console.log(`release plumbing: ${called.length} called workflows, ${law.length} translations checked. ✓`);
