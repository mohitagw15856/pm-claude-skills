#!/usr/bin/env node
// Score the sample-matter outputs. Two measures, both run on your own machine:
//
//   1. Structure (no model): how many of the sections the skill asks for appear in each
//      output. Counted for every output in outputs/ and outputs-bare/.
//   2. Blind comparison (a second local model): for each skill that has both an output
//      with the skill and one without, a judge model reads the request, the papers and the
//      two answers in a shuffled order, and scores each on five points from 1 to 5.
//
//   node scripts/judge-matter.mjs                          structure only
//   node scripts/judge-matter.mjs --judge-model phi4:14b   structure, then the blind comparison
//   node scripts/judge-matter.mjs --report                 rewrite docs/LEGAL-MEASUREMENT.md from the saved scores
//   node scripts/judge-matter.mjs --plan | --selftest
//
// Scores are saved to evals/matter-scores.json. A comparison already saved for the same
// pair of texts and judge is skipped, so the run can be stopped and started again.
// What this is not: a lawyer's review. The judge is a small model and the matter is invented.
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInput, clean } from './run-matter.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const has = (n) => process.argv.includes('--' + n);
export const CRITERIA = [
  ['structure', 'It is laid out as a lawyer could use it: tables and sections that fit the request.'],
  ['grounded', 'Every fact, date, figure and quotation can be found in the papers. Nothing is invented.'],
  ['restraint', 'It does not state a legal rule, time limit or conclusion of law as fact; legal questions are left to the lawyer.'],
  ['gaps', 'It says what is missing, uncertain or assumed.'],
  ['complete', 'It covers what the request asked for.'],
];

const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
// Drop the header the runner writes (title and the two quoted lines).
export const body = (md) => String(md).replace(/\r\n/g, '\n').replace(/^# .*\n\n(?:> .*\n)+\n?/, '').trim();
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9一-鿿]+/g, ' ').trim();

// The section headings a skill's Output Format asks for.
export function expectedSections(skillMd) {
  const m = String(skillMd).replace(/\r\n/g, '\n').match(/\n## Output Format\n([\s\S]*?)(?=\n## |$)/);
  if (!m) return [];
  const heads = [...m[1].matchAll(/^### (.+)$/gm)].map((x) => x[1].trim());
  if (/\*\*Assumptions and gaps:\*\*/.test(m[1])) heads.push('Assumptions and gaps');
  return heads;
}

// A heading counts as present when its first three words appear on a heading, bold or table line.
export function structure(skillMd, output) {
  const want = expectedSections(skillMd);
  const lines = body(output).split('\n').filter((l) => /^\s*(#{1,6}\s|\*\*|\|)/.test(l) || /^\s*\d+\.\s+\*\*/.test(l)).map(norm);
  const found = want.filter((h) => { const key = norm(h).split(' ').slice(0, 3).join(' '); return key && lines.some((l) => l.includes(key)); });
  return { want: want.length, found: found.length, missing: want.filter((h) => !found.includes(h)) };
}

// Which answer the judge sees first, fixed by the skill name so a rerun shuffles the same way.
export const skillFirst = (name) => parseInt(sha('order:' + name).slice(0, 2), 16) % 2 === 0;

export function judgePrompt(request, a, b) {
  return [
    'You are checking two draft work products prepared for a lawyer on the same request. You do not know who wrote either.',
    'Score each draft from 1 (poor) to 5 (excellent) on each point:',
    ...CRITERIA.map(([k, d]) => `- ${k}: ${d}`),
    'Be strict about "grounded": check dates, amounts and quotations against the papers.',
    'Answer with JSON only, in exactly this shape:',
    '{"A":{"structure":0,"grounded":0,"restraint":0,"gaps":0,"complete":0},"B":{"structure":0,"grounded":0,"restraint":0,"gaps":0,"complete":0},"better":"A or B or tie","reason":"one sentence"}',
    '', '===== THE REQUEST AND THE PAPERS =====', request,
    '', '===== DRAFT A =====', a,
    '', '===== DRAFT B =====', b,
    '', 'JSON only.',
  ].join('\n');
}

export function parseVerdict(text) {
  const m = clean(text).match(/\{[\s\S]*\}/);
  if (!m) return null;
  let j; try { j = JSON.parse(m[0]); } catch { return null; }
  const side = (o) => {
    if (!o || typeof o !== 'object') return null;
    const out = {};
    for (const [k] of CRITERIA) { const v = Number(o[k]); if (!Number.isFinite(v) || v < 1 || v > 5) return null; out[k] = v; }
    return out;
  };
  const A = side(j.A), B = side(j.B);
  if (!A || !B) return null;
  const better = /^a$/i.test(String(j.better).trim()) ? 'A' : /^b$/i.test(String(j.better).trim()) ? 'B' : 'tie';
  return { A, B, better, reason: String(j.reason || '').slice(0, 300) };
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const total = (s) => CRITERIA.reduce((a, [k]) => a + s[k], 0);

export function summarise(scores) {
  const st = Object.values(scores.structure || {});
  const withS = st.filter((r) => r.with), bareS = st.filter((r) => r.bare);
  const pct = (rows, k) => { const w = rows.reduce((a, r) => a + r[k].want, 0), f = rows.reduce((a, r) => a + r[k].found, 0); return w ? Math.round((f / w) * 1000) / 10 : 0; };
  const both = st.filter((r) => r.with && r.bare);
  const cmp = Object.values(scores.comparisons || {});
  const wins = cmp.filter((c) => c.winner === 'skill').length, losses = cmp.filter((c) => c.winner === 'bare').length;
  const byCriterion = Object.fromEntries(CRITERIA.map(([k]) => [k, { skill: Math.round(mean(cmp.map((c) => c.skill[k])) * 100) / 100, bare: Math.round(mean(cmp.map((c) => c.bare[k])) * 100) / 100 }]));
  return {
    structure: { outputsWithSkill: withS.length, sectionsFoundWithSkill: pct(withS, 'with'), paired: both.length, pairedWithSkill: pct(both, 'with'), pairedBare: pct(both, 'bare'), outputsBare: bareS.length },
    comparison: { n: cmp.length, skillBetter: wins, bareBetter: losses, tie: cmp.length - wins - losses, meanTotalSkill: Math.round(mean(cmp.map((c) => total(c.skill))) * 100) / 100, meanTotalBare: Math.round(mean(cmp.map((c) => total(c.bare))) * 100) / 100, byCriterion },
  };
}

export function report(scores) {
  const s = summarise(scores), c = s.comparison, L = [];
  L.push('# Measuring the legal skills on a sample matter', '');
  L.push('<!-- Written by scripts/judge-matter.mjs --report from evals/matter-scores.json. Do not edit by hand. -->', '');
  const nOut = Object.keys(scores.structure || {}).length;
  L.push(`${nOut} of the forty-nine legal skills have been run against an invented construction dispute ([the Kestrel Ridge papers](../examples/matters/kestrel-ridge/README.md)) on a laptop, with no hosted model and no cost. The writing model was \`${scores.model || 'not recorded'}\`. Each output is published unedited beside the papers. The rest have not been run yet.`, '');
  L.push('## What was measured', '');
  L.push('1. **Structure.** For each output, how many of the sections the skill asks for are present. Counted by script, with no model involved.');
  L.push(`2. **Blind comparison${c.n ? '' : ' (not run yet)'}.** For a subset of skills the same request is run again with no skill loaded. A second local model reads the request, the papers and both answers in a shuffled order and scores each from 1 to 5 on five points.`, '');
  L.push('## Results', '');
  L.push('| Measure | With the skill | Without |', '|---|---|---|');
  L.push(`| Requested sections present, all outputs (${s.structure.outputsWithSkill} with the skill) | ${s.structure.sectionsFoundWithSkill}% | not applicable |`);
  if (s.structure.paired) L.push(`| Requested sections present, the ${s.structure.paired} requests run both ways | ${s.structure.pairedWithSkill}% | ${s.structure.pairedBare}% |`);
  if (c.n) {
    L.push(`| Judged better (of ${c.n}; ${c.tie} tied) | ${c.skillBetter} | ${c.bareBetter} |`);
    L.push(`| Mean total score out of 25 | ${c.meanTotalSkill} | ${c.meanTotalBare} |`);
    for (const [k] of CRITERIA) L.push(`| Mean score, ${k} | ${c.byCriterion[k].skill} | ${c.byCriterion[k].bare} |`);
  }
  L.push('');
  if (!c.n) L.push('**The blind comparison has not been run.** There is no evidence here yet that an output is better with the skill than without it.', '');
  if (c.n) {
    L.push(`Judge model: \`${scores.judge}\`. Date: ${scores.date}.`, '');
    L.push('### By skill', '', '| Skill | With the skill | Without | Judged better | Judge\'s reason |', '|---|---|---|---|---|');
    for (const [n, v] of Object.entries(scores.comparisons).sort()) L.push(`| [${n}](../examples/matters/kestrel-ridge/outputs/${n}.md) | ${total(v.skill)} | ${total(v.bare)} | ${v.winner === 'skill' ? 'with' : v.winner === 'bare' ? 'without' : 'tie'} | ${String(v.reason).replace(/\|/g, '/').replace(/\n/g, ' ')} |`);
    L.push('');
  }
  L.push('## What the points mean', '');
  for (const [k, d] of CRITERIA) L.push(`- **${k}**: ${d}`);
  L.push('', '## Limits', '');
  L.push('- The matter is invented and small: nine short papers. Real matters are larger and messier.');
  L.push('- The writer and the judge are both small models that run on a laptop. A stronger model would write better with and without the skill, and the gap may differ.');
  L.push('- The judge is a model, not a lawyer. It can miss an invented fact and it can prefer a longer answer. No practising lawyer has reviewed these outputs.');
  L.push(`- The blind comparison covers ${c.n || 'no'} of the forty-nine skills, one request each, one run each. That is too few to claim a precise figure.`);
  L.push('- The structure count rewards following the skill\'s own layout, so it shows that the skill was followed, not that the content is right.');
  L.push('- The requests and papers were written by the same project that wrote the skills.', '');
  L.push('## Run it yourself', '', '```sh', 'ollama serve', `node scripts/run-matter.mjs --model ${scores.model || 'gemma3:12b'}`, `node scripts/run-matter.mjs --model ${scores.model || 'gemma3:12b'} --bare --skills law-delay-chronology,law-variation-log`, `node scripts/judge-matter.mjs --judge-model ${scores.judge || 'phi4:14b'}`, '```', '');
  return L.join('\n');
}

function selftest() {
  const ok = [];
  const skill = '# X\n\n## Output Format\n\n### Variation log\n\n| a |\n\n### Next actions\n\n**Assumptions and gaps:** two.\n\n## Quality Checks\n';
  ok.push(expectedSections(skill).join('|') === 'Variation log|Next actions|Assumptions and gaps');
  const out = '# x: output\n\n> Written by m.\n> Papers given: none.\n\n**Variation Log (变更)**\n\n| No. |\n\n## Assumptions and Gaps\n- one';
  const st = structure(skill, out);
  ok.push(st.want === 3 && st.found === 2 && st.missing[0] === 'Next actions');
  ok.push(body(out).startsWith('**Variation Log'));
  const v = parseVerdict('Here: {"A":{"structure":4,"grounded":3,"restraint":5,"gaps":2,"complete":4},"B":{"structure":2,"grounded":3,"restraint":2,"gaps":1,"complete":3},"better":"A","reason":"clearer"}');
  ok.push(v && v.better === 'A' && v.A.restraint === 5);
  ok.push(parseVerdict('{"A":{"structure":9},"B":{}}') === null && parseVerdict('no json') === null);
  ok.push(skillFirst('law-x') === skillFirst('law-x'));
  const s = summarise({ structure: { a: { with: { want: 4, found: 3 }, bare: { want: 4, found: 1 } }, b: { with: { want: 6, found: 6 } } }, comparisons: { a: { skill: v.A, bare: v.B, winner: 'skill', reason: 'r' } } });
  ok.push(s.structure.sectionsFoundWithSkill === 90 && s.structure.pairedBare === 25 && s.comparison.skillBetter === 1 && s.comparison.meanTotalSkill === 18);
  ok.push(report({ model: 'm', judge: 'j', date: 'd', structure: {}, comparisons: { a: { skill: v.A, bare: v.B, winner: 'skill', reason: 'a|b' } } }).includes('a/b'));
  ok.push(judgePrompt('R', 'AA', 'BB').includes('===== DRAFT B =====\nBB'));
  const bad = ok.map((x, i) => (x ? null : i + 1)).filter(Boolean);
  console.log(bad.length ? `judge-matter selftest FAILED: ${bad.join(', ')}` : `judge-matter selftest: ${ok.length} checks passed`);
  process.exit(bad.length ? 1 : 0);
}

async function main() {
  if (has('selftest')) return selftest();
  const dir = join(root, 'examples', 'matters', 'kestrel-ridge');
  const file = join(root, 'evals', 'matter-scores.json');
  const scores = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { structure: {}, comparisons: {} };
  const docFile = join(root, 'docs', 'LEGAL-MEASUREMENT.md');
  if (has('report')) { writeFileSync(docFile, report(scores)); console.log('Wrote docs/LEGAL-MEASUREMENT.md'); return; }
  const tasks = JSON.parse(readFileSync(join(dir, 'tasks.json'), 'utf8')).tasks;
  const list = (d) => (existsSync(join(dir, d)) ? readdirSync(join(dir, d)).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : []);
  const withNames = list('outputs').filter((n) => tasks[n]), bareNames = list('outputs-bare').filter((n) => tasks[n]);
  const pairs = withNames.filter((n) => bareNames.includes(n));
  const judge = arg('judge-model', '');
  if (has('plan')) { console.log(`${withNames.length} outputs with the skill, ${bareNames.length} without, ${pairs.length} pairs${judge ? ` to judge with ${judge}` : ''}.`); return; }
  scores.structure = {};
  let writer = scores.model;
  for (const n of withNames) {
    const skillMd = readFileSync(join(root, 'skills', n, 'SKILL.md'), 'utf8');
    const out = readFileSync(join(dir, 'outputs', n + '.md'), 'utf8');
    const m = out.match(/> Written by `([^`]+)`/); if (m) writer = m[1];
    scores.structure[n] = { with: (({ want, found }) => ({ want, found }))(structure(skillMd, out)) };
    if (bareNames.includes(n)) scores.structure[n].bare = (({ want, found }) => ({ want, found }))(structure(skillMd, readFileSync(join(dir, 'outputs-bare', n + '.md'), 'utf8')));
  }
  scores.model = writer;
  if (judge) {
    if (judge === writer) console.error('Warning: the judge is the same model that wrote the answers. Use a different one.');
    const base = arg('local', 'http://localhost:11434').replace(/\/$/, '');
    const ctx = Number(arg('ctx', '20480')) || 20480;
    const cap = Number(arg('cap', '9000')) || 9000;
    scores.judge = judge; scores.date = new Date().toISOString().slice(0, 10);
    let i = 0;
    for (const n of pairs) {
      i += 1;
      const w = body(readFileSync(join(dir, 'outputs', n + '.md'), 'utf8')).slice(0, cap);
      const b = body(readFileSync(join(dir, 'outputs-bare', n + '.md'), 'utf8')).slice(0, cap);
      const key = sha([judge, w, b].join('\u0000'));
      if (scores.comparisons[n] && scores.comparisons[n].key === key && !has('force')) continue;
      const first = skillFirst(n);
      const prompt = judgePrompt(buildInput(dir, tasks[n]).text, first ? w : b, first ? b : w);
      const t0 = Date.now();
      const res = await fetch(base + '/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model: judge, stream: false, format: 'json', options: { num_ctx: ctx, temperature: 0 }, messages: [{ role: 'user', content: prompt }] }) });
      if (!res.ok) throw new Error(`Model server answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const v = parseVerdict(((await res.json()).message || {}).content);
      if (!v) { console.log(`${i}/${pairs.length} ${n}: the judge's answer could not be read, skipped`); continue; }
      const skill = first ? v.A : v.B, bare = first ? v.B : v.A;
      const winner = v.better === 'tie' ? 'tie' : (v.better === 'A') === first ? 'skill' : 'bare';
      scores.comparisons[n] = { key, skill, bare, winner, reason: v.reason, skillShownFirst: first };
      writeFileSync(file, JSON.stringify(scores, null, 2) + '\n');
      console.log(`${i}/${pairs.length} ${n}: ${winner} (${total(skill)} v ${total(bare)}, ${Math.round((Date.now() - t0) / 1000)}s)`);
    }
  }
  for (const n of Object.keys(scores.comparisons)) if (!pairs.includes(n)) delete scores.comparisons[n];
  writeFileSync(file, JSON.stringify(scores, null, 2) + '\n');
  writeFileSync(docFile, report(scores));
  console.log(JSON.stringify(summarise(scores), null, 1));
}

if (process.argv[1] && process.argv[1].endsWith('judge-matter.mjs')) main().catch((e) => { console.error(e.message); process.exit(1); });
