#!/usr/bin/env node
// Four measurements the routing figures were missing. No model is called.
//
//   abstain    does the router keep quiet when no skill fits?   evals/routing/abstain.json
//   pairs      does a request needing two skills find both?     evals/routing/two-skill.json
//   sealed     score a set of requests kept outside the repository, and log only its hash and result
//   proven     how many skills have which kind of evidence behind them
//
//   node scripts/prove-more.mjs                 write the results and pages
//   node scripts/prove-more.mjs --check         exit 1 if they are out of date
//   node scripts/prove-more.mjs sealed <file>   score a sealed set (a file outside this repository)
//   node scripts/prove-more.mjs sealed --blank <file>   write an empty set to fill in
//   node scripts/prove-more.mjs --selftest
//
// The sealed set exists because the 17 descriptions changed in v97 were edited with the sixty
// real-phrasing requests in view. A set nobody editing descriptions has read is the only fair
// test of the next edit, so this script never copies a sealed request into the repository.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, relative, isAbsolute } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { loadCatalog, keywordRank } from '../integrations/jev/catalog.mjs';
import { ROOT, loadSkills } from './lib/skill-corpus.mjs';
import { buildIndex, rank as bm25 } from './lib/bm25.mjs';
import { BODY_WEIGHT, score } from './routing-eval.mjs';

const read = (p, d) => (existsSync(join(ROOT, p)) ? JSON.parse(readFileSync(join(ROOT, p), 'utf8')) : d);
const pct = (v) => `${(v * 100).toFixed(1)}%`;
const share = (n, d) => +(n / (d || 1)).toFixed(3);

// ── abstention ───────────────────────────────────────────────────────────────
// A word-matching router has no way to say "nothing fits" except a score floor. The floor is
// set where it still keeps `keep` of the correct first answers on the real-phrasing set, and
// the false alarm rate is the share of out-of-scope requests whose best score clears it.
export function floorFor(correctScores, keep = 0.9) {
  const s = [...correctScores].sort((a, b) => b - a);
  if (!s.length) return 0;
  return s[Math.min(s.length - 1, Math.ceil(s.length * keep) - 1)];
}
export function abstention(realTop, abstainTop, keep = 0.9) {
  const correct = realTop.filter((r) => r.correct).map((r) => r.score);
  const floor = floorFor(correct, keep);
  const fired = abstainTop.filter((r) => r.score > 0).length;
  const over = abstainTop.filter((r) => r.score >= floor && r.score > 0).length;
  // How often a real request outscores an out-of-scope one (1.0 would be a clean split).
  let wins = 0, n = 0;
  for (const a of realTop) for (const b of abstainTop) { n++; if (a.score > b.score) wins++; else if (a.score === b.score) wins += 0.5; }
  return { cases: abstainTop.length, returned_something: share(fired, abstainTop.length), floor: +floor.toFixed(2), keep, false_alarm_at_floor: share(over, abstainTop.length), separation: share(wins, n) };
}

// ── two skills ───────────────────────────────────────────────────────────────
export function pairScore(cases, rank) {
  let both5 = 0, both10 = 0, one5 = 0, ordered = 0, found = 0; const misses = [];
  for (const c of cases) {
    const got = rank(c.prompt, 10);
    const [a, b] = c.expected.map((e) => got.indexOf(e));
    const in5 = (i) => i >= 0 && i < 5;
    if (in5(a) && in5(b)) both5++;
    if (a >= 0 && b >= 0) { both10++; found++; if (a < b) ordered++; }
    if (in5(a) || in5(b)) one5++;
    if (!(in5(a) && in5(b))) misses.push({ prompt: c.prompt, expected: c.expected, ranks: [a < 0 ? null : a + 1, b < 0 ? null : b + 1] });
  }
  return { cases: cases.length, both_in_five: share(both5, cases.length), both_in_ten: share(both10, cases.length), at_least_one_in_five: share(one5, cases.length), first_step_ranked_first: share(ordered, found), misses };
}

// ── sealed set ───────────────────────────────────────────────────────────────
export const insideRepo = (file, root = ROOT) => { const r = relative(resolve(root), resolve(file)); return !r.startsWith('..') && !isAbsolute(r); };
export function sealedEntry(text, rank, known, date) {
  const cases = JSON.parse(text).cases || [];
  const bad = cases.filter((c) => !c.prompt || !known.has(c.expected)).length;
  const ok = cases.filter((c) => c.prompt && known.has(c.expected));
  const s = score(ok, rank);
  return { date, sha256: createHash('sha256').update(text).digest('hex'), cases: ok.length, skipped: bad, top1: s.top1, top3: s.top3, top5: s.top5 };
}

// ── proven ───────────────────────────────────────────────────────────────────
export function ladder({ names, cases, judged, routed, rated, studied }) {
  const has = (set) => names.filter((n) => set.has(n)).length;
  return [
    { rung: 'Live in the library (deprecated names left out)', count: names.length, source: 'skills/' },
    { rung: 'Have a written test case', count: has(cases), source: 'evals/cases.json' },
    { rung: 'Are the expected answer in a routing test', count: has(routed), source: 'evals/routing/, evals/zh-routing*.json' },
    { rung: 'Have had an output scored by a model judge', count: has(judged), source: 'evals/results.json' },
    { rung: 'Have a rating from a person', count: has(rated), source: 'web/feedback.json, data/outcomes.json, data/savings.json' },
    { rung: 'Have been rated blind against no skill', count: has(studied), source: 'docs/STUDY.md' },
  ];
}

function compute() {
  const full = loadSkills(ROOT);
  const names = full.filter((s) => !('deprecated' in s.fm)).map((s) => s.name);   // live skills, as build-trust-numbers counts them
  const index = buildIndex(full, { bodyWeight: BODY_WEIGHT });
  const top = (p, k) => bm25(index, p, { topK: k });
  const rank = (p, k) => top(p, k).map((x) => x.skill);
  const { skills } = loadCatalog({ root: ROOT });

  const real = read('evals/routing/en.json', { cases: [] }).cases;
  const abst = read('evals/routing/abstain.json', { cases: [] }).cases;
  const realTop = real.map((c) => { const t = top(c.prompt, 1)[0]; return { score: t ? t.score : 0, correct: !!t && t.skill === c.expected }; });
  const abstTop = abst.map((c) => { const t = top(c.prompt, 1)[0]; return { prompt: c.prompt, score: t ? t.score : 0, skill: t ? t.skill : null }; });
  const abstain = { ...abstention(realTop, abstTop), keyword_returned_something: share(abst.filter((c) => keywordRank(c.prompt, skills, { topK: 1 }).length).length, abst.length), fired: abstTop.filter((r) => r.score > 0).sort((a, b) => b.score - a.score) };

  const pairs = pairScore(read('evals/routing/two-skill.json', { cases: [] }).cases, rank);

  const set = (a) => new Set(a.filter(Boolean));
  const routed = set([
    ...real.map((c) => c.expected), ...read('evals/routing/en-500.json', { cases: [] }).cases.map((c) => c.expected),
    ...read('evals/zh-routing.json', { cases: [] }).cases.map((c) => c.expected), ...read('evals/zh-routing-heldout.json', { cases: [] }).cases.map((c) => c.expected),
    ...read('evals/routing/two-skill.json', { cases: [] }).cases.flatMap((c) => c.expected),
  ]);
  const res = read('evals/results.json', { results: [] }).results;
  const judged = set((Array.isArray(res) ? res : Object.values(res)).map((r) => r.skill));
  const rated = set([
    ...Object.keys(read('web/feedback.json', { skills: {} }).skills || {}).map((k) => k.replace(/@[ab]$/, '')),
    ...(read('data/outcomes.json', { contributions: [] }).contributions || []).map((c) => c.skill),
    ...(read('data/savings.json', { entries: [] }).entries || []).map((c) => c.skill),
  ]);
  const proven = ladder({ names, cases: set(read('evals/cases.json', { cases: [] }).cases.map((c) => c.skill)), judged, routed, rated, studied: new Set() });
  const sealed = read('evals/routing/sealed-log.json', { runs: [] }).runs;
  return { abstain, pairs, proven, sealed };
}

const HEAD = '<!-- Generated by scripts/prove-more.mjs. Do not edit by hand. -->';
function pages(r) {
  const a = r.abstain, p = r.pairs;
  const abstainMd = `# Abstention: does the router keep quiet when nothing fits?

${HEAD}

Every routing figure this library publishes asks whether the right skill is found. None asked the opposite: when a request has nothing to do with any skill, does the router say so? In a library this large a wrong activation is the likelier failure.

## The result

Scored on [${a.cases} requests no skill should answer](../evals/routing/abstain.json): small talk, single facts and sums. No model.

| Measure | Value |
|---|---|
| The BM25 ranker returned a skill anyway | ${pct(a.returned_something)} |
| The keyword ranker in use today returned a skill anyway | ${pct(a.keyword_returned_something)} |
| Still returned with a score floor of ${a.floor} | ${pct(a.false_alarm_at_floor)} |
| A real request outscores an out-of-scope one | ${pct(a.separation)} of pairings |

**Neither router can abstain today.** They return the best word match, however weak. The floor in the third row is the score that still keeps ${pct(a.keep)} of the correct first answers on the [sixty real-phrasing requests](../evals/routing/en.json); it is the cheapest fix, and it is not wired in.

## What this does and does not show

- The ${a.cases} requests were written for this test by the maintainers' assistant, not collected from users.
- The floor was chosen on the same sixty requests it is judged against, so the third row is a little flattering.
- A hook that suggests a skill and a model that reads the suggestion are two steps. This measures the first only: a model may still ignore a poor suggestion.
- Out-of-scope here means plainly out of scope. Requests near the edge of a skill are a harder and more useful test, and are not in this set.

${a.fired.length ? `## What was returned

| Request | Returned | Score |
|---|---|---|
${a.fired.map((f) => `| ${f.prompt} | \`${f.skill}\` | ${f.score.toFixed(2)} |`).join('\n')}
` : ''}`.trimEnd() + '\n';

  const pairsMd = `# Two-skill requests: does a request that needs two skills find both?

${HEAD}

People rarely ask for one document. They ask to read the interviews and then write the spec. A router that returns one good skill has done half the job.

## The result

Scored on [${p.cases} requests that need two skills in order](../evals/routing/two-skill.json), with the BM25 ranker over names, descriptions and bodies. No model.

| Measure | Value |
|---|---|
| Both skills in the first five | ${pct(p.both_in_five)} |
| Both skills in the first ten | ${pct(p.both_in_ten)} |
| At least one in the first five | ${pct(p.at_least_one_in_five)} |
| When both were found, the first step ranked above the second | ${pct(p.first_step_ranked_first)} |

The last row is close to a coin toss by design: a word-matching ranker has no idea of order. Sequencing is left to the model or to a written [pipeline](PIPELINES.md).

## What this does and does not show

- The requests and the expected pairs were written by the maintainers' assistant. Nobody else has reviewed them, and all are for long-standing skills.
- Many skills have near neighbours, so a miss may still have returned a workable pair. The misses are listed so you can judge.
- Nothing here runs the two skills. Whether the second skill uses the first one's output well is not measured.

${p.misses.length ? `## Where both were not in the first five

| Request | Expected | Ranks |
|---|---|---|
${p.misses.map((m) => `| ${m.prompt} | \`${m.expected[0]}\` then \`${m.expected[1]}\` | ${m.ranks.map((x) => x ?? 'not in ten').join(', ')} |`).join('\n')}
` : ''}`.trimEnd() + '\n';

  const total = r.proven[0].count;
  const provenMd = `# What is proven, and how well

${HEAD}

The library's size is not evidence that it works. This page counts skills by the strongest kind of evidence each one has, weakest first. Lead with the lower rows.

| Evidence | Skills | Share | Counted from |
|---|---:|---:|---|
${r.proven.map((x) => `| ${x.rung} | ${x.count.toLocaleString('en-GB')} | ${pct(x.count / (total || 1))} | ${x.source} |`).join('\n')}

Widget briefs are not skills and are counted on their own, by whether a person has run one on a phone: [widgets](widgets/README.md).

## How to read it

- **A written test case** is an input and what a good answer must contain. It says the skill can be tested, not that it passed.
- **A routing test** asks whether a request reaches the skill. It says nothing about the answer.
- **A model judge** is a model marking a model. The last scored run is dated in [evals/results.json](../evals/results.json) and covers the skills that existed then.
- **A rating from a person** counts playground ratings, outcome reports and accepted savings stories. One rating counts.
- **Rated blind** is the [study](STUDY.md): two answers, one with the skill, rated without knowing which. It has not been run.

The honest headline is the last non-zero row, not the first.
`;

  const s = r.sealed;
  const sealedMd = `# The sealed set

${HEAD}

In v97, 17 skill descriptions gained a clause of everyday words, and first-place routing on the sixty real-phrasing requests rose from 20.0% to 48.3%. The clauses were written with those sixty requests in view, so that rise is not a fair test. This page is the fix: a set of requests that nobody who edits descriptions has read.

## The rules

1. **Who writes it.** People who use an assistant for work and have not read this library's skill descriptions. Not the maintainer, and not an assistant working in this repository.
2. **What they write.** Twenty requests each, typed the way they would really ask, with no skill named. The maintainer adds the expected skill afterwards, without changing a word of the request.
3. **Where it lives.** In one file outside this repository. It is never committed, pasted into an issue or shown to an assistant that edits descriptions. \`sealed\` refuses a file inside the repository.
4. **What is published.** The date, the number of requests, the file's SHA-256 and the three hit rates. Never a request.
5. **When it is spent.** If a request is ever read while editing a description, the set is spent: say so here and start a new one.

\`\`\`bash
node scripts/prove-more.mjs sealed --blank ~/sealed/requests.json   # an empty file to fill in
node scripts/prove-more.mjs sealed ~/sealed/requests.json           # score it and add a row below
\`\`\`

## Runs

${s.length ? `| Date | Requests | First | In three | In five | SHA-256 of the set |
|---|---:|---:|---:|---:|---|
${s.map((x) => `| ${x.date} | ${x.cases} | ${pct(x.top1)} | ${pct(x.top3)} | ${pct(x.top5)} | \`${x.sha256.slice(0, 16)}\` |`).join('\n')}` : '**None yet.** No sealed set has been collected. Until one has, treat the v97 routing gain as unproven.'}

A changed hash between two rows means the set changed, so the rows cannot be compared.
`;
  return { abstainMd, pairsMd, provenMd, sealedMd };
}

export function outputs() {
  const r = compute();
  const pg = pages(r);
  const j = (o) => JSON.stringify(o, null, 2) + '\n';
  return {
    'evals/routing/abstain-results.json': j(r.abstain),
    'evals/routing/two-skill-results.json': j(r.pairs),
    'data/proven-ladder.json': j({ _comment: 'Generated by scripts/prove-more.mjs. Skills counted by the kind of evidence behind them.', ladder: r.proven }),
    'docs/ABSTAIN.md': pg.abstainMd,
    'docs/TWO-SKILL.md': pg.pairsMd,
    'docs/PROVEN.md': pg.provenMd,
    'docs/SEALED-SET.md': pg.sealedMd,
  };
}

function selftest() {
  let fail = 0; const t = (name, ok) => { if (!ok) { fail++; console.error(`  FAIL ${name}`); } };
  t('floor keeps nine in ten', floorFor([10, 9, 8, 7, 6, 5, 4, 3, 2, 1], 0.9) === 2);
  t('floor of nothing is zero', floorFor([]) === 0);
  const ab = abstention([{ score: 10, correct: true }, { score: 8, correct: true }, { score: 1, correct: false }], [{ score: 0 }, { score: 9 }, { score: 2 }], 1);
  t('one of three silent', ab.returned_something === 0.667);
  t('one clears the floor', ab.floor === 8 && ab.false_alarm_at_floor === 0.333);
  t('separation between 0 and 1', ab.separation > 0 && ab.separation < 1);
  const order = { 'do a then b': ['a', 'b', 'x'], 'only a': ['a', 'x', 'y'], 'b first': ['b', 'q', 'a'] };
  const ps = pairScore([{ prompt: 'do a then b', expected: ['a', 'b'] }, { prompt: 'only a', expected: ['a', 'b'] }, { prompt: 'b first', expected: ['a', 'b'] }], (p) => order[p]);
  t('two of three have both', ps.both_in_five === 0.667 && ps.at_least_one_in_five === 1);
  t('order counted only when both found', ps.first_step_ranked_first === 0.5);
  t('misses list the half-found', ps.misses.length === 1 && ps.misses[0].ranks[1] === null);
  t('repo path is inside', insideRepo(join(ROOT, 'evals', 'x.json')) && !insideRepo('/tmp/x.json'));
  const e = sealedEntry(JSON.stringify({ cases: [{ prompt: 'p', expected: 'a' }, { prompt: 'q', expected: 'gone' }] }), () => ['a'], new Set(['a']), '2027-01-01');
  t('sealed entry holds no request', !JSON.stringify(e).includes('"p"') && e.cases === 1 && e.skipped === 1 && e.top1 === 1 && e.sha256.length === 64);
  const l = ladder({ names: ['a', 'b', 'c'], cases: new Set(['a', 'b', 'zz']), judged: new Set(['a']), routed: new Set(), rated: new Set(), studied: new Set() });
  t('ladder counts only live skills', l[0].count === 3 && l[1].count === 2 && l[3].count === 1 && l[5].count === 0);
  console.log(fail ? `prove-more selftest: ${fail} failed` : 'prove-more selftest: 11/11 passed');
  process.exit(fail ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === '--selftest') selftest();
  else if (cmd === 'sealed') {
    const blank = rest[0] === '--blank'; const file = rest[blank ? 1 : 0];
    if (!file) { console.error('usage: prove-more.mjs sealed [--blank] <file outside the repository>'); process.exit(2); }
    if (insideRepo(file)) { console.error('Refused: a sealed set must live outside this repository, or it is not sealed.'); process.exit(2); }
    if (blank) {
      if (existsSync(file)) { console.error(`Refused: ${file} already exists.`); process.exit(2); }
      writeFileSync(file, JSON.stringify({ _comment: 'Sealed routing set. Keep this file outside the repository and away from anyone, or any assistant, that edits skill descriptions.', cases: [{ prompt: '', expected: '', from: '' }] }, null, 2) + '\n');
      console.log(`Wrote ${file}. Fill in the requests, then add the expected skill for each.`);
    } else {
      const full = loadSkills(ROOT); const index = buildIndex(full, { bodyWeight: BODY_WEIGHT });
      const entry = sealedEntry(readFileSync(file, 'utf8'), (p, k) => bm25(index, p, { topK: k }).map((x) => x.skill), new Set(full.map((s) => s.name)), new Date().toISOString().slice(0, 10));
      const logPath = join(ROOT, 'evals', 'routing', 'sealed-log.json');
      const log = read('evals/routing/sealed-log.json', { _comment: 'Results of sealed routing sets. No request is ever stored here; see docs/SEALED-SET.md.', runs: [] });
      log.runs.push(entry); writeFileSync(logPath, JSON.stringify(log, null, 2) + '\n');
      console.log(`${entry.cases} requests (${entry.skipped} skipped): first ${pct(entry.top1)}, in three ${pct(entry.top3)}, in five ${pct(entry.top5)}. Logged; now run node scripts/prove-more.mjs`);
    }
  } else {
    const out = outputs(); let stale = 0;
    for (const [p, body] of Object.entries(out)) {
      const f = join(ROOT, p);
      if (cmd === '--check') { if (!existsSync(f) || readFileSync(f, 'utf8') !== body) { stale++; console.error(`stale: ${p}`); } }
      else writeFileSync(f, body);
    }
    if (cmd === '--check') { if (stale) { console.error('Run: node scripts/prove-more.mjs'); process.exit(1); } console.log(`prove-more: ${Object.keys(out).length} files current`); }
    else console.log(`prove-more: wrote ${Object.keys(out).length} files`);
  }
}
