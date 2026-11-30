#!/usr/bin/env node
// Every quiz file on the site is well formed: one in-range answer and a reason per question.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const web = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web');
let fails = 0; let n = 0;
for (const f of readdirSync(web).filter((x) => /-quiz\.json$/.test(x))) {
  const d = JSON.parse(readFileSync(join(web, f), 'utf8'));
  const bad = (m) => { fails++; console.error(`  ✗ ${f}: ${m}`); };
  if (typeof d.id !== 'string' || !/^[a-z0-9-]+$/.test(d.id)) bad('id must be a short slug');
  if (!Array.isArray(d.questions) || !d.questions.length) { bad('no questions'); continue; }
  d.questions.forEach((q, i) => {
    n++;
    if (typeof q.q !== 'string' || q.q.length < 10) bad(`question ${i + 1} has no text`);
    if (!Array.isArray(q.options) || q.options.length < 2 || new Set(q.options).size !== q.options.length) bad(`question ${i + 1} needs two or more distinct options`);
    else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) bad(`question ${i + 1} has an answer outside its options`);
    if (typeof q.why !== 'string' || q.why.length < 10) bad(`question ${i + 1} gives no reason`);
  });
}
console.log(fails ? `quiz-data: ${fails} problem(s)` : `quiz-data: ${n} question(s) well formed ✓`);
process.exit(fails ? 1 : 0);
