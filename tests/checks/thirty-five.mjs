#!/usr/bin/env node
// The thirty-five of v98.2.0 (docs/THIRTY-FIVE.md): the try-it kit and its adapters, the upkeep
// scripts, and the pages that describe them. Every new script passes its own tests, every
// generated page is current, and the claims the pages make about the repository still hold.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [
  ['bin/kit.mjs', '--selftest'],
  ['scripts/build-materials.mjs', '--selftest'], ['scripts/build-materials.mjs', '--check'],
  ['scripts/repo-census.mjs', '--selftest'], ['scripts/repo-census.mjs', '--check'],
  ['scripts/pin-actions.mjs', '--selftest'], ['scripts/pin-actions.mjs'],
  ['scripts/bump-version.mjs', '--selftest'], ['scripts/bump-version.mjs', '--show'],
  ['scripts/page-views.mjs', '--selftest'], ['scripts/page-views.mjs', '--check'],
  ['scripts/build-idea-ledger.mjs', '--selftest'], ['scripts/build-idea-ledger.mjs', '--check'],
  ['scripts/check-agent-skills-spec.mjs', '--selftest'], ['scripts/check-agent-skills-spec.mjs', '--check'],
  ['scripts/check-registry.mjs'],
];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, script), ...args], { cwd: root, stdio: 'pipe', timeout: 240000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stdout || '').trim().split('\n').slice(-6).join('\n')}\n${String(e.stderr || e.message).trim().split('\n').slice(-6).join('\n')}`); }
}
const wrong = [];
const expect = (what, ok) => { if (!ok) wrong.push(what); };
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
const json = (...p) => JSON.parse(read(...p));
const live = (n) => existsSync(join(root, 'skills', n, 'SKILL.md')) && !/^deprecated:\s*true/m.test(read('skills', n, 'SKILL.md'));

// The command-line tool: the help, the dispatcher and the kit agree; the labs list is the census's.
const kit = await import(pathToFileURL(join(root, 'bin', 'kit.mjs')).href);
const cli = read('bin', 'cli.mjs');
for (const c of kit.COMMANDS) expect(`bin/cli.mjs does not dispatch "${c}"`, cli.includes(`'${c}'`));
const help = execFileSync(process.execPath, [join(root, 'bin', 'cli.mjs'), 'help'], { cwd: root, encoding: 'utf8' });
const inHelp = (c) => new RegExp('pm-claude-skills ' + c + '(?![\\w-])').test(help);
for (const c of kit.COMMANDS) expect(`help does not list "${c}"`, inHelp(c));
const labsSection = (read('docs', 'CENSUS.md').split(/^## Labs$/m)[1] || '').split(/^## /m)[0];
const censusLabs = [...labsSection.matchAll(/^- `([^`]+)`/gm)].map((m) => m[1].replace(/\.mjs$/, ''));
expect(`LABS in bin/kit.mjs (${Object.keys(kit.LABS).sort()}) is not the census labs list (${censusLabs.sort()}): update bin/kit.mjs`, JSON.stringify(Object.keys(kit.LABS).sort()) === JSON.stringify([...censusLabs].sort()));

// Samples, materials and project packs name live skills and real files.
const samples = json('data', 'sample-inputs.json');
for (const i of samples.inputs) {
  expect(`sample input missing: examples/inputs/${i.file}`, existsSync(join(root, 'examples', 'inputs', i.file)));
  for (const s of i.skills) expect(`sample ${i.id} names a skill that is not live: ${s}`, live(s));
}
expect('a file in examples/inputs/ is not in data/sample-inputs.json', readdirSync(join(root, 'examples', 'inputs')).filter((f) => !f.startsWith('.')).every((f) => samples.inputs.some((i) => i.file === f)));
const packs = json('data', 'project-packs.json');
for (const p of packs.packs) for (const s of p.skills) expect(`project pack ${p.id} names a skill that is not live: ${s}`, live(s));
const pkgFiles = json('package.json').files;
for (const f of ['examples/inputs/', 'data/sample-inputs.json', 'data/materials.json', 'data/project-packs.json']) expect(`package.json files lacks ${f}: the command would break once installed`, pkgFiles.includes(f));

// The tldr page names only commands the tool has.
const tldr = read('docs', 'tldr', 'pm-claude-skills.md');
const tldrCmds = [...tldr.matchAll(/^`npx pm-claude-skills ([a-z][a-z-]*)/gm)].map((m) => m[1]);
expect('the tldr page has more than eight examples, or none', tldrCmds.length >= 1 && tldrCmds.length <= 8);
for (const c of tldrCmds) expect(`the tldr page names a command the help does not: ${c}`, inHelp(c));

// The translated READMEs: every relative link resolves and every command exists.
for (const f of readdirSync(root).filter((x) => /^README\.[\w-]+\.md$/.test(x))) {
  const t = read(f);
  for (const m of t.matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)) expect(`${f}: broken link ${m[1]}`, existsSync(join(root, decodeURIComponent(m[1]))));
  for (const m of t.matchAll(/npx pm-claude-skills ([a-z][\w-]*)/g)) expect(`${f}: unknown command ${m[1]}`, inHelp(m[1]) || cli.includes(`'${m[1]}'`));
}

// Honesty of the pages.
const page = read('docs', 'THIRTY-FIVE.md');
const rows = [...page.matchAll(/^\| (\d+) \| [^|]+ \| ([^|]+) \|/gm)];
expect('docs/THIRTY-FIVE.md does not have 35 numbered rows', rows.length === 35 && rows.every((r, i) => Number(r[1]) === i + 1));
const STATUS = ['Built', 'Built, not yet run', 'Partly built', 'Already in place', 'Waits'];
for (const r of rows) expect(`row ${r[1]} has an unknown status: ${r[2].trim()}`, STATUS.includes(r[2].trim()));
for (const s of STATUS) {
  const said = page.match(new RegExp(`^\\| \\*\\*${s}\\*\\* \\| [^|]+ \\| (\\d+) \\|`, 'm'));
  expect(`the count for "${s}" at the top of docs/THIRTY-FIVE.md is wrong`, said && Number(said[1]) === rows.filter((r) => r[2].trim() === s).length);
}
for (const m of page.matchAll(/\]\((?!https?:)([^)#\s]+)/g)) expect(`docs/THIRTY-FIVE.md: broken link ${m[1]}`, existsSync(join(root, 'docs', m[1])));
for (const f of readdirSync(join(root, 'examples', 'i18n')).filter((x) => x.endsWith('.md') && x !== 'README.md')) {
  expect(`examples/i18n/${f} does not say it is unreviewed`, /NOT reviewed by a native speaker/.test(read('examples', 'i18n', f)));
  const [skill, lang] = [f.split('.')[0], f.split('.')[1]];
  expect(`examples/i18n/${f} has no translated skill behind it`, existsSync(join(root, 'skills-i18n', lang, skill, 'SKILL.md')));
}
for (const f of readdirSync(join(root, 'examples', 'public')).filter((x) => x.endsWith('.md'))) {
  const t = read('examples', 'public', f);
  expect(`examples/public/${f} lacks its source, date or who wrote it`, /\*\*Source:\*\*.*https:\/\//.test(t) && /\*\*Who wrote the output:\*\*/.test(t) && /\*\*How to check it:\*\*/.test(t));
}
expect('docs/BOUNTY.md promises money', !/[£$€]\s?\d/.test(read('docs', 'BOUNTY.md')));
for (const [f, phrase] of [['integrations/jetbrains/README.md', 'Not yet loaded'], ['integrations/scoop/README.md', 'Not yet run on Windows'], ['integrations/sheets/docs-picker.gs', 'Untested'], ['docs/CLAUDE-PROJECTS.md', 'not yet loaded into a Project'], ['docs/TRY-IT.md', 'None has been run on a file exported from a real workspace']]) {
  expect(`${f} no longer says "${phrase}": if it has now been run, say where and update docs/THIRTY-FIVE.md`, read(...f.split('/')).includes(phrase));
}
expect('a workflow that was merged away is back', !['publish-modelscope-skills.yml', 'publish-modelscope-studio.yml', 'publish-modelscope-model.yml', 'skillbench-byo.yml', 'skillbench-cn.yml', 'mirror-site-cn.yml'].some((f) => existsSync(join(root, '.github', 'workflows', f))));

if (failed.length || wrong.length) {
  for (const f of failed) console.error(`FAILED: ${f}\n`);
  for (const w of wrong) console.error(`WRONG: ${w}`);
  process.exit(1);
}
console.log(`thirty-five: ${RUNS.length} runs and the page checks pass`);
