#!/usr/bin/env node
// Drift guard — the lesson of PRs #146/#147/#148 made permanent: hardcoded
// counts and lists rot silently. This check derives the canonical numbers from
// the repo itself and fails if any living document still carries a stale one.
//
// Two rules:
//   1. Load-bearing manifests must state the CURRENT skill count.
//   2. No living doc may contain a known-stale "<N> skills"-style claim.
//
// Historical records (CHANGELOG, newsletters, generated skill pages, exports)
// are exempt — history is allowed to say what was true at the time.
//
//   node scripts/check-drift.mjs        exits 1 with a list of offenders
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

// ── Canonical numbers, derived ────────────────────────────────────────────────
// Live skills only. A deprecated skill (frontmatter `deprecated:`) still resolves for
// installs and the MCP server, but it is hidden from the catalogue and playground —
// so the headline count everywhere is the number of skills a person can browse.
const isDeprecated = (n) => {
  const fm = (read(`skills/${n}/SKILL.md`).match(/^---\n([\s\S]*?)\n---/) || [, ''])[1];
  return /^deprecated:/m.test(fm);
};
const skillCount = readdirSync(join(root, 'skills')).filter((n) => {
  try { return statSync(join(root, 'skills', n)).isDirectory() && existsSync(join(root, 'skills', n, 'SKILL.md')) && !isDeprecated(n); }
  catch { return false; }
}).length;
const bundleCount = JSON.parse(read('.claude-plugin/marketplace.json')).plugins.length;
// Every skill folder, deprecated aliases included (the README explains the difference).
const folderCount = readdirSync(join(root, 'skills')).filter((n) => existsSync(join(root, 'skills', n, 'SKILL.md'))).length;

const problems = [];

// ── Rule 1: manifests must carry the current count ───────────────────────────
for (const f of ['package.json', 'server.json']) {
  const desc = JSON.parse(read(f)).description || '';
  if (!desc.includes(`${skillCount} professional`)) {
    problems.push(`${f}: description says "${desc.slice(0, 60)}…" — expected "${skillCount} professional …"`);
  }
}

// tools-pkg (npm: pm-skills-tools) is versioned with the library, so a release
// cannot leave it behind.
const toolsVer = JSON.parse(read('tools-pkg/package.json')).version;
const rootVer = JSON.parse(read('package.json')).version;
if (toolsVer !== rootVer) problems.push(`tools-pkg/package.json: version ${toolsVer} — expected ${rootVer} (bump it with the library)`);

// ── Rule 2: no stale count claims in living docs ─────────────────────────────
// Any "<number> skills"-ish claim in these files must use the current number
// (small tolerance for subset claims like "50 production skills").
const LIVING = [
  'README.md', 'docs/CHEATSHEET.md', 'docs/PERSONAS.md', 'CONTRIBUTING.md', 'docs/SHOWCASE.md',
  'docs/REPO-MAP.md', 'QUICKSTART.md', 'AGENTS.md', 'docs/TIERS.md', 'PACKS.md', 'ROADMAP.md',
  'docs/FOUNDATION.md', 'docs/print/README.md', 'training/README.md', 'training/MODEL_CARD.md',
  'README.zh-CN.md', 'README.zh-TW.md', 'README.ko.md', 'README.ja.md', 'README.es.md', 'README.pt-BR.md', 'docs/CHINA.md',
  ...readdirSync(join(root, 'web')).filter((n) => n.endsWith('.html')).map((n) => `web/${n}`),
  // The animated README images carry the count in their text, so they drift too.
  ...readdirSync(join(root, 'docs', 'readme-assets')).filter((n) => n.endsWith('.svg')).map((n) => `docs/readme-assets/${n}`),
];
// Legitimate non-total numbers that may precede the word "skills":
// 59 = production tier · 45 = pm-engineering · 28 = eval-scored (update when a
// new eval run lands) · small numbers = bundle sizes in prose.
// 17 = the pm-live keyless live-data family · 100 = pm-cowork · 112 = cowork total (100 + 12 live)
// 389 = skills with eval cases · 155 = high-stakes tier (README trust section; update with the next eval run / tier pass)
const ALLOWED = new Set([skillCount, bundleCount, 389, 155, 112, 100, 73, 60, 59, 50, 45, 27, 28, 17, 12, 30, 15, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
// Several claim shapes; each regex's first capture group is the number.
const CLAIMS = [
  /\b(\d{2,4})\s+(?:(?:professional|open-source|curated|AI)\s+){0,2}(?:Agent\s+)?skills?\b/gi,
  /\b(\d{2,4})-skill\b/gi,                       // "a 466-skill library"
  /\*\*(\d{2,4})\*\*,? (?:across|skills)/gi,     // "| **466**, across …"
  /<b>(\d{2,4})<\/b>\s*skills/gi,                // cheatsheet pill
  /\ball (\d{2,4}) interactively\b/gi,           // "pick from all 466 interactively"
  /\bskills-(\d{2,4})-[a-z]+\b/gi,               // static shields badge "skills-466-blue"
  /skills[^\n]{0,30}?\b(\d{2,4})\s+folders?\b/gi, // REPO-MAP: "skills/ — 466 folders"
  /\b(\d{4}) of them\b/gi,                       // "the senior colleague's notes: 1285 of them"
  /<b>(\d{3,4})<\/b><br><sub>skills/gi,            // the README stats table
  /\b(?:All|Browse all) (\d{3,4})\b/g,             // "All 1285 pass …", "Browse all 1285 →"
  /\bcatalog says (\d{3,4})\b/gi,
  /(\d{3,4})\s*(?:个|個)(?:专业|專業)?\s*(?:Agent Skills|技能)/g, // 中文: "1285 个专业 Agent Skills", "1,285 个技能"
  /(\d{3,4})\s*份/g,                               // "资深同事的笔记：1285 份"
  /(\d{3,4})\s*개(?:의)?\s*(?:전문|스킬)/g,          // 한국어: "1,285개의 전문 Agent Skills"
];

for (const f of LIVING) {
  if (!existsSync(join(root, f))) continue;
  // Strip thousands separators first: "1,117 skills" must read as 1117, not
  // as a stale claim of 117.
  // The TRUST-NUMBERS block is generated from the repo by build-trust-numbers.mjs
  // (which has its own --check), and its numbers are subsets by design.
  const text = read(f).replace(/<!-- TRUST-NUMBERS:START[\s\S]*?<!-- TRUST-NUMBERS:END -->/g, '').replace(/(\d),(\d{3})\b/g, '$1$2');
  for (const m of CLAIMS.flatMap((re) => [...text.matchAll(re)])) {
    const n = +m[1];
    if (ALLOWED.has(n)) continue;
    // allow forward-looking milestones ("push to 600 skills")
    const near = text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 10);
    if (/push to|→|->/.test(near) && n > skillCount) continue;
    // allow history: release-note clauses ("Earlier — v46 … 466 skills") and
    // published-article titles (their names can't be edited retroactively)
    const wide = text.slice(Math.max(0, m.index - 2500), m.index + m[0].length + 200);
    if (/Earlier — v\d|\*v4\d, |medium\.com/.test(wide)) continue;
    const line = text.slice(0, m.index).split('\n').length;
    problems.push(`${f}:${line}: "${m[0].trim()}" — current count is ${skillCount}`);
  }
}

// ── Rule 2b: folder-count claims ("There are 1297 folders under skills/") ─────
for (const f of LIVING) {
  if (!existsSync(join(root, f))) continue;
  const text = read(f).replace(/(\d),(\d{3})\b/g, '$1$2');
  for (const m of text.matchAll(/\b(\d{3,4}) folders under\b/g)) {
    if (+m[1] === folderCount) continue;
    const line = text.slice(0, m.index).split('\n').length;
    problems.push(`${f}:${line}: "${m[0]}" — there are ${folderCount} skill folders`);
  }
}

// ── Rule 3: bundle-count claims ──────────────────────────────────────────────
// These drifted apart unnoticed (one doc said 104, another 121, the truth was
// 125) because rule 2 only ever looked at the word "skills".
const BUNDLE_CLAIMS = [
  /\b(\d{2,4})\s+(?:profession|curated|plugin|marketplace)?\s*bundles?\b/gi,
  /\b(\d{2,4})\s+plugins?\b/gi,
];
const BUNDLES_ALLOWED = new Set([bundleCount, 1]);
for (const f of LIVING) {
  if (!existsSync(join(root, f))) continue;
  const text = read(f).replace(/(\d),(\d{3})\b/g, '$1$2');
  for (const m of BUNDLE_CLAIMS.flatMap((re) => [...text.matchAll(re)])) {
    const n = +m[1];
    if (BUNDLES_ALLOWED.has(n)) continue;
    const wide = text.slice(Math.max(0, m.index - 2500), m.index + m[0].length + 200);
    if (/Earlier — v\d|\*v4\d, |medium\.com/.test(wide)) continue;
    const line = text.slice(0, m.index).split('\n').length;
    problems.push(`${f}:${line}: "${m[0].trim()}" — current bundle count is ${bundleCount}`);
  }
}

if (problems.length) {
  console.error(`Drift check failed (${problems.length} stale claim(s); canonical: ${skillCount} skills, ${bundleCount} bundles):\n`);
  for (const p of problems) console.error('  ✗ ' + p);
  console.error('\nFix the text or, if a new legitimate subset number, add it to ALLOWED in scripts/check-drift.mjs.');
  process.exit(1);
}
console.log(`Drift check clean — ${skillCount} skills / ${bundleCount} bundles consistent across manifests and living docs.`);
