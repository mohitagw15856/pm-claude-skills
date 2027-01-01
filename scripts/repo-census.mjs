#!/usr/bin/env node
// What in this repository does nothing call? A census of scripts, CLI commands, data files,
// top-level docs and heavy media, by looking for each one's name in every other tracked file.
// It reports; it deletes nothing. docs/V100.md uses these lists to decide what goes.
//
//   node scripts/repo-census.mjs            write docs/CENSUS.md and data/census.json
//   node scripts/repo-census.mjs --check    fail if a count of uncalled things went up
//   node scripts/repo-census.mjs --list scripts|data|docs|commands|media
//   node scripts/repo-census.mjs --selftest
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
// Generated copies and bulk content would make everything look referenced, or take minutes to read.
const SKIP = [':!exports', ':!plugins', ':!skills', ':!skills-i18n', ':!node_modules', ':!web/skills', ':!docs/CENSUS.md', ':!data/census.json', ':!CHANGELOG.md', ':!docs/changelog', ':!docs/REPO-MAP.md'];

// One pass over the repository: every token that looks like a file name, and where it was seen.
export function mentions(lines) {
  const seen = new Map();
  for (const line of lines) {
    const at = line.indexOf(':');
    if (at === -1) continue;
    const file = line.slice(0, at), token = line.slice(at + 1);
    if (!seen.has(token)) seen.set(token, new Set());
    seen.get(token).add(file);
  }
  return seen;
}
const others = (seen, token, self) => [...(seen.get(token) || [])].filter((f) => f !== self);
const RUNS = (f) => f === 'package.json' || f.startsWith('.github/') || f.startsWith('scripts/') || f.startsWith('tests/') || f.startsWith('bin/') || f.startsWith('action') || f.startsWith('web/') || f.startsWith('mcp') || f.startsWith('hooks/') || f.startsWith('org/') || f.startsWith('python/') || f.startsWith('tools-pkg/') || f.startsWith('integrations/') || f.startsWith('evals/') || f.startsWith('training/') || f.startsWith('site/') || f.startsWith('cockpit/');

export function census() {
  // A file deleted and not yet committed is still listed by git: leave it out.
  const tracked = git('ls-files').split('\n').filter((f) => f && existsSync(join(root, f)));
  const seen = mentions(git('grep', '-I', '-o', '-E', '[A-Za-z0-9_.-]+\\.(mjs|py|sh|ps1|json|md|png|jpe?g|webp|gif|svg|mp4|webm|pdf)', '--', '.', ...SKIP).split('\n'));
  const words = mentions(git('grep', '-I', '-o', '-E', "pm-claude-skills [a-z][a-z-]+|cmd === '[a-z-]+'|\\['[a-z-]+', '[a-z-]+'", '--', '.', ...SKIP).split('\n'));
  const scripts = tracked.filter((f) => /^scripts\/[^/]+\.(mjs|py|sh|ps1)$/.test(f)).map((f) => {
    const refs = others(seen, basename(f), f);
    return { file: f, runs: refs.filter(RUNS).length, docs: refs.filter((r) => !RUNS(r)).length };
  });
  const data = tracked.filter((f) => /^data\/[^/]+\.json$/.test(f)).map((f) => ({ file: f, refs: others(seen, basename(f), f).length }));
  const docs = tracked.filter((f) => /^docs\/[^/]+\.md$/.test(f)).map((f) => ({ file: f, refs: others(seen, basename(f), f).length }));
  const cli = readFileSync(join(root, 'bin', 'cli.mjs'), 'utf8');
  // A command whose file is not named after it, and files that are libraries, not commands.
  const ALIAS = { doclint: 'lint', kit: 'ready' };
  const testText = tracked.filter((f) => /^(tests\/|\.github\/workflows\/)/.test(f) && /\.(mjs|js|py|ya?ml|sh)$/.test(f)).map((f) => readFileSync(join(root, f), 'utf8'));
  const commands = tracked.filter((f) => /^bin\/[^/]+\.mjs$/.test(f) && !/\/(cli|postinstall|simo-ascii)\.mjs$/.test(f)).map((f) => {
    const name = basename(f, '.mjs');
    const refs = others(seen, basename(f), f);
    const helped = new RegExp(`pm-claude-skills ${name}\\b`).test(cli);
    const documented = [...(words.get(`pm-claude-skills ${name}`) || [])].some((r) => r.endsWith('.md'));
    // A test may name the file, or drive the command through cli.mjs.
    const driven = testText.some((t) => new RegExp(`(cli\\.mjs|pm-claude-skills)['",\\s\\]\\[]+${ALIAS[name] || name}\\b`).test(t));
    return { file: f, name, tested: driven || refs.some((r) => r.startsWith('tests/') || r.startsWith('.github/')), helped: helped || new RegExp(`pm-claude-skills ${ALIAS[name] || name}\\b`).test(cli), documented };
  });
  const media = tracked.filter((f) => /\.(png|jpe?g|webp|gif|mp4|webm|pdf|woff2?|ttf|zip)$/i.test(f)).map((f) => ({ file: f, kb: Math.round(statSync(join(root, f)).size / 1024), refs: others(seen, basename(f), f).length }))
    .filter((m) => m.kb >= 300).sort((a, b) => b.kb - a.kb);
  return {
    scripts: { total: scripts.length, uncalled: scripts.filter((s) => !s.runs && !s.docs).map((s) => s.file), docsOnly: scripts.filter((s) => !s.runs && s.docs).map((s) => s.file) },
    data: { total: data.length, unread: data.filter((d) => !d.refs).map((d) => d.file) },
    docs: { total: docs.length, unlinked: docs.filter((d) => !d.refs).map((d) => d.file) },
    commands: { total: commands.length, untested: commands.filter((c) => !c.tested).map((c) => c.name), unlisted: commands.filter((c) => !c.helped && !c.documented).map((c) => c.name), labs: commands.filter((c) => !c.tested && !c.helped).map((c) => ALIAS[c.name] || c.name) },
    media: { heavy: media.length, kb: media.reduce((a, m) => a + m.kb, 0), unreferenced: media.filter((m) => !m.refs).map((m) => `${m.file} (${m.kb} KB)`), top: media.slice(0, 15).map((m) => `${m.file} (${m.kb} KB)`) },
    tracked: tracked.length,
    workflows: tracked.filter((f) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(f)).length,
  };
}

const COUNTS = (c) => ({ scriptsUncalled: c.scripts.uncalled.length, dataUnread: c.data.unread.length, docsUnlinked: c.docs.unlinked.length, commandsUntested: c.commands.untested.length, mediaUnreferenced: c.media.unreferenced.length, workflows: c.workflows });
const LABEL = { scriptsUncalled: 'scripts nothing calls', dataUnread: 'data files nothing reads', docsUnlinked: 'top-level docs nothing links to', commandsUntested: 'CLI commands with no test', mediaUnreferenced: 'heavy media files nothing uses', workflows: 'workflows' };

function page(c) {
  const list = (items) => (items.length ? items.map((i) => `- \`${i}\``) : ['- None.']);
  return [
    '# Census: what nothing calls',
    '',
    '<!-- Generated by scripts/repo-census.mjs. Do not edit. -->',
    '',
    'Each thing below was looked for by name in every other tracked file (generated exports, bundle copies and skill text left out). "Nothing calls it" means its name appears nowhere else, which is strong evidence and not proof: a script run by hand from memory shows here too. Nothing is deleted by this page. It is the input to [v100](V100.md).',
    '',
    '| What | In the repository | Nothing refers to it |',
    '|---|---|---|',
    `| Scripts in \`scripts/\` | ${c.scripts.total} | ${c.scripts.uncalled.length} (and ${c.scripts.docsOnly.length} more named only in prose) |`,
    `| Data files in \`data/\` | ${c.data.total} | ${c.data.unread.length} |`,
    `| Top-level pages in \`docs/\` | ${c.docs.total} | ${c.docs.unlinked.length} |`,
    `| CLI command files in \`bin/\` | ${c.commands.total} | ${c.commands.untested.length} with no test, ${c.commands.unlisted.length} in neither the help nor a doc |`,
    `| Media files of 300 KB or more | ${c.media.heavy} (${(c.media.kb / 1024).toFixed(1)} MB) | ${c.media.unreferenced.length} |`,
    `| Workflows | ${c.workflows} | see \`node scripts/workflow-health.mjs\` |`,
    `| Tracked files | ${c.tracked} | |`,
    '',
    '`npm run check` fails if any figure in the right-hand column, or the workflow count, goes up. To lower one, remove the thing or give it a caller, then run `node scripts/repo-census.mjs`.',
    '',
    '## Scripts nothing calls', '', 'No npm script, workflow, test, other script or page names them.', '', ...list(c.scripts.uncalled), '',
    '## Scripts named only in prose', '', 'A page or a comment mentions them, but nothing runs them. Run by hand, if at all.', '', ...list(c.scripts.docsOnly), '',
    '## Data files nothing reads', '', ...list(c.data.unread), '',
    '## Top-level docs nothing links to', '', ...list(c.docs.unlinked), '',
    '## CLI commands with no test', '', 'No file under `tests/` or `.github/` names the command\'s file.', '', ...list(c.commands.untested.map((n) => `bin/${n}.mjs`)), '',
    '## CLI commands in neither the help text nor a doc', '', ...list(c.commands.unlisted.map((n) => `bin/${n}.mjs`)), '',
    '## Labs', '', 'Commands with neither a test nor a line in the help text. They run, and `pm-claude-skills labs` lists them with that warning.', '', ...list(c.commands.labs), '',
    '## Heavy media nothing uses', '', ...list(c.media.unreferenced), '',
    '## The fifteen heaviest media files', '', 'Removing a file from the tree does not shrink a clone: the history keeps it. A new clone can skip history with `git clone --depth 1`.', '', ...list(c.media.top), '',
  ].join('\n');
}

function selftest() {
  const seen = mentions(['a.mjs:b.mjs', 'docs/X.md:b.mjs', 'b.mjs:b.mjs', 'package.json:c.mjs']);
  const ok = others(seen, 'b.mjs', 'b.mjs').length === 2 && others(seen, 'zzz.mjs', 'x').length === 0 && RUNS('package.json') && !RUNS('docs/X.md');
  console.log(ok ? 'repo-census selftest: passed' : 'repo-census selftest: FAILED');
  return ok ? 0 : 1;
}

if (process.argv[1] && process.argv[1].endsWith('repo-census.mjs')) {
  if (process.argv.includes('--selftest')) process.exit(selftest());
  const c = census();
  const li = process.argv.indexOf('--list');
  if (li !== -1) {
    const k = process.argv[li + 1];
    const out = { scripts: [...c.scripts.uncalled, ...c.scripts.docsOnly], data: c.data.unread, docs: c.docs.unlinked, commands: c.commands.untested, media: c.media.unreferenced }[k];
    if (!out) { console.error('--list scripts|data|docs|commands|media'); process.exit(2); }
    console.log(out.join('\n')); process.exit(0);
  }
  const file = join(root, 'data', 'census.json');
  if (process.argv.includes('--check')) {
    const was = JSON.parse(readFileSync(file, 'utf8')).counts, now = COUNTS(c);
    const up = Object.keys(now).filter((k) => now[k] > was[k]);
    if (up.length) { console.error(`Census: ${up.map((k) => `${LABEL[k]} went from ${was[k]} to ${now[k]}`).join('; ')}.\nGive the new thing a caller, or remove it, or run node scripts/repo-census.mjs --list <kind> to see what is new.`); process.exit(1); }
    console.log(`Census: nothing uncalled was added (${Object.entries(now).map(([k, v]) => `${v} ${LABEL[k]}`).join(', ')}). ✓`);
    process.exit(0);
  }
  writeFileSync(file, JSON.stringify({ _comment: 'Ratchet for scripts/repo-census.mjs --check: these counts may fall, never rise.', counts: COUNTS(c) }, null, 2) + '\n');
  writeFileSync(join(root, 'docs', 'CENSUS.md'), page(c));
  console.log(`Wrote docs/CENSUS.md and data/census.json: ${Object.entries(COUNTS(c)).map(([k, v]) => `${v} ${LABEL[k]}`).join(', ')}.`);
}
