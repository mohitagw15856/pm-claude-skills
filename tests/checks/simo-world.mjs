#!/usr/bin/env node
// The "Simo's world" batch (docs/SIMO-WORLD.md): its commands and pages pass their own
// tests, its generated files are fresh, and its documents say what is true of them.
// One test covers the batch; no gate was added for contributors.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [['scripts/simo-world.mjs', '--selftest'], ['scripts/build-simo-world.mjs', '--selftest'], ['scripts/build-simo-world.mjs', '--check'], ['action/simo-check/check.mjs', '--selftest']];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, script), ...args], { cwd: root, stdio: 'pipe', timeout: 120000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stderr || e.stdout || e.message).trim().split('\n').slice(-6).join('\n')}`); }
}
const wrong = []; const expect = (what, ok) => { if (!ok) wrong.push(what); };
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
{
  const ledger = read('docs', 'SIMO-WORLD.md'), brand = read('docs', 'BRAND.md'), server = read('mcp', 'server.mjs');
  const { PAGES } = await import(join(root, 'scripts', 'build-simo-world.mjs'));

  // The ledger: forty rows, and its opening count matches them.
  const rows = [...ledger.matchAll(/^\| (\d+) \| [^|]+ \| ([^|]+) \|/gm)].map((m) => [Number(m[1]), m[2].trim()]);
  expect('the ledger has items 1 to 40', rows.length === 40 && rows.every((r, i) => r[0] === i + 1));
  const n = (s) => rows.filter((r) => r[1] === s).length;
  const said = ledger.match(/\*\*(\d+) are built\*\*, \*\*(\d+) are built and not yet run[^*]*\*\*, and \*\*(\d+) wait for people\*\*/);
  expect('the ledger\'s count of built, not yet run and waiting matches its table', said && Number(said[1]) === n('Built') && Number(said[2]) === n('Built, not yet run') && Number(said[3]) === n('Waits') && n('Built') + n('Built, not yet run') + n('Waits') === 40);
  expect('every page and file the ledger links to exists', [...ledger.matchAll(/pm-claude-skills\/([a-z0-9-]+\.html)/g)].every((m) => existsSync(join(root, 'web', m[1]))) && [...ledger.matchAll(/\]\((?!https?:)([^)#]+)/g)].every((m) => existsSync(join(root, 'docs', m[1]))));
  expect('every page of the batch is linked from the index page', PAGES.every((p) => read('web', 'simo-world.html').includes(`href="${p[0]}"`)));
  expect('the hub page and the README point to the index', /simo-world\.html/.test(read('web', 'simo.html')) && /simo-world\.html/.test(read('README.md')));

  // Honesty: what has not been run or used is said to be so.
  expect('the ledger says what is not tested', /## What is not tested/.test(ledger) && /Any page on a phone/.test(ledger) && /every example is invented/.test(ledger));
  expect('the action, the extension, the add-in and the mini program each say they are untested', ['action/simo-check/README.md', 'integrations/browser-simo/README.md', 'integrations/word-simo/README.md', 'integrations/wechat-miniprogram-simo/README.md'].every((f) => /untested/.test(read(f))));
  expect('the formats say what they do not prove', /not a lock/.test(read('docs', 'simo', 'PAUSE.md')) && /Anyone can make a key/.test(read('docs', 'simo', 'SEAL.md')));
  expect('the kits say nothing has happened yet', ['No event has been held', 'No chapter exists', 'No panel about any news story has been made', 'Nothing has been carved or made', 'No one has signed'].every((s) => read('docs', 'simo', 'KITS.md').includes(s)));
  expect('the empty data files are still empty, or the pages that show them must change', JSON.parse(read('data', 'simo', 'guestbook.json')).entries.length === 0 && JSON.parse(read('data', 'simo', 'mistake-counts.json')).contributions.length === 0);
  expect('no time capsule entry is marked true or false without a source', JSON.parse(read('data', 'simo', 'capsule.json')).entries.every((e) => e.status === 'open' || /^https:\/\//.test(e.source)));
  expect('the brand guide names the cast and keeps the rule against drawing real people', /Lu 路/.test(brand) && /Gong 工/.test(brand) && /An 安/.test(brand) && /never traced from a photograph/.test(brand) && /protected emblem/.test(brand));

  // The server: the two tools exist, read only, and the pause never approves.
  expect('the server has the ask_simo and simo_pause tools', /name: 'ask_simo'/.test(server) && /name: 'simo_pause'/.test(server));
  expect('the pause tool always answers "waiting"', /status: 'waiting' \};/.test(server) && !/status: 'approved'/.test(server));
  expect('nothing in the batch posts, pays or sends', !/fetch\(|https\.request|net\.connect/.test(read('scripts', 'simo-world.mjs') + read('scripts', 'lib', 'simo-world.mjs')));
}
if (failed.length || wrong.length) {
  for (const f of failed) console.error(`✗ ${f}\n`);
  for (const w of wrong) console.error(`✗ ${w}`);
  process.exit(1);
}
console.log(`Simo's world: ${RUNS.length} selftests and freshness checks pass, and the documents match what was built. ✓`);
