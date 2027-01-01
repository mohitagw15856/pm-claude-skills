#!/usr/bin/env node
// Find a skill by what you are holding. Reads the "Required Inputs" section of every live
// skill and files the skill under each kind of material that section asks for. The match is
// by words, not by a model, so it is repeatable and sometimes wrong; the page says so.
//
//   node scripts/build-materials.mjs           write data/materials.json and docs/BY-MATERIAL.md
//   node scripts/build-materials.mjs --check   fail if either is out of date
//   node scripts/build-materials.mjs --selftest
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { requiredInputs } from '../bin/kit.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const MATERIALS = [
  { id: 'transcript', label: 'A transcript or recording of a conversation', words: ['transcript', 'recording', 'call', 'interview'], re: /transcripts?\b|recordings?\b|call notes|interview notes/i },
  { id: 'notes', label: 'Rough notes', words: ['notes', 'jottings'], re: /\b(raw|rough|meeting|discussion|field|session|workshop) notes\b|\bnotes from\b/i },
  { id: 'spreadsheet', label: 'A spreadsheet or CSV export', words: ['spreadsheet', 'csv', 'excel', 'sheet', 'export'], re: /\bcsv\b|spreadsheet|\bexport(ed)? (of|from)\b|data export|\bxlsx?\b/i },
  { id: 'metrics', label: 'Numbers: metrics, usage or results', words: ['metrics', 'numbers', 'kpi', 'analytics', 'data'], re: /\bmetrics?\b|\bkpis?\b|usage data|analytics|conversion (rate|data)|retention (rate|data)|performance data|baseline/i },
  { id: 'contract', label: 'A contract, agreement or policy', words: ['contract', 'agreement', 'nda', 'lease', 'policy', 'terms'], re: /\bcontract\b|\bagreement\b|terms (and|&) conditions|\bnda\b|\blease\b|\bclauses?\b|policy (text|document)/i },
  { id: 'survey', label: 'Survey answers, reviews or feedback', words: ['survey', 'feedback', 'reviews', 'nps'], re: /survey (results|responses|data|answers)|\bnps\b|feedback (data|comments|responses|themes)|customer (reviews|feedback)|app store reviews|verbatims?/i },
  { id: 'tracker', label: 'Tickets, a backlog or sprint history', words: ['tracker', 'jira', 'linear', 'backlog', 'tickets', 'sprint'], re: /sprint (history|data|goal|backlog)|\bbacklog\b|\btickets?\b|issue list|velocity|story points|\bjira\b/i },
  { id: 'code', label: 'Code, a diff, logs or an error', words: ['code', 'diff', 'logs', 'error', 'commit', 'repo'], re: /\bcode\b|\bdiff\b|pull request|\bcommits?\b|git log|repository|stack trace|\blogs?\b|error message/i },
  { id: 'finance', label: 'Financial figures: a budget, accounts or a model', words: ['finance', 'budget', 'accounts', 'p&l', 'financials'], re: /\bbudget\b|\bactuals\b|p&l|profit and loss|financial (statements?|model|data|figures)|balance sheet|cash ?flow|cap table|revenue (data|figures)/i },
  { id: 'statement', label: 'A bill, statement, quote or letter someone sent you', words: ['bill', 'statement', 'letter', 'quote', 'notice', 'invoice'], re: /\b(bill|statement|invoice|payslip|quote|estimate|notice|letter)\b/i },
  { id: 'job', label: 'A CV or a job description', words: ['cv', 'resume', 'job description', 'job ad'], re: /\bcv\b|résumé|\bresume\b|job (description|posting|ad|spec)\b/i },
  { id: 'design', label: 'A screenshot, mock-up or design file', words: ['screenshot', 'mockup', 'design', 'figma', 'wireframe'], re: /screenshots?|mock-?ups?|wireframes?|\bfigma\b|design file|prototype/i },
  { id: 'email', label: 'An email or message thread', words: ['email', 'thread', 'messages', 'chat'], re: /email (thread|chain)|\bemails?\b|message thread|chat (log|history)|correspondence|slack thread/i },
  { id: 'brief', label: 'An idea, a brief or a problem statement', words: ['idea', 'brief', 'problem'], re: /\bbrief\b|problem statement|feature (idea|description)|product (idea|description)|what you are building/i },
];

export function classify(inputs) {
  const out = {};
  for (const m of MATERIALS) {
    let best = null;
    for (const i of inputs) {
      const score = m.re.test(i.name) ? (i.optional ? 2 : 3) : m.re.test(i.text) ? 1 : 0;
      if (score && (!best || score > best.score)) best = { score, asks: i.name.length > 64 ? i.name.slice(0, 61) + '...' : i.name };
    }
    if (best) out[m.id] = best;
  }
  return out;
}

function build() {
  const dir = join(root, 'skills');
  const filed = Object.fromEntries(MATERIALS.map((m) => [m.id, []]));
  let live = 0, withInputs = 0;
  for (const name of readdirSync(dir).sort()) {
    const f = join(dir, name, 'SKILL.md');
    if (!existsSync(f)) continue;
    const md = readFileSync(f, 'utf8');
    if (/^deprecated:/m.test(md.split('\n---')[0])) continue;
    live++;
    const inputs = requiredInputs(md);
    if (inputs.length) withInputs++;
    for (const [id, hit] of Object.entries(classify(inputs))) filed[id].push({ name, asks: hit.asks, score: hit.score });
  }
  const samples = JSON.parse(readFileSync(join(root, 'data', 'sample-inputs.json'), 'utf8')).inputs;
  const materials = MATERIALS.map((m) => ({
    id: m.id, label: m.label, words: m.words,
    skills: filed[m.id].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).map(({ name, asks }) => ({ name, asks })),
  }));
  const data = { _comment: 'Generated by scripts/build-materials.mjs from the Required Inputs section of each live skill. Do not edit.', live, withInputs, materials };
  const sampleFor = (skill) => samples.find((s) => s.skills.includes(skill));
  const md = [
    '# Find a skill by what you have',
    '',
    '<!-- Generated by scripts/build-materials.mjs. Do not edit: edit the skill, then run the script. -->',
    '',
    'Most catalogues start from a role. This one starts from the file in your hand. It is built by reading the "Required Inputs" section of each live skill and matching words, so it is repeatable and it has no opinion; a skill that words its inputs unusually will be missing, and a word such as "statement" will sometimes file a skill in the wrong place.',
    '',
    '```bash',
    'npx pm-claude-skills have                # the list below',
    'npx pm-claude-skills have transcript     # every skill that asks for one',
    'npx pm-claude-skills ready meeting-notes # what one skill needs before you run it',
    'npx pm-claude-skills sample meeting-notes # a made-up input to try it on',
    '```',
    '',
    '| If you have | Asked for by | Start with |',
    '|---|---|---|',
    ...materials.map((m) => `| ${m.label} | ${m.skills.length} | ${m.skills.slice(0, 3).map((s) => `\`${s.name}\``).join(', ')} |`),
    '',
    ...materials.flatMap((m) => [
      `## ${m.label}`,
      '',
      `\`npx pm-claude-skills have ${m.id}\` lists all ${m.skills.length}. The first twelve, plainest ask first:`,
      '',
      '| Skill | It asks for | Sample input |',
      '|---|---|---|',
      ...m.skills.slice(0, 12).map((s) => { const x = sampleFor(s.name); return `| [\`${s.name}\`](../skills/${s.name}/SKILL.md) | ${s.asks.replace(/\|/g, '/')} | ${x ? `[${x.file}](../examples/inputs/${x.file})` : ''} |`; }),
      '',
    ]),
    '## Sample inputs',
    '',
    `There are ${samples.length} made-up inputs in [examples/inputs/](../examples/inputs/). Every name, company and figure in them is invented. Between them they cover ${new Set(samples.flatMap((s) => s.skills)).size} of the live skills; the others have none yet.`,
    '',
    '| Sample | What it is | Try it on |',
    '|---|---|---|',
    ...samples.map((s) => `| [${s.file}](../examples/inputs/${s.file}) | ${s.title} | ${s.skills.map((k) => `\`${k}\``).join(', ')} |`),
    '',
  ].join('\n');
  return { json: JSON.stringify(data, null, 1) + '\n', md };
}

function selftest() {
  const c = classify([{ name: 'Raw notes or transcript', text: 'Raw notes or transcript (paste)', optional: false }, { name: 'Cycle time data', text: 'Cycle time data (optional) exported as CSV', optional: true }]);
  const ok = c.transcript?.score === 3 && c.notes?.score === 3 && c.spreadsheet?.score === 1 && !c.contract;
  console.log(ok ? 'build-materials selftest: passed' : 'build-materials selftest: FAILED');
  return ok ? 0 : 1;
}

if (process.argv.includes('--selftest')) process.exit(selftest());
const out = build();
const paths = [[join(root, 'data', 'materials.json'), out.json], [join(root, 'docs', 'BY-MATERIAL.md'), out.md]];
if (process.argv.includes('--check')) {
  const stale = paths.filter(([p, text]) => !existsSync(p) || readFileSync(p, 'utf8') !== text).map(([p]) => p.replace(root + '/', ''));
  if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/build-materials.mjs`); process.exit(1); }
  console.log('Materials index is current. ✓');
} else {
  for (const [p, text] of paths) writeFileSync(p, text);
  const d = JSON.parse(out.json);
  console.log(`Wrote data/materials.json and docs/BY-MATERIAL.md: ${d.materials.map((m) => `${m.id} ${m.skills.length}`).join(', ')} (of ${d.live} live, ${d.withInputs} with a Required Inputs list).`);
}
