#!/usr/bin/env node
// A warranty card for each legal skill: what it claims to do, what it has been
// tested on, what it has not been tested on, and who has reviewed it. In the form
// a machine can read (web/law-warranty.json) and a person can read
// (web/law-warranty.html). Each card carries an evidence grade, A to E, worked out
// from files in this repository and nothing else:
//
//   A  a named, qualified reviewer has read the skill and an output (data/law-reviewers.json)
//   B  measured with and without the skill on the same task (evals/matter-scores.json, comparisons)
//   C  an unedited output on a sample matter is published, where anyone can read it
//   D  the skill is covered by the routing and structure checks only
//   E  nothing on file
//
// A grade is a statement about the evidence, not about the skill. A skill graded D
// may be excellent; nobody has shown it yet.
//
//   node scripts/build-warranty-cards.mjs            write both files
//   node scripts/build-warranty-cards.mjs --check    fail if they are out of date
//   node scripts/build-warranty-cards.mjs --selftest
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sealedPage, esc } from './lib/sealed-shell.mjs';
import { simoSvg } from './lib/mascot.mjs';
import { load as loadReviewers, bySkill } from './law-reviewers.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const JSON_OUT = join(root, 'web', 'law-warranty.json'), HTML_OUT = join(root, 'web', 'law-warranty.html');
const GRADES = { A: 'Reviewed by a named, qualified person', B: 'Measured with and without the skill', C: 'Unedited output published on a sample matter', D: 'Routing and structure checks only', E: 'Nothing on file' };
const REPO = 'https://github.com/mohitagw15856/pm-claude-skills/blob/main/';

export function grade({ reviewed, compared, outputs, evalCase }) {
  return reviewed ? 'A' : compared ? 'B' : outputs ? 'C' : evalCase ? 'D' : 'E';
}

function gather() {
  const proof = JSON.parse(readFileSync(join(root, 'web', 'skill-proof.json'), 'utf8'));
  const scores = JSON.parse(readFileSync(join(root, 'evals', 'matter-scores.json'), 'utf8'));
  const reviews = bySkill(loadReviewers());
  const mattersDir = join(root, 'examples', 'matters');
  const published = {};
  for (const m of readdirSync(mattersDir).filter((d) => statSync(join(mattersDir, d)).isDirectory())) {
    for (const o of readdirSync(join(mattersDir, m)).filter((d) => /^outputs/.test(d) && statSync(join(mattersDir, m, d)).isDirectory())) {
      for (const f of readdirSync(join(mattersDir, m, o)).filter((x) => x.endsWith('.md') && x !== 'README.md')) {
        const head = readFileSync(join(mattersDir, m, o, f), 'utf8').split('\n').slice(0, 4).join('\n');
        const w = /Written by `([^`]+)` on a laptop on (\d{4}-\d{2}-\d{2}), (with the skill loaded|with no skill loaded)/.exec(head);
        (published[f.slice(0, -3)] = published[f.slice(0, -3)] || []).push({ matter: m, model: w ? w[1] : 'not recorded', date: w ? w[2] : '', with_skill: w ? w[3] === 'with the skill loaded' : null, has_receipt: existsSync(join(mattersDir, m, o, 'receipts', f.slice(0, -3) + '.json')), path: `examples/matters/${m}/${o}/${f}` });
      }
    }
  }
  const skills = readdirSync(join(root, 'skills')).filter((s) => s.startsWith('law-') && existsSync(join(root, 'skills', s, 'SKILL.md'))).sort();
  const cards = skills.map((name) => {
    const text = readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8');
    const desc = (/^description:\s*"?(.+?)"?\s*$/m.exec(text) || [])[1] || '';
    const title = ((/^#\s+(.+)$/m.exec(text.replace(/^---[\s\S]*?---/, '')) || [])[1] || name).replace(/\s+Skill$/, '');
    const p = proof.skills[name] || {};
    const out = (published[name] || []).filter((o) => o.with_skill !== false);
    const compared = !!(scores.comparisons && scores.comparisons[name]);
    const structure = scores.structure && scores.structure[name] && scores.structure[name].with;
    const g = grade({ reviewed: !!reviews[name], compared, outputs: out.length > 0, evalCase: !!p.eval });
    const tested = [], untested = [];
    if (out.length) tested.push(`An unedited output is published for ${out.map((o) => `the ${o.matter} sample matter (${o.model}, ${o.date})`).join(' and ')}.`); else untested.push('No output of this skill on a sample matter has been published.');
    if (structure) tested.push(`That output has ${structure.found} of the ${structure.want} sections the skill promises.`);
    if (existsSync(join(root, 'evals', 'expectations', name + '.txt'))) tested.push('A lawyer-readable list of what a good output must contain is on file.');
    if (p.eval) tested.push('It is covered by the routing check: a request for this work finds this skill.');
    if (p.zh) tested.push('A full Chinese version exists (not reviewed by a legal translator).');
    if (!compared) untested.push('Not measured with and without the skill on the same task, so there is no evidence it beats asking a model directly.');
    if (!reviews[name]) untested.push('Not reviewed by a qualified lawyer.');
    untested.push('Not tested on a real matter; the sample matters are invented.', 'Not tested on a hosted or mainland model, only on a small model on a laptop.');
    return { skill: name, title, claims: desc.split(/(?<=[.:;])\s/)[0].replace(/[:;]$/, '.').slice(0, 260), evidence_grade: g, evidence_grade_means: GRADES[g], tested_on: tested, not_tested_on: untested, reviewed_by: reviews[name] || [], states_law: false, outputs: out.map((o) => REPO + o.path), source: `${REPO}skills/${name}/SKILL.md` };
  });
  const lib = { A: proof.totals.reviewed || 0, B: proof.totals.uplift || 0, D: Math.max(0, (proof.totals.eval || 0) - (proof.totals.uplift || 0)), E: proof.totals.none || 0 };
  return { cards, library: { skills: proof.totals.skills, by_evidence: lib } };
}

export function buildJson() {
  const { cards, library } = gather();
  const counts = {}; for (const c of cards) counts[c.evidence_grade] = (counts[c.evidence_grade] || 0) + 1;
  return { schema: 'pm-skills/warranty-card/1', note: 'One card per legal skill, generated from files in the repository by scripts/build-warranty-cards.mjs. A grade describes the evidence on file, not the quality of the skill. None of these skills states law; each sends points of law to qualified counsel.', grades: GRADES, legal_skills: cards.length, by_grade: counts, whole_library: library, cards };
}

export function buildHtml(doc) {
  const row = (c) => `<article class="box" id="${esc(c.skill)}"><h3><span class="g g${c.evidence_grade}" title="${esc(c.evidence_grade_means)}">${c.evidence_grade}</span> ${esc(c.title)}${c.evidence_grade === 'A' ? ' <span class="seal" title="Reviewed by a named person">技</span>' : ''}</h3>
  <p>${esc(c.claims)}</p>
  <p><strong>Tested on.</strong> ${c.tested_on.length ? esc(c.tested_on.join(' ')) : 'Nothing.'}</p>
  <p><strong>Not tested on.</strong> ${esc(c.not_tested_on.join(' '))}</p>
  <p><strong>Reviewed by.</strong> ${c.reviewed_by.length ? esc(c.reviewed_by.map((r) => `${r.name} (${r.qualification}, ${r.jurisdiction}), ${r.date}: ${r.verdict}`).join('; ')) : 'Nobody yet.'}</p>
  <p class="muted"><a href="${esc(c.source)}">The skill</a>${c.outputs.map((o, i) => ` · <a href="${esc(o)}">output ${i + 1}</a>`).join('')}</p></article>`;
  const order = ['A', 'B', 'C', 'D', 'E'];
  const body = `  <p class="muted">PM Skills · warranty cards · generated from the repository, not written by hand</p>
  <div class="simo">${simoSvg('read', 'light', { size: 88, animate: false }).trim()}
  <h1>What each legal skill has been tested on, and what it has not</h1></div>
  <p class="muted">Simo's red seal <span class="seal">技</span> goes only on a card that a named, qualified person has reviewed. ${doc.by_grade.A ? `${doc.by_grade.A} of these cards carry it.` : 'No card carries it yet.'}</p>
  <p>Software for lawyers is usually sold on what it can do. These cards say what has been shown. Each of the ${doc.legal_skills} legal skills gets a grade for the evidence behind it, and a plain list of what nobody has tested yet.</p>
  <div style="overflow-x:auto"><table><thead><tr><th scope="col">Grade</th><th scope="col">What it means</th><th scope="col">Legal skills</th></tr></thead><tbody>
${order.map((g) => `  <tr><td><span class="g g${g}">${g}</span></td><td>${esc(doc.grades[g])}</td><td>${doc.by_grade[g] || 0}</td></tr>`).join('\n')}
  </tbody></table></div>
  <p class="muted">A grade describes the evidence, not the skill. Across the whole library of ${doc.whole_library.skills.toLocaleString('en-GB')} skills: ${doc.whole_library.by_evidence.A} reviewed by a named person, ${doc.whole_library.by_evidence.B} measured with and without, ${doc.whole_library.by_evidence.D.toLocaleString('en-GB')} covered by routing and structure checks only, ${doc.whole_library.by_evidence.E} with nothing on file. The same data for machines: <a href="law-warranty.json">law-warranty.json</a>.</p>
  <p>To move a skill up a grade: run the comparison on your own laptop (<code>node scripts/matter-overnight.mjs --yes</code>), or review one as a qualified lawyer and be named for it (<a href="${REPO}docs/law/REVIEWERS.md">how</a>).</p>
${order.filter((g) => doc.by_grade[g]).map((g) => `  <h2>Grade ${g}: ${esc(doc.grades[g])} (${doc.by_grade[g]})</h2>\n${doc.cards.filter((c) => c.evidence_grade === g).map(row).join('\n')}`).join('\n')}`;
  return sealedPage({ title: 'Warranty cards: what each legal skill has and has not been tested on | PM Skills', description: 'One card per legal skill: what it claims, what it has been tested on, what it has not, who reviewed it, and an evidence grade from A to E.', canonical: 'https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html', css: '\n  .simo { display: flex; gap: 14px; align-items: center; } .simo svg { flex: none; }\n  .seal { display: inline-block; background: #c8452f; color: #fbf7ef; font-weight: 700; border-radius: 5px; padding: 0 5px; transform: rotate(-6deg); }\n  .g { display: inline-block; min-width: 1.5em; text-align: center; font-weight: 700; border-radius: 6px; padding: 0 6px; border: 1px solid var(--border); }\n  .gA, .gB { background: var(--accent); color: #fff; border-color: var(--accent); }\n  @media (prefers-color-scheme: dark) { .gA, .gB { color: #0d1512; } }\n  article h3 { margin-top: 12px; }\n', body });
}

if (process.argv[1] && process.argv[1].endsWith('build-warranty-cards.mjs')) {
  if (process.argv.includes('--selftest')) {
    const doc = buildJson();
    const ok = [
      grade({ reviewed: true, compared: false, outputs: false, evalCase: false }) === 'A' && grade({ compared: true, outputs: true }) === 'B' && grade({ outputs: true, evalCase: true }) === 'C' && grade({ evalCase: true }) === 'D' && grade({}) === 'E',
      doc.cards.length === doc.legal_skills && doc.cards.every((c) => c.states_law === false && c.not_tested_on.length >= 2 && c.claims.length > 20),
      !doc.by_grade.A && doc.cards.every((c) => c.reviewed_by.length === 0) && Object.values(doc.by_grade).reduce((a, b) => a + b, 0) === doc.cards.length,
      doc.cards.find((c) => c.skill === 'law-bond-call-response').evidence_grade === 'C' && buildHtml(doc).includes('Nobody yet.'),
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`build-warranty-cards selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`build-warranty-cards selftest: ${ok.length} checks passed`);
  } else {
    const doc = buildJson(), json = JSON.stringify(doc, null, 1) + '\n', html = buildHtml(doc);
    if (process.argv.includes('--check')) {
      if (!existsSync(JSON_OUT) || readFileSync(JSON_OUT, 'utf8') !== json || !existsSync(HTML_OUT) || readFileSync(HTML_OUT, 'utf8') !== html) { console.error('web/law-warranty.json or .html is out of date: run node scripts/build-warranty-cards.mjs'); process.exit(1); }
      console.log('web/law-warranty.json and .html are up to date');
    } else { writeFileSync(JSON_OUT, json); writeFileSync(HTML_OUT, html); console.log(`Wrote ${doc.cards.length} warranty cards: ${Object.entries(doc.by_grade).sort().map(([g, n]) => `${g} ${n}`).join(', ')}`); }
  }
}
