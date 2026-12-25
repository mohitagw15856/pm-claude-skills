#!/usr/bin/env node
// Instruction coverage: for one skill and one output it produced, list every
// instruction the skill gives and say of each whether the output followed it, did
// not, or whether only a reader can tell. Research on skill self-improvement uses
// this to separate a wrong instruction from one the model ignored; this is the part
// of it a script can do with no model.
//
// What a script can check: that each section the skill's "Output Format" names is
// in the output, that a table was produced where one was asked for, and a stated
// word limit. Everything else in "Quality Checks" and "Anti-Patterns" is listed as
// "needs a reader", because whether a draft "attributes cause" is a judgement.
//
//   node scripts/instruction-coverage.mjs <skill> <output.md>     one run
//   node scripts/instruction-coverage.mjs                         the published matter outputs -> evals/instruction-coverage.json
//   node scripts/instruction-coverage.mjs --check
//   node scripts/instruction-coverage.mjs --selftest
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, parseSkill } from './lib/skill-corpus.mjs';

const norm = (s) => s.toLowerCase().replace(/[`*_#:()[\]]/g, '').replace(/\s+/g, ' ').trim();
function block(body, heading) {
  const lines = body.split('\n'); const out = []; let on = false;
  for (const l of lines) {
    const h = l.match(/^##\s+(.+)$/);
    if (h) { on = norm(h[1]).startsWith(norm(heading)); continue; }
    if (on) out.push(l);
  }
  return out;
}
export function instructions(skillText) {
  const { body } = parseSkill(skillText);
  const list = [];
  const fmt = block(body, 'Output Format');
  fmt.forEach((l, i) => {
    const h = l.match(/^###\s+(.+)$/);
    if (!h) return;
    const title = h[1].trim();
    list.push({ kind: 'section', text: title });
    const next = fmt.slice(i + 1, i + 12); const end = next.findIndex((x) => /^###\s/.test(x));
    const seg = (end < 0 ? next : next.slice(0, end)).join('\n');
    if (/^\s*\|.+\|\s*$/m.test(seg)) list.push({ kind: 'table', text: title });
  });
  const limit = body.match(/\b(?:no more than|at most|under|maximum of)\s+(\d{2,5})\s+words\b/i);
  if (limit) list.push({ kind: 'max_words', text: limit[0], n: +limit[1] });
  for (const h of ['Quality Checks', 'Anti-Patterns']) for (const l of block(body, h)) {
    const m = l.match(/^\s*[-*]\s+(?:\[[ x]\]\s*)?(.{12,})$/);
    if (m) list.push({ kind: 'judgement', text: m[1].trim(), from: h });
  }
  return list;
}
export function cover(skillText, output) {
  const heads = [...output.matchAll(/^#{1,6}\s+(.+)$|^\*\*(.+?)\*\*\s*$/gm)].map((m) => norm(m[1] || m[2]));
  const has = (title) => { const t = norm(title); return heads.some((h) => h === t || h.includes(t) || (t.includes(h) && h.length > 5)); };
  const sectionText = (title) => {
    const lines = output.split('\n'); const t = norm(title); let on = false; const out = [];
    for (const l of lines) { const h = l.match(/^#{1,6}\s+(.+)$|^\*\*(.+?)\*\*\s*$/); if (h) { const n = norm(h[1] || h[2]); on = n === t || n.includes(t) || (t.includes(n) && n.length > 5); continue; } if (on) out.push(l); }
    return out.join('\n');
  };
  const words = (output.match(/\S+/g) || []).length;
  const rows = instructions(skillText).map((ins) => {
    if (ins.kind === 'section') return { ...ins, label: has(ins.text) ? 'followed' : 'not followed' };
    if (ins.kind === 'table') return { ...ins, label: !has(ins.text) ? 'not reached' : /^\s*\|.+\|\s*$/m.test(sectionText(ins.text)) ? 'followed' : 'not followed' };
    if (ins.kind === 'max_words') return { ...ins, label: words <= ins.n ? 'followed' : 'not followed', words };
    return { ...ins, label: 'needs a reader' };
  });
  const count = (l) => rows.filter((r) => r.label === l).length;
  return { instructions: rows.length, followed: count('followed'), not_followed: count('not followed'), not_reached: count('not reached'), needs_a_reader: count('needs a reader'), rows };
}
export function matterRuns(root = ROOT) {
  const base = join(root, 'examples', 'matters'); const runs = [];
  for (const m of readdirSync(base).sort()) {
    const out = join(base, m, 'outputs'); if (!existsSync(out)) continue;
    for (const f of readdirSync(out).filter((x) => x.endsWith('.md')).sort()) {
      const skill = f.replace(/\.md$/, ''); const sf = join(root, 'skills', skill, 'SKILL.md');
      if (!existsSync(sf)) continue;
      const c = cover(readFileSync(sf, 'utf8'), readFileSync(join(out, f), 'utf8'));
      runs.push({ matter: m, skill, instructions: c.instructions, followed: c.followed, not_followed: c.not_followed, not_reached: c.not_reached, needs_a_reader: c.needs_a_reader, not_followed_list: c.rows.filter((r) => r.label === 'not followed').map((r) => `${r.kind}: ${r.text}`) });
    }
  }
  const sum = (k) => runs.reduce((a, r) => a + r[k], 0);
  return { runs: runs.length, instructions: sum('instructions'), followed: sum('followed'), not_followed: sum('not_followed'), not_reached: sum('not_reached'), needs_a_reader: sum('needs_a_reader'), by_run: runs };
}

function selftest() {
  const skill = `---\nname: x\n---\n## Output Format\n\n### Chronology\n\n| Date | Event |\n|---|---|\n\n### Not established\n\nA list.\n\n### Gaps\n\nText.\n\nKeep it to no more than 50 words.\n\n## Quality Checks\n\n- [ ] Every date has a source document\n\n## Anti-Patterns\n\n- [ ] Do not merge two conflicting dates into one\n`;
  const good = '## Chronology\n\n| Date | Event |\n|---|---|\n| 1 May | Notice |\n\n## Not established\n\n- one\n\n**Gaps**\n\nnone';
  const bad = '## Chronology\n\nOn 1 May a notice was given. ' + 'word '.repeat(60);
  const g = cover(skill, good), b = cover(skill, bad), ins = instructions(skill);
  const t = [
    ['three sections, one table, one word limit and two judgements are read from the skill', ins.filter((i) => i.kind === 'section').length === 3 && ins.filter((i) => i.kind === 'table').length === 1 && ins.filter((i) => i.kind === 'max_words').length === 1 && ins.filter((i) => i.kind === 'judgement').length === 2],
    ['a complete output follows all five checkable instructions', g.followed === 5 && g.not_followed === 0 && g.needs_a_reader === 2],
    ['a bold line counts as a heading', g.rows.find((r) => r.text === 'Gaps').label === 'followed'],
    ['a thin output: two sections missing, the table missing, the word limit broken', b.not_followed === 4 && b.followed === 1],
    ['judgements are never auto-labelled', g.rows.filter((r) => r.kind === 'judgement').every((r) => r.label === 'needs a reader')],
    ['the published outputs are read', matterRuns().runs > 0],
  ];
  let fail = 0;
  for (const [name, ok] of t) { console.log(`${ok ? '  ✓' : '  ✗'} ${name}`); if (!ok) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`);
  process.exit(fail ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) selftest();
  const pos = a.filter((x) => !x.startsWith('--'));
  if (pos.length === 2) {
    const sf = existsSync(pos[0]) ? pos[0] : join(ROOT, 'skills', pos[0], 'SKILL.md');
    const c = cover(readFileSync(sf, 'utf8'), readFileSync(pos[1], 'utf8'));
    for (const r of c.rows) console.log(`  ${r.label.padEnd(15)} ${r.kind.padEnd(10)} ${r.text.slice(0, 90)}`);
    console.log(`\n${c.instructions} instructions: ${c.followed} followed, ${c.not_followed} not followed, ${c.not_reached} not reached, ${c.needs_a_reader} need a reader.`);
    process.exit(0);
  }
  const res = matterRuns(); const json = JSON.stringify(res, null, 1) + '\n'; const jf = join(ROOT, 'evals', 'instruction-coverage.json');
  if (a.includes('--check')) { const stale = !existsSync(jf) || readFileSync(jf, 'utf8') !== json; if (stale) console.error('Instruction coverage is out of date: run node scripts/instruction-coverage.mjs'); process.exit(stale ? 1 : 0); }
  writeFileSync(jf, json);
  console.log(`${res.runs} published outputs, ${res.instructions} instructions: ${res.followed} followed, ${res.not_followed} not followed, ${res.not_reached} not reached, ${res.needs_a_reader} need a reader.`);
}
