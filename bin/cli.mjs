#!/usr/bin/env node
// pm-claude-skills — cross-platform installer for the skill library.
// Works on Windows / macOS / Linux (pure Node, no bash, no git required).
//
//   npx pm-claude-skills add --agent codex
//   npx pm-claude-skills add --agent claude        # skills + subagents + commands
//   npx pm-claude-skills add --agent cursor        # .mdc rules into ./.cursor/rules
//   npx pm-claude-skills list
//
// Flags for `add`:
//   --agent <name>   see `list` (required)
//   --bundle <a,b>   only the skills in these bundles (e.g. pm-china-work,pm-cv)
//   --skills <a,b>   only these skills (e.g. a starter pack); combines with --bundle
//   --target <path>  override the default install directory
//   --link           symlink instead of copy (native agents; falls back to copy)
//   --lts            only long-term-support skills, refused unless each SKILL.md matches its pin (docs/LTS.md)
//   --dry-run        print what would happen without writing
import { simoSays } from './simo-ascii.mjs';
import { readdirSync, existsSync, mkdirSync, rmSync, cpSync, symlinkSync, copyFileSync, statSync, readFileSync, writeFileSync, accessSync, constants as fsConstants } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { liteify } from './lib/lite.mjs';
import { loadProfile, profileMarkdown, PROFILE_DESCRIPTION } from './lib/profile.mjs';
import { loadConfig, satisfies } from './lib/teamconfig.mjs';

const PKG_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const STAR = '⭐ Find this useful? Star the repo: https://github.com/mohitagw15856/pm-claude-skills\n💛 The free playground runs are sponsor-funded — fund more: https://github.com/sponsors/mohitagw15856';
const VERSION = (() => {
  try { return createRequire(import.meta.url)('../package.json').version; } catch { return '0.0.0'; }
})();

// qwen, iflow and kimi read native SKILL.md folders (paths checked against each tool's docs, 2026-11-10).
// muse is Muse Code, Meta's coding agent (path from dev.meta.ai/docs/muse-code/extending, read 2026-12-07; not run here).
const NATIVE = new Set(['claude', 'hermes', 'codex', 'openclaw', 'copilot', 'gemini', 'qwen', 'iflow', 'kimi', 'muse']);
// Rule-file agents install generated files from exports/<agent> (ext per agent).
const RULEFILE = { cursor: '.mdc', windsurf: '.md', aider: '.md', kilocode: '.md' };
// Generated rule-file agents: rule files are written at install time from skills/,
// so the package does not carry thousands of near-identical files per tool.
// Formats follow each tool's documented rule frontmatter (checked 2026-10-04).
const yamlString = (s) => JSON.stringify(String(s));
const GENERATED = {
  trae: {
    dir: ['.trae', 'rules'],
    note: 'Trae applies each rule when its description matches the task (apply intelligently).',
    render: (d, body) => `---\ndescription: ${yamlString(d)}\nalwaysApply: false\n---\n\n${body}\n`,
  },
  qoder: {
    dir: ['.qoder', 'rules'],
    note: 'Qoder applies each rule by model decision, from its description.',
    render: (d, body) => `---\ntrigger: model_decision\ndescription: ${yamlString(d)}\n---\n\n${body}\n`,
  },
  lingma: {
    dir: ['.lingma', 'rules'],
    maxChars: 10000,
    note: 'Lingma applies each rule by model decision. It truncates any rule file over 10,000 characters.',
    render: (d, body) => `---\ntrigger: model_decision\ndescription: ${yamlString(d)}\n---\n\n${body}\n`,
  },
  codebuddy: {
    dir: ['.codebuddy', 'rules'],
    note: 'CodeBuddy loads each rule on demand when its description is relevant.',
    render: (d, body) => `---\ndescription: ${yamlString(d)}\nalwaysApply: false\nenabled: true\n---\n\n${body}\n`,
  },
};
const AGENTS = [...NATIVE, ...Object.keys(RULEFILE), ...Object.keys(GENERATED)];
// Kimi renamed its home directory between the older Kimi CLI and Kimi Code CLI.
// Honour KIMI_CODE_HOME, then whichever directory already exists, newest first.
function kimiSkillsDir() {
  if (process.env.KIMI_CODE_HOME) return join(process.env.KIMI_CODE_HOME, 'skills');
  const next = join(homedir(), '.kimi-code'), legacy = join(homedir(), '.kimi');
  return join(!existsSync(next) && existsSync(legacy) ? legacy : next, 'skills');
}
const defaultTarget = (agent) => ({
  claude: join(homedir(), '.claude', 'skills'),
  hermes: join(homedir(), '.hermes', 'skills'),
  codex: join(homedir(), '.codex', 'skills'),
  openclaw: join(homedir(), '.openclaw', 'skills'),
  gemini: join(homedir(), '.gemini', 'skills'),      // Gemini CLI reads native SKILL.md here (or .gemini/skills in a project)
  copilot: join(process.cwd(), '.github', 'skills'),   // Copilot coding agent reads native SKILL.md here
  qwen: join(homedir(), '.qwen', 'skills'),            // Qwen Code: ~/.qwen/skills (or .qwen/skills in a project)
  iflow: join(homedir(), '.iflow', 'skills'),          // iFlow CLI: ~/.iflow/skills (or .iflow/skills in a project)
  kimi: kimiSkillsDir(),                               // Kimi Code CLI: ~/.kimi-code/skills; older Kimi CLI: ~/.kimi/skills
  muse: join(homedir(), '.agents', 'skills'),          // Muse Code: ~/.agents/skills (or <repo>/.agents/skills with --target)
  cursor: join(process.cwd(), '.cursor', 'rules'),
  windsurf: join(process.cwd(), '.windsurf', 'rules'),
  aider: join(process.cwd(), '.aider', 'skills'),
  kilocode: join(process.cwd(), '.kilocode', 'rules'),
  ...Object.fromEntries(Object.entries(GENERATED).map(([k, g]) => [k, join(process.cwd(), ...g.dir)])),
}[agent]);

// Split a SKILL.md into its description and body (CRLF-safe).
function splitSkill(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { description: '', body: text.trim() };
  const d = m[1].split(/\r?\n/).map((l) => l.match(/^description:\s*(.*)$/)).find(Boolean);
  const description = d ? d[1].trim().replace(/^"([\s\S]*)"$/, '$1').replace(/^'([\s\S]*)'$/, '$1') : '';
  return { description, body: text.slice(m[0].length).trim() };
}

// --skills a,b → the set of those skill names (each must exist), or null for no filter.
function skillsFilter(value) {
  if (value === undefined || value === null) return null;
  const names = String(value).split(',').map((s) => s.trim()).filter(Boolean);
  if (!names.length) { console.error('Error: --skills needs at least one skill name, e.g. --skills standing-orders,cash-watch'); process.exit(2); }
  for (const n of names) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n)) { console.error(`Error: "${n}" is not a skill name.`); process.exit(2); }
    if (!existsSync(join(PKG_ROOT, 'skills', n, 'SKILL.md'))) { console.error(`Error: no skill called "${n}". Search with: npx pm-claude-skills find "<what you need>"`); process.exit(2); }
  }
  return new Set(names);
}

// --bundle a,b → the set of skill names in those bundles, or null for no filter.
function bundleFilter(value) {
  if (value === undefined || value === null) return null;
  const names = String(value).split(',').map((s) => s.trim()).filter(Boolean);
  if (!names.length) { console.error('Error: --bundle needs at least one bundle name, e.g. --bundle pm-china-work'); process.exit(2); }
  const allowed = new Set();
  for (const b of names) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(b)) { console.error(`Error: "${b}" is not a bundle name.`); process.exit(2); }
    const dir = join(PKG_ROOT, 'plugins', b, 'skills');
    if (!existsSync(dir)) { console.error(`Error: no bundle called "${b}". See the bundles in plugins/.`); process.exit(2); }
    for (const s of readdirSync(dir)) if (existsSync(join(dir, s, 'SKILL.md'))) allowed.add(s);
  }
  return allowed;
}

function parse(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--link') out.link = true;
    else if (a === '--dry-run') out.dryRun = true;
    else if (a === '--lite') out.lite = true;
    else if (a === '--lts') out.lts = true;
    else if (a === '--no-profile') out.noProfile = true;
    else if (a === '--yes' || a === '-y') out.yes = true;
    else if (a === '--no-backup') out.noBackup = true;
    else if (a === '--no-config') out.noConfig = true;
    else if (a === '--no-doctor') out.noDoctor = true;
    else if (a === '--all-skills') out.allSkills = true;
    else if (a === '--check') out.check = true;
    else if (a === '--json') out.json = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--version' || a === '-v') out.version = true;
    else if (a.startsWith('--')) { out[a.slice(2)] = argv[i + 1]; i++; }
    else out._.push(a);
  }
  return out;
}

function listFiles(dir, ext) {
  const out = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out.push(...listFiles(p, ext));
    else if (p.endsWith(ext)) out.push(p);
  }
  return out;
}

const PLAYGROUND = 'https://mohitagw15856.github.io/pm-claude-skills';

// Read a skill's YAML frontmatter (name + description) without a YAML dependency.
function readFrontmatter(file) {
  const txt = readFileSync(file, 'utf8');
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return fm;
}

// Build an index of the bundled skills from skills/<name>/SKILL.md frontmatter.
function readSkillIndex() {
  const skillsDir = join(PKG_ROOT, 'skills');
  if (!existsSync(skillsDir)) return [];
  const out = [];
  for (const e of readdirSync(skillsDir)) {
    const p = join(skillsDir, e, 'SKILL.md');
    if (!existsSync(p)) continue;
    const fm = readFrontmatter(p);
    out.push({ name: fm.name || e, description: fm.description || '' });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

// `search [query…]` — find skills by name/description. `--json` for tooling
// (Raycast / Alfred / scripts), `--limit N` to cap results.
function search(opts) {
  const terms = opts._.slice(1).map((t) => String(t).toLowerCase()).filter(Boolean);
  let items = readSkillIndex();
  if (terms.length) {
    items = items
      .map((s) => {
        const name = s.name.toLowerCase();
        const hay = `${name} ${s.description.toLowerCase()}`;
        let score = 0;
        for (const t of terms) {
          if (!hay.includes(t)) return { ...s, score: -1 };
          score += name.includes(t) ? 2 : 1;
          if (name === t) score += 3;
        }
        return { ...s, score };
      })
      .filter((s) => s.score >= 0)
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }
  let limit;
  if (opts.limit != null) {
    const parsed = Number(opts.limit);
    if (!Number.isInteger(parsed) || parsed < 1) {
      console.error(`Error: --limit must be a positive integer (got "${opts.limit}").`);
      process.exit(2);
    }
    limit = parsed;
  } else {
    limit = opts.json ? items.length : 25;
  }
  const shown = items.slice(0, limit);

  if (opts.json) {
    console.log(JSON.stringify(shown.map(({ name, description }) => ({
      name,
      description,
      summary: description.split(/(?<=[.!?])\s/)[0],
      url: `${PLAYGROUND}/?skill=${name}`,
    })), null, 2));
    return;
  }
  if (!shown.length) {
    console.log(`No skills match "${terms.join(' ')}". Try a broader term, or: npx pm-claude-skills search`);
    return;
  }
  const q = terms.length ? ` matching "${terms.join(' ')}"` : '';
  const more = items.length > shown.length ? `  (showing ${shown.length} of ${items.length} — narrow your query or pass --limit)` : '';
  console.log(`${items.length} skill(s)${q}:${more}\n`);
  for (const s of shown) {
    const summary = s.description.split(/(?<=[.!?])\s/)[0].slice(0, 100);
    console.log(`  \x1b[1m${s.name}\x1b[0m`);
    if (summary) console.log(`    ${summary}`);
    console.log(`    ▶ ${PLAYGROUND}/?skill=${s.name}`);
  }
  console.log(`\nRun one:   npx pm-claude-skills run <skill> --text "…"`);
  console.log(`Install:   npx pm-claude-skills add --agent claude`);
  console.log(`\n${STAR}`);
}

function placeDir(src, dest, { link, dryRun }) {
  if (dryRun) { console.log(`  would install ${basename(src)} -> ${dest}`); return; }
  rmSync(dest, { recursive: true, force: true });
  if (link) {
    try { symlinkSync(src, dest, 'dir'); return; }
    catch { console.warn(`  (symlink unavailable, copying ${basename(src)})`); }
  }
  cpSync(src, dest, { recursive: true });
}

// The personal profile (bin/profile.mjs) goes next to the skills as one more
// file the agent reads: a skill for native agents, an always-on rule elsewhere.
function installProfile(agent, target, opts) {
  if (opts.noProfile) return;
  let profile = null;
  try { profile = loadProfile(); } catch (e) { console.warn(`  note: ${e.message}`); return; }
  if (!profile || !Object.keys(profile).length) return;
  if (opts.dryRun) { console.log('  would install your profile as pm-profile'); return; }
  const md = profileMarkdown(profile);
  if (NATIVE.has(agent)) {
    mkdirSync(join(target, 'pm-profile'), { recursive: true });
    writeFileSync(join(target, 'pm-profile', 'SKILL.md'), `---\nname: pm-profile\ndescription: ${yamlString(PROFILE_DESCRIPTION)}\n---\n\n${md}`);
  } else if (agent in RULEFILE) {
    const head = agent === 'cursor' ? `---\ndescription: ${yamlString(PROFILE_DESCRIPTION)}\nalwaysApply: true\n---\n\n` : '';
    writeFileSync(join(target, `pm-profile${RULEFILE[agent]}`), head + md);
  } else if (agent in GENERATED) {
    const out = GENERATED[agent].render(PROFILE_DESCRIPTION, md).replace('alwaysApply: false', 'alwaysApply: true').replace('trigger: model_decision', 'trigger: always_on');
    writeFileSync(join(target, 'pm-profile.md'), out);
  }
  console.log('  installed your profile as pm-profile (change it with "profile", skip it with --no-profile)');
}

// What `add` would write for one skill, so `sync --check` can compare.
function expectedFile(agent, name, target, lite) {
  const src = join(PKG_ROOT, 'skills', name, 'SKILL.md');
  if (!existsSync(src)) return null;
  const raw0 = readFileSync(src, 'utf8');
  if (NATIVE.has(agent)) return { path: join(target, name, 'SKILL.md'), content: lite ? liteify(raw0) : raw0 };
  if (agent in RULEFILE) {
    const f = join(PKG_ROOT, 'exports', agent, name + RULEFILE[agent]);
    return existsSync(f) ? { path: join(target, name + RULEFILE[agent]), content: readFileSync(f, 'utf8') } : null;
  }
  const raw = lite ? liteify(raw0) : raw0;
  if (/^deprecated:/m.test((raw.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [, ''])[1])) return null;
  const { description, body } = splitSkill(raw);
  return { path: join(target, `${name}.md`), content: GENERATED[agent].render(description, body) };
}

// `sync`: install exactly the set in .pm-skills.json; `sync --check` exits 1 when
// this machine does not match it (for CI and onboarding scripts).
function sync(opts) {
  const path = resolve(opts.config || '.pm-skills.json');
  let cfg;
  try { cfg = loadConfig(path, AGENTS); } catch (e) { console.error(`Error: ${e.message}`); process.exit(2); }
  if (cfg.version && !satisfies(VERSION, cfg.version)) {
    const msg = `this library is ${VERSION}, but ${basename(path)} asks for ${cfg.version}; run the matching version, e.g. npx pm-claude-skills@${String(cfg.version).replace(/^>=\s*/, '').replace(/\.x$|\.\*$/, '')} sync`;
    if (opts.check) { console.error(`✗ ${msg}`); process.exit(1); }
    console.warn(`warning: ${msg}`);
  }
  const set = new Set(cfg.bundles.length ? bundleFilter(cfg.bundles.join(',')) : []);
  for (const s of cfg.skills) {
    if (!existsSync(join(PKG_ROOT, 'skills', s, 'SKILL.md'))) { console.error(`Error: no skill called "${s}".`); process.exit(2); }
    set.add(s);
  }
  const lite = cfg.lite || !!opts.lite;
  const targetFor = (agent) => resolve(cfg.targets[agent] ? resolve(dirname(path), cfg.targets[agent]) : defaultTarget(agent));
  if (opts.check) {
    const problems = [];
    for (const agent of cfg.agents) {
      const target = targetFor(agent);
      for (const name of [...set].sort()) {
        const exp = expectedFile(agent, name, target, lite);
        if (!exp) continue;
        if (!existsSync(exp.path)) problems.push(`${agent}: ${name} is missing`);
        else if (readFileSync(exp.path, 'utf8') !== exp.content) problems.push(`${agent}: ${name} differs from version ${VERSION}`);
      }
    }
    if (problems.length) {
      console.error(`✗ Out of sync with ${basename(path)}: ${problems.length} problem(s). Run: npx pm-claude-skills sync`);
      for (const p of problems.slice(0, 20)) console.error(`  ${p}`);
      if (problems.length > 20) console.error(`  … and ${problems.length - 20} more`);
      process.exit(1);
    }
    console.log(`✓ In sync with ${basename(path)}: ${set.size} skill(s) for ${cfg.agents.join(', ')}.`);
    return;
  }
  for (const agent of cfg.agents) add({ ...opts, agent, _only: set, lite, target: targetFor(agent) });
}

// `lock`: write pm-skills.lock, a reproducible record of which library version
// and which exact skill contents (sha256 of each SKILL.md) this project uses.
// The set comes from .pm-skills.json when present, otherwise from what `add`
// recorded for this machine. `lock --check` exits 1 when the library this
// command runs from, or the installed copies on disk, no longer match the lock.
function lockCmd(opts) {
  const lockPath = resolve(opts.out || 'pm-skills.lock');
  const cfgPath = resolve(opts.config || '.pm-skills.json');
  let agents = [], set = new Set(), lite = !!opts.lite, targetFor, source;
  if (existsSync(cfgPath)) {
    let cfg;
    try { cfg = loadConfig(cfgPath, AGENTS); } catch (e) { console.error(`Error: ${e.message}`); process.exit(2); }
    agents = cfg.agents; lite = cfg.lite || lite; source = basename(cfgPath);
    for (const n of cfg.bundles.length ? bundleFilter(cfg.bundles.join(',')) : []) set.add(n);
    for (const n of cfg.skills) set.add(n);
    targetFor = (a) => resolve(cfg.targets[a] ? resolve(dirname(cfgPath), cfg.targets[a]) : defaultTarget(a));
  } else {
    const manifest = readManifest();
    const entries = Object.entries(manifest.installs);
    if (!entries.length) { console.error('Error: nothing to lock. Create .pm-skills.json (docs/TEAMS.md) or run: npx pm-claude-skills add --agent <agent>'); process.exit(2); }
    agents = entries.map(([a]) => a); source = 'installs.json';
    for (const [, rec] of entries) {
      if (Array.isArray(rec.skills) && rec.skills.length) { for (const n of rec.skills) set.add(n); continue; }
      const only = rec.bundle ? bundleFilter(rec.bundle) : null;
      for (const n of readdirSync(join(PKG_ROOT, 'skills'))) if (existsSync(join(PKG_ROOT, 'skills', n, 'SKILL.md')) && (!only || only.has(n))) set.add(n);
      lite = lite || !!rec.lite;
    }
    targetFor = (a) => resolve(manifest.installs[a]?.target || defaultTarget(a));
  }
  const names = [...set].sort();
  const hashOf = (name) => createHash('sha256').update(readFileSync(join(PKG_ROOT, 'skills', name, 'SKILL.md'))).digest('hex');
  if (opts.check) {
    let lock;
    try { lock = JSON.parse(readFileSync(lockPath, 'utf8')); } catch { console.error(`✗ No readable lockfile at ${lockPath}. Run: npx pm-claude-skills lock`); process.exit(2); }
    const problems = [];
    const locked = lock.skills || {};
    for (const n of names) if (!locked[n]) problems.push(`${n} is in the set but not in the lock`);
    for (const [n, rec] of Object.entries(locked)) {
      if (!set.has(n)) { problems.push(`${n} is locked but no longer in the set`); continue; }
      if (!existsSync(join(PKG_ROOT, 'skills', n, 'SKILL.md'))) { problems.push(`${n}: not in library ${VERSION}`); continue; }
      if (hashOf(n) !== rec.sha256) problems.push(`${n}: library ${VERSION} ships a different SKILL.md than the one locked (${lock.library})`);
    }
    for (const a of agents) {
      const target = targetFor(a);
      for (const n of names) {
        const exp = expectedFile(a, n, target, lite);
        if (!exp || !locked[n]) continue;
        if (!existsSync(exp.path)) problems.push(`${a}: ${n} is not installed at ${exp.path}`);
        else if (createHash('sha256').update(readFileSync(exp.path)).digest('hex') !== (locked[n].installed?.[a] || '')) problems.push(`${a}: installed ${n} differs from the locked copy`);
      }
    }
    if (problems.length) {
      console.error(`✗ ${basename(lockPath)}: ${problems.length} problem(s)`);
      for (const p of problems.slice(0, 25)) console.error(`  ${p}`);
      if (problems.length > 25) console.error(`  … and ${problems.length - 25} more`);
      console.error('Re-lock after an intentional update: npx pm-claude-skills lock');
      process.exit(1);
    }
    console.log(`✓ ${basename(lockPath)} matches library ${VERSION}: ${names.length} skill(s) for ${agents.join(', ')}.`);
    return;
  }
  const skills = {};
  for (const n of names) {
    if (!existsSync(join(PKG_ROOT, 'skills', n, 'SKILL.md'))) { console.error(`Error: no skill called "${n}".`); process.exit(2); }
    const installed = {};
    for (const a of agents) {
      const exp = expectedFile(a, n, targetFor(a), lite);
      if (exp) installed[a] = createHash('sha256').update(exp.content).digest('hex');
    }
    skills[n] = { sha256: hashOf(n), installed };
  }
  const lock = { lockfileVersion: 1, library: VERSION, generated: new Date().toISOString(), source, agents, lite, skills };
  if (opts.dryRun) { console.log(JSON.stringify(lock, null, 2)); return; }
  writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n');
  console.log(`Wrote ${basename(lockPath)}: library ${VERSION}, ${names.length} skill(s) for ${agents.join(', ')}. Commit it; CI runs: npx pm-claude-skills lock --check`);
}

// --lts: every chosen skill must be in the LTS line (data/lts.json) and its
// bundled SKILL.md must still have the pinned SHA-256; otherwise nothing is installed.
function ltsGuard(only) {
  if (!only) { console.error('Error: --lts needs --skills or --bundle, e.g. --skills prd-template --lts'); process.exit(2); }
  let lts;
  try { lts = JSON.parse(readFileSync(join(PKG_ROOT, 'data', 'lts.json'), 'utf8')); } catch { console.error('Error: data/lts.json is missing from this package.'); process.exit(1); }
  const pins = new Map((lts.skills || []).map((s) => [s.name, s.sha256]));
  const bad = [];
  for (const name of only) {
    if (!pins.has(name)) { bad.push(`${name} is not an LTS skill`); continue; }
    const h = createHash('sha256').update(readFileSync(join(PKG_ROOT, 'skills', name, 'SKILL.md'))).digest('hex');
    if (h !== pins.get(name)) bad.push(`${name}: SKILL.md does not match its LTS pin`);
  }
  if (bad.length) { for (const b of bad) console.error(`Error: ${b}.`); console.error(`LTS skills: ${[...pins.keys()].join(', ')}`); process.exit(1); }
  console.log(`LTS line ${lts.line}: ${only.size} skill(s) match their pins (supported until ${lts.until}).`);
}

function add(opts) {
  const agent = opts.agent;
  if (!agent || !AGENTS.includes(agent)) {
    console.error(`Error: --agent must be one of: ${AGENTS.join(', ')}.`);
    process.exit(2);
  }
  const fromBundles = bundleFilter(opts.bundle), fromSkills = skillsFilter(opts.skills);
  const only = opts._only || (fromBundles || fromSkills ? new Set([...(fromBundles || []), ...(fromSkills || [])]) : null);
  if (opts.lts) ltsGuard(only);
  if (opts.lite && opts.link) { console.error('Error: --lite writes condensed copies, so it cannot be combined with --link.'); process.exit(2); }
  if (opts.lite && agent in RULEFILE) console.log(`  note: --lite applies to native and generated agents; '${agent}' uses the pre-built rule files in exports/, which are installed in full.`);
  const skillsDir = join(PKG_ROOT, 'skills');
  if (!existsSync(skillsDir)) { console.error(`Error: bundled skills/ not found at ${skillsDir}.`); process.exit(1); }
  const target = resolve(opts.target || defaultTarget(agent));

  // Guard against installing into system-critical directories (e.g. a typo'd --target).
  const criticalPaths = ['/', '/usr', '/bin', '/etc', '/var', '/root', '/boot', '/proc', '/sys', '/dev'];
  if (criticalPaths.includes(target)) {
    console.error(`Error: Cannot install into a system-critical directory: ${target}`);
    process.exit(1);
  }

  let count = 0;

  console.log(`${opts.dryRun ? '[dry-run] ' : ''}Installing for '${agent}' into ${target}`);
  if (!opts.dryRun) mkdirSync(target, { recursive: true });

  if (agent in GENERATED) {
    const gen = GENERATED[agent];
    const tooLong = [];
    for (const name of readdirSync(skillsDir).sort()) {
      const src = join(skillsDir, name, 'SKILL.md');
      if (!existsSync(src)) continue;
      if (only && !only.has(name)) continue;
      const raw0 = readFileSync(src, 'utf8');
      const raw = opts.lite ? liteify(raw0) : raw0;
      if (/^deprecated:/m.test((raw.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [, ''])[1])) continue;
      const { description, body } = splitSkill(raw);
      const out = gen.render(description, body);
      if (gen.maxChars && out.length > gen.maxChars) tooLong.push(name);
      const dest = join(target, `${name}.md`);
      if (opts.dryRun) console.log(`  would write ${name}.md -> ${dest}`);
      else writeFileSync(dest, out);
      count++;
    }
    if (tooLong.length) console.log(`  note: ${tooLong.length} rule file(s) exceed ${gen.maxChars.toLocaleString('en')} characters and will be truncated by ${agent}: ${tooLong.slice(0, 5).join(', ')}${tooLong.length > 5 ? ', …' : ''}`);
  } else if (agent in RULEFILE) {
    const ext = RULEFILE[agent];
    // The npm package no longer carries pre-built rule files for every tool (they were
    // most of its size). The one tool asked for is built here from skills/, on first use:
    // into the package's own exports/ folder when that is writable (a clone, or the npx
    // cache), otherwise into a per-version folder in the system temp directory.
    let exportsRoot = join(PKG_ROOT, 'exports');
    let exportDir = join(exportsRoot, agent);
    const builder = join(PKG_ROOT, 'scripts', 'build-exports.mjs');
    if (!existsSync(exportDir) && existsSync(builder)) {
      let writable = true;
      try { accessSync(PKG_ROOT, fsConstants.W_OK); } catch { writable = false; }
      if (!writable) {
        exportsRoot = join(tmpdir(), `pm-claude-skills-exports-${VERSION}`);
        exportDir = join(exportsRoot, agent);
      }
      if (!existsSync(exportDir)) {
        console.log(`  building the ${agent} rule files from skills/ (first run)…`);
        try {
          execFileSync(process.execPath, [builder, '--platform', agent], { cwd: PKG_ROOT, stdio: 'ignore', env: { ...process.env, PM_SKILLS_EXPORTS_DIR: exportsRoot } });
        } catch { /* reported below */ }
      }
    }
    if (!existsSync(exportDir)) { console.error(`Error: could not build the ${agent} rule files. From a clone, run: node scripts/build-exports.mjs --platform ${agent}`); process.exit(1); }
    for (const f of listFiles(exportDir, ext).sort()) {
      if (basename(f) === 'README.md') continue;   // skip the generated index
      if (only && !only.has(basename(f, ext))) continue;
      const dest = join(target, basename(f));
      if (opts.dryRun) console.log(`  would install ${basename(f)} -> ${dest}`);
      else copyFileSync(f, dest);
      count++;
    }
    if (opts.private) console.log('  note: --private overlay applies to native agents (claude/hermes/codex/openclaw); for rule-file agents, use `serve --private` or export your private skills first.');
  } else {
    for (const name of readdirSync(skillsDir)) {
      const src = join(skillsDir, name);
      if (!existsSync(join(src, 'SKILL.md'))) continue;
      if (only && !only.has(name)) continue;
      placeDir(src, join(target, name), opts);
      if (opts.lite && !opts.dryRun) writeFileSync(join(target, name, 'SKILL.md'), liteify(readFileSync(join(src, 'SKILL.md'), 'utf8')));
      count++;
    }
    // Private overlay: a company's own skills merged on top of the public library
    // WITHOUT forking. Same-named private skills override the public one; the
    // rest are additive. (Mirrors `serve --private`; see docs/private-overlay.md.)
    if (opts.private) {
      const priv = resolve(opts.private);
      if (!existsSync(priv)) { console.error(`Error: --private dir not found: ${priv}`); process.exit(1); }
      let pc = 0;
      for (const name of readdirSync(priv)) {
        const src = join(priv, name);
        if (!statSync(src).isDirectory() || !existsSync(join(src, 'SKILL.md'))) continue;
        placeDir(src, join(target, name), opts);   // same name → overrides the public skill
        pc++; count++;
      }
      console.log(`  ${opts.dryRun ? 'would overlay' : 'overlaid'} ${pc} private skill(s) from ${priv}`);
    }
    // Claude Code also gets subagents, slash commands, and output-styles.
    if (agent === 'claude') {
      // Extras are siblings of `skills/` (…/.claude/{skills,agents,commands}),
      // so `dirname(target)` is only correct when the caller kept that layout.
      // With a custom --target that doesn't end in "skills", we'd otherwise
      // write agents/commands/output-styles into the parent of target and
      // pollute an unrelated directory. In that case, drop the extras next to
      // the skills instead of blindly walking up.
      const claudeRoot = basename(target) === 'skills' ? dirname(target) : target;
      for (const kind of ['agents', 'commands', 'output-styles']) {
        const src = join(PKG_ROOT, kind);
        if (!existsSync(src)) continue;
        const dest = join(claudeRoot, kind);
        if (!opts.dryRun) mkdirSync(dest, { recursive: true });
        for (const f of readdirSync(src)) {
          if (!f.endsWith('.md') || f === 'README.md') continue;
          if (opts.dryRun) console.log(`  would install ${kind}/${f} -> ${join(dest, f)}`);
          else copyFileSync(join(src, f), join(dest, f));
          count++;
        }
      }
    }
  }

  installProfile(agent, target, opts);
  console.log(`\n${opts.dryRun ? 'Would install' : 'Installed'} ${count} item(s) for '${agent}'.`);
  if (!opts.dryRun) {
    // Record when and where, so `doctor` can say what changed since and `lock` knows the set.
    try {
      const manifest = readManifest();
      manifest.installs[agent] = { ...(manifest.installs[agent] || {}), target, bundle: opts.bundle || '', skills: opts.skills ? String(opts.skills).split(',').map((x) => x.trim()).filter(Boolean) : [], lite: !!opts.lite, version: VERSION, when: new Date().toISOString() };
      writeManifest(manifest);
    } catch { /* state dir not writable: nothing depends on it */ }
    const note = {
      cursor: `Cursor will pick up the rules in ${target} on its next session.`,
      windsurf: `Windsurf will pick up the rules in ${target} on its next session.`,
      aider: `Load any of them with:  aider --read ${join(target, '<skill>.md')}`,
      kilocode: `Kilo Code will pick up the rules in ${target} on its next session.`,
      ...Object.fromEntries(Object.entries(GENERATED).map(([k, g]) => [k, `${g.note} Rules written to ${target}.`])),
    }[agent] || `Restart ${agent} — it auto-discovers SKILL.md skills in ${target} by their description.`;
    console.log(note);
    console.log(`\n${STAR}`);
  }
}

// ── setup / uninstall / update ────────────────────────────────────────────────
// A guided flow around `add`: detect agents, pick bundles, show the plan, back
// up anything we overwrite, record what we did so uninstall/update can undo or
// refresh it. State lives in ~/.pm-skills (override with PM_SKILLS_HOME, which
// the tests use for isolation).
const STATE_DIR = process.env.PM_SKILLS_HOME || join(homedir(), '.pm-skills');
const MANIFEST = join(STATE_DIR, 'installs.json');
const readManifest = () => { try { return JSON.parse(readFileSync(MANIFEST, 'utf8')); } catch { return { installs: {} }; } };
const writeManifest = (m) => { mkdirSync(STATE_DIR, { recursive: true }); writeFileSync(MANIFEST, JSON.stringify(m, null, 2) + '\n'); };

// Best-effort signs that an agent is used on this machine or in this project.
function detectAgents() {
  const home = homedir(), cwd = process.cwd();
  const marks = {
    claude: [join(home, '.claude')], hermes: [join(home, '.hermes')],
    codex: [join(home, '.codex')], openclaw: [join(home, '.openclaw')], gemini: [join(home, '.gemini'), join(cwd, '.gemini')],
    cursor: [join(home, '.cursor'), join(cwd, '.cursor')],
    windsurf: [join(home, '.codeium', 'windsurf'), join(cwd, '.windsurf')],
    aider: [join(home, '.aider.conf.yml'), join(cwd, '.aider.conf.yml')],
    kilocode: [join(cwd, '.kilocode')],
    copilot: [join(cwd, '.github', 'copilot-instructions.md'), join(cwd, '.github', 'skills'), join(home, '.copilot')],
    trae: [join(home, '.trae'), join(cwd, '.trae')], qoder: [join(home, '.qoder'), join(cwd, '.qoder')],
    lingma: [join(home, '.lingma'), join(cwd, '.lingma')], codebuddy: [join(home, '.codebuddy'), join(cwd, '.codebuddy')],
    qwen: [join(home, '.qwen'), join(cwd, '.qwen')], iflow: [join(home, '.iflow'), join(cwd, '.iflow')],
    kimi: [join(home, '.kimi-code'), join(home, '.kimi'), join(cwd, '.kimi-code')],
    muse: [join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 'muse')],
  };
  return AGENTS.map((a) => {
    const hit = (marks[a] || []).find((p) => existsSync(p));
    return { agent: a, detected: !!hit, reason: hit || '' };
  });
}

function librarySkillNames() {
  const dir = join(PKG_ROOT, 'skills');
  return readdirSync(dir).filter((n) => existsSync(join(dir, n, 'SKILL.md')));
}

function skillCountFor(bundle) {
  const only = bundleFilter(bundle);
  const names = librarySkillNames();
  return only ? names.filter((n) => only.has(n)).length : names.length;
}

function backupTarget(agent, target) {
  if (!existsSync(target) || !readdirSync(target).length) return null;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = join(STATE_DIR, 'backups', ts, agent);
  mkdirSync(dest, { recursive: true });
  cpSync(target, dest, { recursive: true });
  return dest;
}

async function askLine(q) {
  const rl = (await import('node:readline/promises')).createInterface({ input: process.stdin, output: process.stdout });
  const a = await rl.question(q); rl.close(); return a.trim();
}

function loadPersonas() {
  try { return JSON.parse(readFileSync(join(PKG_ROOT, 'web', 'personas.json'), 'utf8')).personas || []; } catch { return []; }
}

async function setup(opts) {
  const nonInteractive = opts.yes || !process.stdin.isTTY;
  let agents = (opts.agents || opts.agent || '').split(',').map((s) => s.trim()).filter(Boolean);
  const detected = detectAgents();
  if (!agents.length) {
    const found = detected.filter((d) => d.detected);
    if (nonInteractive) {
      if (!found.length) { console.error('Error: no agents detected. Pass --agents <a,b> (see `list`).'); process.exit(2); }
      agents = found.map((d) => d.agent);
    } else {
      console.log('Detected on this machine:');
      for (const d of detected) console.log(`  ${d.detected ? '✓' : ' '} ${d.agent}${d.detected ? `  (${d.reason})` : ''}`);
      const a = await askLine(`Install for which agents? [${found.map((d) => d.agent).join(',') || 'none detected; name them'}]: `);
      agents = (a || found.map((d) => d.agent).join(',')).split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  for (const a of agents) if (!AGENTS.includes(a)) { console.error(`Error: unknown agent "${a}". Agents: ${AGENTS.join(', ')}`); process.exit(2); }
  if (!agents.length) { console.error('Nothing to do: no agents chosen.'); process.exit(2); }

  // Role first: a persona (web/personas.json) is a ready loadout, so most people
  // never have to know a bundle name. --role <id> or --team <n> skip the questions.
  const personas = loadPersonas();
  let persona = null;
  if (opts.role) {
    persona = personas.find((p) => p.id === opts.role);
    if (!persona) { console.error(`Error: unknown role "${opts.role}". Roles: ${personas.map((p) => p.id).join(', ')}`); process.exit(2); }
  } else if (!opts.bundle && !opts.skills && !opts.allSkills && !nonInteractive && personas.length) {
    console.log('\nWhat do you do? A role installs its starter loadout plus pm-essentials; blank skips to bundles.');
    personas.forEach((p, i) => console.log(`  ${String(i + 1).padStart(2)}. ${p.name.padEnd(26)} ${p.useWhen}`));
    const r = await askLine(`Role [1-${personas.length} or blank]: `);
    if (/^\d+$/.test(r) && personas[Number(r) - 1]) persona = personas[Number(r) - 1];
  }
  let bundle = opts.bundle || '';
  if (persona) {
    bundle = bundle || 'pm-essentials';
    opts.skills = [...new Set([...(opts.skills ? String(opts.skills).split(',') : []), ...persona.skills])].join(',');
    console.log(`  ${persona.name}: ${persona.skills.join(', ')} + the ${bundle} bundle${persona.subagent && agents.includes('claude') ? ` (subagent ${persona.subagent} comes with Claude Code)` : ''}`);
  } else if (!bundle && !opts.allSkills && !nonInteractive) {
    const b = await askLine('Bundles to install (comma-separated, e.g. pm-essentials,pm-decoders; empty = the whole library): ');
    bundle = b;
  }
  // Team size decides whether to write .pm-skills.json so teammates run `sync`.
  let team = opts.team ? Number(opts.team) : 0;
  if (!opts.team && !nonInteractive && !existsSync(resolve('.pm-skills.json'))) {
    const ts = await askLine('How many people will use this set? [1]: ');
    team = /^\d+$/.test(ts) ? Number(ts) : 1;
  }
  const writeConfig = team > 1 && !opts.noConfig && !existsSync(resolve('.pm-skills.json'));
  const n = skillCountFor(bundle || undefined) + (opts.skills ? String(opts.skills).split(',').filter(Boolean).length : 0);
  if (bundle && !skillCountFor(bundle)) { console.error(`Error: no skills matched bundle(s) "${bundle}".`); process.exit(2); }

  // The plan, before anything is written.
  console.log(`\nPlan (library ${VERSION}):`);
  const plans = agents.map((agent) => {
    if (opts.target && agents.length > 1) { console.error('Error: --target works with a single agent.'); process.exit(2); }
    const target = resolve(opts.target || defaultTarget(agent));
    const existing = existsSync(target) ? readdirSync(target).length : 0;
    const willBackup = existing > 0 && !opts.noBackup;
    console.log(`  ${agent}: ${n} skill(s)${agent === 'claude' ? ' + subagents, commands and output styles' : ''} -> ${target}`);
    if (existing) console.log(`    ${existing} item(s) already there${willBackup ? `; backed up first to ${join(STATE_DIR, 'backups')}` : ' (no backup: --no-backup)'}`);
    return { agent, target, willBackup };
  });
  if (writeConfig) console.log(`  .pm-skills.json: written here so ${team} people install the same set with: npx pm-claude-skills sync`);
  if (opts.dryRun) { console.log('\n[dry-run] nothing written.'); return; }
  if (!nonInteractive) {
    const ok = await askLine('\nApply this plan? [y/N]: ');
    if (!/^y(es)?$/i.test(ok)) { console.log('Nothing written.'); return; }
  }

  const manifest = readManifest();
  for (const p of plans) {
    const backup = p.willBackup ? backupTarget(p.agent, p.target) : null;
    if (backup) console.log(`  backed up ${p.agent} target to ${backup}`);
    add({ ...opts, agent: p.agent, bundle: bundle || undefined, target: p.target, dryRun: false });
    manifest.installs[p.agent] = { target: p.target, bundle: bundle || '', skills: opts.skills ? String(opts.skills).split(',').filter(Boolean) : [], lite: !!opts.lite, version: VERSION, when: new Date().toISOString() };
  }
  writeManifest(manifest);
  if (writeConfig) {
    const cfg = { $schema: 'https://mohitagw15856.github.io/pm-claude-skills/schemas/pm-skills.schema.json', version: `${VERSION.split('.')[0]}.x`, agents, bundles: bundle ? bundle.split(',').map((s) => s.trim()).filter(Boolean) : [], skills: opts.skills ? String(opts.skills).split(',').filter(Boolean) : [], lite: !!opts.lite };
    if (!cfg.bundles.length && !cfg.skills.length) cfg.bundles = ['pm-essentials'];
    writeFileSync(resolve('.pm-skills.json'), JSON.stringify(cfg, null, 2) + '\n');
    console.log('  wrote .pm-skills.json (commit it; teammates run: npx pm-claude-skills sync)');
  }
  if (!opts.noDoctor) {
    console.log('');
    try { const { run } = await import('./doctor.mjs'); await run(); } catch { /* doctor is a courtesy here */ }
  }

  console.log('\nNext steps:');
  if (agents.includes('claude')) console.log('  • Skills over MCP too (optional):  claude mcp add pm-skills -- npx -y -p pm-claude-skills pm-claude-skills-mcp');
  console.log('  • Restart your agent so it picks the skills up, then just describe the task.');
  console.log('  • Later:  npx pm-claude-skills update   |   npx pm-claude-skills uninstall');
}

// Only ever removes files this library would have written: library skill names
// (plus pm-profile and the Claude extras). Anything else in the target stays.
function uninstallFilesFor(agent, target) {
  const out = [];
  const names = librarySkillNames();
  if (NATIVE.has(agent)) {
    for (const name of [...names, 'pm-profile']) { const p = join(target, name); if (existsSync(p)) out.push(p); }
    if (agent === 'claude') {
      const root = basename(target) === 'skills' ? dirname(target) : target;
      for (const kind of ['agents', 'commands', 'output-styles']) {
        const src = join(PKG_ROOT, kind);
        if (!existsSync(src)) continue;
        for (const f of readdirSync(src)) {
          if (!f.endsWith('.md') || f === 'README.md') continue;
          const p = join(root, kind, f); if (existsSync(p)) out.push(p);
        }
      }
    }
  } else if (agent in RULEFILE) {
    for (const name of names) { const p = join(target, name + RULEFILE[agent]); if (existsSync(p)) out.push(p); }
    const prof = join(target, `pm-profile${RULEFILE[agent]}`); if (existsSync(prof)) out.push(prof);
  } else {
    for (const name of [...names, 'pm-profile']) { const p = join(target, `${name}.md`); if (existsSync(p)) out.push(p); }
  }
  return out;
}

async function uninstallCmd(opts) {
  const manifest = readManifest();
  let entries = Object.entries(manifest.installs);
  const asked = (opts.agents || opts.agent || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (asked.length) entries = asked.map((a) => [a, manifest.installs[a] || { target: resolve(opts.target || defaultTarget(a)) }]);
  if (!entries.length) { console.error('Nothing recorded in ' + MANIFEST + '. Pass --agent <name> (and --target if non-default).'); process.exit(2); }
  let total = 0;
  const work = entries.map(([agent, rec]) => {
    if (!AGENTS.includes(agent)) { console.error(`Error: unknown agent "${agent}".`); process.exit(2); }
    const files = uninstallFilesFor(agent, rec.target);
    total += files.length;
    console.log(`${opts.dryRun ? '[dry-run] ' : ''}${agent}: ${files.length} item(s) to remove from ${rec.target}`);
    return { agent, files };
  });
  if (!total) { console.log('Nothing of ours found to remove.'); return; }
  if (opts.dryRun) return;
  if (!opts.yes && process.stdin.isTTY) {
    const ok = await askLine(`Remove ${total} item(s)? Only files this library wrote are listed; your own files stay. [y/N]: `);
    if (!/^y(es)?$/i.test(ok)) { console.log('Nothing removed.'); return; }
  }
  for (const w of work) {
    for (const f of w.files) rmSync(f, { recursive: true, force: true });
    delete manifest.installs[w.agent];
    console.log(`  removed ${w.files.length} item(s) for ${w.agent}`);
  }
  writeManifest(manifest);
  console.log('Done. Backups, if any, are under ' + join(STATE_DIR, 'backups'));
}

function updateCmd(opts) {
  const manifest = readManifest();
  let entries = Object.entries(manifest.installs);
  const asked = (opts.agents || opts.agent || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (asked.length) entries = entries.filter(([a]) => asked.includes(a));
  if (!entries.length) { console.error('Nothing recorded to update. Run `setup` first, or use `add` directly.'); process.exit(2); }
  for (const [agent, rec] of entries) {
    console.log(`Updating ${agent} (installed ${rec.version || 'unknown'} -> ${VERSION})`);
    add({ ...opts, agent, bundle: rec.bundle || undefined, lite: !!rec.lite, target: rec.target, dryRun: !!opts.dryRun });
    if (!opts.dryRun) { manifest.installs[agent] = { ...rec, version: VERSION, when: new Date().toISOString() }; }
  }
  if (!opts.dryRun) writeManifest(manifest);
}

function list() {
  console.log('Supported agents and default targets:\n');
  // Derive from the registries above so this can't drift from what `add` accepts.
  for (const a of AGENTS) {
    console.log(`  ${a.padEnd(9)} ${defaultTarget(a)}`);
  }
  console.log('\nNative SKILL.md agents: claude, hermes, codex, openclaw (install skill folders).');
  console.log('Claude also gets subagents + slash commands. Cursor / Windsurf / Kilo Code install');
  console.log('rule files; Aider installs conventions you load with "aider --read".');
  console.log('Trae, Qoder, Lingma (通义灵码) and CodeBuddy get rule files generated at install time.');
  console.log('Add --bundle pm-china-work,pm-cv to install only some bundles.');
  console.log(`\n${STAR}`);
}

// --- `find` — natural-language task→skill router -----------------------------
// Unlike `search` (a substring AND-filter that returns nothing for a real sentence),
// `find` tokenizes a task, drops stopwords, and RANKS every skill by term overlap
// against title+description, nudged by tier and (existing) eval score. No API/network.
const FIND_STOP = new Set(('a an the of to in on or and for with your you i we my our need want help me please how do can could make write create build draft produce prepare prep get set run use using when asked into that this from each will able about more also not no is are be as at any one it its their them they then over same first start new mine give me').split(/\s+/));
const FIND_ZH_STOP = new Set(['帮我', '我写', '写一', '一份', '一个', '一下', '我的', '怎么', '什么', '可以', '需要', '如何', '请帮', '给我', '这个', '我们']);
const findTokens = (s) => {
  const latin = (String(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 2 && !FIND_STOP.has(w));
  // Chinese has no spaces: match it as two-character pieces.
  const zh = [];
  for (const run of String(s).match(/[\u4e00-\u9fff]{2,}/g) || []) for (let i = 0; i < run.length - 1; i++) { const bi = run.slice(i, i + 2); if (!FIND_ZH_STOP.has(bi)) zh.push(bi); }
  return [...latin, ...zh];
};
// Present the eval field honestly — a real measured score or an explicit "no claim",
// never an invented number. Mirrors the badge shown on the web catalog.
function evalBadge(ev) {
  if (ev && typeof ev.score === 'number') return `✅ measured ${ev.score}/5${ev.runs ? ` · ${ev.runs} run${ev.runs > 1 ? 's' : ''}` : ''}`;
  return '· unmeasured (no claim)';
}
// Prefer the rich catalog (title/tier/eval) if it's been built; else the lean index.
function catalogForFind() {
  const cat = join(PKG_ROOT, 'web', 'skills.json');
  if (existsSync(cat)) {
    try {
      const j = JSON.parse(readFileSync(cat, 'utf8'));
      const a = Array.isArray(j) ? j : j.skills;
      if (Array.isArray(a) && a.length) return a;
    } catch { /* fall through */ }
  }
  return readSkillIndex().map((s) => ({ ...s, title: s.name, tier: 'stable', eval: null, plugin: null }));
}
// Pinyin search: "zb" or "zhoubao" finds 中文周报. Index from web/zh-pinyin.json
// (scripts/build-zh-pinyin.mjs). Only for queries written in Latin letters.
function pinyinIndex() {
  try { return JSON.parse(readFileSync(join(PKG_ROOT, 'web', 'zh-pinyin.json'), 'utf8')).skills || {}; } catch { return {}; }
}
export function pinyinScore(entry, query) {
  const q = String(query).toLowerCase().replace(/[\s']+/g, '');
  if (!entry || q.length < 2 || !/^[a-z]+$/.test(q)) return 0;
  let best = 0;
  for (const [i, full] of entry.full.entries()) {
    const ini = entry.initials[i] || '';
    if (full === q || ini === q) best = Math.max(best, 6);
    else if (full.startsWith(q) || (q.length >= 2 && ini.startsWith(q))) best = Math.max(best, 4);
    else if ((q.length >= 4 && full.includes(q)) || (q.length >= 2 && q.length <= 4 && ini.includes(q))) best = Math.max(best, 2.5);
  }
  return best;
}
function find(opts) {
  const query = opts._.slice(1).join(' ').trim();
  if (!query) { console.error('Usage: pm-claude-skills find "<describe your task>" [--limit N] [--json]'); process.exit(2); }
  const qset = new Set(findTokens(query));
  if (!qset.size && !/^[a-z\s']{2,}$/i.test(query)) { console.error('Nothing to search on — add a few descriptive words.'); process.exit(2); }
  const TIER_BOOST = { production: 1.15, stable: 1, experimental: 0.9 };
  const ql = query.toLowerCase();
  const PY = /[\u4e00-\u9fff]/.test(query) ? {} : pinyinIndex();
  const scored = catalogForFind().map((s) => {
    const titleSet = new Set(findTokens(`${s.title || s.name} ${s.name}`));
    const hset = new Set([...titleSet, ...findTokens(`${s.description || ''} ${s.descriptionZh || ''}`)]);
    let overlap = 0, titleHits = 0;
    for (const t of qset) { if (hset.has(t)) overlap++; if (titleSet.has(t)) titleHits++; }
    const phrase = (s.description || '').toLowerCase().includes(ql) ? 2 : 0;
    const py = pinyinScore(PY[s.name], query);
    if (py) overlap++;
    let score = (overlap + titleHits * 1.5 + phrase + py) * (TIER_BOOST[s.tier] || 1);
    if (s.eval && typeof s.eval.score === 'number') score += (s.eval.score - 4) * 0.15; // gentle nudge for measured-good
    return { s, score, overlap };
  }).filter((r) => r.overlap > 0).sort((a, b) => b.score - a.score || a.s.name.localeCompare(b.s.name));

  let limit = 8;
  if (opts.limit != null) {
    const n = Number(opts.limit);
    if (!Number.isInteger(n) || n < 1) { console.error(`Error: --limit must be a positive integer (got "${opts.limit}").`); process.exit(2); }
    limit = n;
  }
  const top = scored.slice(0, limit);
  if (opts.json) {
    console.log(JSON.stringify(top.map((r) => ({ name: r.s.name, title: r.s.title, plugin: r.s.plugin, tier: r.s.tier, eval: r.s.eval, score: Math.round(r.score * 100) / 100 })), null, 2));
    return;
  }
  if (!top.length) { console.log(`No skill matched "${query}". Try fewer or different words, or: npx pm-claude-skills list`); return; }
  console.log(`\nTop ${top.length} skill${top.length > 1 ? 's' : ''} for: "${query}"\n`);
  top.forEach((r, i) => {
    const s = r.s;
    console.log(`  ${String(i + 1).padStart(2)}. ${s.name}${s.plugin && s.plugin !== 'other' ? `  (${s.plugin})` : ''}`);
    console.log(`      ${(s.summary || s.description || '').slice(0, 104)}`);
    console.log(`      ${s.tier || 'stable'} · ${evalBadge(s.eval)}`);
  });
  console.log(`\nRun one:  npx pm-claude-skills run ${top[0].s.name} --text "…"\n`);
}

// `changelog <skill>` — what changed in a skill and when. Reads the built
// web/skill-changelog.json (per-skill git history) if present; otherwise falls
// back to live `git log` when run inside the repo. Honest about an empty history.
function changelog(opts) {
  const name = opts._[1];
  if (!name) { console.error('Usage: pm-claude-skills changelog <skill>'); process.exit(2); }
  let history = null;
  const built = join(PKG_ROOT, 'web', 'skill-changelog.json');
  if (existsSync(built)) {
    // The artifact enumerates every real skill, so a missing key = not a real skill.
    try {
      const skills = JSON.parse(readFileSync(built, 'utf8')).skills || {};
      if (!(name in skills)) { console.error(`No skill named "${name}". Try: pm-claude-skills find "${name}"`); process.exit(1); }
      history = skills[name];
    } catch { /* fall through to git */ }
  }
  if (history == null) {
    try {
      const out = execFileSync('git', ['log', '--pretty=format:%as %h %s', '--', `skills/${name}/`], { cwd: PKG_ROOT, encoding: 'utf8' }).trim();
      history = out ? out.split('\n').map((l) => { const m = l.match(/^(\S+)\s+(\S+)\s+(.*)$/); return m ? { date: m[1], sha: m[2], subject: m[3] } : null; }).filter(Boolean) : [];
    } catch { history = null; }
  }
  if (history == null) { console.error(`No history available for "${name}". (Is it a real skill? Try: pm-claude-skills find "${name}")`); process.exit(1); }
  if (opts.json) { console.log(JSON.stringify({ skill: name, history }, null, 2)); return; }
  if (!history.length) { console.log(`${name}: no recorded changes yet.`); return; }
  console.log(`\n${name} — ${history.length} change${history.length > 1 ? 's' : ''}\n`);
  for (const e of history) console.log(`  ${e.date}  ${e.sha}  ${e.subject}`);
  console.log('');
}

const HELP = `pm-claude-skills — install professional Agent Skills into any AI coding tool.

${simoSays('wave', 'Hi, I am Simo. Say what you need done, and I will find the skill.')}

👋 New here? Two fast ways to start:
  • No install — try any skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/
  • In your editor — run:  npx pm-claude-skills add --agent claude
(This is a CLI, not a library — you don't need \`npm install\`; \`npx …\` always runs the latest.)

Usage:
  npx pm-claude-skills add --agent <${AGENTS.join('|')}> [--bundle <a,b>] [--skills <a,b>] [--target <path>] [--link] [--lite] [--lts] [--dry-run]
  npx pm-claude-skills run <skill> [--text "…" | --input <file>] [--model <m>] [--out <file>]
  npx pm-claude-skills find "<describe your task>" [--json] [--limit <n>]   # ranked task→skill router (start here)
  npx pm-claude-skills search [query…] [--json] [--limit <n>]
  npx pm-claude-skills install <owner/repo>   # install skills from ANY GitHub repo — security-scanned + SkillSpec-graded
  npx pm-claude-skills install @<namespace>/<skill>   # by name from the signed community registry (hash-pinned; --verify-signature)
  npx pm-claude-skills prove --skill <dir> --tasks <file>  # A/B-verify a skill: on vs off, real token counts\n  npx pm-claude-skills mcp-audit [--connect]        # your MCP servers are charging you rent - measure it
  npx pm-claude-skills skillcheck [--dir <path>]    # validate your own SKILL.md files (--strict, --json)\n  npx pm-claude-skills docx <file.md>               # a skill's output as a Word file (--compare old.md for tracked changes)\n  npx pm-claude-skills team init                    # start a team setup: .pm-skills.json, CONTEXT.md and an onboarding checklist (--name, --agents, --bundles, --dry-run)\n  npx pm-claude-skills team check                   # is the team setup complete: valid config, filled-in context with an owner, matching version\n  npx pm-claude-skills lint <file.md>               # lint a finished document: placeholders, PRD metrics with no number, unowned actions (--type, --strict, --json)\n  npx pm-claude-skills verify                 # integrity check: detect drift in anything "install" brought in
  npx pm-claude-skills ready <skill>          # what to have to hand before you run it, read from the skill
  npx pm-claude-skills sample <skill>         # a made-up input to try the skill on (--list for all of them)
  npx pm-claude-skills have [transcript|csv|contract|...]   # start from what you hold: the skills that ask for it
  npx pm-claude-skills clean <transcript>     # a Zoom, Otter, Fireflies or Granola export (VTT, SRT, text) tidied for a skill
  npx pm-claude-skills tracker <export.csv>   # a Jira or Linear export as sprint history with computed figures
  npx pm-claude-skills excalidraw <file>      # arrows in a file (A --> B) as an Excalidraw drawing you can edit
  npx pm-claude-skills pptx <outline.md>      # a markdown outline as a PowerPoint file (needs python3)
  npx pm-claude-skills project <role>         # a starter pack for a Claude Project: instructions to paste, skill files to upload (--list)
  npx pm-claude-skills completion zsh|bash|fish   # tab-completion for commands and skill names
  npx pm-claude-skills labs                   # commands that run but have no test yet, labelled as such
  npx pm-claude-skills chain <workflow>       # run a whole multi-skill pipeline (chain --list to see them)
  npx pm-claude-skills pipeline list|validate|run <id> --input in.json   # typed chains: each step bound to the next by contract
  npx pm-claude-skills mission list|plan|run <id> --input in.json        # pipelines chained into one long run with checkpoints and resume
  npx pm-claude-skills council <skill>        # author -> cross-vendor critique -> arbiter (2+ provider keys)
  npx pm-claude-skills migrate <dir>          # convert a folder of prompts/SOPs into SkillSpec skills
  npx pm-claude-skills init        # scaffold the professional workspace here (brain/, context, arena folders)
  npx pm-claude-skills nightwatch  # AI staff work this directory while you sleep (install | --once | --dry-run)
  npx pm-claude-skills subscribe   # standing skills: scheduled runs that report what CHANGED
  npx pm-claude-skills brief       # the chief-of-staff: predictions due, latest verdicts, open hypotheses
  npx pm-claude-skills stats       # the project's public vitals (runs served, stars, benchmark)
  npx pm-claude-skills today [--lang zh|zh-TW] [--json] [--offline]   # the skill of the day, same pick as the README card
  npx pm-claude-skills reckoning   # your prediction ledger: due calls, hit rate, calibration curve, Brier score
  npx pm-claude-skills setup       # guided install: detects your agents, asks your role and team size, installs, writes .pm-skills.json for a team, runs doctor
                                   #   ([-y|--yes] [--agents a,b] [--role <persona>] [--team <n>] [--bundle x,y] [--skills a,b] [--no-config] [--no-doctor] [--no-backup] [--dry-run])
  npx pm-claude-skills update      # refresh everything setup installed to this library version
  npx pm-claude-skills uninstall   # remove what this library installed; your own files stay ([--agent <a>] [-y])
  npx pm-claude-skills doctor      # checkup: what's installed, what's stale, what to fix (read-only)
  npx pm-claude-skills changelog <skill>      # what changed in a skill, and when (per-skill git history)
  npx pm-claude-skills lock [--check]         # pin the exact skill contents this project uses (pm-skills.lock); --check for CI
  npx pm-claude-skills memory show|set|clear  # the one shared memory file every skill reads first (docs/MEMORY-CONVENTION.md)
  npx pm-claude-skills goal add|list|due|checkin|done   # a long-term goal with a check-in rhythm, as a local file (docs/GOALS.md)
  npx pm-claude-skills spend init|check|log|status      # limits and a ledger for an agent that can buy (docs/SPEND-LEDGER.md)
  npx pm-claude-skills muse card <skill> | muse pack <id>   # paste cards for the Muse app, which has no skill upload (docs/MUSE.md)
  npx pm-claude-skills agents | agents card <skill> --for <agent>   # every agent app: routes, paste cards, chat, glance and drive styles (docs/AGENT-APPS.md)
  npx pm-claude-skills githook install|remove # pre-commit hook: SkillCheck and the audits on the staged skill files only (docs/GIT-HOOK.md)
  npx pm-claude-skills serve [--bundle <file>] # your library on your laptop: playground + /v1 API; --bundle serves an offline bundle
  npx pm-claude-skills list
  npx pm-claude-skills --version

Examples:
  npx pm-claude-skills add --agent claude     # skills + subagents + commands
  npx pm-claude-skills add --agent cursor     # .mdc rules into ./.cursor/rules
  npx pm-claude-skills add --agent windsurf   # .md rules into ./.windsurf/rules
  npx pm-claude-skills add --agent codex --link
  npx pm-claude-skills add --agent trae --bundle pm-china-work,pm-cv   # Trae rules for two bundles
  npx pm-claude-skills add --agent claude --lite                       # condensed skills for small local models (Qwen 7B, DeepSeek distills)
  npx pm-claude-skills profile init                                   # your role, city, language: skills personalise from it
  npx pm-claude-skills sync [--check]                                  # install the team set in .pm-skills.json (--check for CI)
  npx pm-claude-skills add --agent qoder      # Qoder / Lingma: --agent lingma
  npx pm-claude-skills add --agent qwen --bundle pm-china-work           # Qwen Code (~/.qwen/skills); also --agent iflow, --agent kimi
  npx pm-claude-skills add --agent muse --bundle pm-muse                 # Muse Code (~/.agents/skills)

  npx pm-claude-skills find "prep a QBR for an at-risk account"   # describe the task, get ranked skills + a measured/unmeasured badge
  npx pm-claude-skills search board            # exact keyword filter by name/description
  npx pm-claude-skills search launch --json    # machine-readable (Raycast/Alfred/scripts)

  npx pm-claude-skills run prd-template --text "a referral program for B2B users"   # run a skill (needs ANTHROPIC_API_KEY)
  npx pm-claude-skills test prd-template --runs 3   # author's test bench: score a skill vs its eval case + variance
  cat notes.txt | npx pm-claude-skills run meeting-notes --out summary.md           # pipe input, write the artifact
  cat notes.txt | npx pm-claude-skills chain run-discovery --deck                   # notes → 4 artifacts + a real .pptx
  npx pm-claude-skills install acme/their-skills --dry-run                          # audit a third-party skill repo
  npx pm-claude-skills generate --from <url|file>   # turn your docs into a SKILL.md (needs ANTHROPIC_API_KEY)

${STAR}
`;

const opts = parse(process.argv.slice(2));
const cmd = opts._[0];
if (opts.version) console.log(VERSION);
else if (!cmd || cmd === 'help' || (opts.help && !['run', 'generate', 'install', 'chain', 'init', 'reckoning', 'council', 'migrate', 'profile'].includes(cmd))) console.log(HELP);
else if (cmd === 'list') list();
else if (cmd === 'search') search(opts);
else if (cmd === 'find') find(opts);
else if (cmd === 'changelog') changelog(opts);
else if (cmd === 'add') add(opts);
else if (cmd === 'setup') await setup(opts);
else if (cmd === 'uninstall') await uninstallCmd(opts);
else if (cmd === 'update') updateCmd(opts);
else if (cmd === 'sync') sync(opts);
else if (cmd === 'lock') lockCmd(opts);
else if (['ready', 'sample', 'have', 'clean', 'tracker', 'excalidraw', 'pptx', 'project', 'completion', 'labs'].includes(cmd)) {
  // The try-it kit: what a skill needs, a made-up input, and adapters for what tools export. No model call.
  const { run } = await import('./kit.mjs');
  process.exit(run(cmd, process.argv.slice(3)));
}
else if (cmd === 'githook') {
  const { main } = await import('./githook.mjs');
  try { process.exit(await main(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'pipeline') {
  const { run } = await import('./pipeline.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'mission') {
  const { run } = await import('./mission.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'memory') {
  const { run } = await import('./memory.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'goal' || cmd === 'spend' || cmd === 'muse' || cmd === 'agents') {
  const { run } = await import(`./${cmd}.mjs`);
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'profile') {
  const { run } = await import('./profile.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'test') {
  const { run } = await import('./test.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'migrate') {
  const { run } = await import('./migrate.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'import') {
  const { run } = await import('./import.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'serve') {
  // Your company's skill library on your laptop in one command — the Org
  // Edition server (playground + /v1 API + private-skills overlay) without
  // docker. `--private <dir>` overlays your own skills.
  const { spawn } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');
  const path = await import('node:path');
  let serveRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  let serveArgs = process.argv.slice(3);
  // --bundle <file>: serve an offline bundle (scripts/build-offline-bundle.mjs) instead of
  // this package. It is unpacked once into the state dir and served from there, so a
  // laptop with no network gets the playground, the catalogue and every skill.
  const bi = serveArgs.indexOf('--bundle');
  if (bi !== -1) {
    const { unpackBundle } = await import('./lib/bundle.mjs');
    serveRoot = unpackBundle(serveArgs[bi + 1], STATE_DIR);
    serveArgs = serveArgs.filter((_, i) => i !== bi && i !== bi + 1);
  }
  const server = path.join(serveRoot, 'org', 'server.mjs');
  const child = spawn(process.execPath, [server, ...serveArgs], { stdio: 'inherit' });
  child.on('exit', (c) => process.exit(c || 0));
}
else if (cmd === 'hooks') {
  const { run } = await import('./hooks.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'outdated') {
  const { run } = await import('./outdated.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'init-library') {
  const { run } = await import('./init-library.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'skillpack') {
  const { run } = await import('./skillpack.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'council') {
  const { run } = await import('./council.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'mcp-audit') {
  const { run } = await import('./mcp-audit.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'prove') {
  const { run } = await import('./prove.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'skillcheck') {
  // Validate SKILL.md files against the authoring standard — this repo's own
  // validator, pointed at anybody's skills directory. It reads process.argv
  // itself, so hand it the subcommand's arguments.
  process.argv = [process.argv[0], process.argv[1], ...process.argv.slice(3)];
  const { run } = await import('./skillcheck.mjs');
  run();
}
else if (cmd === 'team') {
  // Start a team's shared setup: .pm-skills.json, CONTEXT.md and an onboarding checklist.
  const { run } = await import('./team.mjs');
  process.exit(run(process.argv.slice(3)));
}
else if (cmd === 'lint') {
  // Deterministic checks on a finished document (placeholders, a PRD with no number
  // in its metrics, action items with no owner). No model call.
  const { run } = await import('./doclint.mjs');
  process.exit(run(process.argv.slice(3)));
}
else if (cmd === 'docx') {
  // Markdown output to a Word file, with tables and tracked changes. No model call.
  const { run } = await import('./docx.mjs');
  process.exit(run(process.argv.slice(3)));
}
else if (cmd === 'verify') {
  const { run } = await import('./verify.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'nightwatch') {
  const { run } = await import('./nightwatch.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'subscribe') {
  const { run } = await import('./subscribe.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'today') {
  const { runToday } = await import('./today.mjs');
  process.exit(await runToday({ root: PKG_ROOT, lang: opts.lang || 'en', json: !!opts.json, offline: 'offline' in opts }));
}
else if (cmd === 'brief' || cmd === 'stats') {
  const m = await import('./brief.mjs');
  try { process.exit(await (cmd === 'brief' ? m.brief() : m.stats())); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'usage') {
  const { run } = await import('./usage.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'reckoning') {
  const { run } = await import('./reckoning.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'init') {
  const { run } = await import('./init.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'chain') {
  const { run } = await import('./chain.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'install') {
  const { run } = await import('./install.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'doctor') {
  const { run } = await import('./doctor.mjs');
  try { process.exit(await run()); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'run') {
  const { run } = await import('./run.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else if (cmd === 'generate') {
  const { run } = await import('./generate.mjs');
  try { process.exit(await run(process.argv.slice(3))); }
  catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
}
else { console.error(`Unknown command: ${cmd}\n`); console.log(HELP); process.exit(2); }
