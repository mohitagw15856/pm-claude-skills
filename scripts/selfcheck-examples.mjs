#!/usr/bin/env node
// Self-check of the worked examples (examples/<skill>-example.md), with no model call.
//
// Each example shows a request and what the skill produced. Two things can be checked
// mechanically: the output has no placeholder or empty section left in it (the document
// linter), and it contains no figure that the request never gave (linter rule D014). A figure
// the request did not supply is either a fair calculation or an invention, and a published
// example should not model the second.
//
//   node scripts/selfcheck-examples.mjs            report, and fail if any example got worse
//   node scripts/selfcheck-examples.mjs --update   record the current state as the baseline
//   node scripts/selfcheck-examples.mjs --list     every example with its counts
//   node scripts/selfcheck-examples.mjs --selftest
//
// It is a ratchet (data/examples-baseline.json): existing examples may not get worse and a
// new example must be clean. Lower a number in the baseline by fixing the example.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lint } from '../bin/doclint.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'examples');
const BASE = join(ROOT, 'data', 'examples-baseline.json');

// Split an example file into its request and output pairs.
export function pairs(text) {
  const out = []; let cur = null; let mode = null;
  for (const line of String(text).replace(/\r\n/g, '\n').split('\n')) {
    if (/^\*\*You say:?\*\*/i.test(line)) { cur = { request: '', output: '' }; out.push(cur); mode = 'request'; continue; }
    if (/^\*\*\w+ produces\b[^*]*\*\*/i.test(line)) { mode = cur ? 'output' : null; continue; }
    // The next example, or one of the example file's own sections, ends the output.
    if (mode === 'output' && (/^### Example \d/i.test(line) || /^## (What this skill|How to trigger|Tips|Related)\b/i.test(line))) { mode = null; continue; }
    if (!cur || !mode) continue;
    if (mode === 'request') { if (line.startsWith('>')) cur.request += line.replace(/^>\s?/, '') + '\n'; else if (line.trim() && cur.request) mode = null; }
    else cur.output += line.replace(/^>\s?/, '') + '\n';
  }
  return out.filter((p) => p.request.trim() && p.output.trim());
}

export function score(text) {
  const ps = pairs(text);
  let errors = 0; let figures = 0;
  for (const p of ps) {
    const f = lint(p.output, { type: 'generic', brief: p.request }).findings;
    errors += f.filter((x) => x.severity === 'error').length;
    figures += f.filter((x) => x.rule === 'D014').length;
  }
  return { pairs: ps.length, errors, figures };
}

// What got worse against the baseline. A file not in the baseline must be clean.
export function regressions(current, baseline) {
  const out = [];
  for (const [file, s] of Object.entries(current)) {
    const b = baseline[file] || { errors: 0, figures: 0 };
    if (s.errors > b.errors) out.push(`${file}: ${s.errors} linter error(s), was ${b.errors}`);
    if (s.figures > b.figures) out.push(`${file}: ${s.figures} figure(s) not in the request, was ${b.figures}`);
  }
  return out;
}

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };
  const ex = '# Example: demo\n\n## How to trigger it\n\n### Example 1\n\n**You say:**\n> "Plan a test. We get 4,000 visitors a day and convert 8%."\n\n**Claude produces (excerpt):**\n\n## Plan\nWith 4,000 visitors a day at 8%, run for 14 days.\n\n### Example 2\n\n**You say:**\n> "Write notes."\n\n**Claude produces:**\n\n## Notes\nOwner: [TBD]\n';
  eq('an example is split into request and output pairs', pairs(ex).map((p) => [p.request.trim().slice(0, 12), p.output.trim().split('\n')[0]]), [['"Plan a test', '## Plan'], ['"Write notes', '## Notes']]);
  eq('a figure the request did not give is counted, the ones it gave are not', score(ex).figures, 1);
  eq('a placeholder left in the output is a linter error', score(ex).errors >= 1, true);
  eq('a file with no request and output is scored as empty, not an error', score('# Example\n\nNothing here.\n'), { pairs: 0, errors: 0, figures: 0 });
  eq('getting worse is a regression; staying the same or improving is not', regressions({ 'a.md': { errors: 2, figures: 1 }, 'b.md': { errors: 0, figures: 0 } }, { 'a.md': { errors: 1, figures: 1 }, 'b.md': { errors: 3, figures: 2 } }), ['a.md: 2 linter error(s), was 1']);
  eq('a new example must be clean', regressions({ 'new.md': { errors: 0, figures: 1 } }, {}), ['new.md: 1 figure(s) not in the request, was 0']);
  console.log(fails ? `selfcheck-examples selftest: ${fails} failure(s)` : 'selfcheck-examples selftest: 6 passed ✓');
  return fails ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) process.exit(selftest());
  const current = {};
  for (const f of readdirSync(DIR).filter((x) => x.endsWith('-example.md')).sort()) current[f] = score(readFileSync(join(DIR, f), 'utf8'));
  const files = Object.keys(current);
  const total = (k) => files.reduce((n, f) => n + current[f][k], 0);
  if (argv.includes('--list')) for (const f of files) console.log(`  ${String(current[f].errors).padStart(3)} error(s)  ${String(current[f].figures).padStart(3)} figure(s)  ${current[f].pairs} pair(s)  ${f}`);
  if (argv.includes('--update')) {
    const base = {};
    for (const f of files) if (current[f].errors || current[f].figures) base[f] = { errors: current[f].errors, figures: current[f].figures };
    writeFileSync(BASE, JSON.stringify({ _comment: 'Ratchet for scripts/selfcheck-examples.mjs. Examples not listed are clean. A number may only go down: fix the example, then run --update.', examples: base }, null, 2) + '\n');
    console.log(`Baseline recorded: ${Object.keys(base).length} of ${files.length} examples have something to fix.`);
    process.exit(0);
  }
  const baseline = existsSync(BASE) ? JSON.parse(readFileSync(BASE, 'utf8')).examples || {} : {};
  const worse = regressions(current, baseline);
  const clean = files.filter((f) => !current[f].errors && !current[f].figures).length;
  console.log(`Examples: ${files.length} checked, ${clean} clean. ${total('errors')} linter error(s) and ${total('figures')} figure(s) not in the request remain in the others.`);
  if (worse.length) { console.error(`\n${worse.length} example(s) got worse:\n  ${worse.join('\n  ')}\nFix the example. If the figure is a fair calculation from the request, show the working in the example.`); process.exit(1); }
  console.log('No example is worse than the baseline. ✓');
}
