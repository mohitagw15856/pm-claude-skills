#!/usr/bin/env node
// Create a GitHub release with its files attached before it is published.
//
// Releases in this repository are immutable once published, so a file cannot be added
// afterwards: the offline bundle was missing from v86.0.0 for that reason. This script
// does the steps in the order that works:
//   1. push the tag
//   2. create the release as a draft
//   3. run the Release assets workflow against the tag, which uploads to the draft
//   4. publish the draft, which starts the publish workflows
//
//   node scripts/release-create.mjs --notes notes.md            show the plan, change nothing
//   node scripts/release-create.mjs --notes notes.md --yes      do it
//   options: --title "v86.1.0: Name"   --skip-assets (publish without the bundle)
//
// The version comes from package.json. Run it on an up-to-date main with nothing uncommitted.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();

// What must be true before a release is cut. Each entry is [label, ok, detail].
export function preflight({ version, branch, dirty, behind, tagExists, notes }) {
  return [
    ['version in package.json looks like 1.2.3', /^\d+\.\d+\.\d+$/.test(String(version)), String(version)],
    ['on the main branch', branch === 'main', branch],
    ['nothing uncommitted', !dirty, dirty ? 'commit or stash first' : ''],
    ['main is level with origin', behind === 0, behind ? `${behind} commit(s) differ` : ''],
    ['the tag is not already used', !tagExists, tagExists ? 'a tag name cannot be reused, even after deleting the release' : ''],
    ['release notes file exists and is not empty', Boolean(notes), 'pass --notes <file>'],
  ];
}

export function plan(tag, title, skipAssets) {
  return [
    `git tag ${tag} && git push origin ${tag}`,
    `gh release create ${tag} --draft --verify-tag --title "${title}" --notes-file <notes>`,
    ...(skipAssets ? [] : [`gh workflow run release-assets.yml -f tag=${tag}   (then wait for it to finish)`]),
    `gh release edit ${tag} --draft=false   (publishes; the publish workflows start)`,
  ];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
  const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
  const tag = `v${version}`;
  const notesFile = opt('--notes');
  const title = opt('--title') || tag;
  const skipAssets = argv.includes('--skip-assets');
  run('git', ['fetch', 'origin', 'main', '--tags', '--quiet']);
  const checks = preflight({
    version,
    branch: run('git', ['branch', '--show-current']),
    dirty: run('git', ['status', '--porcelain', '--untracked-files=no']).length > 0,
    behind: +run('git', ['rev-list', '--count', 'HEAD...origin/main']),
    tagExists: run('git', ['tag', '-l', tag]) === tag || run('git', ['ls-remote', '--tags', 'origin', tag]).length > 0,
    notes: notesFile && existsSync(notesFile) && readFileSync(notesFile, 'utf8').trim().length > 0,
  });
  for (const [label, ok, detail] of checks) console.log(`  ${ok ? '✓' : '✗'} ${label}${!ok && detail ? `: ${detail}` : ''}`);
  if (checks.some(([, ok]) => !ok)) { console.error('\nNot ready. Nothing was changed.'); process.exit(1); }
  console.log(`\nPlan for ${tag}:`);
  plan(tag, title, skipAssets).forEach((s, i) => console.log(`  ${i + 1}. ${s}`));
  if (!argv.includes('--yes')) { console.log('\nThis was a dry run. Add --yes to do it.'); process.exit(0); }

  run('git', ['tag', tag]);
  run('git', ['push', 'origin', tag]);
  console.log(`Pushed ${tag}.`);
  run('gh', ['release', 'create', tag, '--draft', '--verify-tag', '--title', title, '--notes-file', notesFile]);
  console.log('Draft release created.');
  if (!skipAssets) {
    const before = new Date().toISOString();
    run('gh', ['workflow', 'run', 'release-assets.yml', '-f', `tag=${tag}`]);
    let id = '';
    for (let i = 0; i < 20 && !id; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      const runs = JSON.parse(run('gh', ['run', 'list', '--workflow', 'release-assets.yml', '--event', 'workflow_dispatch', '--limit', '5', '--json', 'databaseId,createdAt']));
      id = String((runs.find((r) => r.createdAt >= before) || {}).databaseId || '');
    }
    if (!id) { console.error('The Release assets run did not appear. The release is still a draft: check the Actions tab, then publish with\n  gh release edit ' + tag + ' --draft=false'); process.exit(1); }
    console.log(`Waiting for Release assets (run ${id}).`);
    try { execFileSync('gh', ['run', 'watch', id, '--exit-status'], { cwd: root, stdio: 'ignore' }); }
    catch { console.error(`Release assets failed (run ${id}). The release is still a draft, so nothing is published. Fix it and rerun that workflow, or publish without the bundle:\n  gh release edit ${tag} --draft=false`); process.exit(1); }
    const assets = JSON.parse(run('gh', ['release', 'view', tag, '--json', 'assets'])).assets.map((a) => a.name);
    console.log(`Attached: ${assets.join(', ') || 'nothing'}`);
    if (!assets.length) { console.error('No file was attached. The release is still a draft.'); process.exit(1); }
  }
  run('gh', ['release', 'edit', tag, '--draft=false']);
  console.log(`Published ${tag}.`);
}
