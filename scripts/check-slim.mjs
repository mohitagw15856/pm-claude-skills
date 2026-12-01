#!/usr/bin/env node
// Slim versions of skills (skills/<name>/SLIM.md): a short form for small models and tight
// context windows. This checks each one is really slim and still a version of its skill.
//
//   node scripts/check-slim.mjs            list them with sizes; exit 1 on any problem
//   node scripts/check-slim.mjs --selftest
//
// Rules: the frontmatter name matches the folder, `variant: slim` is declared, the file is at
// most 2,400 characters and at most a quarter of the full skill, it has an "Output" and a
// "Rules" section, and it tells the model not to invent what is missing.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const MAX_CHARS = 2400;
export const MAX_SHARE = 0.25;

export function problems(name, slim, full) {
  const out = [];
  const fm = (String(slim).replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
  const field = (k) => (fm.match(new RegExp(`^${k}:\\s*["']?([^"'\\n]+)`, 'm')) || [])[1];
  if (!fm) out.push('no frontmatter');
  if (field('name') !== name) out.push(`frontmatter name is "${field('name') || ''}", not "${name}"`);
  if ((field('variant') || '').trim() !== 'slim') out.push('frontmatter does not declare "variant: slim"');
  if (!field('description')) out.push('no description');
  if (slim.length > MAX_CHARS) out.push(`${slim.length} characters, over the limit of ${MAX_CHARS}`);
  if (full && slim.length > full.length * MAX_SHARE) out.push(`${Math.round((slim.length / full.length) * 100)}% of the full skill, over ${MAX_SHARE * 100}%`);
  if (!/^## Output\b/m.test(slim)) out.push('no "## Output" section');
  if (!/^## Rules\b/m.test(slim)) out.push('no "## Rules" section');
  if (!/do not invent|never invent/i.test(slim)) out.push('does not tell the model not to invent what is missing');
  return out;
}

function selftest() {
  let fails = 0;
  const eq = (label, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fails++; console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); } };
  const good = '---\nname: demo\nvariant: slim\ndescription: "Short."\n---\n\n# Demo\n\nDo not invent what is missing.\n\n## Output\nx\n\n## Rules\n1. y\n';
  const full = 'x'.repeat(2000);
  eq('a well-formed slim file has no problems', problems('demo', good, full), []);
  eq('CRLF line endings are accepted', problems('demo', good.replace(/\n/g, '\r\n'), 'x'.repeat(4000)), []);
  eq('a wrong name and a missing variant are reported', problems('other', good.replace('variant: slim\n', ''), full), ['frontmatter name is "demo", not "other"', 'frontmatter does not declare "variant: slim"']);
  eq('a file that is not much shorter than the full skill is reported', problems('demo', good, 'x'.repeat(300)).length, 1);
  eq('missing sections and the no-invention line are reported', problems('demo', '---\nname: demo\nvariant: slim\ndescription: d\n---\n# Demo\n', full), ['no "## Output" section', 'no "## Rules" section', 'does not tell the model not to invent what is missing']);
  eq('an oversized file is reported', problems('demo', good + 'y'.repeat(MAX_CHARS), 'x'.repeat(100000)).some((p) => p.includes('over the limit')), true);
  console.log(fails ? `check-slim selftest: ${fails} failure(s)` : 'check-slim selftest: 6 passed ✓');
  return fails ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--selftest')) process.exit(selftest());
  const dir = join(ROOT, 'skills'); let bad = 0; let n = 0;
  for (const name of readdirSync(dir).sort()) {
    const f = join(dir, name, 'SLIM.md');
    if (!existsSync(f)) continue;
    n++;
    const slim = readFileSync(f, 'utf8'); const full = readFileSync(join(dir, name, 'SKILL.md'), 'utf8');
    const p = problems(name, slim, full);
    if (p.length) { bad++; console.error(`  ✗ ${name}: ${p.join('; ')}`); }
    else console.log(`  ✓ ${name}: ${slim.length} characters, ${Math.round((slim.length / full.length) * 100)}% of the full skill`);
  }
  console.log(bad ? `\n${bad} slim file(s) have problems.` : `Slim versions: ${n} checked. ✓`);
  process.exit(bad ? 1 : 0);
}
