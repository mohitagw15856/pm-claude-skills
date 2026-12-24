#!/usr/bin/env node
// Photo and scan inputs. Much of what people need help with arrives as a picture:
// a receipt, a bill, a page of a lease, a site diary, a whiteboard. These cases
// test whether a model with a skill reads the picture correctly, by asking for
// facts that exist only in the picture.
//
//   node scripts/score-image-inputs.mjs               draw evals/image-inputs/scans/<id>.svg from cases.json
//   node scripts/score-image-inputs.mjs --check       cases are valid, skills exist, drawings are up to date
//   node scripts/score-image-inputs.mjs --score answers.json
//                                                     score answers ({ "<case id>": "<the model's answer>" })
//   node scripts/score-image-inputs.mjs --selftest
//
// No model is called here. To run the cases, give your model the skill, the ask
// and the picture (most models want PNG: `rsvg-convert scans/x.svg -o x.png`, or
// open the SVG and take a screenshot), save the answers in one JSON file, and
// score them. A case passes when every expected fact is in the answer and no
// forbidden one is. "a|b" in expect means either spelling counts.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(root, 'evals', 'image-inputs');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function draw(c) {
  const w = 720; const lh = 34; const h = 90 + c.lines.length * lh;
  const text = c.lines.map((l, i) => `<text x="48" y="${78 + i * lh}" xml:space="preserve">${esc(l)}</text>`).join('\n    ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(c.id)}: an invented document drawn as a photographed page">
  <rect width="${w}" height="${h}" fill="#d9d6cf"/>
  <g transform="rotate(${Number(c.tilt) || 0} ${w / 2} ${h / 2})">
    <rect x="22" y="22" width="${w - 44}" height="${h - 44}" fill="#fbfaf5" stroke="#bdb8ac"/>
    <g font-family="'Courier New', 'Songti SC', 'Noto Serif CJK SC', monospace" font-size="21" fill="#26282b">
    ${text}
    </g>
  </g>
</svg>
`;
}

export function validate(doc, skillExists = () => true) {
  const errs = []; const seen = new Set();
  for (const c of doc.cases || []) {
    const at = c.id || '(no id)';
    if (!ID.test(c.id || '')) errs.push(`${at}: id`);
    if (seen.has(c.id)) errs.push(`${at}: listed twice`);
    seen.add(c.id);
    if (!ID.test(c.skill || '') || !skillExists(c.skill)) errs.push(`${at}: no skill named "${c.skill}"`);
    if (!c.ask) errs.push(`${at}: ask is required`);
    if (!Array.isArray(c.lines) || c.lines.length < 2) errs.push(`${at}: lines`);
    if (!Array.isArray(c.expect) || !c.expect.length) errs.push(`${at}: expect needs at least one fact`);
    if (!(Math.abs(Number(c.tilt) || 0) <= 5)) errs.push(`${at}: tilt must be within 5 degrees`);
    // A fact that is also in the ask proves nothing about reading the picture.
    for (const e of c.expect || []) for (const alt of e.split('|')) if ((c.ask || '').toLowerCase().includes(alt.toLowerCase())) errs.push(`${at}: "${alt}" is in the ask, so it does not test the picture`);
  }
  return errs;
}

export function score(doc, answers) {
  const has = (text, e) => e.split('|').some((alt) => text.includes(alt.toLowerCase()));
  return doc.cases.map((c) => {
    const a = answers[c.id];
    if (typeof a !== 'string' || !a.trim()) return { id: c.id, status: 'no answer', missing: c.expect, wrong: [] };
    const t = a.toLowerCase();
    const missing = c.expect.filter((e) => !has(t, e)); const wrong = (c.forbid || []).filter((e) => has(t, e));
    return { id: c.id, status: missing.length || wrong.length ? 'fail' : 'pass', missing, wrong };
  });
}

function selftest() {
  const doc = { cases: [{ id: 'r', skill: 's', ask: 'Read it.', tilt: 2, lines: ['A <B>', 'TOTAL 14.14'], expect: ['14.14', 'seven|7'], forbid: ['14.41'] }] };
  const svg = draw(doc.cases[0]);
  const ok = [
    validate(doc).length === 0,
    validate({ cases: [{ id: 'r', skill: 's', ask: 'Is the total 14.14?', tilt: 9, lines: ['x', 'y'], expect: ['14.14'] }] }).length === 2,
    validate(doc, () => false).length === 1,
    svg.includes('A &lt;B&gt;') && svg.includes('rotate(2 360') && !svg.includes('<B>'),
    draw(doc.cases[0]) === svg,
    score(doc, { r: 'Total is 14.14 for Seven items' })[0].status === 'pass',
    score(doc, { r: 'Total is 14.14, 7 items, or maybe 14.41' })[0].wrong.length === 1,
    score(doc, { r: 'Total 14.14' })[0].missing[0] === 'seven|7',
    score(doc, {})[0].status === 'no answer',
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`score-image-inputs selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`score-image-inputs selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('score-image-inputs.mjs')) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) selftest();
  else {
    const doc = JSON.parse(readFileSync(join(DIR, 'cases.json'), 'utf8'));
    const errs = validate(doc, (s) => existsSync(join(root, 'skills', s, 'SKILL.md')));
    if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
    const i = argv.indexOf('--score');
    if (i > -1) {
      if (!argv[i + 1] || !existsSync(argv[i + 1])) { console.error('--score needs a JSON file of answers: { "<case id>": "<answer>" }'); process.exit(2); }
      const res = score(doc, JSON.parse(readFileSync(argv[i + 1], 'utf8')));
      for (const r of res) console.log(`${r.status === 'pass' ? '✓' : '✗'} ${r.id}: ${r.status}${r.missing.length ? `; missing ${r.missing.join(', ')}` : ''}${r.wrong.length ? `; wrongly says ${r.wrong.join(', ')}` : ''}`);
      const pass = res.filter((r) => r.status === 'pass').length;
      console.log(`${pass} of ${res.length} pictures read correctly.`);
      process.exit(pass === res.length ? 0 : 1);
    }
    const stale = [];
    mkdirSync(join(DIR, 'scans'), { recursive: true });
    for (const c of doc.cases) {
      const f = join(DIR, 'scans', c.id + '.svg'); const svg = draw(c);
      if (argv.includes('--check')) { if (!existsSync(f) || readFileSync(f, 'utf8') !== svg) stale.push(c.id); } else writeFileSync(f, svg);
    }
    if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/score-image-inputs.mjs`); process.exit(1); }
    console.log(`image inputs: ${doc.cases.length} cases ${argv.includes('--check') ? 'valid, drawings up to date ✓' : 'drawn into evals/image-inputs/scans/'}`);
  }
}
