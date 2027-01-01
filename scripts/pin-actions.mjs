#!/usr/bin/env node
// Pin every third-party GitHub Action to a full commit hash, keeping the tag as a comment:
//   uses: actions/checkout@v7   ->   uses: actions/checkout@<40 hex>  # v7
// A tag can be moved to different code by whoever controls the action's repository; a commit
// hash cannot. Dependabot reads the trailing comment and still proposes updates.
//
//   node scripts/pin-actions.mjs            check: fail if any action is referenced by tag or branch
//   node scripts/pin-actions.mjs --write    resolve each tag with the gh CLI and rewrite the files
//   node scripts/pin-actions.mjs --selftest
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const USES = /^(\s*(?:-\s*)?uses:\s*)(['"]?)([A-Za-z0-9_.-]+\/[A-Za-z0-9_.\/-]+)@([^\s'"#]+)\2(\s*#.*)?$/;

// Left as they are: this repository's own actions (used here as anyone would use them, from
// main), and the Rust toolchain action, which reads the toolchain to install from its ref.
const LEAVE = (action) => action.startsWith('mohitagw15856/pm-claude-skills/') || action === 'dtolnay/rust-toolchain';

export function scan(text) {
  return text.split('\n').map((line, i) => {
    const m = line.match(USES);
    return m && !LEAVE(m[3]) ? { line: i, action: m[3], ref: m[4], pinned: /^[0-9a-f]{40}$/.test(m[4]), comment: (m[5] || '').trim() } : null;
  }).filter(Boolean);
}
export function rewrite(text, resolve) {
  return text.split('\n').map((line) => {
    const m = line.match(USES);
    if (!m || LEAVE(m[3]) || /^[0-9a-f]{40}$/.test(m[4])) return line;
    const sha = resolve(m[3], m[4]);
    return sha ? `${m[1]}${m[3]}@${sha} # ${m[4]}` : line;
  }).join('\n');
}
const files = () => execFileSync('git', ['ls-files', '.github/workflows', 'action.yml', 'action', '.github/actions'], { cwd: root, encoding: 'utf8' })
  .split('\n').filter((f) => /\.ya?ml$/.test(f));

function selftest() {
  const src = "steps:\n  - uses: actions/checkout@v7\n  - uses: ./.github/actions/local\n    with: { a: 1 }\n  - uses: 'owner/repo/sub@main'\n  - uses: actions/setup-node@0123456789abcdef0123456789abcdef01234567 # v7\n  - uses: docker://alpine:3\n";
  const found = scan(src);
  const out = rewrite(src, (a, r) => (a === 'actions/checkout' && r === 'v7' ? 'a'.repeat(40) : a === 'owner/repo/sub' ? 'b'.repeat(40) : null));
  const ok = found.length === 3 && found.filter((f) => !f.pinned).length === 2
    && out.includes(`uses: actions/checkout@${'a'.repeat(40)} # v7`) && out.includes(`uses: owner/repo/sub@${'b'.repeat(40)} # main`)
    && out.includes('uses: ./.github/actions/local') && scan(out).every((f) => f.pinned);
  console.log(ok ? 'pin-actions selftest: passed' : 'pin-actions selftest: FAILED');
  return ok ? 0 : 1;
}

if (process.argv.includes('--selftest')) process.exit(selftest());
const list = files();
if (process.argv.includes('--write')) {
  const cache = new Map(); let changed = 0; const failed = new Set();
  const resolve = (action, ref) => {
    const repo = action.split('/').slice(0, 2).join('/'), key = `${repo}@${ref}`;
    if (!cache.has(key)) {
      try { cache.set(key, execFileSync('gh', ['api', `repos/${repo}/commits/${ref}`, '--jq', '.sha'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()); }
      catch { cache.set(key, null); failed.add(key); }
    }
    return /^[0-9a-f]{40}$/.test(cache.get(key) || '') ? cache.get(key) : null;
  };
  for (const f of list) {
    const before = readFileSync(join(root, f), 'utf8'), after = rewrite(before, resolve);
    if (after !== before) { writeFileSync(join(root, f), after); changed++; }
  }
  console.log(`Pinned ${[...cache.values()].filter(Boolean).length} action version(s) across ${changed} file(s).`);
  if (failed.size) { console.error(`Could not resolve: ${[...failed].join(', ')}`); process.exit(1); }
} else {
  const loose = list.flatMap((f) => scan(readFileSync(join(root, f), 'utf8')).filter((u) => !u.pinned).map((u) => `${f}:${u.line + 1}  ${u.action}@${u.ref}`));
  const total = list.reduce((n, f) => n + scan(readFileSync(join(root, f), 'utf8')).length, 0);
  if (loose.length) { console.error(`${loose.length} of ${total} action reference(s) are not pinned to a commit:\n  ${loose.slice(0, 40).join('\n  ')}${loose.length > 40 ? `\n  ...and ${loose.length - 40} more` : ''}\nRun: node scripts/pin-actions.mjs --write`); process.exit(1); }
  console.log(`All ${total} action references are pinned to a commit. ✓`);
}
