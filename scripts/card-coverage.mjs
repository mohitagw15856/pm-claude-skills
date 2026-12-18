#!/usr/bin/env node
// Card coverage: how much of each skill survives the cut to a pocket card.
// A pocket card can carry three parts beyond its purpose: what to ask the user,
// the sections to produce, and checks. This scores every skill 0 to 3 on how many
// of those the card kept, so skills that cut badly can be found and restructured.
//
//   node scripts/card-coverage.mjs            summary, and the 20 skills that cut worst
//   node scripts/card-coverage.mjs --json     every skill's score
//   node scripts/card-coverage.mjs --check    fail if a shipped pocket card (cards/) keeps fewer than two parts
//
// It measures the card's structure only. It says nothing about how well an agent follows a card.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pocketFrom, descOf } from '../bin/lib/card.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export function score(name) {
  const raw = readFileSync(join(root, 'skills', name, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const card = pocketFrom(name, descOf(raw), raw.replace(/^---\n[\s\S]*?\n---\n/, ''));
  const parts = { ask: /^Ask me for: /m.test(card), produce: /^Produce, in this order: /m.test(card), check: /^Before you answer, check: /m.test(card) };
  return { name, ...parts, score: Object.values(parts).filter(Boolean).length, characters: card.length };
}
const all = readdirSync(join(root, 'skills')).filter((n) => existsSync(join(root, 'skills', n, 'SKILL.md'))).sort().map(score);
if (process.argv.includes('--json')) { console.log(JSON.stringify(all, null, 2)); process.exit(0); }
if (process.argv.includes('--check')) {
  const shipped = readdirSync(join(root, 'cards')).filter((f) => f.endsWith('.txt')).map((f) => f.replace(/\.txt$/, ''));
  const thin = all.filter((s) => shipped.includes(s.name) && s.score < 2);
  if (thin.length) { console.error('Shipped pocket cards that keep fewer than two parts: ' + thin.map((s) => `${s.name} (${s.score})`).join(', ')); process.exit(1); }
  console.log(`Card coverage: all ${shipped.length} shipped pocket cards keep at least two of three parts. ✓`);
  process.exit(0);
}
const by = [3, 2, 1, 0].map((n) => all.filter((s) => s.score === n).length);
console.log(`Card coverage across ${all.length} skills (parts kept: ask, produce, check):`);
by.forEach((n, i) => console.log(`  ${3 - i} of 3: ${String(n).padStart(5)}  ${(100 * n / all.length).toFixed(1)}%`));
const worst = all.filter((s) => s.score < 2).slice(0, 20);
if (worst.length) console.log(`\nCut worst (first 20 of ${all.filter((s) => s.score < 2).length}):\n` + worst.map((s) => `  ${s.name}: ${['ask', 'produce', 'check'].filter((k) => s[k]).join(', ') || 'purpose only'}`).join('\n'));
