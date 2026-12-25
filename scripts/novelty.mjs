#!/usr/bin/env node
// What does a skill say that a model would not have written anyway?
//
// A 2026 study let models rewrite expert skills with no feedback and found the
// skills got worse: the rewriting pulled them towards what the model writes from
// the topic alone, and what was lost first was the knowledge outside that. So the
// value of a skill is largely the part a model does not already know. This measures
// that part: give a model only the skill's title, keep what it writes as a
// baseline, and mark each instruction in the real skill as "the model wrote
// something like this" or "novel".
//
//   node scripts/novelty.mjs prompt <skill>                      the request to give a model
//   node scripts/novelty.mjs score <skill> <baseline.md>         novelty share and the novel lines
//   node scripts/novelty.mjs score <skill> <baseline.md> --marks marks.json   a sidecar file; the skill is not edited
//   node scripts/novelty.mjs run --base http://127.0.0.1:11434/v1 --model <name> [--skills a,b] --out <dir>
//   node scripts/novelty.mjs candidates <dir> [--below 0.25]     skills that add little, for a person to review
//   node scripts/novelty.mjs --selftest
//
// run talks only to a model on this machine: any other address is refused, so it
// cannot spend a hosted key. Not run by the maintainers. Similarity is word
// overlap, so a model that says the same thing in other words is counted as novel,
// and a low score is a reason to read a skill, never a reason to delete one.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { ROOT, parseSkill } from './lib/skill-corpus.mjs';
import { terms } from './lib/bm25.mjs';
import { isLoopback, hostOf } from './lib/net-guard.mjs';

const sha = (s) => createHash('sha256').update(s).digest('hex');
export const promptFor = (name, title) => `Write the instructions an AI assistant should follow for this task, as a Markdown document with headings and bullet points. You are given only the title.\n\nTitle: ${title || name.replace(/-/g, ' ')}\n\nWrite the full instructions now. Do not ask questions.`;
// One unit is a list item, a table row or a sentence of prose: the grain at which a skill gives an instruction.
export function units(text) {
  const out = []; let fence = false;
  text.split('\n').forEach((line, i) => {
    if (/^```/.test(line.trim())) { fence = !fence; return; }
    if (fence || /^\s*#/.test(line) || /^\s*\|?[\s:|-]+\|?\s*$/.test(line)) return;
    const body = line.replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ x]\]\s*)?/, '').trim();
    if (!body) return;
    for (const s of body.split(/(?<=[.!?])\s+(?=[A-Z"'(\[])/)) if (terms(s).length >= 5) out.push({ line: i + 1, text: s.trim() });
  });
  return out;
}
const jaccardInto = (a, b) => { if (!a.size) return 0; let n = 0; for (const t of a) if (b.has(t)) n++; return n / a.size; };
export function score(skillText, baseline, { threshold = 0.5 } = {}) {
  const { body } = parseSkill(skillText);
  const offset = skillText.split('\n').length - body.split('\n').length;
  const base = units(baseline).map((u) => new Set(terms(u.text)));
  const all = new Set(terms(baseline));
  const rows = units(body).map((u) => {
    const t = new Set(terms(u.text));
    const best = base.reduce((m, b) => Math.max(m, jaccardInto(t, b)), 0);
    const covered = jaccardInto(t, all);
    // Novel when no one baseline sentence shares half its words and the baseline as a whole misses a third of them.
    return { line: u.line + offset, text: u.text, best: +best.toFixed(2), covered: +covered.toFixed(2), novel: best < threshold && covered < 0.67 };
  });
  const novel = rows.filter((r) => r.novel);
  return { units: rows.length, novel: novel.length, novelty: rows.length ? +(novel.length / rows.length).toFixed(3) : 0, rows };
}
export const marks = (name, skillText, s) => ({ schema: 'pm-skills/novelty-marks/1', skill: name, skill_sha256: sha(skillText), units: s.units, novelty: s.novelty, novel_lines: s.rows.filter((r) => r.novel).map((r) => r.line) });
export function candidates(dir, below = 0.25) {
  return readdirSync(dir).filter((f) => f.endsWith('.marks.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8'))).filter((m) => m.novelty < below && m.units >= 8).sort((a, b) => a.novelty - b.novelty || a.skill.localeCompare(b.skill)).map((m) => ({ skill: m.skill, novelty: m.novelty, units: m.units }));
}
export function assertLocal(base) { if (!isLoopback(hostOf(base))) throw new Error(`${base} is not this machine. novelty run only talks to a local model, so it cannot spend a hosted key.`); }

function selftest() {
  const skill = `---\nname: delay-chronology\n---\n# Delay chronology\n\n## Rules\n\n- Put every event in date order with the document it came from.\n- Do not merge two conflicting dates into one; show both and say which paper gives which.\n- Mark a period with no site diary entry as a gap, never as a period with no delay.\n- Write clearly and keep the tone professional throughout the document.\n\n\`\`\`\nignored code line with many words inside a fence here\n\`\`\`\n`;
  const baseline = '# Delay chronology\n\n- List each event in date order and cite the document each event came from.\n- Write clearly and keep a professional tone throughout the whole document.\n- Summarise the delays at the end.';
  const s = score(skill, baseline);
  const m = marks('delay-chronology', skill, s);
  const lineText = (n) => skill.split('\n')[n - 1];
  let refused = false; try { assertLocal('https://api.example.com/v1'); } catch { refused = true; }
  let ok = true; try { assertLocal('http://127.0.0.1:11434/v1'); assertLocal('http://localhost:1234/v1'); } catch { ok = false; }
  const t = [
    ['four instructions are read; the fenced line and the heading are not', s.units === 4],
    ['what the model also wrote is not novel', s.rows[0].novel === false && s.rows[3].novel === false],
    ['the two rules the model did not write are novel', s.rows[1].novel && s.rows[2].novel && s.novelty === 0.5],
    ['marks point at the right lines of the skill file', m.novel_lines.length === 2 && /conflicting dates/.test(lineText(m.novel_lines[0])) && /site diary/.test(lineText(m.novel_lines[1])) && m.skill_sha256.length === 64],
    ['an identical baseline scores zero novelty', score(skill, skill).novelty === 0],
    ['an empty baseline scores every instruction novel', score(skill, '').novelty === 1],
    ['the prompt gives the title and nothing from the skill', /Title: delay chronology/.test(promptFor('delay-chronology')) && !/conflicting/.test(promptFor('delay-chronology'))],
    ['a hosted address is refused and a local one is not', refused && ok],
  ];
  let fail = 0;
  for (const [name, pass] of t) { console.log(`${pass ? '  ✓' : '  ✗'} ${name}`); if (!pass) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`);
  process.exit(fail ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) selftest();
  const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const skillFile = (n) => join(ROOT, 'skills', n, 'SKILL.md');
  const titleOf = (n) => (readFileSync(skillFile(n), 'utf8').match(/^#\s+(.+)$/m) || [])[1];
  if (a[0] === 'prompt') { console.log(promptFor(a[1], titleOf(a[1]))); }
  else if (a[0] === 'score') {
    const text = readFileSync(skillFile(a[1]), 'utf8'); const s = score(text, readFileSync(a[2], 'utf8'));
    for (const r of s.rows.filter((x) => x.novel)) console.log(`  line ${String(r.line).padStart(4)}  ${r.text.slice(0, 110)}`);
    console.log(`\n${a[1]}: ${s.novel} of ${s.units} instructions are ones the baseline did not write (${(s.novelty * 100).toFixed(0)}%).`);
    if (opt('--marks')) { writeFileSync(opt('--marks'), JSON.stringify(marks(a[1], text, s), null, 1) + '\n'); console.log(`Marks written to ${opt('--marks')}. The skill was not changed.`); }
  } else if (a[0] === 'run') {
    const base = opt('--base', 'http://127.0.0.1:11434/v1'), model = opt('--model'), out = opt('--out');
    if (!model || !out) { console.error('Usage: novelty.mjs run --model <name> --out <dir> [--base URL] [--skills a,b]'); process.exit(2); }
    assertLocal(base); mkdirSync(out, { recursive: true });
    const names = opt('--skills') ? opt('--skills').split(',') : readdirSync(join(ROOT, 'skills')).filter((n) => existsSync(skillFile(n))).sort();
    for (const n of names) {
      const r = await fetch(base.replace(/\/$/, '') + '/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model, temperature: 0, messages: [{ role: 'user', content: promptFor(n, titleOf(n)) }] }) });
      const baseline = (await r.json()).choices?.[0]?.message?.content || '';
      const text = readFileSync(skillFile(n), 'utf8'); const s = score(text, baseline);
      writeFileSync(join(out, n + '.baseline.md'), baseline); writeFileSync(join(out, n + '.marks.json'), JSON.stringify({ ...marks(n, text, s), model }, null, 1) + '\n');
      console.log(`${n}: ${(s.novelty * 100).toFixed(0)}% novel`);
    }
  } else if (a[0] === 'candidates') {
    const c = candidates(a[1], +opt('--below', '0.25'));
    for (const x of c) console.log(`  ${(x.novelty * 100).toFixed(0).padStart(3)}%  ${x.skill}  (${x.units} instructions)`);
    console.log(`\n${c.length} skill(s) add little that the model did not write. Read each before deciding anything; a low score is not a verdict.`);
  } else { console.error('Usage: novelty.mjs prompt|score|run|candidates   (see the header of this file)'); process.exit(2); }
}
