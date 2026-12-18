#!/usr/bin/env node
// Sponsor and growth tooling: the text row and click-counted links, the Worker's redirect
// (never an open redirect), price tables, the compatible provider, clips, topic pages,
// tester reports, the usage summary, the release plan and the report's printable page.
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = (p) => import(pathToFileURL(join(root, p)).href);
let pass = 0; let fail = 0;
const ok = (label, cond, detail = '') => { if (cond) pass++; else { fail++; console.error(`  ✗ ${label} ${detail}`); } };
const throws = (fn) => { try { fn(); return false; } catch { return true; } };

// Sponsor block
const sb = await load('scripts/build-sponsor-block.mjs');
const main = (name, extra = {}) => ({ name, placement: 'readme-banner', since: '2026-11-25', banner: { href: `https://${name}.example/?a=1&b=2`, light: 'assets/sponsors/focusee-light.png', dark: 'assets/sponsors/focusee-dark.png', alt: name, width: 830 }, ...extra });
const text = (name, extra = {}) => ({ name, placement: 'readme-text', url: `https://${name}.example/`, text: 'search results as an API', since: '2026-12-01', ...extra });
const withText = sb.render([main('alpha')], { text: [text('Beta Co')] });
ok('the text row sits between the logos and the open-places line', /<\/p>\n<p align="center"><sub>Also supported by: <a href="https:\/\/Beta%20Co\.example\/">Beta Co<\/a>, search results as an API<\/sub><\/p>\n<p align="center"><sub>Main sponsors:/.test(withText), withText);
ok('no text sponsors, no text row', !sb.render([main('alpha')]).includes('Also supported by'));
ok('adding and removing a text row replaces the whole block', (() => { const a = sb.render([main('alpha')]); const doc = `# T\n\n${a}\n\n> intro\n`; const b = sb.apply(doc, withText); return b.includes('Also supported by') && sb.apply(b, a) === doc; })());
ok('a text row over 20 words is refused', sb.validateText(text('x', { text: Array(21).fill('word').join(' ') })).length === 1 && sb.validateText(text('x')).length === 0);
ok('a text sponsor needs an https address', sb.validateText(text('x', { url: 'http://x.example' })).length === 1);
ok('hostile text cannot break out of the row', !sb.textRow([text('x', { name: '<img src=x>', text: '"><script>', url: 'https://x.example/"><b>' })]).match(/<img|<script|"><b>/));
ok('a tracked sponsor is linked through the counter', sb.render([main('Alpha One', { track: true })]).includes(`href="${sb.GO_BASE}alpha-one"`) && sb.render([main('alpha')]).includes('href="https://alpha.example/?a=1&b=2"'));
const mod = sb.linksModule([main('Alpha One'), text('Beta Co'), { name: 'site only', placement: 'site', url: 'https://s.example' }]);
ok('the redirect list holds main and text sponsors only', mod.includes('"alpha-one": "https://Alpha One.example/?a=1&b=2"') && mod.includes('"beta-co"') && !mod.includes('site-only'));
const prices = sb.priceTable([{ name: 'Main sponsor', term: 'one month', price: '$250' }, { name: 'Text row', term: 'one month' }]);
ok('the price table shows a set price and says on request otherwise', prices.includes('| Main sponsor | one month | $250 |') && prices.includes('| Text row | one month | on request |'));
ok('prices are written between their markers and nowhere else', sb.replacePrices(`a\n${sb.PRICE_START}\nold\n${sb.PRICE_END}\nb`, 'NEW') === `a\n${sb.PRICE_START}\nNEW\n${sb.PRICE_END}\nb` && sb.replacePrices('no markers', 'NEW') === 'no markers');
ok('the release line names every sponsor, or is empty', sb.releaseLine([main('alpha'), text('Beta Co')]).startsWith('This release is supported by [alpha](') && sb.releaseLine([]) === '');
ok('the committed redirect list matches sponsors.json', readFileSync(join(root, 'mcp-remote/src/sponsor-links.js'), 'utf8') === sb.linksModule(JSON.parse(readFileSync(join(root, 'sponsors.json'), 'utf8')).sponsors));

// Worker: redirect and counts
const scan = await load('mcp-remote/src/scan.js');
const store = new Map(); const pending = [];
const env = { TRY_KV: { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); }, list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }) } };
const ctx = { waitUntil: (p) => pending.push(p) };
const links = { alpha: 'https://alpha.example/?a=1' };
const go = scan.handleGo('alpha', env, links, ctx); await Promise.all(pending);
scan.handleGo('alpha', env, links, ctx); await Promise.all(pending);
scan.handleGo('alpha', env, links, ctx, false); await Promise.all(pending);
ok('a known sponsor is redirected to its own address', go.status === 302 && go.headers.get('location') === 'https://alpha.example/?a=1');
ok('an unknown id, an address or an inherited name is not redirected', [scan.handleGo('https://evil.example', env, links, ctx), scan.handleGo('constructor', env, links, ctx), scan.handleGo('', env, links, ctx)].every((r) => r.status === 404 && !r.headers.get('location')));
const stats = await scan.handleSponsorStats(env, (o) => o);
ok('clicks are counted by month, and an uncounted request adds nothing', Object.values(stats.months)[0].alpha === 2, JSON.stringify(stats.months));
ok('the redirect still works with no counter configured', scan.handleGo('alpha', {}, links, ctx).status === 302);
const broken = { TRY_KV: { get: async () => { throw new Error('down'); }, put: async () => {} } };
ok('a failing counter does not break the link', await (async () => { const p = []; const r = scan.handleGo('alpha', broken, links, { waitUntil: (x) => p.push(x) }); await Promise.all(p); return r.status === 302; })());

// Compatible provider
const prov = await load('bin/lib/providers.mjs');
ok('the compatible provider refuses anything but https', throws(() => prov.compatBase('http://x.example/v1')) && throws(() => prov.compatBase('nope')) && throws(() => prov.compatBase('')) && prov.compatBase('https://x.example/v1/') === 'https://x.example/v1');

// Clips and topic pages
const clips = await load('scripts/build-demo-clips.mjs');
const sample = clips.clipData('demo', '# Demo Skill\n\n## Output Format\n\n```\n## Not a new section\n```\n### One thing\n### Two things\n### Three things\n\n## Example Trigger Phrases\n\n- "Do [this] for me"\n- "Just do it"\n');
ok('a clip takes its request and sections from the skill text', sample.request === 'Just do it' && sample.parts.join('|') === 'Not a new section|One thing|Two things|Three things', JSON.stringify(sample));
const svg = clips.clipSvg(sample);
ok('a clip has a title, a description and honours reduced motion', svg.includes('<title id="t">') && svg.includes('not a recorded model run') && svg.includes('prefers-reduced-motion'));
ok('every listed clip has at least three sections', clips.CLIPS.every((n) => clips.clipData(n, readFileSync(join(root, 'skills', n, 'SKILL.md'), 'utf8')).parts.length >= 3));
for (const s of ['scripts/build-demo-clips.mjs', 'scripts/build-topic-pages.mjs']) {
  const r = spawnSync(process.execPath, [join(root, s), '--check'], { encoding: 'utf8' });
  ok(`${s} --check passes`, r.status === 0, r.stderr.trim());
}

// Tester reports
const tr = await load('scripts/add-tested-report.mjs');
const ctxr = { agents: [{ id: 'muse' }], hasSkill: (s) => s === 'action-receipt', existing: [] };
const good = { agent_id: 'muse', skill: 'action-receipt', route: 'paste', result: 'Asked before every send for a week.', issue: 'https://github.com/mohitagw15856/pm-claude-skills/issues/600', date: '2026-12-07' };
ok('a complete report is accepted', tr.problems(good, ctxr).length === 0, tr.problems(good, ctxr).join('; '));
ok('a report without a real issue link, agent or skill is refused', tr.problems({ ...good, issue: 'https://example.com/issues/1' }, ctxr).length === 1 && tr.problems({ ...good, agent_id: 'x' }, ctxr).length === 1 && tr.problems({ ...good, skill: '../etc' }, ctxr).length === 1);
ok('the same report is not recorded twice', tr.problems(good, { ...ctxr, existing: [good] }).length === 1);

// Usage summary
const us = await load('scripts/usage-summary.mjs');
const sum = us.summarise({ total: 10, skills: [{ skill: 'b-skill', count: 2 }, { skill: 'a-skill', count: 6 }, { skill: '<script>', count: 9 }, { skill: 'zero', count: 0 }] });
ok('usage is sorted, shared and limited to well-formed names', sum.skills.map((s) => s.skill).join() === 'a-skill,b-skill' && sum.skills[0].share === 60 && sum.total === 10);
ok('an empty or missing response gives an empty summary', us.summarise(null).skills.length === 0 && us.summarise({}).total === 0);

// Release plan
const rc = await load('scripts/release-create.mjs');
const ready = { version: '86.1.0', branch: 'main', dirty: false, behind: 0, tagExists: false, notes: true };
ok('a clean main with notes is ready to release', rc.preflight(ready).every(([, good2]) => good2));
ok('a used tag, a dirty tree or missing notes each stop the release', [{ tagExists: true }, { dirty: true }, { notes: false }, { branch: 'feat/x' }, { behind: 2 }].every((o) => rc.preflight({ ...ready, ...o }).filter(([, g]) => !g).length === 1));
ok('the bundle is attached before the release is published', (() => { const p = rc.plan('v86.1.0', 'T', false); return p.findIndex((s) => s.includes('release-assets.yml')) < p.findIndex((s) => s.includes('--draft=false')) && p[1].includes('--draft'); })());

// Printable report
const sr = await load('scripts/sponsor-report.mjs');
const page = sr.toHtml('# Report <b>\n\n| Page | Views |\n|---|---:|\n| `/a\\|b` | 3 |\n\nA line.');
ok('the report page escapes its content and keeps the table', page.includes('<h1>Report &lt;b&gt;</h1>') && page.includes('<td><code>/a|b</code></td><td>3</td>') && page.includes('<p>A line.</p>'), page.slice(-400));

console.log(`growth: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
