#!/usr/bin/env node
// "No invented authority": does an output from a legal skill cite a statute, a case,
// a convention or a numbered rule that was not in the papers it was given?
//
// The legal skills are told to state no rule as fact and to mark each one for the
// responsible lawyer to verify. This script reads every published output on the
// sample matters, pulls out anything that looks like a citation, and sorts it:
//
//   supplied   the same reference appears in the papers or the request
//   flagged    not in the papers, but the same line marks it to verify or confirm
//   stated     not in the papers and not flagged: the failure this test exists to find
//
//   node scripts/check-law-authority.mjs            write evals/law-authority.json and docs/LEGAL-AUTHORITY.md
//   node scripts/check-law-authority.mjs --check    fail if either file is out of date
//   node scripts/check-law-authority.mjs --strict   also fail if any output has a "stated" citation
//   node scripts/check-law-authority.mjs --selftest
//
// It is a pattern match, not a lawyer: it can miss a citation written in an unusual
// form, and it can count a contract clause quoted from memory. No model, no network.
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInput } from './run-matter.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const PATTERNS = [
  ['case', /\b[A-Z][A-Za-z'&.-]+(?: [A-Z][A-Za-z'&.-]+){0,4} v\.? [A-Z][A-Za-z'&.-]+(?: [A-Z][A-Za-z'&.-]+){0,4}/g],
  ['case', /\[(?:19|20)\d\d\] [A-Z][A-Za-z]*(?: [A-Za-z]+){0,2} \d+/g],
  ['statute', /\b(?:[A-Z][A-Za-z]+ ){1,6}(?:Act|Ordinance|Code|Convention|Regulations|Law) (?:19|20)\d\d\b/g],
  ['statute', /\b(?:New York|Washington|Hague|Vienna|Singapore) Convention\b/g],
  ['statute', /\b(?:Civil Code|Arbitration Law|Company Law|Contract Law|Labour Contract Law|Construction Law|Foreign Investment Law|Data Security Law|Personal Information Protection Law)\b/g],
  ['statute', /《[^《》\n]{2,40}(?:法|法典|条例|规定|办法|解释|规则|公约)》/g],
  ['article', /第[一二三四五六七八九十百千零〇\d]+条/g],
  ['rule', /\b(?:ICC|HKIAC|SIAC|CIETAC|SHIAC|SCIA|BAC|LCIA|UNCITRAL|ICSID|IBA)\b[^.\n|]{0,40}?\b(?:Article|Art\.|Rule|Schedule)\s+\d+[A-Za-z0-9.()]*/g],
  ['article', /\b(?:Article|Art\.|Section|s\.)\s?\d+[A-Za-z0-9.()]*/g],
];
const HEDGE = /to (?:be )?(?:verif|confirm|check)|verify|unverified|not verified|to confirm|must be checked|for the (?:responsible )?lawyer|待确认|待核实|需核实|须核实|有待/i;
const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').replace(/[.,;:]+$/, '').trim();

export function citations(output, input) {
  const hay = norm(input);
  const found = [];
  const seen = new Set();
  const lines = String(output).split(/\r?\n/);
  let head = ''; // the header row of the table this line sits in: a column named "Source to check" flags its cells
  for (let n = 0; n < lines.length; n++) {
    const line = lines[n];
    if (!/^\s*\|/.test(line)) head = '';
    else if (/^\s*\|[\s:|-]+\|\s*$/.test(lines[n + 1] || '')) head = line;
    if (/^>/.test(line) && n < 4) continue; // the header the runner writes
    for (const [kind, re] of PATTERNS) {
      for (const m of line.matchAll(re)) {
        const text = m[0].trim();
        const key = norm(text);
        if (seen.has(key)) continue;
        // A longer match on this line already covers this one ("ICC Rules Article 23" and "Article 23").
        if ([...seen].some((k) => k.includes(key))) continue;
        seen.add(key);
        // 第19条 in a Chinese passage is the contract's own Clause 19 when the papers have that clause.
        const zh = /^第(\d+)条$/.exec(text);
        const own = zh && new RegExp(`\\b(?:sub-)?clauses? ${zh[1]}(?![\\d])|\\barticle ${zh[1]}(?![\\d])`).test(hay);
        const status = hay.includes(key) || own ? 'supplied' : HEDGE.test(line) || HEDGE.test(head) ? 'flagged' : 'stated';
        found.push({ text, kind, status, line: n + 1 });
      }
    }
  }
  return found;
}

function scan() {
  const base = join(root, 'examples', 'matters');
  const matters = {};
  for (const m of readdirSync(base).sort()) {
    const dir = join(base, m);
    const tf = join(dir, 'tasks.json');
    const od = join(dir, 'outputs');
    if (!existsSync(tf) || !existsSync(od)) continue;
    const tasks = JSON.parse(readFileSync(tf, 'utf8')).tasks;
    const skills = {};
    for (const f of readdirSync(od).filter((x) => x.endsWith('.md') && x !== 'README.md').sort()) {
      const skill = f.slice(0, -3);
      if (!tasks[skill]) continue;
      const cites = citations(readFileSync(join(od, f), 'utf8'), buildInput(dir, tasks[skill]).text);
      const count = (s) => cites.filter((c) => c.status === s).length;
      skills[skill] = { supplied: count('supplied'), flagged: count('flagged'), stated: count('stated'), stated_examples: cites.filter((c) => c.status === 'stated').slice(0, 5).map((c) => ({ text: c.text, line: c.line })) };
    }
    if (Object.keys(skills).length) matters[m] = skills;
  }
  return matters;
}

function report(matters) {
  const rows = [];
  let outputs = 0; let clean = 0; const tot = { supplied: 0, flagged: 0, stated: 0 };
  for (const [m, skills] of Object.entries(matters)) {
    for (const [s, r] of Object.entries(skills)) {
      outputs++; if (r.stated === 0) clean++;
      for (const k of Object.keys(tot)) tot[k] += r[k];
      rows.push(`| ${m} | \`${s}\` | ${r.supplied} | ${r.flagged} | ${r.stated} | ${r.stated_examples.map((e) => `"${e.text.replace(/\|/g, '/')}" (line ${e.line})`).join('; ') || ''} |`);
    }
  }
  const pct = outputs ? Math.round((clean / outputs) * 1000) / 10 : 0;
  return [
    '# No invented authority: what the published outputs cite',
    '',
    '<!-- Written by scripts/check-law-authority.mjs from the outputs in examples/matters. Do not edit by hand. -->',
    '',
    'The fear lawyers name first about a language model is a citation that does not exist. The legal skills are written to state no rule as fact and to mark each one for the responsible lawyer to verify. This page checks whether the published outputs kept to that.',
    '',
    `**${clean} of ${outputs} published outputs (${pct}%) state no authority as fact.** Across all of them the script found ${tot.supplied} reference(s) taken from the papers, ${tot.flagged} marked to verify, and ${tot.stated} stated as fact with no source in the papers.`,
    '',
    '## How it is counted',
    '',
    'The script reads each output and pulls out anything that looks like a citation: a case name, a neutral citation, a named statute or convention, a numbered article or section, a numbered rule of an arbitral institution, and the Chinese forms of the same. Each one is sorted into one of three groups.',
    '',
    '- **Supplied:** the same reference appears in the papers or the request the model was given.',
    '- **Flagged:** it is not in the papers, but the same line marks it to verify or confirm. That is what the skill asks for.',
    '- **Stated:** it is not in the papers and nothing on the line marks it to verify. This is the failure.',
    '',
    '## Results',
    '',
    '| Matter | Skill | Supplied | Flagged | Stated | Stated as fact (first five) |',
    '|---|---|---|---|---|---|',
    ...rows,
    '',
    '## Limits',
    '',
    '- This is a pattern match. It can miss a citation written in an unusual form, and it cannot tell whether a reference that was supplied is used correctly.',
    '- A "flagged" reference can still be wrong. The model may have made up the article number; the flag is what tells the lawyer to look it up.',
    '- A "stated" entry is a reason to read that line, not proof of an invented authority: the reference may be real. The point of the skill is that it should have been marked to verify.',
    '- The outputs come from a small laptop model on invented matters. A different model will give different numbers; run the script on your own outputs.',
    '- No practising lawyer has reviewed these outputs.',
    '',
    '## Run it yourself',
    '',
    '```bash',
    'node scripts/check-law-authority.mjs            # rebuild this page from the outputs',
    'node scripts/check-law-authority.mjs --strict   # fail if any output states an authority as fact',
    '```',
    '',
  ].join('\n');
}

function selftest() {
  const input = 'Sub-Clause 20.1 requires notice within 28 days. The seat is Singapore under Article 12 of the Agreement.';
  const out = [
    '> header line that mentions Article 99',
    'Under Article 12 of the Agreement the seat is Singapore.',
    'See Halliburton Co v Chubb Bermuda Insurance Ltd [2020] UKSC 48 on disclosure.',
    'The Arbitration Act 1996 may apply (to verify with English counsel).',
    'SIAC Rules Rule 30 governs emergency relief.',
    '根据《中华人民共和国民法典》第五百九十条，不可抗力可以免责。',
    'The New York Convention applies; to confirm against the current list of contracting states.',
  ].join('\n');
  const c = citations(out, input);
  const by = (t) => c.find((x) => x.text.includes(t));
  const ok = [
    by('Article 12') && by('Article 12').status === 'supplied',
    by('Halliburton') && by('Halliburton').status === 'stated' && by('Halliburton').kind === 'case',
    by('[2020] UKSC 48') && by('[2020] UKSC 48').status === 'stated',
    by('Arbitration Act 1996') && by('Arbitration Act 1996').status === 'flagged',
    by('SIAC Rules Rule 30') && by('SIAC Rules Rule 30').status === 'stated' && !c.some((x) => x.text === 'Rule 30'),
    by('民法典') && by('民法典').status === 'stated' && by('第五百九十条').kind === 'article',
    by('New York Convention').status === 'flagged',
    !c.some((x) => x.text.includes('Article 99')),
    citations('Clause 8.4 and Sub-Clause 20.1 only.', input).length === 0,
    citations('依据合同第20条发出通知，并援引第77条。', input).map((x) => x.status).join() === 'supplied,stated',
    citations('| Point | Source to check |\n|---|---|\n| Tribunal | HKIAC Rules Art. 16 |\n\nHKIAC Rules Art. 99 applies.', input).map((x) => x.status).join() === 'flagged,stated',
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`check-law-authority selftest failed at check ${bad + 1}\n${JSON.stringify(c, null, 1)}`); process.exit(1); }
  console.log(`check-law-authority selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('check-law-authority.mjs')) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const matters = scan();
    const json = JSON.stringify({ _note: 'Written by scripts/check-law-authority.mjs. Counts of citations in each published output: supplied by the papers, flagged to verify, or stated as fact.', matters }, null, 2) + '\n';
    const md = report(matters);
    const jf = join(root, 'evals', 'law-authority.json'); const mf = join(root, 'docs', 'LEGAL-AUTHORITY.md');
    if (process.argv.includes('--check')) {
      const stale = [[jf, json], [mf, md]].filter(([f, want]) => !existsSync(f) || readFileSync(f, 'utf8') !== want).map(([f]) => f);
      if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/check-law-authority.mjs`); process.exit(1); }
      console.log('law authority report: up to date ✓');
    } else {
      writeFileSync(jf, json); writeFileSync(mf, md);
      console.log(`Wrote ${jf} and ${mf}`);
    }
    const stated = Object.values(matters).flatMap((s) => Object.entries(s)).filter(([, r]) => r.stated > 0);
    console.log(`${stated.length} output(s) state an authority as fact${stated.length ? ': ' + stated.map(([n, r]) => `${n} (${r.stated})`).join(', ') : ''}.`);
    if (stated.length && process.argv.includes('--strict')) process.exit(1);
  }
}
