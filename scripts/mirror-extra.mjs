#!/usr/bin/env node
// Push main and the release tags to one more git host from this machine, for mirrors
// that the scheduled workflow does not cover (AtomGit, Gitea instances, a company
// GitLab). It runs locally with your own SSH key, so it costs no GitHub Actions minutes
// and needs no repository secret.
//
//   node scripts/mirror-extra.mjs --host atomgit.com --repo owner/pm-claude-skills           # print what would run
//   node scripts/mirror-extra.mjs --host atomgit.com --repo owner/pm-claude-skills --push    # do it
//   node scripts/mirror-extra.mjs --list                                                     # hosts it knows
//
// Before the first push: create an empty repository on the host and add your SSH public
// key to your account there. Gitee and GitCode are already handled by
// .github/workflows/mirror-china.yml; use this for anything else. Unlike that workflow,
// this pushes the repository as it is and does not put the Chinese README first.
//
// The host names below are the publicly known ones; this script has not been run against
// them by the maintainers. A host not on the list needs --any-host.
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const KNOWN = ['atomgit.com', 'gitcode.com', 'gitee.com', 'jihulab.com', 'gitlink.org.cn', 'codeup.aliyun.com', 'e.coding.net'];
const HOST = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
const REPO = /^[A-Za-z0-9_.-]+(\/[A-Za-z0-9_.-]+){1,3}$/;

export function remoteUrl(host, repo, { anyHost = false } = {}) {
  const h = String(host || '').toLowerCase();
  if (!HOST.test(h)) throw new Error('--host must be a host name such as atomgit.com');
  if (!anyHost && !KNOWN.includes(h)) throw new Error(`${h} is not a host this script knows (${KNOWN.join(', ')}). Pass --any-host if you are sure.`);
  const r = String(repo || '').replace(/\.git$/, '');
  if (!REPO.test(r) || r.split('/').some((p) => p === '.' || p === '..' || p.startsWith('-'))) throw new Error('--repo must look like owner/name');
  return `git@${h}:${r}.git`;
}

export function plan(url) {
  // Only main and the v* release tags leave the machine: no other branches, no notes.
  return [['git', ['push', url, 'refs/heads/main:refs/heads/main']], ['git', ['push', url, 'refs/tags/v*:refs/tags/v*']]];
}

function selftest() {
  let pass = 0, fail = 0;
  const check = (n, ok) => { if (ok) pass++; else { fail++; console.error('  ✗ ' + n); } };
  const throws = (fn) => { try { fn(); return false; } catch { return true; } };
  check('known host builds an SSH address', remoteUrl('atomgit.com', 'me/pm-claude-skills') === 'git@atomgit.com:me/pm-claude-skills.git');
  check('a trailing .git is not doubled', remoteUrl('gitee.com', 'me/x.git') === 'git@gitee.com:me/x.git');
  check('host is lower-cased', remoteUrl('AtomGit.com', 'me/x') === 'git@atomgit.com:me/x.git');
  check('unknown host refused', throws(() => remoteUrl('example.org', 'me/x')));
  check('unknown host allowed with anyHost', remoteUrl('git.example.org', 'me/x', { anyHost: true }) === 'git@git.example.org:me/x.git');
  check('a host with an option-like value refused', throws(() => remoteUrl('-oProxyCommand=x', 'me/x', { anyHost: true })));
  check('a host with a path refused', throws(() => remoteUrl('atomgit.com/evil', 'me/x')));
  check('repo without an owner refused', throws(() => remoteUrl('atomgit.com', 'x')));
  check('repo with a parent segment refused', throws(() => remoteUrl('atomgit.com', '../x/y')));
  check('repo starting with a dash refused', throws(() => remoteUrl('atomgit.com', '-x/y')));
  check('repo with a space refused', throws(() => remoteUrl('atomgit.com', 'me/x y')));
  const p = plan('git@atomgit.com:me/x.git');
  check('the plan pushes main and v* tags only', p.length === 2 && p[0][1][2] === 'refs/heads/main:refs/heads/main' && p[1][1][2] === 'refs/tags/v*:refs/tags/v*');
  console.log(`mirror-extra: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

function main() {
  const argv = process.argv.slice(2);
  const flag = (n) => argv.includes(`--${n}`);
  const opt = (n) => { const i = argv.indexOf(`--${n}`); return i !== -1 && argv[i + 1] !== undefined ? argv[i + 1] : ''; };
  if (flag('selftest')) return selftest();
  if (flag('list')) { console.log(KNOWN.join('\n')); return; }
  if (!opt('host') || !opt('repo')) { console.error('Usage: node scripts/mirror-extra.mjs --host <host> --repo <owner/name> [--push] [--any-host]'); process.exit(2); }
  const url = remoteUrl(opt('host'), opt('repo'), { anyHost: flag('any-host') });
  const steps = plan(url);
  if (!flag('push')) {
    console.log('Would run (add --push to do it):');
    for (const [cmd, args] of steps) console.log(`  ${cmd} ${args.join(' ')}`);
    return;
  }
  for (const [cmd, args] of steps) {
    console.log(`$ ${cmd} ${args.join(' ')}`);
    execFileSync(cmd, args, { cwd: root, stdio: 'inherit' });
  }
  console.log(`Mirrored main and the release tags to ${url}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
