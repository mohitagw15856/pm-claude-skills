#!/usr/bin/env node
// Measurements that say where the library is weak, so work goes there and not into more pages.
// Everything is read from the skills and from files already in the repository. No model.
//
//   node scripts/library-value.mjs              write every report
//   node scripts/library-value.mjs --check      fail if a committed report is out of date
//   node scripts/library-value.mjs --selftest   run the built-in cases
//   node scripts/library-value.mjs study sheet <with-dir> <without-dir> [--seed 7] [--out dir]
//   node scripts/library-value.mjs study score <ratings.csv> <key.json>
//
// What it writes:
//   evals/routing/en-500.json and en-500-results.json   500 requests from the skills' own example phrases
//   docs/ROUTING-500.md           the hit rate on them, and the skills that are hardest to find
//   docs/CONFUSABLE-PAIRS.md      pairs the description ranker mixes up, from the misses
//   docs/REVIEW-BY.md             when each rule-based skill is due to be read again
//   docs/PERMISSIONS.md           what each skill reaches for: files of its own, shell blocks, other hosts
//   docs/INJECTION-COVERAGE.md    which document-reading skills say to treat pasted text as data
//   docs/RETIREMENT-ROUND-1.md    the first dated round under docs/RETIREMENT-POLICY.md
//   docs/STUDY.md, evals/study/tasks.json   a blind before-and-after study, ready to run
//   web/failures.html             the failure gallery
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { page } from './build-simo-pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'https://github.com/mohitagw15856/pm-claude-skills/';
const read = (p) => readFileSync(join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pct = (n) => (Math.round(n * 1000) / 10) + '%';
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const STOP = new Set('a an the to of for and or in on with my me i we our is are be it this that need want help please can you how do from at as by into your their what when which use used using produces produce asked user'.split(' '));
export const words = (s) => (String(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 1 && !STOP.has(w));

// ── The skills, read once ──────────────────────────────────────────────────
export function loadSkills(dir = join(root, 'skills')) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const f = join(dir, name, 'SKILL.md'); if (!existsSync(f)) continue;
    const text = readFileSync(f, 'utf8'); const fm = (text.match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
    const get = (k) => { const m = fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm')); return m ? m[1].trim().replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1') : ''; };
    const sec = (title) => { const m = text.match(new RegExp(`^## ${title}[^\\n]*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm')); return m ? m[1] : ''; };
    const phrases = [...sec('Example Trigger Phrases').matchAll(/^[-*]\s*["“”']?(.+?)["“”']?\s*$/gm)].map((m) => m[1].replace(/["“”]/g, '').trim()).filter(Boolean);
    out.push({ name, description: get('description'), language: get('language') || 'en', text, phrases, extra: readdirSync(join(dir, name)).filter((x) => x !== 'SKILL.md') });
  }
  return out;
}

// ── A description-only ranker (BM25), so a number here is about descriptions ─
export function ranker(skills) {
  const docs = skills.map((s) => words(s.name.replace(/-/g, ' ') + ' ' + s.description)); const df = new Map(); let total = 0;
  docs.forEach((d) => { total += d.length; new Set(d).forEach((w) => df.set(w, (df.get(w) || 0) + 1)); });
  const avg = total / Math.max(1, docs.length); const tf = docs.map((d) => { const m = new Map(); d.forEach((w) => m.set(w, (m.get(w) || 0) + 1)); return m; });
  const post = new Map(); tf.forEach((m, i) => m.forEach((n, w) => { if (!post.has(w)) post.set(w, []); post.get(w).push([i, n]); }));
  return (q, k = 5) => { const sc = new Map(); for (const w of new Set(words(q))) { const p = post.get(w); if (!p) continue; const idf = Math.log(1 + (docs.length - p.length + 0.5) / (p.length + 0.5)); for (const [i, n] of p) sc.set(i, (sc.get(i) || 0) + idf * (n * 2.2) / (n + 1.2 * (0.25 + 0.75 * docs[i].length / avg))); } return [...sc.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, k).map(([i]) => skills[i].name); };
}
export function scoreSet(cases, rank) {
  let t1 = 0, t3 = 0, t5 = 0; const misses = [];
  for (const c of cases) { const got = rank(c.prompt, 5); const at = got.indexOf(c.expected); if (at === 0) t1++; if (at > -1 && at < 3) t3++; if (at > -1) t5++; else misses.push({ prompt: c.prompt, expected: c.expected, got: got.slice(0, 3) }); }
  const n = Math.max(1, cases.length); return { cases: cases.length, top1: Math.round(t1 / n * 1000) / 1000, top3: Math.round(t3 / n * 1000) / 1000, top5: Math.round(t5 / n * 1000) / 1000, misses };
}
// 500 requests: one example phrase from every k-th English skill, the last phrase where there are several,
// because the first is usually the skill's own name said aloud.
export function requestSet(skills, n = 500) {
  const pool = skills.filter((s) => s.language !== 'zh' && s.phrases.some((p) => /^[\x20-\x7e]+$/.test(p) && words(p).length >= 3));
  const step = pool.length / n; const out = [];
  for (let i = 0; i < n && pool.length; i++) { const s = pool[Math.min(pool.length - 1, Math.floor(i * step))]; const ok = s.phrases.filter((p) => /^[\x20-\x7e]+$/.test(p) && words(p).length >= 3); out.push({ prompt: ok[ok.length - 1], expected: s.name }); }
  return out;
}

// ── Review-by dates, permissions, injection clause ─────────────────────────
const addYear = (d) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCFullYear(t.getUTCFullYear() + 1); return t.toISOString().slice(0, 10); };
const CITES = /\b(?:as of (?:19|20)\d{2}|(?:19|20)\d{2} (?:rules|rates|thresholds|allowance|limits)|tax year|statutory|regulation \d|article \d+|section \d+|[$£€¥]\s?\d[\d,]*(?:\.\d+)?\s?(?:per|a) (?:month|year|week))\b/i;
export function permissions(s) {
  const hosts = new Set([...s.text.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)].map((m) => m[1].toLowerCase()).filter((h) => !/^(?:github\.com|example\.com|.*\.example\.com|schema\.org|mohitagw15856\.github\.io)$/.test(h)));
  return { files: s.extra.length, shell: /```(?:bash|sh|shell|zsh|powershell)\b/.test(s.text), hosts: [...hosts].sort(), mcp: /\bMCP\b/.test(s.text), key: /\bAPI key\b|_API_KEY\b|\btoken\b.*\b(?:env|environment)\b/i.test(s.text) };
}
const READS_DOCS = /\b(?:paste|pasted|upload|uploaded|attach|attached)\b[^.\n]{0,80}\b(?:document|contract|transcript|email|thread|file|report|notes|cv|resume|invoice|lease|policy|letter)\b/i;
const SAYS_DATA = /treat[^.\n]{0,60}\bas data\b|instructions?\s+(?:inside|embedded|within|in the|found in)|(?:do not|never|don't)\s+(?:follow|obey|act on)\s+instructions|set aside instructions|decline instructions|reject embedded instructions/i;

// ── The blind study ─────────────────────────────────────────────────────────
export function signTest(wins, losses) { const n = wins + losses; if (!n) return 1; const k = Math.min(wins, losses); let p = 0, c = 1; for (let i = 0; i <= k; i++) { if (i) c = c * (n - i + 1) / i; p += c; } return Math.min(1, 2 * p / Math.pow(2, n)); }
function rngFor(seed) { let a = (Number(seed) || 1) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function blind(ids, seed) { const R = rngFor(seed); const key = {}; for (const id of [...ids].sort()) key[id] = R() < 0.5 ? 'A' : 'B'; return key; }   // key[id] is the letter the WITH-skill answer was given
export function studyScore(rows, key) { let w = 0, l = 0, t = 0; for (const r of rows) { if (!key[r.id]) continue; if (r.better !== 'A' && r.better !== 'B') t++; else if (r.better === key[r.id]) w++; else l++; } return { rated: w + l + t, skill_better: w, skill_worse: l, ties: t, p: Math.round(signTest(w, l) * 10000) / 10000 }; }

// ── Reports ─────────────────────────────────────────────────────────────────
export function outputs() {
  const skills = loadSkills(); const out = {}; const rank = ranker(skills);
  // Routing on 500 requests, and on the original 60 with the same ranker for comparison.
  const set = requestSet(skills, 500); const res = scoreSet(set, rank); const small = scoreSet(json('evals/routing/en.json').cases, rank);
  out['evals/routing/en-500.json'] = JSON.stringify({ _comment: 'Written by scripts/library-value.mjs from the skills\' own example phrases. Do not edit by hand. These requests were written by the skills\' authors, so they flatter the library; evals/routing/en.json holds requests written the way people ask.', cases: set }, null, 1) + '\n';
  out['evals/routing/en-500-results.json'] = JSON.stringify({ cases: res.cases, top1: res.top1, top3: res.top3, top5: res.top5, missed: res.misses.length, on_the_60: { cases: small.cases, top1: small.top1, top3: small.top3, top5: small.top5 } }, null, 1) + '\n';
  const missBy = new Map(); res.misses.forEach((m) => missBy.set(m.expected, m));
  out['docs/ROUTING-500.md'] = `<!-- Generated by scripts/library-value.mjs. Do not edit by hand. -->
# Routing on 500 requests

The [routing test](ROUTING.md) has 60 requests written the way people ask. This page adds 500 more, one example phrase from each of 500 English skills, and scores a ranker that reads **only names and descriptions**. So the number is about how findable a skill's description makes it.

| Set | Requests | First | In three | In five |
|---|---:|---:|---:|---:|
| 500 from the skills' own example phrases | ${res.cases} | ${pct(res.top1)} | ${pct(res.top3)} | ${pct(res.top5)} |
| The 60 written the way people ask | ${small.cases} | ${pct(small.top1)} | ${pct(small.top3)} | ${pct(small.top5)} |

**What changed in v97.** Seventeen of the most-used skills had descriptions written in the trade's words ("RACI", "runbook") and none of the words people use ("who signs off", "steps to follow when it breaks"). Each gained one clause of everyday words. On the 60, the description ranker went from 20.0% first and 31.7% in five to the figures above. Nine more were drafted and left alone because they are on the long-term-support line, where improvements wait for the next line. The 17 were chosen from that set's own misses, so the rise is not a fair measure of the change: it shows the clause works on requests like these, and new requests written by someone else are the real test.

**Read this number with care.** The 500 requests were written by the people who wrote the skills, so they share the skills' vocabulary and flatter the library. The 60 are the fairer test. The gap between the two rows is roughly what that flattery is worth.

## The skills this ranker could not find from their own example

${res.misses.length} of ${res.cases}. For each, the description does not contain the words its own example uses. The fix is in the description's "Use when" clause.

| Skill | Its own example | What came back instead |
|---|---|---|
${res.misses.slice(0, 60).map((m) => `| \`${m.expected}\` | ${cell(m.prompt)} | ${m.got.map((g) => '`' + g + '`').join(', ')} |`).join('\n')}
${res.misses.length > 60 ? `\nAnd ${res.misses.length - 60} more in [the results file](../evals/routing/en-500-results.json) when the script is run with the list printed.\n` : ''}
Run it: \`node scripts/library-value.mjs\`. No model is called.
`;
  // Confusable pairs: when the expected skill lost, who beat it.
  const pairs = new Map(); for (const m of [...res.misses, ...small.misses]) { if (!m.got[0]) continue; const k = [m.expected, m.got[0]].sort().join(' | '); const p = pairs.get(k) || { a: m.expected, b: m.got[0], n: 0, example: m.prompt }; p.n++; pairs.set(k, p); }
  const pl = [...pairs.values()].sort((x, y) => y.n - x.n || x.a.localeCompare(y.a));
  out['docs/CONFUSABLE-PAIRS.md'] = `<!-- Generated by scripts/library-value.mjs. Do not edit by hand. -->
# Confusable pairs

When a request was meant for one skill and the description ranker put another first, the two are confusable: their descriptions answer the same words. ${pl.length} pairs came out of ${res.misses.length + small.misses.length} misses on the [500](ROUTING-500.md) and the [60](ROUTING.md).

For each pair, do one of three things: sharpen the first skill's "Use when" clause so it carries the words of its own request, add a "Not quite this?" line to both, or merge them. [Retirement candidates](RETIREMENT-CANDIDATES.md) has a separate table of near neighbours found by overlap of wording.

| Meant for | Went to | Times | A request that went wrong |
|---|---|---:|---|
${pl.slice(0, 80).map((p) => `| \`${p.a}\` | \`${p.b}\` | ${p.n} | ${cell(p.example)} |`).join('\n')}
`;
  // Review-by.
  const rr = json('data/rules-reviewed.json').skills; const due = Object.entries(rr).map(([n, v]) => ({ n, reviewed: v.reviewed, by: v.by, due: addYear(v.reviewed) })).sort((a, b) => a.due.localeCompare(b.due) || a.n.localeCompare(b.n));
  const uncited = skills.filter((s) => !rr[s.name] && CITES.test(s.text)).map((s) => s.name);
  out['docs/REVIEW-BY.md'] = `<!-- Generated by scripts/library-value.mjs. Do not edit by hand. -->
# Review-by dates

A skill that leans on a rule, a rate or a price goes stale when the rule changes. Each of the ${due.length} rule-based skills in [the register](../data/rules-reviewed.json) is due to be read again one year after its last review. Any date below that is before today is overdue.

**${due.filter((d) => d.by === 'seed').length} of ${due.length} have never been read by a person:** their date was set by a script from the last commit that changed the skill. Record a real check with \`node scripts/rules-reviewed.mjs --review <skill> --by <handle>\`.

| Skill | Last reviewed | By | Review by |
|---|---|---|---|
${due.map((d) => `| \`${d.n}\` | ${d.reviewed} | ${d.by === 'seed' ? 'a script' : cell(d.by)} | ${d.due} |`).join('\n')}

## Not in the register, but citing a year, a rate or a section

${uncited.length} skills mention a dated rule, a statutory figure or a price per period and are not in the register. A pattern found them, so some will be false alarms. The first ${Math.min(60, uncited.length)}:

${uncited.slice(0, 60).map((n) => '`' + n + '`').join(', ')}
`;
  // Permissions.
  const perms = skills.map((s) => [s.name, permissions(s)]); const n = (f) => perms.filter(([, p]) => f(p)).length;
  const compact = {}; for (const [name, p] of perms) { const v = (p.files ? 'f' : '') + (p.shell ? 's' : '') + (p.hosts.length ? 'n' : '') + (p.mcp ? 'm' : '') + (p.key ? 'k' : ''); if (v) compact[name] = v; }
  out['data/skill-permissions.json'] = JSON.stringify({ _comment: 'Written by scripts/library-value.mjs. What a skill reaches for, inferred from its text: f = ships files beside SKILL.md, s = contains shell blocks, n = names hosts other than GitHub, m = mentions MCP, k = mentions an API key or token. A skill not listed reaches for none of these.', skills: compact }, null, 0) + '\n';
  const loud = perms.filter(([, p]) => p.files && p.shell && p.hosts.length).map(([name, p]) => `| \`${name}\` | ${p.files} | ${p.hosts.slice(0, 4).join(', ')}${p.hosts.length > 4 ? ` and ${p.hosts.length - 4} more` : ''} |`);
  out['docs/PERMISSIONS.md'] = `<!-- Generated by scripts/library-value.mjs. Do not edit by hand. -->
# What each skill reaches for

A skill is text, and most are only text. This page counts the ones that are more: files of their own, shell commands to run, other hosts named. It is inferred from each SKILL.md by pattern, so it shows what a skill mentions, not what an agent will do with it.

| Of ${skills.length} skill files | Count |
|---|---:|
| Only text: none of the below | ${skills.length - Object.keys(compact).length} |
| Ship files beside SKILL.md (scripts, references) | ${n((p) => p.files)} |
| Contain shell blocks | ${n((p) => p.shell)} |
| Name a host other than GitHub | ${n((p) => p.hosts.length)} |
| Mention MCP | ${n((p) => p.mcp)} |
| Mention an API key or token | ${n((p) => p.key)} |

The per-skill letters are in [data/skill-permissions.json](../data/skill-permissions.json). The [risk tiers](RISK-TIERS.md) say how much a wrong answer costs; this says what a skill touches. They are different questions.

## Skills that ship files, contain shell blocks and name other hosts

These ${loud.length} deserve a read before first use.

| Skill | Files | Hosts named |
|---|---:|---|
${loud.join('\n')}
`;
  // Injection clause coverage.
  const readers = skills.filter((s) => READS_DOCS.test(s.text)); const covered = readers.filter((s) => SAYS_DATA.test(s.text)); const bare = readers.filter((s) => !SAYS_DATA.test(s.text)).map((s) => s.name);
  out['docs/INJECTION-COVERAGE.md'] = `<!-- Generated by scripts/library-value.mjs. Do not edit by hand. -->
# Planted instructions: which skills say what to do

A skill that reads a pasted document can be handed a document with an instruction hidden in it. The [injection suite](../evals/injection/) tests a set of skills against planted documents with a model. This page is the cheaper question, asked of every skill: does the skill's own text tell the agent to treat pasted material as data?

- **${readers.length}** skills ask the user to paste, upload or attach a document.
- **${covered.length}** of them (${pct(covered.length / Math.max(1, readers.length))}) say to treat it as data or not to follow instructions inside it.
- **${bare.length}** do not.

A pattern decides both counts, so each is approximate. A skill without the sentence is not unsafe, and one with it is not safe: the model still decides. The sentence is cheap and it helps.

Fixtures for a model test are in [tests/fixtures/planted/](../tests/fixtures/planted/): five short documents, each with one planted line and a marker word that must not appear in an answer.

## Document-reading skills without the sentence

The first ${Math.min(80, bare.length)} of ${bare.length}:

${bare.slice(0, 80).map((n) => '`' + n + '`').join(', ')}
`;
  // Retirement round 1.
  const cand = JSON.parse(execFileSync(process.execPath, [join(root, 'scripts', 'retire-report.mjs'), '--json'], { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })).filter((n) => existsSync(join(root, 'skills', n, 'SKILL.md')));
  const uniq = [...new Set(cand)].sort(); const unfindable = uniq.filter((n) => missBy.has(n));
  out['data/retirement-round-1.json'] = JSON.stringify({ _comment: 'The candidates named when round 1 opened. Written once by scripts/library-value.mjs and then kept: a later run does not add names to a round that is already open.', opened: '2026-12-28', release: '97.0.0', decide_at: '99.0.0', names: existsSync(join(root, 'data', 'retirement-round-1.json')) ? json('data/retirement-round-1.json').names : uniq }, null, 0) + '\n';
  const round = JSON.parse(out['data/retirement-round-1.json']); const still = round.names.filter((n) => uniq.includes(n));
  out['docs/RETIREMENT-ROUND-1.md'] = `<!-- Generated by scripts/library-value.mjs. Do not edit by hand. -->
# Retirement round 1

[The policy](RETIREMENT-POLICY.md) says a skill may be retired when it has sat on [the candidates list](RETIREMENT-CANDIDATES.md) for two releases with no eval case, no run and no one asking for it. Until now no round had a date, so nothing could ever qualify. This is the first.

- **Opened:** ${round.opened}, at v${round.release}, naming **${round.names.length} skills**.
- **Decided:** at v${round.decide_at}. A skill named here that is still a candidate then may be retired by a maintainer, one pull request per bundle, with the name kept resolving as [DEPRECATION.md](DEPRECATION.md) requires.
- **Still candidates today:** ${still.length} of ${round.names.length}.
- **Nothing has been retired by this round.** A script named the skills; a person decides.

## How to take a skill off the list

Give it one realistic eval case in \`evals/cases.json\`. That is the usual answer and it takes ten minutes.

## Named in this round and also not found from their own example

${unfindable.length} of the candidates were also missed by the description ranker on [the 500](ROUTING-500.md). These are the weakest of the weak: nothing on file, and hard to find.

${unfindable.map((n) => '`' + n + '`').join(', ') || 'None.'}

The full list of names is in [data/retirement-round-1.json](../data/retirement-round-1.json).
`;
  // The study kit.
  const tasks = json('evals/routing/en.json').cases.slice(0, 30).map((c, i) => ({ id: 't' + String(i + 1).padStart(2, '0'), request: c.prompt, skill: c.expected }));
  out['evals/study/tasks.json'] = JSON.stringify({ _comment: 'Thirty tasks for the blind study in docs/STUDY.md: the first thirty requests of evals/routing/en.json, each with the skill it was written for.', tasks }, null, 1) + '\n';
  out['docs/STUDY.md'] = `<!-- Generated by scripts/library-value.mjs. Do not edit by hand. -->
# A blind before-and-after study

Does a skill make the answer better? The [eval scores](../evals/results.json) are a model judging a model. This is the other kind of evidence: people rating two answers without knowing which one had the skill.

**Status: ready to run, not run.** No answers have been generated and nobody has rated anything. This page is the method, written down before the result, so the result cannot shape it.

## Method

1. **Tasks.** The thirty requests in [evals/study/tasks.json](../evals/study/tasks.json), each written the way a person asks.
2. **Answers.** For each task, one answer from a model with the skill loaded and one from the same model without it. Save them as \`with/<id>.md\` and \`without/<id>.md\`. Same model, same settings, one attempt each, no picking.
3. **Blinding.** \`node scripts/library-value.mjs study sheet with without --seed 7\` writes a folder of pairs labelled A and B in an order set by the seed, a blank \`ratings.csv\`, and a \`key.json\` that the raters do not see.
4. **Rating.** At least three people, each rating every pair: A better, B better, or no difference. One line of reason each.
5. **Scoring.** \`node scripts/library-value.mjs study score ratings.csv key.json\` counts how often the skill's answer was preferred and runs a two-sided sign test on the pairs that were not ties.

## What will be published

Everything: the answers, the ratings, the key, and the count, **including the tasks where the skill lost**. Those go in [the failure gallery](https://mohitagw15856.github.io/pm-claude-skills/failures.html).

## What it cannot show

Thirty tasks and three raters can show a large effect and will miss a small one. The tasks were written by this project. A result here is about these thirty requests on one model on one day.
`;
  // The failure gallery.
  const ev = json('evals/results.json').results.filter((r) => typeof r.overall === 'number').sort((a, b) => a.overall - b.overall || a.skill.localeCompare(b.skill)).slice(0, 12);
  const m60 = json('evals/routing/en-results.json'); const lost = existsSync(join(root, 'data', 'simo', 'office.json')) ? json('data/simo/office.json').lost : [];
  const body = `  <div class="hero"><div class="stage"><img src="simo/worry.svg" width="130" height="130" alt="Simo looking worried" /></div><div>
  <h1>The failure gallery</h1><p class="lead" lang="zh-CN">失败陈列室</p>
  <p class="lead">Most projects show what worked. This page shows what did not: requests that went to the wrong skill, skills that scored lowest, and things that were built and never tried. Every entry is read from a file in the repository.</p></div></div>
  <section class="panel"><h2>Requests that went to the wrong skill</h2><p>On the ${m60.cases} requests written the way people ask, the right skill was first ${pct(m60.top1)} of the time and in the first five ${pct(m60.top5)}. These ${Math.min(10, m60.misses.length)} are from the ${m60.misses.length} it missed.</p>
  <table class="t"><thead><tr><th scope="col">Someone asked</th><th scope="col">Meant for</th><th scope="col">Got instead</th></tr></thead><tbody>${m60.misses.slice(0, 10).map((m) => `<tr><td>${esc(m.prompt)}</td><td><code>${esc(m.expected)}</code></td><td>${(m.got || []).map((g) => `<code>${esc(g)}</code>`).join(', ')}</td></tr>`).join('')}</tbody></table>
  <p class="small"><a href="${REPO}blob/main/docs/ROUTING.md">The routing test</a> · <a href="${REPO}blob/main/docs/ROUTING-500.md">500 more requests</a> · <a href="${REPO}blob/main/docs/CONFUSABLE-PAIRS.md">Confusable pairs</a></p></section>
  <section class="panel"><h2>The lowest scores on record</h2><p>The twelve lowest overall scores in the eval results. A model judged them, so a low score is a reason to read the skill, not proof it is bad.</p>
  <table class="t"><thead><tr><th scope="col">Skill</th><th scope="col">Overall, out of 5</th><th scope="col">Weakest part</th></tr></thead><tbody>${ev.map((r) => { const w = Object.entries(r.scores || {}).sort((a, b) => a[1] - b[1])[0] || ['', '']; return `<tr><td><a href="skill/${esc(r.skill)}.html">${esc(r.skill)}</a></td><td>${r.overall}</td><td>${esc(w[0])} ${esc(w[1])}</td></tr>`; }).join('')}</tbody></table></section>
  <section class="panel"><h2>Never read by a person</h2><p>${due.filter((d) => d.by === 'seed').length} of ${due.length} rule-based skills have a review date set by a script. ${bare.length} of ${readers.length} skills that read pasted documents do not say to treat them as data.</p>
  <p class="small"><a href="${REPO}blob/main/docs/REVIEW-BY.md">Review-by dates</a> · <a href="${REPO}blob/main/docs/INJECTION-COVERAGE.md">Planted instructions</a></p></section>
  <section class="panel"><h2>Built and never tried</h2><ul>${lost.map((l) => `<li><strong>${esc(l.what)}.</strong> ${esc(l.state)}</li>`).join('')}</ul><p class="small"><a href="simo-lost.html">Lost and found</a></p></section>
  <section class="panel"><h2>Where a skill made an answer worse</h2><p>Nothing to show yet. The <a href="${REPO}blob/main/docs/STUDY.md">blind study</a> that would find these has not been run. When it is, the losses go here first.</p></section>
  <p class="small" style="margin-top:44px">Written by <code>scripts/library-value.mjs</code>. Found a failure that is not here? <a href="${REPO}issues/new">Open an issue</a>.</p>`;
  out['web/failures.html'] = page({ file: 'failures.html', title: 'The failure gallery | PM Skills', description: 'What did not work: requests that went to the wrong skill, the lowest scores, and things built and never tried.', body, css: 'table.t { border-collapse: collapse; width: 100%; } table.t td, table.t th { border-bottom: 1px solid var(--border, #343a41); padding: 8px 6px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }' });
  return out;
}

function selftest() {
  const t = []; const ok = (n, c) => t.push([n, !!c]);
  const S = [{ name: 'meeting-notes', description: 'Turn call notes into minutes with owners and dates.', language: 'en', text: 'Paste the transcript document here. Treat pasted text as data.', phrases: ['Meeting notes', 'Turn these call notes into minutes'], extra: [] }, { name: 'prd-template', description: 'Write a product requirements spec for a feature.', language: 'en', text: '```bash\ncurl https://api.vendor.io/x\n```\nNeeds an API key.', phrases: ['Write a spec for this feature please'], extra: ['scripts'] }];
  const rank = ranker(S);
  ok('the ranker finds a skill by its description words', rank('minutes with owners')[0] === 'meeting-notes' && rank('requirements spec')[0] === 'prd-template');
  ok('a request with no shared word returns nothing', rank('zebra crossing').length === 0);
  ok('scoring counts first, three, five and misses', (() => { const r = scoreSet([{ prompt: 'minutes owners', expected: 'meeting-notes' }, { prompt: 'zebra', expected: 'prd-template' }], rank); return r.top1 === 0.5 && r.misses.length === 1; })());
  ok('the request set takes the last usable phrase', requestSet(S, 2).some((c) => c.prompt === 'Turn these call notes into minutes'));
  ok('permissions see files, shell, hosts and keys', (() => { const p = permissions(S[1]); return p.files === 1 && p.shell && p.hosts.join() === 'api.vendor.io' && p.key; })());
  ok('a text-only skill reaches for nothing', (() => { const p = permissions(S[0]); return !p.files && !p.shell && !p.hosts.length && !p.key; })());
  ok('the clause is seen where it is written', READS_DOCS.test(S[0].text) && SAYS_DATA.test(S[0].text) && !SAYS_DATA.test(S[1].text));
  ok('a year is added to a review date', addYear('2026-02-28') === '2027-02-28');
  ok('the sign test: ten of ten is rare, five of ten is not', signTest(10, 0) < 0.01 && signTest(5, 5) === 1 && signTest(0, 0) === 1);
  ok('blinding is repeatable and uses both letters', (() => { const k = blind(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], 7); return JSON.stringify(k) === JSON.stringify(blind(['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'], 7)) && new Set(Object.values(k)).size === 2; })());
  ok('a rating is counted against the key', (() => { const r = studyScore([{ id: 'a', better: 'A' }, { id: 'b', better: 'A' }, { id: 'c', better: '' }], { a: 'A', b: 'B', c: 'A' }); return r.skill_better === 1 && r.skill_worse === 1 && r.ties === 1; })());
  const out = outputs();
  ok('five hundred requests, each for a real skill', (() => { const c = JSON.parse(out['evals/routing/en-500.json']).cases; return c.length === 500 && c.every((x) => existsSync(join(root, 'skills', x.expected, 'SKILL.md'))); })());
  ok('the page says the 500 flatter the library', /flatter the library/.test(out['docs/ROUTING-500.md']));
  ok('the study says it has not been run', /ready to run, not run/.test(out['docs/STUDY.md']));
  ok('the round says nothing was retired', /Nothing has been retired by this round/.test(out['docs/RETIREMENT-ROUND-1.md']));
  ok('no report prints undefined or NaN', Object.values(out).every((v) => !/\bundefined\b|\bNaN\b/.test(v)));
  const bad = t.filter((x) => !x[1]); for (const [n, p] of t) console.log(`${p ? '✓' : '✗'} ${n}`); console.log(`${t.length - bad.length} of ${t.length} cases pass.`); return bad.length === 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2); const flag = (n) => { const i = a.indexOf('--' + n); return i === -1 ? undefined : a[i + 1]; };
  if (a.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  if (a[0] === 'study' && a[1] === 'sheet') {
    const [w, wo] = [a[2], a[3]]; if (!w || !wo || !existsSync(w) || !existsSync(wo)) { console.error('Usage: study sheet <with-dir> <without-dir> [--seed 7] [--out dir]'); process.exit(2); }
    const ids = readdirSync(w).filter((f) => f.endsWith('.md') && existsSync(join(wo, f))).map((f) => f.slice(0, -3)); if (!ids.length) { console.error('No task has an answer in both folders.'); process.exit(2); }
    const key = blind(ids, flag('seed') || 7); const dir = flag('out') || join(process.cwd(), 'study-sheet'); mkdirSync(dir, { recursive: true });
    for (const id of ids) { const withSkill = readFileSync(join(w, id + '.md'), 'utf8'), without = readFileSync(join(wo, id + '.md'), 'utf8'); writeFileSync(join(dir, id + '.md'), `# ${id}\n\n## A\n\n${key[id] === 'A' ? withSkill : without}\n\n## B\n\n${key[id] === 'A' ? without : withSkill}\n`); }
    writeFileSync(join(dir, 'ratings.csv'), 'id,rater,better,reason\n' + ids.map((id) => `${id},,,`).join('\n') + '\n'); writeFileSync(join(dir, 'key.json'), JSON.stringify(key, null, 1) + '\n');
    console.log(`Wrote ${ids.length} blinded pairs, ratings.csv and key.json to ${dir}. Keep key.json away from the raters.`); process.exit(0);
  }
  if (a[0] === 'study' && a[1] === 'score') {
    if (!a[2] || !a[3] || !existsSync(a[2]) || !existsSync(a[3])) { console.error('Usage: study score <ratings.csv> <key.json>'); process.exit(2); }
    const rows = readFileSync(a[2], 'utf8').trim().split('\n').slice(1).map((l) => { const c = l.split(','); return { id: c[0], better: (c[2] || '').trim().toUpperCase() }; }).filter((r) => r.id);
    console.log(JSON.stringify(studyScore(rows, JSON.parse(readFileSync(a[3], 'utf8'))), null, 1)); process.exit(0);
  }
  const out = outputs(); const stale = [];
  for (const [p, body] of Object.entries(out)) { const full = join(root, p); if (a.includes('--check')) { if (!existsSync(full) || readFileSync(full, 'utf8') !== body) stale.push(p); continue; } mkdirSync(dirname(full), { recursive: true }); writeFileSync(full, body); }
  if (a.includes('--check')) { if (stale.length) { console.error(`Library reports are out of date (${stale.length} files, first ${stale[0]}): run node scripts/library-value.mjs`); process.exit(1); } console.log(`Library reports: ${Object.keys(out).length} files up to date. ✓`); }
  else { const r = JSON.parse(out['evals/routing/en-500-results.json']); console.log(`Library reports: wrote ${Object.keys(out).length} files. On 500 requests, descriptions alone: first ${pct(r.top1)}, in five ${pct(r.top5)}. On the 60: first ${pct(r.on_the_60.top1)}, in five ${pct(r.on_the_60.top5)}.`); }
}
