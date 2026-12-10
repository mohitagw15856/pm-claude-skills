// The skill catalogue as decision criteria. Loads the live index from the repo
// (web/skills-index.json) when present, else the snapshot bundled with the npm
// package (index.json). Also carries the keyword baseline every Jev route is
// benchmarked against and falls back to when there is no key.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');

export function loadCatalog({ root = ROOT, indexPath } = {}) {
  const candidates = [indexPath, join(root, 'web', 'skills-index.json'), join(HERE, 'index.json')].filter(Boolean);
  for (const p of candidates) {
    if (!existsSync(p)) continue;
    const raw = JSON.parse(readFileSync(p, 'utf8'));
    const skills = (raw.skills || raw).filter((s) => s && s.name && !s.deprecated).map(slim);
    return { source: p, skills, byName: Object.fromEntries(skills.map((s) => [s.name, s])) };
  }
  throw new Error('no skill index found — run `node web/build-skills.mjs` or `node integrations/jev/build-index.mjs`');
}

// Restrict a catalogue to the skills installed on this machine (for the hook).
export function installedOnly(catalog, dir) {
  if (!dir || !existsSync(dir)) return catalog;
  const names = new Set(readdirSync(dir).filter((n) => existsSync(join(dir, n, 'SKILL.md'))));
  const skills = catalog.skills.filter((s) => names.has(s.name));
  return skills.length ? { ...catalog, skills, byName: Object.fromEntries(skills.map((s) => [s.name, s])) } : catalog;
}

export function slim(s) {
  return { name: s.name, title: s.title || s.name, summary: (s.summary || firstSentence(s.description) || '').slice(0, 200), description: s.description || '', ...(s.descriptionZh ? { descriptionZh: s.descriptionZh } : {}), plugin: s.plugin || 'misc', tier: s.tier || null };
}
export function firstSentence(d = '') { return d.split(/(?<=\.)\s+/)[0].trim(); }

// pack → skills, from the plugin field (a skill may belong to several bundles on disk;
// the index records its primary one, which is what routing needs).
export function packsOf(catalog) {
  const packs = {};
  for (const s of catalog.skills) (packs[s.plugin] ||= []).push(s);
  return packs;
}

// Choice criteria: option → short description. Jev reads descriptions, not names.
export function criteriaFor(skills) {
  return Object.fromEntries(skills.map((s) => [s.name, `${s.title}: ${s.summary}`]));
}
export function packCriteria(packs, describe = describePack) {
  return Object.fromEntries(Object.entries(packs).map(([p, skills]) => [p, describe(p, skills)]));
}
export function describePack(name, skills) {
  const titles = skills.slice(0, 6).map((s) => s.title).join(', ');
  return `${name.replace(/^pm-/, '')} — ${skills.length} skills such as ${titles}`;
}

// ── keyword baseline (a port of hooks/suggest-skill.sh, plus title weighting) ──
const STOP = new Set(['this', 'that', 'with', 'from', 'have', 'what', 'when', 'your', 'about', 'into', 'them', 'they', 'will', 'been', 'were', 'than', 'then', 'there', 'their', 'here', 'just', 'like', 'want', 'need', 'help', 'make', 'some', 'more', 'also', 'should', 'would', 'could', 'write', 'draft', 'create', 'please', 'give']);
// Chinese has no spaces, so Chinese text is matched as two-character pieces, minus
// pieces that carry no meaning in a request (帮我, 一下, 怎么 ...).
const ZH_STOP = new Set(['帮我', '我写', '写一', '一份', '一个', '一下', '我的', '怎么', '什么', '可以', '需要', '如何', '请帮', '给我', '这个', '那个', '我们', '你们', '他们', '一些', '一篇', '有没', '没有', '是不', '不是', '能不', '不能', '应该', '还是', '然后', '因为', '所以', '如果', '已经', '现在', '今天', '帮忙']);
export function zhTerms(text) {
  const out = new Set();
  for (const run of String(text).match(/[\u4e00-\u9fff]{2,}/g) || []) {
    for (let i = 0; i < run.length - 1; i++) {
      const bi = run.slice(i, i + 2);
      if (!ZH_STOP.has(bi)) out.add(bi);
    }
  }
  return [...out];
}
export function terms(text) {
  // In a Chinese request, short English tokens are usually acronyms (PRD, OKR, CV,
  // HR), so they are kept; in English, words under four letters are mostly noise.
  const minLen = /[\u4e00-\u9fff]/.test(String(text)) ? 2 : 4;
  const latin = String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length >= minLen && !STOP.has(w));
  return [...new Set([...latin, ...zhTerms(text)])];
}
// How many skills mention a term, cached per catalogue array. Used to weigh Chinese
// two-character pieces: 问题, 工作 or 方案 appear in hundreds of skills and say little
// about which one is wanted, while 押金 or 述职 point at a few.
const DF = new WeakMap();
function docFreq(skills) {
  let c = DF.get(skills);
  if (!c) {
    c = { hay: skills.map((s) => `${s.name} ${s.title || ''} ${s.description || ''} ${s.descriptionZh || ''}`.toLowerCase()), df: new Map() };
    DF.set(skills, c);
  }
  return (t) => {
    if (!c.df.has(t)) { let n = 0; for (const h of c.hay) if (h.includes(t)) n++; c.df.set(t, n); }
    return c.df.get(t);
  };
}

export function keywordRank(prompt, skills, { topK = 5 } = {}) {
  const ts = terms(prompt);
  if (!ts.length) return [];
  const df = docFreq(skills);
  const logN = Math.log(Math.max(skills.length, 2));
  // English terms keep a weight of 1. A Chinese piece found in every skill counts a
  // quarter; one found in a single skill counts one and a quarter.
  const weight = ts.map((t) => (/[\u4e00-\u9fff]/.test(t) ? 0.25 + Math.log(skills.length / Math.max(df(t), 1)) / logN : 1));
  const scored = skills.map((s) => {
    const name = s.name.toLowerCase(), title = (s.title || '').toLowerCase(), desc = `${s.description || ''} ${s.descriptionZh || ''}`.toLowerCase();
    let score = 0;
    ts.forEach((t, i) => { if (name.includes(t)) score += 3 * weight[i]; else if (title.includes(t)) score += 2 * weight[i]; else if (desc.includes(t)) score += weight[i]; });
    return { skill: s.name, score: Math.round(score * 1000) / 1000 };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.skill.localeCompare(b.skill));
  return scored.slice(0, topK);
}

export function selftest() {
  let pass = 0, fail = 0; const ok = (c, m) => (c ? pass++ : (fail++, console.error('  ✗', m)));
  const cat = loadCatalog();
  ok(cat.skills.length > 1000, `catalogue loads (${cat.skills.length})`);
  ok(cat.byName['prd-template'], 'prd-template present');
  const packs = packsOf(cat);
  ok(Object.keys(packs).length > 50 && Object.keys(packs).length <= 255, `packs fit one Choice (${Object.keys(packs).length})`);
  ok(Object.values(packs).every((s) => s.length <= 255), 'every pack fits one Choice');
  const kr = keywordRank('write the PRD for our referral feature', cat.skills);
  ok(kr[0] && /prd/.test(kr[0].skill), `keyword baseline finds a PRD skill (${kr[0]?.skill})`);
  ok(terms('Help me decode this lease!').join(',') === 'decode,lease', 'terms drops stopwords');
  ok(zhTerms('帮我写一份周报').join(',') === '份周,周报', `Chinese two-character pieces, stopwords dropped (${zhTerms('帮我写一份周报').join(',')})`);
  ok(zhTerms('only English').length === 0, 'no Chinese pieces from English');
  const zr = keywordRank('帮我写一份周报', cat.skills);
  ok(zr[0] && zr[0].skill === 'cn-weekly-report', `a Chinese request routes (${zr[0]?.skill})`);
  const zr2 = keywordRank('公司要裁我，N+1 补偿怎么算', cat.skills);
  ok(zr2.some((r) => r.skill === 'cn-severance-calculator'), `a Chinese severance request routes (${zr2.map((r) => r.skill).join(',')})`);
  const zr3 = keywordRank('我的房东扣了我的押金', cat.skills);
  ok(zr3[0] && zr3[0].skill === 'security-deposit-recovery', `a translated skill routes from Chinese (${zr3[0]?.skill})`);
  const zr5 = keywordRank('帮我写一份PRD', cat.skills);
  ok(zr5[0] && /prd/.test(zr5[0].skill), `an acronym inside a Chinese request routes (${zr5[0]?.skill})`);
  ok(terms('help me with the OKR').indexOf('okr') === -1, 'short English words stay filtered in English requests');
  const zr4 = keywordRank('帮我整理会议纪要', cat.skills);
  ok(zr4[0] && zr4[0].skill === 'meeting-notes', `Chinese meeting notes request routes (${zr4[0]?.skill})`);
  console.log(`jev catalog self-test: ${pass} passed · ${fail} failed`);
  return fail ? 1 : 0;
}
if (process.argv.includes('--selftest') && process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(selftest());
