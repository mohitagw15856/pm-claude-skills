// Comparing texts without a model: what a summary left out, where several answers
// to the same request disagree, and what a set of documents has in common as a
// drafting style. Pure functions; the facts come from law-checks.mjs.
import { extractFacts, tidy, hasCjk } from './law-checks.mjs';

export const sentences = (text) => tidy(text).split(/(?<=[。！？；])|(?<=[.!?])\s+|\n+/).map((s) => s.replace(/^[#>*\-\s\d.)]+/, '').trim()).filter((s) => s.length > 12);
// Word pairs for Latin text, character pairs for Chinese.
const shingles = (s) => {
  const g = new Set();
  const t = s.toLowerCase();
  if (hasCjk(t)) { const c = t.replace(/[^\u4e00-\u9fff0-9a-z]/g, ''); for (let i = 0; i < c.length - 1; i++) g.add(c.slice(i, i + 2)); }
  else { const w = t.replace(/[^a-z0-9% ]+/g, ' ').split(/\s+/).filter(Boolean); for (let i = 0; i < w.length - 1; i++) g.add(w[i] + ' ' + w[i + 1]); if (w.length === 1) g.add(w[0]); }
  return g;
};
export const overlap = (a, b) => { const x = shingles(a), y = shingles(b); if (!x.size || !y.size) return 0; let n = 0; for (const g of x) if (y.has(g)) n++; return (2 * n) / (x.size + y.size); };

const CAVEAT = /\b(subject to|unless|provided that|however|except|save that|risk|assum|caveat|not advi[sc]e|cannot confirm|do not know|unverified|to be confirmed|must not|deadline|time[- ]bar)|但是|但|除非|风险|前提|假设|尚未|未经|不得|期限|时效/i;

// What an advice note says that a shorter version of it does not.
const mostlyCjk = (s) => (s.match(/[\u4e00-\u9fff]/g) || []).length * 2 > (s.match(/[A-Za-z]/g) || []).length;
export function omissions(note, summary) {
  // Wording cannot be matched across languages; figures and dates still can.
  const cross = mostlyCjk(note) !== mostlyCjk(summary);
  const fn = extractFacts(note), fs = extractFacts(summary);
  const missing = {};
  for (const k of ['dates', 'numbers', 'percents']) missing[k] = fn[k].filter((x) => !fs[k].includes(x));
  // Facts in the summary that the note does not contain are worse than omissions.
  const added = {};
  for (const k of ['dates', 'numbers', 'percents']) added[k] = fs[k].filter((x) => !fn[k].includes(x));
  const sum = sentences(summary);
  const caveats = sentences(note).filter((s) => CAVEAT.test(s)).map((s) => ({ sentence: s, carried: sum.some((t) => overlap(s, t) >= 0.25) }));
  const headings = tidy(note).split('\n').filter((l) => /^#{1,4}\s+\S/.test(l)).map((l) => l.replace(/^#+\s+/, '').trim());
  const low = tidy(summary).toLowerCase();
  return {
    summary_characters: [...tidy(summary).trim()].length, cross_language: cross,
    missing_facts: missing, facts_not_in_the_note: added,
    caveats_dropped: caveats.filter((c) => !c.carried).map((c) => c.sentence),
    caveats_carried: caveats.filter((c) => c.carried).length,
    sections_not_mentioned: cross ? [] : headings.filter((h) => !h.toLowerCase().split(/\s+/).filter((w) => w.length > 3 || hasCjk(w)).some((w) => low.includes(w))),
  };
}

// Several answers to one request: what do they not agree on?
// answers: [{ label, text }]
export function disagreement(answers) {
  const facts = answers.map((a) => extractFacts(a.text));
  const out = { answers: answers.map((a) => a.label), facts: [], sentences: [] };
  for (const kind of ['dates', 'numbers', 'percents', 'refs']) {
    const all = new Set(facts.flatMap((f) => f[kind]));
    for (const v of all) {
      const who = answers.filter((_, i) => facts[i][kind].includes(v)).map((a) => a.label);
      if (who.length < answers.length) out.facts.push({ kind, value: v, only_in: who });
    }
  }
  const sents = answers.map((a) => sentences(a.text));
  answers.forEach((a, i) => {
    for (const s of sents[i]) {
      const others = sents.filter((_, j) => j !== i);
      const backed = others.filter((list) => list.some((t) => overlap(s, t) >= 0.35)).length;
      if (backed === 0 && others.length) out.sentences.push({ only_in: a.label, sentence: s });
    }
  });
  const total = sents.reduce((n, l) => n + l.length, 0);
  out.agreement = total ? Math.round((1 - out.sentences.length / total) * 100) : 100;
  return out;
}

// ---------- drafting habits a set of documents shares ----------
const US = ['color', 'favor', 'honor', 'labor', 'center', 'defense', 'license ', 'judgment', 'organize', 'recognize', 'authorize', 'analyze', 'program '];
const UK = ['colour', 'favour', 'honour', 'labour', 'centre', 'defence', 'licence', 'judgement', 'organise', 'recognise', 'authorise', 'analyse', 'programme'];
const top = (map, n = 5) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n);
export function styleProfile(docs) {
  const all = docs.map((d) => tidy(d.text));
  const joined = all.join('\n\n'), low = joined.toLowerCase();
  const sents = all.flatMap(sentences).filter((s) => !hasCjk(s));
  const words = sents.map((s) => s.split(/\s+/).length).sort((a, b) => a - b);
  const count = (re) => (joined.match(re) || []).length;
  const pick = (pairs) => { const best = pairs.map(([label, re]) => [label, count(re)]).sort((a, b) => b[1] - a[1]); return best[0][1] ? { choice: best[0][0], counts: Object.fromEntries(best) } : { choice: null, counts: Object.fromEntries(best) }; };
  const openers = new Map(), closers = new Map();
  for (const t of all) {
    const lines = t.split('\n').map((l) => l.trim()).filter((l) => l && !/^#/.test(l));
    if (lines[0]) openers.set(lines[0].slice(0, 80), (openers.get(lines[0].slice(0, 80)) || 0) + 1);
    if (lines.length > 1) { const l = lines[lines.length - 1].slice(0, 80); closers.set(l, (closers.get(l) || 0) + 1); }
  }
  const phrases = new Map();
  for (const s of sents) { const w = s.toLowerCase().replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean); for (let i = 0; i + 3 < w.length; i++) { const p = w.slice(i, i + 4).join(' '); phrases.set(p, (phrases.get(p) || 0) + 1); } }
  const uk = UK.reduce((n, w) => n + low.split(w).length - 1, 0), us = US.reduce((n, w) => n + low.split(w).length - 1, 0);
  return {
    documents: docs.length, sentences: sents.length,
    sentence_words: { median: words[Math.floor(words.length / 2)] || 0, longest_tenth: words[Math.floor(words.length * 0.9)] || 0 },
    spelling: uk || us ? (uk >= us ? 'British' : 'American') : null, spelling_counts: { British: uk, American: us },
    date_format: pick([['1 March 2026', /\b\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}\b/g], ['March 1, 2026', /\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}\b/g], ['2026-03-01', /\b\d{4}-\d{2}-\d{2}\b/g], ['2026年3月1日', /\d{4}年\d{1,2}月\d{1,2}日/g]]),
    numbering: pick([['1.1', /^\s*\d+\.\d+\s/gm], ['(a)', /^\s*\([a-z]\)\s/gm], ['1.', /^\s*\d+\.\s/gm], ['第一条', /^\s*第[一二三四五六七八九十百]+条/gm]]),
    defined_terms: pick([['("Term")', /\((?:the |each an? )?["“][A-Z][^"”]+["”]\)/g], ['"Term" means', /["“][A-Z][^"”]+["”] means/g], ['（以下简称“X”）', /以下简称[“"]/g]]),
    obligation_word: pick([['shall', /\bshall\b/g], ['must', /\bmust\b/g], ['will', /\bwill\b/g]]),
    quotes: pick([['curly', /[“”]/g], ['straight', /"/g]]),
    oxford_comma: count(/,\s+\w+,\s+and\s/g) > count(/,\s+\w+\s+and\s/g),
    headings: pick([['Sentence case', /^#{1,4} [A-Z][a-z]+(?: [a-z]+)+$/gm], ['Title Case', /^#{1,4} (?:[A-Z][a-z]+ ){1,}[A-Z][a-z]+$/gm], ['CAPITALS', /^(?:#{1,4} )?[A-Z][A-Z ]{6,}$/gm]]),
    usual_openings: top(openers, 3).filter(([, n]) => n > 1).map(([t]) => t),
    usual_closings: top(closers, 3).filter(([, n]) => n > 1).map(([t]) => t),
    recurring_phrases: top(new Map([...phrases].filter(([, n]) => n >= Math.max(3, docs.length))), 12).map(([p, n]) => ({ phrase: p, uses: n })),
  };
}

// ---------- does a text keep to a named style's measurable rules? ----------
// style: { max_words, max_characters, max_sentence_words, needs: [regex source], avoids: [regex source], headings: bool }
export function styleCheck(text, style) {
  const t = tidy(text).trim(), fails = [];
  const words = t.split(/\s+/).filter(Boolean).length, chars = [...t].length;
  if (style.max_words && words > style.max_words) fails.push(`${words} words, over the limit of ${style.max_words}`);
  if (style.max_characters && chars > style.max_characters) fails.push(`${chars} characters, over the limit of ${style.max_characters}`);
  if (style.max_sentence_words) { const long = sentences(t).filter((s) => !hasCjk(s) && s.split(/\s+/).length > style.max_sentence_words); if (long.length) fails.push(`${long.length} sentence(s) over ${style.max_sentence_words} words`); }
  if (style.headings === false && /^#{1,6}\s/m.test(t)) fails.push('has headings, and this style has none');
  if (style.headings === true && !/^#{1,6}\s/m.test(t)) fails.push('has no headings, and this style uses them');
  for (const n of style.needs || []) if (!new RegExp(n, 'im').test(t)) fails.push(`missing: ${n}`);
  for (const a of style.avoids || []) if (new RegExp(a, 'im').test(t)) fails.push(`contains: ${a}`);
  return { ok: fails.length === 0, words, characters: chars, fails };
}
