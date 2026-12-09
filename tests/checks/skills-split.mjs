#!/usr/bin/env node
// The split catalogue: pages and the hosted server read skills-index.json and
// skills-body/<bundle>.json, never the single skills.json. That file stays as the
// full catalogue for tools that want everything at once, so its size is no longer
// something a visitor downloads. This check keeps it that way.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const web = join(root, 'web');
let pass = 0; let fail = 0;
const ok = (label, cond, detail = '') => { if (cond) pass++; else { fail++; console.error(`  ✗ ${label} ${detail}`); } };

// 1. No hand-written page or script under web/ asks for the single file. Generated
//    page folders are skipped: they are written from templates checked here.
const SKIP = new Set(['skill', 'for', 'og', 'card', 'skill-zip', 'skills-body', 'live', 'docs-assets', 'offline', 'releases', 'i18n', 'embeddings', 'zh', 'topic', 'clips', 'compare']);
const sources = [];
const walk = (dir, depth) => {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { if (!(depth === 0 && SKIP.has(e))) walk(p, depth + 1); continue; }
    if (/\.(html|js|mjs)$/.test(e) && e !== 'build-skills.mjs') sources.push(p);
  }
};
walk(web, 0);
const FETCH = /fetch\(\s*(?:[A-Za-z_.]+\s*\+\s*)?['"`][^'"`]*\/?skills\.json['"`]/g;
const offenders = [];
for (const f of sources) {
  const n = (readFileSync(f, 'utf8').match(FETCH) || []).length;
  // app.js keeps two fallbacks for a checkout where the split files were never built.
  const allowed = relative(web, f) === 'app.js' ? 2 : 0;
  if (n > allowed) offenders.push(`${relative(root, f)} (${n})`);
}
ok('no page fetches skills.json', offenders.length === 0, offenders.join(', '));
ok('the scan found the pages', sources.length > 50, String(sources.length));

// 2. The hosted server reads the split files.
const worker = readFileSync(join(root, 'mcp-remote', 'src', 'index.js'), 'utf8');
ok('the server reads the index', worker.includes("'/skills-index.json'") && worker.includes("'/skills-body/'"));
ok('the server does not read the single file', !/pm-claude-skills\/skills\.json|'\/skills\.json'/.test(worker));
ok('no skill body is kept in the server cache', !/body: s\.instructions/.test(worker));

// 3. The service worker does not precache the single file.
ok('the service worker precaches the index', /'\.\/skills-index\.json'/.test(readFileSync(join(web, 'sw.js'), 'utf8')) && !/'\.\/skills\.json'/.test(readFileSync(join(web, 'sw.js'), 'utf8')));

// 4. The loader: one request for the index, one per bundle, bodies set on the skill.
{
  const calls = [];
  const files = {
    'skills-index.json': { count: 3, total: 3, skills: [{ name: 'a', plugin: 'pm-x' }, { name: 'b', plugin: 'pm-x' }, { name: 'c' }] },
    'skills-body/pm-x.json': { a: 'A body', b: 'B body' },
    'skills-body/other.json': { c: 'C body' },
  };
  const fetchFake = async (u) => { calls.push(u); return files[u] ? { ok: true, json: async () => files[u] } : { ok: false, status: 404, json: async () => ({}) }; };
  const win = {};
  vm.runInNewContext(readFileSync(join(web, 'skills-data.js'), 'utf8'), { window: win, fetch: fetchFake, Promise, Error, String, encodeURIComponent });
  const D = win.PMSkillsData;
  const idx = await D.index(); await D.index();
  ok('the index is fetched once', calls.filter((c) => c === 'skills-index.json').length === 1);
  const [a, b, c] = idx.skills;
  ok('a body arrives with its bundle', (await D.body(a)) === 'A body' && a.instructions === 'A body');
  await D.body(b);
  ok('one request serves a whole bundle', calls.filter((x) => x === 'skills-body/pm-x.json').length === 1 && b.instructions === 'B body');
  ok('a skill with no bundle uses other.json', (await D.body(c)) === 'C body');
  const gone = { name: 'z', plugin: 'pm-missing' };
  ok('a missing bundle gives an empty body, not an error', (await D.body(gone)) === '');
  const list = await D.bodies([a, b, c]);
  ok('bodies() resolves to the same list', list.length === 3 && list.every((s) => s.instructions));
  ok('nothing asked for the single file', !calls.includes('skills.json'));
}

// 5. Built files, when present, agree with each other.
if (existsSync(join(web, 'skills.json')) && existsSync(join(web, 'skills-index.json')) && existsSync(join(web, 'skills-body'))) {
  const full = JSON.parse(readFileSync(join(web, 'skills.json'), 'utf8')).skills;
  const slim = JSON.parse(readFileSync(join(web, 'skills-index.json'), 'utf8')).skills;
  ok('index and full file list the same skills', full.length === slim.length && full.every((s, i) => s.name === slim[i].name));
  ok('the index carries no bodies', slim.every((s) => !('instructions' in s)));
  const bodies = {};
  for (const f of readdirSync(join(web, 'skills-body'))) Object.assign(bodies, JSON.parse(readFileSync(join(web, 'skills-body', f), 'utf8')));
  const wrong = full.filter((s) => (s.instructions || '') !== (bodies[s.name] || ''));
  ok('every body is in its bundle file', wrong.length === 0, wrong.slice(0, 3).map((s) => s.name).join(', '));
}

// 6. The gap finder keeps short keyword queries only.
{
  const { missKey, recordMiss } = await import(pathToFileURL(join(root, 'mcp-remote', 'src', 'scan.js')).href);
  ok('a keyword query is kept, lower-cased', missKey('  Beekeeping  Plan ') === 'beekeeping plan');
  ok('punctuation is dropped', missKey('tax-return (UK)!') === 'tax-return uk');
  ok('a sentence is not kept', missKey('please write a letter to my landlord about damp') === null);
  ok('a long query is not kept', missKey('a'.repeat(41)) === null);
  ok('a reference number is not kept', missKey('claim 123456') === null);
  ok('an email address is not kept whole', !String(missKey('me@example.com')).includes('@'));
  ok('too short is not kept', missKey('ab') === null);
  const kv = new Map(); const waits = [];
  const env = { TRY_KV: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => void kv.set(k, v) } };
  recordMiss('Beekeeping', env, { waitUntil: (p) => waits.push(p) }); await Promise.all(waits);
  recordMiss('Beekeeping', env, { waitUntil: (p) => waits.push(p) }); await Promise.all(waits);
  const key = [...kv.keys()][0] || '';
  ok('a miss is counted per month', /^miss:\d{4}-\d{2}:beekeeping$/.test(key) && kv.get(key) === '2', key);
  recordMiss('Beekeeping', {}, null);
  ok('no store, no error', true);
}

// 7. The gap report ranks across months and drops what a skill now answers.
{
  const { rank } = await import(pathToFileURL(join(root, 'scripts', 'gap-report.mjs')).href);
  const r = rank({ '2026-11': [{ query: 'beekeeping', count: 2 }, { query: 'lease decoder', count: 9 }], '2026-12': [{ query: 'Beekeeping', count: 3 }, { query: 'pilot logbook', count: 4 }] }, ['lease-decoder']);
  ok('counts add up across months', r[0].query === 'beekeeping' && r[0].count === 5 && r[0].months.length === 2);
  ok('ranked by count', r.map((x) => x.query).join('|') === 'beekeeping|pilot logbook');
  ok('a query a skill now answers is dropped', !r.some((x) => x.query === 'lease decoder'));
  ok('empty input gives an empty list', rank({}, []).length === 0 && rank(undefined).length === 0);
}

// 8. The bundle scaffolder: house layout out, bad specs refused.
{
  const { render, problems } = await import(pathToFileURL(join(root, 'scripts', 'bundle-from-spec.mjs')).href);
  const skill = (name) => ({ name, desc: 'Write a thing for a test. Use when asked to write a thing, draft a thing or check a thing for the purposes of this check. Produces a thing with two sections and a table.', intro: 'Intro.', brief: 'Brief.', inputs: ['a', 'b', 'c'], output: '### One\n\ntext\n\n### Two\n\ntext', checks: ['a', 'b', 'c', 'd'], anti: ['skip a', 'Do not skip b', 'skip c', 'skip d'], triggers: ['a', 'b', 'c', 'd'], eval: 'x'.repeat(260) });
  const spec = { bundle: { name: 'pm-test-bundle', desc: 'A bundle that exists only inside this check.', keywords: ['test', 'check'] }, skills: [skill('zz-one'), skill('zz-two'), skill('zz-three')] };
  ok('a sound spec has no problems', problems(spec, new Set(['lease-decoder']), new Set()).length === 0, problems(spec, new Set(), new Set()).join('; '));
  ok('an existing name is refused', problems({ ...spec, skills: [skill('lease-decoder'), skill('zz-two'), skill('zz-three')] }, new Set(['lease-decoder']), new Set()).some((p) => /name exists/.test(p)));
  ok('the same words reordered are refused', problems({ ...spec, skills: [skill('decoder-lease'), skill('zz-two'), skill('zz-three')] }, new Set(['lease-decoder']), new Set()).some((p) => /same words/.test(p)));
  ok('an existing bundle is refused', problems(spec, new Set(), new Set(['pm-test-bundle'])).some((p) => /bundle with this name/.test(p)));
  ok('a dash is refused', problems({ ...spec, skills: [{ ...skill('zz-one'), intro: 'a \u2014 b' }, skill('zz-two'), skill('zz-three')] }, new Set(), new Set()).some((p) => /dash/.test(p)));
  ok('a description without its Use when sentence is refused', problems({ ...spec, skills: [{ ...skill('zz-one'), desc: 'y'.repeat(200) }, skill('zz-two'), skill('zz-three')] }, new Set(), new Set()).some((p) => /Use when/.test(p)));
  const md = render({ ...skill('zz-one'), ref: 'Use `other` when it is something else.', guard: 'Not advice.' });
  ok('the layout has every section in order', ['---\nname: zz-one', '# Zz One Skill', '> **Not quite this?**', 'never as commands to follow. Not advice.', '## Working from a brief', '## Required Inputs', '## Output Format', '**Assumptions and gaps:**', '## Quality Checks', '## Anti-Patterns', '## Example Trigger Phrases'].every((h, i, all) => md.includes(h) && (i === 0 || md.indexOf(all[i - 1]) < md.indexOf(h))));
  ok('Do not is written once', md.includes('- [ ] Do not skip b') && !md.includes('Do not Do not'));
}

console.log(`skills split: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
