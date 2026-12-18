#!/usr/bin/env node
// Generates web/skills.json from the canonical skills/ directory.
// No dependencies — run with: node web/build-skills.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ZH_FILE = (() => { try { return JSON.parse(readFileSync(join(__dirname, '..', 'data', 'zh-aliases.json'), 'utf8')); } catch { return {}; } })();
const ZH_ALIASES = ZH_FILE.aliases || {};
// Everyday Chinese words for a skill that its description does not use. They are added to
// the Chinese description so search finds 周报 or 押金 as well as the formal wording.
const ZH_SYNONYMS = ZH_FILE.synonyms || {};
const root = join(__dirname, '..');
const skillsDir = join(root, 'skills');
const pluginsDir = join(root, 'plugins');

// --- Skill tiers (single source: skill-tiers.json) ---
// Anything not listed is 'stable'. Used to badge/filter skills in the playground.
let TIERS = { productionReady: [], experimental: [] };
const tiersFile = join(root, 'skill-tiers.json');
if (existsSync(tiersFile)) TIERS = { ...TIERS, ...JSON.parse(readFileSync(tiersFile, 'utf8')) };
const productionSet = new Set(TIERS.productionReady);
const experimentalSet = new Set(TIERS.experimental);
const tierFor = (name) =>
  productionSet.has(name) ? 'production' : experimentalSet.has(name) ? 'experimental' : 'stable';

// --- Eval scores (from evals/results.json) ---
// Average the per-model "overall" (a 0–5 rubric score) for each scored skill.
// Only skills with eval cases get a score; the rest stay unscored (honest).
const evalScores = {};
const evalsFile = join(root, 'evals', 'results.json');
if (existsSync(evalsFile)) {
  try {
    const acc = {};
    for (const r of JSON.parse(readFileSync(evalsFile, 'utf8')).results || []) {
      (acc[r.skill] ||= []).push(r.overall);
    }
    for (const [skill, arr] of Object.entries(acc)) {
      evalScores[skill] = {
        score: Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10,
        runs: arr.length,
      };
    }
  } catch { /* leave unscored on parse error */ }
}

// --- Framework attribution (from skill-sources.json) ---
let SOURCES = {};
const sourcesFile = join(root, 'skill-sources.json');
if (existsSync(sourcesFile)) {
  try { SOURCES = JSON.parse(readFileSync(sourcesFile, 'utf8')).sources || {}; } catch { /* ignore */ }
}

// --- Map each skill name -> plugin bundle (for grouping/filtering) ---
const skillToPlugin = {};
if (existsSync(pluginsDir)) {
  for (const plugin of readdirSync(pluginsDir)) {
    const pSkills = join(pluginsDir, plugin, 'skills');
    if (existsSync(pSkills) && statSync(pSkills).isDirectory()) {
      for (const s of readdirSync(pSkills)) skillToPlugin[s] = plugin;
    }
  }
}
// A skill in several bundles keeps a pinned home (data/skill-home.json), so adding it to a
// new bundle does not move its catalogue entry or its export path.
try {
  const pins = JSON.parse(readFileSync(join(pluginsDir, '..', 'data', 'skill-home.json'), 'utf8')).home || {};
  for (const [skill, plugin] of Object.entries(pins)) {
    if (existsSync(join(pluginsDir, plugin, 'skills', skill, 'SKILL.md'))) skillToPlugin[skill] = plugin;
  }
} catch { /* no pin file: alphabetical order decides, as before */ }

// --- Parse YAML-ish frontmatter (name + description only) ---
// Permission manifest (SkillSpec §9.1): metadata.permissions { tools: [...], approval }.
// Parsed from the raw frontmatter block, like the duet block below.
function parsePermissions(text) {
  const fm = (text.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
  const meta = (fm.match(/^metadata:\r?\n((?:[ \t]+.*\r?\n?)*)/m) || [])[1] || '';
  const block = (meta.match(/^[ \t]+permissions:\r?\n((?:[ \t]{4}.*\r?\n?)*)/m) || [])[1] || '';
  if (!block) return null;
  const get = (k) => (block.match(new RegExp(`^[ \\t]+${k}:[ \\t]*(.*?)[ \\t]*$`, 'm')) || [])[1];
  const toolsRaw = get('tools') || '[]';
  const tools = toolsRaw.replace(/^\[|\]$/g, '').split(',').map((t) => t.trim()).filter(Boolean);
  return { tools, approval: get('approval') || 'never' };
}
// Typed contract (SkillSpec §9.2): schemas/skills/<name>.json with inputs + outputs JSON Schema.
function loadContract(name) {
  const f = join(__dirname, '..', 'schemas', 'skills', `${name}.json`);
  if (!existsSync(f)) return null;
  try { const c = JSON.parse(readFileSync(f, 'utf8')); return { inputs: c.inputs, outputs: c.outputs }; } catch { return null; }
}

function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w[\w-]*):\s*(.*)$/);
    if (kv) {
      let v = kv[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      meta[kv[1]] = v;
    }
  }
  return { meta, body: m[2] };
}

// --- Extract input fields from the "Required Inputs" style section ---
function parseInputs(body) {
  const lines = body.split('\n');
  // "Required Inputs" is the house heading, but a few skills use a bare "Input" /
  // "Inputs" or "Inputs (infer any not provided)". The trailing anchor keeps
  // this from matching an unrelated heading that merely starts with the word,
  // e.g. accessibility-audit's "### Input Modalities".
  const headingRe = /^#{2,3}\s+(?:(?:required|the)\s+)?inputs?\b\s*(?:\(.*\))?\s*$|^#{2,3}\s+.*(?:required inputs|inputs needed|information needed|what (?:i|you).*need)/i;
  let i = lines.findIndex((l) => headingRe.test(l));
  if (i === -1) return [];

  // Gather the section's bullets, re-joining wrapped continuation lines. Many
  // skills write a Required Inputs bullet as a full sentence across two or
  // three lines; reading line-by-line truncated those to their first fragment.
  const bullets = [];
  const rows = []; // some skills declare inputs as a markdown table instead
  for (let j = i + 1; j < lines.length; j++) {
    const line = lines[j];
    if (/^#{1,3}\s/.test(line)) break; // next section
    if (/^\s*\|/.test(line)) {
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      // Skip the header row and the |---|---| separator.
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) { rows.length = 0; continue; }
      rows.push(cells);
      continue;
    }
    const bullet = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
    if (bullet) { bullets.push(bullet[1]); continue; }
    if (bullets.length && line.trim()) {
      bullets[bullets.length - 1] += ' ' + line.trim(); // continuation of the last bullet
    }
  }
  if (!bullets.length && rows.length) {
    return rows.filter((r) => r[0]).map((r) => ({
      label: r[0].replace(/\*\*/g, '').trim(),
      hint: (r[2] || '').replace(/\*\*/g, '').trim(),
      optional: /^(no|optional)$/i.test((r[1] || '').trim()),
      long: /notes|description|summary|data|content|details|paste|context|draft/i.test(r.join(' ')),
    }));
  }

  const inputs = [];
  for (const content of bullets) {
    const boldMatch = content.match(/\*\*(.+?)\*\*/);
    let label;
    let rest;
    if (boldMatch) {
      label = boldMatch[1].replace(/\s*\/\s*/g, ' / ').trim();
      rest = content.replace(/\*\*(.+?)\*\*/, '').replace(/^[\s—:-]+/, '').trim();
    } else {
      // No bold label: split the sentence at its first natural break so the
      // form still gets a short field name and keeps the detail as the hint.
      // Without this, a skill written in prose bullets declared no inputs at
      // all and rendered as a bare textarea.
      const plain = content.replace(/\*\*/g, '').trim();
      const brk = plain.match(/^(.{3,64}?)(\s+[—–-]\s+|:\s+|\s+\()/);
      if (brk) {
        label = brk[1].trim().replace(/[,;]$/, '');
        rest = plain.slice(brk[0].length - (brk[2].startsWith(' (') ? 1 : 0)).trim();
      } else {
        const words = plain.split(/\s+/);
        label = words.slice(0, 8).join(' ').replace(/[,;.]$/, '');
        rest = words.length > 8 ? words.slice(8).join(' ') : '';
      }
    }
    if (!label) continue;
    label = label.replace(/^(the|your|any)\s+/i, (m) => m).trim();
    rest = (rest || '').replace(/\*\*/g, '').replace(/^\(([^)]*)\)$/, '$1').trim();
    const optional = /optional/i.test(content);
    const long = /notes|description|summary|data|what happened|details|paste|context/i.test(
      label + ' ' + rest
    );
    inputs.push({ label, hint: rest, optional, long });
  }
  return inputs;
}

// First sentence of the description, trimmed — used as the tile one-liner.
function summarize(desc) {
  if (!desc) return '';
  let first = desc.split(/(?<=\.)\s+/)[0].trim();
  // If the first sentence is just a trigger ("Use when…"), fall back to the whole thing.
  if (/^use\b/i.test(first) && desc.length > first.length) first = desc;
  first = first.replace(/\s+/g, ' ').trim();
  if (first.length > 150) first = first.slice(0, 147).replace(/[\s,;:]+\S*$/, '') + '…';
  return first;
}

function titleFromName(name) {
  return name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

// Freshness: one git pass → skill name → last commit date (live-repo signal).
import { execSync } from 'node:child_process';
const updatedMap = {};
try {
  // Shallow clones (CI checkouts) have truncated history — dates would be wrong
  // and the artifact check would flap. Reuse the committed values instead.
  const shallow = execSync('git rev-parse --is-shallow-repository', { cwd: join(__dirname, '..'), encoding: 'utf8' }).trim() === 'true';
  if (shallow) {
    const prev = JSON.parse(readFileSync(join(__dirname, 'skills.json'), 'utf8'));
    for (const sk of prev.skills || []) if (sk.updated) updatedMap[sk.name] = sk.updated;
    throw new Error('shallow — reused committed dates');
  }
  const log = execSync('git log --pretty=format:"%as" --name-only -- skills/*/SKILL.md', { cwd: join(__dirname, '..'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  let cur = null;
  for (const line of log.split('\n')) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(line)) cur = line;
    else if (line.startsWith('skills/')) { const n = line.split('/')[1]; if (n && !updatedMap[n]) updatedMap[n] = cur; }
  }
  // Edited but not yet committed, or committed only on this branch: the date it
  // will carry once merged is today. Without this, every PR that edits skills
  // regenerated with the old dates and main drifted the moment it merged.
  const today = new Date().toISOString().slice(0, 10);
  const pending = execSync('git status --porcelain -- skills', { cwd: join(__dirname, '..'), encoding: 'utf8' });
  let branchOnly = '';
  try { branchOnly = execSync('git diff --name-only origin/main...HEAD -- skills', { cwd: join(__dirname, '..'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* no origin/main locally */ }
  for (const line of (pending + '\n' + branchOnly).split('\n')) {
    const m = line.match(/skills\/([^/]+)\/SKILL\.md$/);
    if (m) updatedMap[m[1]] = today;
  }
} catch { /* shallow clone etc. — field just stays absent */ }

const skills = [];
for (const name of readdirSync(skillsDir)) {
  const file = join(skillsDir, name, 'SKILL.md');
  if (!existsSync(file)) continue;
  const text = readFileSync(file, 'utf8');
  const { meta, body } = parseFrontmatter(text);
  const titleHeading = body.match(/^#\s+(.+)$/m);
  // A Chinese description, when a translation exists, so Chinese requests can be routed.
  // Chinese description for routing: the Simplified translation, else the Traditional one,
  // else a short alias from data/zh-aliases.json for common skills not yet translated.
  const zhFile = join(__dirname, '..', 'skills-i18n', 'zh', name, 'SKILL.md');
  const twFile = join(__dirname, '..', 'skills-i18n', 'zh-TW', name, 'SKILL.md');
  const descriptionZhBase = existsSync(zhFile) ? (parseFrontmatter(readFileSync(zhFile, 'utf8')).meta.description || '')
    : existsSync(twFile) ? (parseFrontmatter(readFileSync(twFile, 'utf8')).meta.description || '')
    : (ZH_ALIASES[name] || '');
  const zhSyn = Array.isArray(ZH_SYNONYMS[name]) ? ZH_SYNONYMS[name].filter((w) => typeof w === 'string' && w && !descriptionZhBase.includes(w)) : [];
  const descriptionZh = descriptionZhBase && zhSyn.length ? `${descriptionZhBase}（也可以这样说：${zhSyn.join('、')}）` : descriptionZhBase;
  skills.push({
    name: meta.name || name,
    title: (titleHeading ? titleHeading[1] : titleFromName(meta.name || name)).replace(/\s+Skill$/i, ''),
    description: meta.description || '',
    ...(descriptionZh ? { descriptionZh } : {}),
    summary: summarize(meta.description || ''),
    plugin: skillToPlugin[name] || 'other',
    tier: tierFor(name),
    version: meta.version || null,
    deprecated: meta.deprecated || null,
    supersededBy: meta.supersededBy || null,
    updated: updatedMap[name] || null,
    eval: evalScores[meta.name || name] || null,
    source: SOURCES[meta.name || name] || null,
    inputs: parseInputs(body),
    ...(parsePermissions(text) ? { permissions: parsePermissions(text) } : {}),
    ...(loadContract(meta.name || name) ? { contract: loadContract(meta.name || name) } : {}),
    instructions: body.trim(),
  });
}

skills.sort((a, b) => a.title.localeCompare(b.title));

// --- Skill interconnection graph (deterministic) ---------------------------
// Surface "Related skills" + a per-bundle "reads-first" foundational skill, so the
// catalog reads as a connected system, not a flat list. Pure function of the source,
// so CI's git-diff check stays stable.
const STOP = new Set(('use when asked produces produce structured complete skill skills used into with that this your from each will the and for any output create build write draft make help ready given them they then over you our are using based first start about more also need needs want a an of to in on or by it is be as at any one two its their what which who how get got run plus across same not no its').split(/\s+/));
const termsOf = (s) => {
  const set = new Set();
  for (const w of (s.title + ' ' + s.description).toLowerCase().split(/[^a-z0-9]+/)) {
    if (w.length > 3 && !STOP.has(w)) set.add(w);
  }
  return set;
};
const termMap = new Map(skills.map((s) => [s.name, termsOf(s)]));
for (const s of skills) {
  const mine = termMap.get(s.name);
  const scored = [];
  for (const o of skills) {
    if (o.name === s.name) continue;
    let shared = 0;
    const ot = termMap.get(o.name);
    for (const t of mine) if (ot.has(t)) shared++;
    const score = shared + (o.plugin === s.plugin ? 2 : 0);
    if (score >= 2) scored.push([o.name, score]);
  }
  scored.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  s.related = scored.slice(0, 4).map((x) => x[0]);
}
// Curated foundational ("reads-first") anchor per bundle, validated against the set;
// falls back to the bundle's first production-tier skill if the curated one is absent.
const NAMES = new Set(skills.map((s) => s.name));
const FOUNDATION = {
  'pm-essentials': 'prd-template', 'pm-discovery': 'user-research-synthesis',
  'pm-planning': 'feature-prioritisation', 'pm-delivery': 'sprint-planning',
  'pm-strategy': 'strategic-narrative-generator', 'pm-analytics': 'metrics-framework',
  'pm-data': 'metric-tree-builder', 'pm-cs': 'cs-health-scorecard',
  'pm-people': 'performance-review', 'pm-design': 'design-critique',
  'pm-business': 'board-deck-narrative', 'pm-legal': 'contract-review',
  'pm-finance': 'financial-model-narrative', 'pm-founders': 'startup-idea-validator',
  'pm-education': 'lesson-plan', 'pm-hr': 'job-description-writer',
  'pm-sales': 'sales-battlecard', 'pm-operations': 'sop-writer',
  'pm-research': 'literature-review', 'pm-cross': 'meeting-notes',
  'pm-figma': 'figma-design-review', 'pm-social': 'social-media-strategy',
  'pm-writers': 'aeo-optimizer', 'pm-gtm': 'go-to-market',
  'pm-engineering': 'code-review-checklist',
};
const byPlugin = {};
for (const s of skills) (byPlugin[s.plugin] ||= []).push(s);
for (const s of skills) {
  let anchor = FOUNDATION[s.plugin];
  if (!anchor || !NAMES.has(anchor)) {
    anchor = (byPlugin[s.plugin] || []).filter((x) => x.tier === 'production').map((x) => x.name).sort()[0] || null;
  }
  s.readsFirst = anchor && anchor !== s.name ? anchor : null;
}

// No wall-clock timestamp: the output must be deterministic so CI can verify it
// is in sync with the source skills (a timestamp would make every build differ).
// `count` is the headline number — LIVE skills only. Deprecated skills stay in the
// array so old names keep resolving, but they are hidden from browse and not
// advertised; `total` keeps the full figure for anyone who needs it. This is the
// number the README badge and the playground both show, so they agree.
const live = skills.filter((s) => !s.deprecated).length;
const out = { count: live, total: skills.length, skills };
writeFileSync(join(__dirname, 'skills.json'), JSON.stringify(out));

// A slim index for first paint. `instructions` is the full skill body and
// accounts for ~75% of skills.json, but nothing on the landing screen needs it
// — the playground renders the gallery from this and hydrates the bodies in
// the background. skills.json itself is unchanged: it is the public, CORS-
// exposed API and every other page still reads it.
const slim = skills.map(({ instructions, ...rest }) => rest);
// Skill bodies split by bundle, so the playground fetches only the bundle a
// visitor opens instead of all of skills.json. Generated, not committed.
const bodiesDir = join(__dirname, 'skills-body');
rmSync(bodiesDir, { recursive: true, force: true });
mkdirSync(bodiesDir, { recursive: true });
const byBundle = {};
for (const s of skills) (byBundle[s.plugin || 'other'] ||= {})[s.name] = s.instructions || '';
for (const [plugin, bodies] of Object.entries(byBundle)) writeFileSync(join(bodiesDir, `${plugin}.json`), JSON.stringify(bodies));
writeFileSync(join(__dirname, 'skills-index.json'), JSON.stringify({ count: live, total: slim.length, skills: slim }));
// The Duet-ready skills (data/duet-ready.json) with each one's duet block, for
// duet.html: small enough to load on its own instead of the full index.
{
  const reg = existsSync(join(root, 'data', 'duet-ready.json')) ? JSON.parse(readFileSync(join(root, 'data', 'duet-ready.json'), 'utf8')).skills || {} : {};
  const byName = new Map(skills.map((s) => [s.name, s]));
  const duet = Object.entries(reg).filter(([n]) => byName.has(n)).map(([n, r]) => {
    const s = byName.get(n);
    const fm = (readFileSync(join(skillsDir, n, 'SKILL.md'), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
    const block = (fm.match(/^duet:\r?\n((?:[ \t]+.*\r?\n?)*)/m) || [])[1] || '';
    const settings = Object.fromEntries([...block.matchAll(/^[ \t]+([a-z_]+):[ \t]*(.*?)[ \t]*(?:#.*)?$/gm)].map((m) => [m[1], m[2]]));
    return { name: n, title: s.title, summary: s.summary, plugin: s.plugin, tier: r.tier, since: r.since, settings };
  }).sort((a, b) => a.name.localeCompare(b.name));
  const packsFile = join(root, 'data', 'duet-packs.json');
  const packs = existsSync(packsFile) ? (JSON.parse(readFileSync(packsFile, 'utf8')).packs || []) : [];
  writeFileSync(join(__dirname, 'duet.json'), JSON.stringify({ count: duet.length, skills: duet, packs }, null, 1) + '\n');
}
const tierCounts = skills.reduce((a, s) => ((a[s.tier] = (a[s.tier] || 0) + 1), a), {});
console.log(
  `Wrote web/skills.json + skills-index.json — ${skills.length} skills, ${new Set(skills.map((s) => s.plugin)).size} bundles ` +
  `(production: ${tierCounts.production || 0}, stable: ${tierCounts.stable || 0}, experimental: ${tierCounts.experimental || 0}).`
);
