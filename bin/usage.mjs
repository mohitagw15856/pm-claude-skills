// A usage log that stays on your machine. Off unless you set PM_SKILLS_USAGE_LOG=1.
//
//   pm-claude-skills usage                 which skills you have used, most used first
//   pm-claude-skills usage --since 30      only the last 30 days
//   pm-claude-skills usage --unused        installed skills the log has never seen
//   pm-claude-skills usage --share         counts only, as JSON you may paste into an issue if you choose
//   pm-claude-skills usage log             read a Claude Code hook event on stdin and record the skill (for hooks)
//   pm-claude-skills usage --forget        delete the log
//
// One line is written per use: the time and the skill's name. No request, no output, no file
// name, no machine or account name. Nothing is ever sent anywhere by this file; it has no
// network code. It is separate from the opt-in counter in docs/TELEMETRY.md, which does send
// a skill name. The point is to let you, and a retirement round, see what is really used.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';

export const NAME = /^[a-z0-9][a-z0-9-]{1,63}$/;
export const logPath = (env = process.env) => env.PM_SKILLS_USAGE_FILE || join(homedir(), '.pm-skills', 'usage.jsonl');
export const enabled = (env = process.env) => env.PM_SKILLS_USAGE_LOG === '1';

// "pm-writers:notes-humanizer" and "notes-humanizer" are the same skill.
export const skillOf = (v) => { const n = String(v || '').split(':').pop().trim(); return NAME.test(n) ? n : null; };
// A PostToolUse event for the Skill tool carries the name in tool_input.skill.
export function skillFromEvent(text) {
  try { const e = JSON.parse(text); return e && e.tool_name === 'Skill' ? skillOf(e.tool_input && (e.tool_input.skill || e.tool_input.name)) : null; } catch { return null; }
}
export function record(skill, { env = process.env, now = new Date() } = {}) {
  const name = skillOf(skill);
  if (!name || !enabled(env)) return false;
  const file = logPath(env);
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, JSON.stringify({ ts: now.toISOString(), skill: name }) + '\n');
  return true;
}
export function parse(text) {
  const rows = [];
  for (const line of String(text).split('\n')) {
    if (!line.trim()) continue;
    try { const r = JSON.parse(line); const s = skillOf(r.skill); if (s && !Number.isNaN(Date.parse(r.ts))) rows.push({ ts: r.ts, skill: s }); } catch { /* a damaged line is skipped */ }
  }
  return rows;
}
export function summarise(rows, { since = 0, now = new Date() } = {}) {
  const from = since > 0 ? now.getTime() - since * 86400000 : -Infinity;
  const by = new Map();
  for (const r of rows) {
    if (Date.parse(r.ts) < from) continue;
    const e = by.get(r.skill) || { skill: r.skill, uses: 0, last: r.ts };
    e.uses++; if (r.ts > e.last) e.last = r.ts; by.set(r.skill, e);
  }
  const skills = [...by.values()].sort((a, b) => b.uses - a.uses || a.skill.localeCompare(b.skill));
  return { uses: skills.reduce((n, s) => n + s.uses, 0), skills };
}
export const unused = (installed, rows) => { const seen = new Set(rows.map((r) => r.skill)); return installed.filter((n) => !seen.has(n)).sort(); };
// What a person may choose to share: names and counts, with times and order removed.
export const shareable = (sum) => ({ spec: 'pm-skills-usage/1', note: 'Counts only. No times, requests or outputs.', skills: Object.fromEntries(sum.skills.map((s) => [s.skill, s.uses])) });

function installedIn(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'SKILL.md'))).map((d) => d.name);
}

export async function run(argv = [], { env = process.env, out = console.log } = {}) {
  const has = (f) => argv.includes(f);
  const val = (f, d) => { const i = argv.indexOf(f); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const file = logPath(env);
  if (argv[0] === 'log') {
    let text = ''; for await (const c of process.stdin) text += c;
    record(skillFromEvent(text), { env });
    return 0;   // a hook must never fail the tool it follows
  }
  if (has('--forget')) { if (existsSync(file)) rmSync(file); out(`Deleted ${file}.`); return 0; }
  const rows = existsSync(file) ? parse(readFileSync(file, 'utf8')) : [];
  const sum = summarise(rows, { since: Number(val('--since', 0)) || 0 });
  if (has('--share')) { out(JSON.stringify(shareable(sum), null, 2)); return 0; }
  if (has('--json')) { out(JSON.stringify(sum, null, 2)); return 0; }
  if (!enabled(env) && !rows.length) {
    out('The usage log is off, and nothing has been logged.\n\nTo turn it on, set PM_SKILLS_USAGE_LOG=1 and add the hook in hooks/README.md.\nIt writes the time and the skill name to ' + file + ' and sends nothing anywhere.');
    return 0;
  }
  if (has('--unused')) {
    const dir = val('--dir', join(homedir(), '.claude', 'skills'));
    const inst = installedIn(dir); const never = unused(inst, rows);
    out(`${never.length} of ${inst.length} skills installed in ${dir} have never been logged:`);
    for (const n of never) out(`  ${n}`);
    if (rows.length < 50) out('\nThe log holds fewer than 50 uses, so this says little yet.');
    return 0;
  }
  out(`${sum.uses} uses of ${sum.skills.length} skills${val('--since') ? ` in the last ${val('--since')} days` : ''}  (${file})`);
  for (const s of sum.skills.slice(0, 30)) out(`  ${String(s.uses).padStart(5)}  ${s.skill.padEnd(40)} last ${s.last.slice(0, 10)}`);
  if (sum.skills.length > 30) out(`  ... and ${sum.skills.length - 30} more (--json for all)`);
  if (!enabled(env)) out('\nThe log is off now (PM_SKILLS_USAGE_LOG is not 1); these are earlier entries.');
  return 0;
}
