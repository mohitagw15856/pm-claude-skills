#!/usr/bin/env node
// Record a "Tested on an agent" report in data/tested-on.json, so it appears on the
// agents pages. A report is added only from a real issue in this repository: the link is
// required and checked for shape, and the agent and skill must exist.
//
//   node scripts/add-tested-report.mjs --agent muse --skill action-receipt --route paste \
//     --result "Kept the card for a week; asked before every send." \
//     --issue https://github.com/mohitagw15856/pm-claude-skills/issues/600 [--by handle] [--date 2026-12-07]
//   node scripts/add-tested-report.mjs --list
//
// Then rebuild the pages: node scripts/build-agents-page.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(root, 'data', 'tested-on.json');
export const ROUTES = ['paste', 'folder', 'connector'];
const ISSUE = /^https:\/\/github\.com\/mohitagw15856\/pm-claude-skills\/issues\/\d+$/;

// Returns the problems with a report; an empty list means it can be recorded.
export function problems(r, { agents, hasSkill, existing = [] }) {
  const out = [];
  if (!agents.some((a) => a.id === r.agent_id)) out.push(`unknown agent "${r.agent_id}"; use an id from data/agents.json`);
  if (!r.skill || !hasSkill(r.skill)) out.push(`unknown skill "${r.skill}"`);
  if (!ROUTES.includes(r.route)) out.push(`route must be one of: ${ROUTES.join(', ')}`);
  const words = String(r.result || '').trim();
  if (words.length < 10) out.push('result needs a sentence saying what happened');
  if (words.length > 300) out.push('result must be 300 characters or fewer');
  if (!ISSUE.test(String(r.issue || ''))) out.push('issue must be a link to an issue in this repository');
  if (r.by && !/^[A-Za-z0-9-]{1,39}$/.test(r.by)) out.push('by must be a GitHub handle, without the @');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(r.date || ''))) out.push('date must be YYYY-MM-DD');
  if (existing.some((e) => e.issue === r.issue && e.skill === r.skill && e.agent_id === r.agent_id)) out.push('this report is already recorded');
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
  const data = JSON.parse(readFileSync(FILE, 'utf8'));
  data.reports ||= [];
  if (argv.includes('--list')) {
    if (!data.reports.length) console.log('No reports recorded yet.');
    for (const r of data.reports) console.log(`${r.date}  ${r.agent_id}  ${r.skill}  ${r.route}  ${r.issue}`);
    process.exit(0);
  }
  const agents = JSON.parse(readFileSync(join(root, 'data', 'agents.json'), 'utf8')).agents;
  const id = opt('--agent');
  const agent = agents.find((a) => a.id === id);
  const report = { agent_id: id, agent: agent ? agent.name : id, skill: opt('--skill'), route: opt('--route'), result: String(opt('--result') || '').trim(), issue: opt('--issue'), date: opt('--date') || new Date().toISOString().slice(0, 10) };
  if (opt('--by')) report.by = opt('--by').replace(/^@/, '');
  const bad = problems(report, { agents, hasSkill: (s) => /^[a-z0-9-]+$/.test(s) && existsSync(join(root, 'skills', s, 'SKILL.md')), existing: data.reports });
  if (bad.length) { console.error(bad.map((b) => `  ✗ ${b}`).join('\n')); process.exit(1); }
  data.reports.push(report);
  writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
  console.log(`Recorded: ${report.agent} · ${report.skill} · ${report.route}. Now run: node scripts/build-agents-page.mjs`);
}
