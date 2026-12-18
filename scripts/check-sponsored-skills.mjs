#!/usr/bin/env node
// Sponsored skills, kept honest (SPONSORS.md, "Sponsored skills: the rules").
// A skill that names a sponsor, or links to a sponsor's site, must:
//   1. say so near the top:      "Sponsored by <name>" within its first lines or its description
//   6. name a way to do the job without the paid product, on a line that starts
//      "> **Free alternative:**"
// A skill that does neither is either an unlabelled advert or a stray mention, and fails.
//
//   node scripts/check-sponsored-skills.mjs              check skills/**
//   node scripts/check-sponsored-skills.mjs --selftest
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// What identifies a sponsor in text: its name as a word, and the host of its link.
export function markers(sponsors) {
  const out = [];
  for (const s of sponsors || []) {
    const name = String(s.name || s.id || '').trim();
    if (name.length < 4) continue;
    let host = '';
    try { host = new URL(s.url || s.link || s.href || '').hostname.replace(/^www\./, ''); } catch { /* no link */ }
    out.push({ name, host });
  }
  return out;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Problems in one skill's text, given the sponsors' markers.
export function problems(text, marks) {
  const out = [];
  for (const m of marks) {
    const named = new RegExp(`(^|[^A-Za-z0-9])${escape(m.name)}([^A-Za-z0-9]|$)`, 'i').test(text) || (m.host && text.toLowerCase().includes(m.host.toLowerCase()));
    if (!named) continue;
    const head = text.split('\n').slice(0, 14).join('\n');
    if (!new RegExp(`sponsored by\\s+\\[?${escape(m.name)}`, 'i').test(head)) out.push(`names ${m.name} without "Sponsored by ${m.name}" in its description or first lines`);
    if (!/^> \*\*Free alternative:\*\*[ \t]+\S/m.test(text)) out.push(`names ${m.name} without a "> **Free alternative:**" line`);
  }
  return out;
}

function selftest() {
  let pass = 0, fail = 0;
  const check = (n, ok) => { if (ok) pass++; else { fail++; console.error('  ✗ ' + n); } };
  const marks = markers([{ id: 'acme', name: 'AcmeCam', url: 'https://www.acmecam.example/?utm=1' }, { name: 'ab' }]);
  check('a short name is not used as a marker', marks.length === 1 && marks[0].host === 'acmecam.example');
  check('a skill that names no sponsor passes', problems('# Notes\n\nWrite meeting notes.', marks).length === 0);
  check('an unlabelled mention fails twice', problems('# Demo\n\nRecord it with AcmeCam.', marks).length === 2);
  check('a link to the sponsor counts as a mention', problems('# Demo\n\nSee https://acmecam.example/pricing', marks).length === 2);
  check('a name inside another word is not a mention', problems('# Demo\n\nUse AcmeCamera.', marks).length === 0);
  const ok = '---\ndescription: "Record a demo. Sponsored by AcmeCam."\n---\n\n# Demo\n\n> **Free alternative:** any screen recorder built into your system.\n\nRecord it with AcmeCam.';
  check('a labelled skill with a free alternative passes', problems(ok, marks).length === 0);
  check('the label must be near the top', problems('# Demo\n' + '\n'.repeat(20) + 'Sponsored by AcmeCam\n> **Free alternative:** x', marks).length === 1);
  check('an empty free alternative does not count', problems('# Demo\nSponsored by AcmeCam\n> **Free alternative:** \nAcmeCam', marks).length === 1);
  console.log(`sponsored skills: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--selftest')) selftest();
  const data = JSON.parse(readFileSync(join(root, 'sponsors.json'), 'utf8'));
  const marks = markers(data.sponsors);
  const bad = [];
  let named = 0;
  for (const dir of readdirSync(join(root, 'skills'))) {
    const file = join(root, 'skills', dir, 'SKILL.md');
    if (!existsSync(file)) continue;
    const found = problems(readFileSync(file, 'utf8'), marks);
    if (found.length) bad.push(...found.map((f) => `skills/${dir}: ${f}`));
  }
  if (bad.length) { console.error(`${bad.length} problem(s) with sponsor mentions:`); for (const b of bad) console.error('  ✗ ' + b); process.exit(1); }
  console.log(`sponsored skills: ${marks.length} sponsor(s) checked against every skill, no unlabelled mention ✓`);
}
