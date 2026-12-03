#!/usr/bin/env node
// Correctness rules for the runnable and numeric parts of skills. Each rule
// comes from a defect found in the library (issues 567 and 568, and the sweep
// that followed), so the same class cannot come back unnoticed:
//   1. a retention query that counts cohort size next to the retained count,
//      after the join to events (the rate is then always 100%)
//   2. CREATE or DROP INDEX CONCURRENTLY inside BEGIN ... COMMIT (PostgreSQL
//      refuses to run it)
//   3. UPDATE ... LIMIT with no subquery (not valid PostgreSQL)
//   4. a minimum that ends "whichever comes first" (the minimum never binds)
//   5. an A/B sample-size table whose figures do not match the two-proportion
//      formula at two-sided alpha 0.05 and 80% power (within 25%)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function sampleSize(p1, rel) {
  const p2 = p1 * (1 + rel);
  return ((1.959964 + 0.841621) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2))) / (p2 - p1) ** 2;
}

export function lint(text) {
  const out = [];
  const lines = text.split(/\r?\n/);
  // SQL blocks
  let block = null;
  lines.forEach((line, i) => {
    if (block === null && /^\s*```sql\b/i.test(line)) { block = { start: i + 1, body: [] }; return; }
    if (block !== null && /^\s*```/.test(line)) { out.push(...lintSql(block.body.join('\n'), block.start)); block = null; return; }
    if (block !== null) block.body.push(line);
  });
  // Minimums that never bind
  lines.forEach((line, i) => {
    if (/\b(minimum|at least|no fewer than)\b/i.test(line) && /whichever (comes|is|occurs|happens|is reached) (first|sooner|earlier)/i.test(line)) {
      out.push(`line ${i + 1}: a minimum that ends "whichever comes first" never binds; use "whichever comes later"`);
    }
  });
  // Sample-size tables
  let inTable = false;
  lines.forEach((line, i) => {
    if (/^\s*\|/.test(line) && /baseline/i.test(line) && /MDE/i.test(line) && /sample/i.test(line)) { inTable = true; return; }
    if (inTable && !/^\s*\|/.test(line)) { inTable = false; return; }
    if (!inTable) return;
    const m = line.match(/^\s*\|\s*([\d.]+)%\s*\|\s*([\d.]+)%\s*\|\s*~?\s*([\d,]+)\s*\|/);
    if (!m) return;
    const want = sampleSize(Number(m[1]) / 100, Number(m[2]) / 100);
    const got = Number(m[3].replace(/,/g, ''));
    if (Math.abs(got - want) / want > 0.25) out.push(`line ${i + 1}: sample size ${m[3]} for baseline ${m[1]}% and relative MDE ${m[2]}% should be about ${Math.round(want / 100) * 100}`);
  });
  return out;
}

function lintSql(sql, startLine) {
  const out = [];
  const code = sql.replace(/--.*$/gm, '');
  const at = (idx) => startLine + code.slice(0, idx).split('\n').length;
  // 1. cohort size counted beside the retained count
  for (const m of code.matchAll(/\bSELECT\b[\s\S]*?(?=\bSELECT\b|$)/gi)) {
    const sel = m[0];
    if (/COUNT\s*\([^)]*\)\s+AS\s+cohort_size/i.test(sel) && /COUNT\s*\([^)]*\)\s+AS\s+retained_\w+/i.test(sel)) {
      out.push(`line ${at(m.index)}: cohort_size is counted in the same SELECT as the retained count, so it only sees users who survived the join; count it in its own CTE`);
    }
  }
  // 2. CONCURRENTLY inside a transaction block
  let open = false;
  for (const m of code.matchAll(/\b(BEGIN\s*;|COMMIT\s*;|ROLLBACK\s*;|(?:CREATE|DROP)\s+(?:UNIQUE\s+)?INDEX\s+CONCURRENTLY)/gi)) {
    const tok = m[1].toUpperCase();
    if (tok.startsWith('BEGIN')) open = true;
    else if (tok.startsWith('COMMIT') || tok.startsWith('ROLLBACK')) open = false;
    else if (open) out.push(`line ${at(m.index)}: INDEX CONCURRENTLY cannot run inside BEGIN ... COMMIT; move it outside the transaction`);
  }
  // 3. UPDATE ... LIMIT with no subquery
  for (const m of code.matchAll(/\bUPDATE\b[^;]*?;/gi)) {
    if (/\bLIMIT\b/i.test(m[0]) && !/\bSELECT\b/i.test(m[0])) out.push(`line ${at(m.index)}: UPDATE ... LIMIT is not valid PostgreSQL; select the batch by key in a subquery`);
  }
  return out;
}

function mdFiles(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) found.push(...mdFiles(p));
    else if (name.endsWith('.md')) found.push(p);
  }
  return found;
}

// Self-test: every rule fires on a bad sample and stays quiet on a good one.
const bad = [
  '```sql\nSELECT COUNT(DISTINCT e.user_id) AS retained_users, COUNT(DISTINCT c.user_id) AS cohort_size FROM users c JOIN events e ON e.user_id = c.user_id;\n```',
  '```sql\nBEGIN;\nCREATE INDEX CONCURRENTLY i ON t (a);\nCOMMIT;\n```',
  '```sql\nUPDATE t SET a = 1 WHERE a IS NULL LIMIT 100;\n```',
  '- Run each test for minimum 7 days or 1,000 impressions, whichever comes first',
  '| Baseline Rate | MDE (Relative) | Required Sample per Variant |\n|---|---|---|\n| 60% | 5% | ~42,000 |',
];
const good = [
  '```sql\nWITH s AS (SELECT cohort_month, COUNT(*) AS cohort_size FROM cohort GROUP BY 1)\nSELECT COUNT(DISTINCT e.user_id) AS retained_users FROM cohort c JOIN events e ON e.user_id = c.user_id;\n```',
  '```sql\nBEGIN;\nALTER TABLE t ADD COLUMN a INT;\nCOMMIT;\nCREATE INDEX CONCURRENTLY i ON t (a);\n```',
  '```sql\nUPDATE t SET a = 1 WHERE id IN (SELECT id FROM t WHERE a IS NULL LIMIT 100);\n```',
  'Use time and distance, whichever comes first.',
  '| Baseline Rate | MDE (Relative) | Required Sample per Variant |\n|---|---|---|\n| 60% | 5% | ~4,100 |',
];
let failed = 0;
bad.forEach((s, i) => { if (lint(s).length !== 1) { console.error(`self-test: rule ${i + 1} did not fire exactly once on its bad sample`); failed++; } });
good.forEach((s, i) => { if (lint(s).length !== 0) { console.error(`self-test: rule ${i + 1} fired on its good sample`); failed++; } });

const errors = [];
const skillsDir = join(root, 'skills');
const files = existsSync(skillsDir) ? mdFiles(skillsDir) : [];
for (const f of files) for (const e of lint(readFileSync(f, 'utf8'))) errors.push(`${relative(root, f)}: ${e}`);

if (failed || errors.length) {
  for (const e of errors) console.error(`  ✗ skill-correctness: ${e}`);
  process.exit(1);
}
console.log(`skill-correctness: ${files.length} files, 5 rules, self-test passed ✓`);
