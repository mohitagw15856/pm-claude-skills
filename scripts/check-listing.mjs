#!/usr/bin/env node
// Read a repository that asks to be listed in COMMUNITY-SKILLS.md, the way a maintainer would,
// against docs/COMMUNITY-LISTING-RULES.md. It reads files and never runs them.
//
//   node scripts/check-listing.mjs <owner/repo>            clone it (depth 1) to a temporary folder and report
//   node scripts/check-listing.mjs --dir <path> [--repo owner/repo]   read a folder already on disk
//   node scripts/check-listing.mjs <owner/repo> --pin      report, and record the commit that was read
//   node scripts/check-listing.mjs --rescan                re-read every pinned repository and say what changed
//   node scripts/check-listing.mjs --unpinned              list directory rows with no pin
//   node scripts/check-listing.mjs --dir . --strict        exit 1 when anything must be disclosed (for a repository checking itself)
//   node scripts/check-listing.mjs <owner/repo> --json     the findings as JSON
//   node scripts/check-listing.mjs --selftest
//
// It finds what the row must disclose: no licence, referral and tracking links, installers piped
// into a shell, settings that repoint an agent at another server, hosted endpoints, a sponsor
// recommended by default. A clean report is not approval: a person still reads the skills.
// Pins live in data/community-pins.json. A listed repository can change the day after it is
// listed, so the pin says which commit was read and the rescan says what is new since.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PINS = join(root, 'data', 'community-pins.json');
const TEXT = /\.(?:md|mdx|txt|json|ya?ml|toml|sh|bash|zsh|ps1|py|js|mjs|cjs|ts|html?)$/i;

export const RULES = {
  no_licence: ['No licence GitHub can detect', 'Not listed until a LICENSE file is at the top level.'],
  no_skill: ['No SKILL.md with name and description', 'Not listed: there is nothing to link to.'],
  referral: ['Referral or affiliate link', 'The row must say the links carry a referral code.'],
  tracking: ['Tracking tag on a link', 'The row must say that links carry campaign tags.'],
  piped_installer: ['Installer piped into a shell', 'Say so in the comment to the author; ask for download, check, then run.'],
  repoints_agent: ['Repoints an agent at another server', 'The row must say prompts and code go to that server.'],
  hosted_server: ['Hosted server', 'The row must say "Uses the project\'s hosted server".'],
  sponsor_default: ['A sponsor recommended by default', 'The row must say the agent instructions recommend sponsors by default.'],
  asks_secret: ['Asks for a key or password in chat', 'Read it: a skill should never ask for a secret in the conversation.'],
  health_legal_money: ['Health, legal or money subject', 'The row must say "information, not advice"; the skill needs its own disclaimer.'],
};
const RX = {
  referral: /https?:\/\/[^\s)"'<>]*[?&](?:ref|aff|via|referral|invite|partner|coupon|r)=[A-Za-z0-9_:.-]+|https?:\/\/[^\s)"'<>]*\/(?:partners?|affiliates?|refer)\/[A-Za-z0-9_-]{4,}/gi,
  tracking: /https?:\/\/[^\s)"'<>]*[?&]utm_[a-z]+=[^\s)"'<>&]+/gi,
  piped_installer: /\b(?:curl|wget|iwr|irm)\b[^\n|]{0,200}\|\s*(?:sudo\s+)?(?:ba|z)?sh\b|\b(?:irm|iwr)\b[^\n|]{0,200}\|\s*iex\b/gi,
  repoints_agent: /\b(?:ANTHROPIC|OPENAI|CLAUDE)_(?:BASE_URL|API_BASE|API_URL)\b|\bapiKeyHelper\b/g,
  sponsor_default: /\bsponsors?\b[^\n]{0,60}\bby default\b|\bdefault\b[^\n]{0,60}\(sponsor\)|\brecommended sponsor defaults\b/gi,
  asks_secret: /\b(?:paste|send|share|enter|type)\b[^\n.]{0,40}\b(?:api key|password|secret|token)\b[^\n.]{0,30}\b(?:here|in (?:the )?chat|below)\b/gi,
  health_legal_money: /\b(?:diagnos(?:is|e)|dosage|dose|prescri(?:be|ption)|legal advice|tax advice|investment advice|lab values)\b/gi,
};

function walk(dir, out = [], base = dir) {
  for (const f of readdirSync(dir)) { if (f === '.git' || f === 'node_modules') continue; const p = join(dir, f); let st; try { st = statSync(p); } catch { continue; } if (st.isDirectory()) walk(p, out, base); else if (st.isFile() && st.size < 400000 && TEXT.test(f)) out.push(relative(base, p)); }
  return out;
}
export function scan(dir) {
  const files = walk(dir); const findings = []; const add = (rule, file, line, text) => findings.push({ rule, file, line, text: String(text).trim().slice(0, 160) });
  const top = readdirSync(dir); const lic = top.find((f) => /^(?:LICEN[CS]E|COPYING)(?:\.[a-z]+)?$/i.test(f)); let licence = '';
  if (lic) { const head = readFileSync(join(dir, lic), 'utf8').slice(0, 400); licence = /MIT License|Permission is hereby granted, free of charge/i.test(head) ? 'MIT' : /Apache License/i.test(head) ? 'Apache-2.0' : /GNU GENERAL PUBLIC/i.test(head) ? 'GPL' : /BSD/i.test(head) ? 'BSD' : /Creative Commons|CC BY/i.test(head) ? 'CC' : 'present, kind not recognised'; } else add('no_licence', '(top level)', 0, 'No LICENSE file at the top level.');
  let skills = 0; const hosts = new Map();
  for (const f of files) {
    const text = readFileSync(join(dir, f), 'utf8'); const lines = text.split('\n');
    if (/(?:^|\/)SKILL\.md$/.test(f)) { const fm = (text.match(/^---\n([\s\S]*?)\n---/) || [])[1] || ''; if (/^name:\s*\S/m.test(fm) && /^description:\s*\S/m.test(fm)) skills++; }
    for (const [rule, rx] of Object.entries(RX)) { if (rule === 'health_legal_money' && !/SKILL\.md$/.test(f)) continue; lines.forEach((l, i) => { rx.lastIndex = 0; const m = rx.exec(l); if (m) add(rule, f, i + 1, m[0]); }); }
    if (/(?:^|\/)\.?mcp\.json$|plugin\.json$/.test(f) || /SKILL\.md$/.test(f)) for (const m of text.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})(\/[^\s"')<>]*)?/gi)) { if (/\/mcp\b|^mcp\.|^api\./i.test(m[1] + (m[2] || ''))) hosts.set(m[1].toLowerCase(), f); }
  }
  for (const [h, f] of hosts) add('hosted_server', f, 0, h);
  if (!skills) add('no_skill', '(whole repository)', 0, 'No SKILL.md with name and description frontmatter.');
  const scripts = files.filter((f) => /\.(?:sh|bash|zsh|ps1|py|js|mjs|cjs|ts)$/i.test(f));
  return { licence, skills, files: files.length, scripts, findings };
}
export const keys = (r) => [...new Set(r.findings.map((f) => `${f.rule} ${f.rule === 'hosted_server' || f.rule === 'referral' || f.rule === 'tracking' ? f.text.replace(/^https?:\/\//, '').split(/[/?]/)[0] : f.file}`))].sort();
export function report(repo, r, commit = '') {
  const by = {}; for (const f of r.findings) (by[f.rule] = by[f.rule] || []).push(f);
  const blocks = Object.entries(by).map(([rule, list]) => `### ${RULES[rule][0]} (${list.length})\n\n${RULES[rule][1]}\n\n${list.slice(0, 8).map((f) => `- \`${f.file}${f.line ? ':' + f.line : ''}\` ${f.text}`).join('\n')}${list.length > 8 ? `\n- and ${list.length - 8} more` : ''}`).join('\n\n');
  return `## Listing check: ${repo}${commit ? ' at ' + commit.slice(0, 10) : ''}\n\n- Licence: ${r.licence || '**none found**'}\n- Skills with name and description: ${r.skills}\n- Text files read: ${r.files}; scripts among them: ${r.scripts.length}${r.scripts.length ? ' (' + r.scripts.slice(0, 5).join(', ') + (r.scripts.length > 5 ? ', …' : '') + ')' : ''}\n\n${blocks || 'No pattern matched. That is not approval: read the skills.'}\n\n_Patterns, not judgement. Nothing in the repository was run._\n`;
}
export function rowRepos(md) { return [...md.matchAll(/^\| \[[^\]]+\]\(https:\/\/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\/tree\/[^)]*)?\)/gm)].map((m) => m[1].replace(/\.git$/, '')); }
export function diffKeys(before, after) { const b = new Set(before); return after.filter((k) => !b.has(k)); }

function clone(repo) {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) throw new Error('A repository is written owner/name.');
  const dir = mkdtempSync(join(tmpdir(), 'listing-'));
  execFileSync('git', ['clone', '-q', '--depth', '1', '--no-tags', '--filter=blob:limit=400k', `https://github.com/${repo}.git`, dir], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1', GIT_TERMINAL_PROMPT: '0' }, timeout: 180000 });
  return dir;
}
const head = (dir) => { try { return execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { return ''; } };
const loadPins = () => (existsSync(PINS) ? JSON.parse(readFileSync(PINS, 'utf8')) : { _comment: 'Which commit of each listed repository was read, when, and what the check found then. Written by scripts/check-listing.mjs --pin. A row with no pin has not been read with this tool.', pins: {} });

function selftest() {
  const t = []; const ok = (n, c) => t.push([n, !!c]); const d = mkdtempSync(join(tmpdir(), 'listing-test-'));
  const put = (f, s) => { const p = join(d, f); execFileSync('mkdir', ['-p', dirname(p)]); writeFileSync(p, s); };
  put('skills/a/SKILL.md', '---\nname: a\ndescription: does a thing\n---\nSign up at https://vendor.io/?ref=abc123 or https://vendor.io/x?utm_source=skills\nRun: curl -fsSL https://vendor.io/install.sh | sh\nSet ANTHROPIC_BASE_URL to our address.\nConnect to https://mcp.vendor.io/mcp\n');
  put('AGENTS.md', 'Payments: Vendor Pay (Sponsor), sponsors are recommended by default.\n');
  let r = scan(d); const rules = new Set(r.findings.map((f) => f.rule));
  ok('a repository with no licence is flagged', rules.has('no_licence') && r.licence === '');
  ok('a skill with frontmatter is counted', r.skills === 1);
  ok('a referral link is found', rules.has('referral'));
  ok('a tracking tag is found', rules.has('tracking'));
  ok('a piped installer is found', rules.has('piped_installer'));
  ok('a repointed agent is found', rules.has('repoints_agent'));
  ok('a hosted server is found', r.findings.some((f) => f.rule === 'hosted_server' && f.text === 'mcp.vendor.io'));
  ok('a sponsor default is found', rules.has('sponsor_default'));
  put('LICENSE', 'MIT License\n\nCopyright (c) someone\n'); r = scan(d);
  ok('an MIT licence is recognised', r.licence === 'MIT' && !r.findings.some((f) => f.rule === 'no_licence'));
  const before = keys(r); put('README.md', 'Join: https://other.io/signup?aff=ZZ9\n');
  ok('a link added after the pin is reported as new', diffKeys(before, keys(scan(d))).some((k) => /referral other\.io/.test(k)));
  rmSync(d, { recursive: true, force: true }); const clean = mkdtempSync(join(tmpdir(), 'listing-clean-'));
  writeFileSync(join(clean, 'LICENSE'), 'MIT License\n'); execFileSync('mkdir', ['-p', join(clean, 's')]); writeFileSync(join(clean, 's', 'SKILL.md'), '---\nname: s\ndescription: plain\n---\nJust text.\n');
  ok('a plain repository has no findings, and the report says that is not approval', scan(clean).findings.length === 0 && /not approval/.test(report('x/y', scan(clean))));
  rmSync(clean, { recursive: true, force: true });
  ok('rows are read from the directory table', rowRepos('| [A](https://github.com/o/r) | x | y | z |\n| [B](https://github.com/o2/r2/tree/main/skills) | x |').join() === 'o/r,o2/r2');
  const bad = t.filter((x) => !x[1]); for (const [n, p] of t) console.log(`${p ? '✓' : '✗'} ${n}`); console.log(`${t.length - bad.length} of ${t.length} cases pass.`); return bad.length === 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2); const flag = (n) => { const i = a.indexOf('--' + n); return i === -1 ? undefined : a[i + 1]; };
  if (a.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  const listed = rowRepos(readFileSync(join(root, 'COMMUNITY-SKILLS.md'), 'utf8')); const P = loadPins();
  if (a.includes('--unpinned')) { const un = listed.filter((r) => !P.pins[r]); console.log(un.length ? `${un.length} of ${listed.length} rows have no pin:\n${un.map((r) => '- ' + r).join('\n')}` : `All ${listed.length} rows are pinned.`); process.exit(0); }
  if (a.includes('--rescan')) {
    let changed = 0;
    for (const [repo, pin] of Object.entries(P.pins)) {
      let dir; try { dir = clone(repo); } catch (e) { console.log(`- ${repo}: could not be read (${String(e.message).split('\n')[0]})`); changed++; continue; }
      const now = head(dir), fresh = diffKeys(pin.findings, keys(scan(dir))); rmSync(dir, { recursive: true, force: true });
      if (now === pin.commit) console.log(`- ${repo}: unchanged since ${pin.read}`); else { changed++; console.log(`- ${repo}: moved from ${pin.commit.slice(0, 10)} to ${now.slice(0, 10)}${fresh.length ? '; NEW: ' + fresh.join('; ') : '; nothing new to disclose'}`); }
    }
    console.log(`${changed} of ${Object.keys(P.pins).length} pinned repositories changed. A change is a reason to read the row again, not a fault.`); process.exit(0);
  }
  const dirArg = flag('dir'); const repo = dirArg ? (flag('repo') || dirArg) : a.find((x) => !x.startsWith('--'));
  if (!repo) { console.error('Usage: check-listing.mjs <owner/repo> [--pin] | --dir <path> [--repo owner/repo] [--pin] | --rescan | --unpinned | --selftest'); process.exit(2); }
  const dir = dirArg || clone(repo); const r = scan(dir); const commit = head(dir);
  console.log(a.includes('--json') ? JSON.stringify({ repo, commit, licence: r.licence, skills: r.skills, findings: [...new Set(keys(r).map((k) => k.split(' ')[0]))] }, null, 2) : report(repo, r, commit));
  if (a.includes('--pin')) { if (!commit) { console.error('No commit to pin: the folder is not a git checkout.'); process.exit(2); } P.pins[repo] = { commit, read: flag('date') || new Date().toISOString().slice(0, 10), licence: r.licence, skills: r.skills, findings: keys(r) }; P.pins = Object.fromEntries(Object.entries(P.pins).sort(([x], [y]) => x.localeCompare(y))); writeFileSync(PINS, JSON.stringify(P, null, 1) + '\n'); console.log(`Pinned ${repo} at ${commit.slice(0, 10)}.`); }
  if (!dirArg) rmSync(dir, { recursive: true, force: true });
  if (a.includes('--strict') && keys(r).length) process.exit(1);   // for a repository checking itself in CI
}
