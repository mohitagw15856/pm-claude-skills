#!/usr/bin/env node
// The "Simo everywhere" batch (docs/SIMO-EVERYWHERE.md): the mascot's pictures, pages
// and command are up to date and pass their own tests, and the documents say what is
// true of them. One test covers the batch; no gate was added for contributors.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [
  ['build-mascot.mjs', '--selftest'], ['build-mascot.mjs', '--check'],
  ['build-simo-kit.mjs', '--selftest'], ['build-simo-kit.mjs', '--check'],
  ['build-simo-pages.mjs', '--selftest'], ['build-simo-pages.mjs', '--check'],
  ['simo.mjs', '--selftest'],
  ['build-law-checker-page.mjs', '--selftest'], ['build-law-checker-page.mjs', '--check'],
  ['build-warranty-cards.mjs', '--selftest'], ['law-check.mjs', '--selftest'],
];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, 'scripts', script), ...args], { cwd: root, stdio: 'pipe', timeout: 120000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stderr || e.stdout || e.message).trim().split('\n').slice(0, 6).join('\n')}`); }
}
const wrong = [];
const expect = (what, ok) => { if (!ok) wrong.push(what); };
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
{
  const { POSES } = await import(join(root, 'scripts', 'lib', 'mascot.mjs'));
  const { STICKERS, SAYS, PAGES, RELEASES } = await import(join(root, 'scripts', 'build-simo-kit.mjs'));
  const readme = read('README.md'), ledger = read('docs', 'SIMO-EVERYWHERE.md'), brand = read('docs', 'BRAND.md');

  // The pictures that need a browser to make are not covered by --check, so look for them.
  expect('a PNG for every sticker', STICKERS.every((s, i) => existsSync(join(root, 'docs', 'brand', 'stickers', 'png', `${String(i + 1).padStart(2, '0')}-${s[0]}.png`))));
  expect('an emoji for every pose', Object.keys(POSES).every((p) => existsSync(join(root, 'docs', 'brand', 'emoji', `simo_${p}.png`))));
  expect('the avatar, and a link preview for each of her pages', existsSync(join(root, 'docs', 'brand', 'simo-avatar.png')) && Object.keys(PAGES).every((k) => existsSync(join(root, 'web', 'docs-assets', `social-${k}.png`))));
  expect('a picture for the release in package.json', RELEASES.some((r) => r[0] === 'v' + JSON.parse(read('package.json')).version));

  // The README: every panel it shows exists, and it did get shorter.
  const shown = [...readme.matchAll(/simo-says-([a-z]+)\.svg/g)].map((m) => m[1]);
  expect('every Simo panel in the README is one the kit draws', shown.length >= 12 && shown.every((k) => SAYS[k]));
  expect('every image in the README that is in this repository exists', [...readme.matchAll(/(?:src|srcset)="((?:docs|web|assets)\/[^"]+)"/g)].every((m) => existsSync(join(root, m[1]))));
  // Folds can sit inside folds, so count only what is outside all of them.
  let depth = 0, open = '';
  for (const part of readme.split(/(<details>|<\/details>)/)) { if (part === '<details>') depth++; else if (part === '</details>') depth = Math.max(0, depth - 1); else if (!depth) open += part; }
  const visible = open.replace(/<[^>]+>|\]\([^)]*\)/g, '').split(/\s+/).filter(Boolean).length;
  expect(`the README keeps under 800 words outside its folds (now ${visible})`, visible < 800);
  expect('every fold in the README is closed', (readme.match(/<details>/g) || []).length === (readme.match(/<\/details>/g) || []).length);
  expect('the README still holds the measured routing figure and the answer capsule', /<!-- AEO Answer Capsule -->/.test(readme) && /Measured, not claimed/.test(readme));

  // The ledger: thirty rows, and its opening count matches them.
  const rows = [...ledger.matchAll(/^\| (\d+) \| [^|]+ \| ([^|]+) \|/gm)].map((m) => [Number(m[1]), m[2].trim()]);
  expect('the ledger has items 1 to 30', rows.length === 30 && rows.every((r, i) => r[0] === i + 1));
  const n = (re) => rows.filter((r) => re.test(r[1])).length;
  const said = ledger.match(/\*\*(\d+) are built\*\*, \*\*(\d+) are ready and wait[^*]*\*\*, and \*\*(\d+) are commands/);
  expect('the ledger\'s count of built, waiting and by-hand items matches its table', said && Number(said[1]) === n(/^Built(?! by hand)/) && Number(said[2]) === n(/^Waits/) && Number(said[3]) === n(/^Built by hand/));

  // Honesty: the things that are not done are said to be not done.
  expect('the brand guide says the stickers are not submitted and nothing posts by itself', /has not been submitted to WeChat/.test(brand) && /Nothing posts them automatically/.test(brand));
  expect('the Chinese posts say they are not published and are not legal advice', /还没有发布/.test(read('docs', 'zh', 'simo-series', 'README.md')) && readdirSync(join(root, 'docs', 'zh', 'simo-series')).filter((f) => /^\d/.test(f)).every((f) => /不构成法律意见/.test(read('docs', 'zh', 'simo-series', f))));
  expect('the warranty page gives the seal only to a reviewed card', /goes only on a card that a named, qualified person has reviewed/.test(read('web', 'law-warranty.html')));
  expect('the checker page is still sealed and now has her name', /connect-src 'none'/.test(read('web', 'law-checker.html')) && /img-src 'none'/.test(read('web', 'law-checker.html')) && /Ask Simo/.test(read('web', 'law-checker.html')));
  expect('the mascot has one name everywhere', !/\bMei\b.{0,40}mascot|小梅|司墨/.test(readme + brand + ledger + read('scripts', 'lib', 'mascot.mjs')));
}
if (failed.length || wrong.length) {
  for (const f of failed) console.error(`✗ ${f}\n`);
  for (const w of wrong) console.error(`✗ ${w}`);
  process.exit(1);
}
console.log(`Simo everywhere: ${RUNS.length} selftests and freshness checks pass, and the documents match what was built. ✓`);
