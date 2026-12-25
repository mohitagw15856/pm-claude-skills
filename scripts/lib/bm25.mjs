// A small BM25 ranker over skill names and descriptions. No dependency, no model.
// It builds its index in memory from the skill list, so nothing new is shipped.
const STOP = new Set('a an and are as at be been but by can do does for from had has have he her his how i if in into is it its me my no not of on or our she so some than that the their them then there these they this to up us was we were what when where which who why will with would you your about after all also any each few more most other over such only own same too very just need needs want wants help please make get got give'.split(' '));
export const stem = (w) => {
  if (w.length > 5 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith('es')) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
};
export function terms(text) {
  const out = [];
  for (const w of String(text).toLowerCase().match(/[a-z0-9]+/g) || []) if (w.length > 1 && !STOP.has(w)) out.push(stem(w));
  const cjk = String(text).match(/[\u3400-\u9fff]+/g) || [];
  for (const run of cjk) for (let i = 0; i < run.length - 1; i++) out.push(run.slice(i, i + 2));
  return out;
}
export function buildIndex(skills, { nameWeight = 3, bodyWeight = 0 } = {}) {
  const docs = skills.map((s) => {
    const tf = new Map();
    const add = (t, w) => tf.set(t, (tf.get(t) || 0) + w);
    for (const t of terms(String(s.name).replace(/-/g, ' '))) add(t, nameWeight);
    for (const t of terms(s.description || '')) add(t, 1);
    for (const t of terms(s.descriptionZh || '')) add(t, 1);
    if (bodyWeight) for (const t of terms(s.body || '')) add(t, bodyWeight);
    let len = 0; for (const v of tf.values()) len += v;
    return { name: s.name, tf, len };
  });
  const df = new Map();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  const avg = docs.reduce((a, d) => a + d.len, 0) / (docs.length || 1);
  return { docs, df, avg, n: docs.length };
}
export function rank(index, query, { topK = 5, k1 = 1.2, b = 0.75 } = {}) {
  const q = [...new Set(terms(query))];
  const scored = [];
  for (const d of index.docs) {
    let s = 0;
    for (const t of q) {
      const f = d.tf.get(t); if (!f) continue;
      const idf = Math.log(1 + (index.n - index.df.get(t) + 0.5) / (index.df.get(t) + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / index.avg));
    }
    if (s > 0) scored.push({ skill: d.name, score: +s.toFixed(4) });
  }
  return scored.sort((a, c) => c.score - a.score || a.skill.localeCompare(c.skill)).slice(0, topK);
}
