#!/usr/bin/env node
// One command for the five files a release has to change. Before this they were edited by
// hand, and twice the Python version was missed and PyPI stood still for a release.
//
//   node scripts/bump-version.mjs 98.2.0                 npm, tools, server.json, marketplace; Python minor + 1
//   node scripts/bump-version.mjs 98.2.0 --python 0.75.0 name the Python version yourself
//   node scripts/bump-version.mjs --show                 print what each file says now
//   node scripts/bump-version.mjs 98.2.0 --dry-run
//   node scripts/bump-version.mjs --selftest
// It changes version fields only. The changelog, release notes and generated files are still
// the release checklist's job (CLAUDE.md): run npm run regen afterwards.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SEMVER = /^\d+\.\d+\.\d+$/;
// Each entry: the file, how to read its version, and how to write a new one without
// reformatting the rest of the file (so no JSON.parse and re-stringify).
export const FILES = [
  { file: 'package.json', read: (s) => (s.match(/^  "version": "([^"]+)"/m) || [])[1], write: (s, v) => s.replace(/^(  "version": ")[^"]+"/m, `$1${v}"`) },
  { file: 'tools-pkg/package.json', read: (s) => (s.match(/^  "version": "([^"]+)"/m) || [])[1], write: (s, v) => s.replace(/^(  "version": ")[^"]+"/m, `$1${v}"`) },
  // server.json carries the version twice: the server's own and the npm package it points at.
  { file: 'server.json', read: (s) => { const all = [...s.matchAll(/"version": "([^"]+)"/g)].map((m) => m[1]); return new Set(all).size === 1 ? all[0] : all.join(' / '); }, write: (s, v) => s.replace(/("version": ")[^"]+"/g, `$1${v}"`) },
  // marketplace.json: only the first version is the library's; each plugin below has its own.
  { file: '.claude-plugin/marketplace.json', read: (s) => (s.match(/"version": "([^"]+)"/) || [])[1], write: (s, v) => s.replace(/("version": ")[^"]+"/, `$1${v}"`) },
];
export const PYTHON = { file: 'python/pyproject.toml', read: (s) => (s.match(/^version = "([^"]+)"/m) || [])[1], write: (s, v) => s.replace(/^(version = ")[^"]+"/m, `$1${v}"`) };
export const nextMinor = (v) => { const [a, b] = v.split('.').map(Number); return `${a}.${b + 1}.0`; };

function selftest() {
  const pkg = '{\n  "name": "x",\n  "version": "1.2.3",\n  "dependencies": { "y": { "version": "9.9.9" } }\n}\n';
  const server = '{ "version": "1.2.3", "packages": [ { "version": "1.2.3" } ] }';
  const market = '{ "version": "1.2.3", "plugins": [ { "version": "1.0.0" } ] }';
  const toml = '[project]\nname = "x"\nversion = "0.4.0"\nrequires = "version = 1"\n';
  const ok = FILES[0].write(pkg, '2.0.0').includes('"version": "2.0.0"') && FILES[0].write(pkg, '2.0.0').includes('"9.9.9"')
    && !FILES[2].write(server, '2.0.0').includes('1.2.3') && FILES[2].read(server) === '1.2.3'
    && FILES[3].write(market, '2.0.0') === '{ "version": "2.0.0", "plugins": [ { "version": "1.0.0" } ] }'
    && PYTHON.write(toml, '0.5.0').includes('\nversion = "0.5.0"\n') && PYTHON.write(toml, '0.5.0').includes('requires = "version = 1"') && PYTHON.read(toml) === '0.4.0'
    && nextMinor('0.74.0') === '0.75.0';
  console.log(ok ? 'bump-version selftest: passed' : 'bump-version selftest: FAILED');
  return ok ? 0 : 1;
}

const argv = process.argv.slice(2);
if (argv.includes('--selftest')) process.exit(selftest());
const text = (f) => readFileSync(join(root, f), 'utf8');
if (argv.includes('--show') || !argv.length) {
  for (const f of [...FILES, PYTHON]) console.log(`${f.file.padEnd(34)} ${f.read(text(f.file))}`);
  const set = new Set(FILES.map((f) => f.read(text(f.file))));
  if (set.size > 1) { console.error('The four library version files disagree.'); process.exit(1); }
  process.exit(0);
}
const version = argv.find((a) => SEMVER.test(a));
if (!version) { console.error('Usage: node scripts/bump-version.mjs <major.minor.patch> [--python <version>] [--dry-run]'); process.exit(2); }
const pi = argv.indexOf('--python');
const python = pi !== -1 ? argv[pi + 1] : nextMinor(PYTHON.read(text(PYTHON.file)));
if (!SEMVER.test(python || '')) { console.error('--python needs a version such as 0.75.0'); process.exit(2); }
const dry = argv.includes('--dry-run');
for (const [f, v] of [...FILES.map((f) => [f, version]), [PYTHON, python]]) {
  const before = text(f.file), was = f.read(before), after = f.write(before, v);
  // Read the result back: a pattern that matched nothing is the failure this script exists to stop.
  if (f.read(after) !== v) { console.error(`${f.file}: could not set the version (found "${was}"). Nothing more was written.`); process.exit(1); }
  if (!dry) writeFileSync(join(root, f.file), after);
  console.log(`${f.file.padEnd(34)} ${was} -> ${v}${dry ? '  (dry run)' : ''}`);
}
console.log('\nNext: cut the Unreleased section of CHANGELOG.md, write docs/RELEASE_NOTES.md and docs/WHATS-NEW.md, then npm run regen and npm run check.');
