#!/usr/bin/env node
// The widgets track (docs/widgets/, docs/WIDGETS-TWENTY.md): the check and the generator pass
// their own tests, every brief is honest about not having been run, no picture was made up,
// and the held-out phrasings still belong to the descriptions they were written against.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUNS = [['check-widgets.mjs', '--selftest'], ['check-widgets.mjs'], ['build-widgets.mjs', '--selftest'], ['build-widgets.mjs', '--check']];
const failed = [];
for (const [script, ...args] of RUNS) {
  try { execFileSync(process.execPath, [join(root, 'scripts', script), ...args], { cwd: root, stdio: 'pipe', timeout: 180000 }); }
  catch (e) { failed.push(`${script} ${args.join(' ')}\n${String(e.stdout || e.stderr || e.message).trim().split('\n').slice(-8).join('\n')}`); }
}
const wrong = [];
const expect = (what, ok) => { if (!ok) wrong.push(what); };
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
const json = (...p) => JSON.parse(read(...p));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
{
  const dir = join(root, 'docs', 'widgets');
  const files = walk(dir);
  const briefs = files.filter((f) => f.includes(`${join('widgets', 'briefs')}`) && f.endsWith('.md')).map((f) => readFileSync(f, 'utf8'));
  const tested = briefs.filter((b) => /^status: tested$/m.test(b));
  const pictures = files.filter((f) => /\.(png|jpe?g|gif|webp|svg|heic)$/i.test(f));
  expect('there are six core briefs', readdirSync(join(dir, 'briefs')).filter((f) => f.endsWith('.md')).length === 6);
  expect('no picture exists in the track unless a tested brief names it', pictures.every((p) => tested.some((b) => b.includes(p.split('/').pop()))));
  expect('no brief says how the widget looks', !briefs.some((b) => /\blooks (great|good|clean|beautiful)|\bscreenshot shows\b|\bas shown\b/i.test(b)));
  expect('the limits file links both help pages and carries the date', /support\.claude\.com\/en\/articles\/18999074/.test(read('docs', 'widgets', 'LIMITS.md')) && /18999073/.test(read('docs', 'widgets', 'LIMITS.md')) && /^Last checked: \d{4}-\d{2}-\d{2}$/m.test(read('docs', 'widgets', 'LIMITS.md')));

  // The three skills, and only three.
  const bundle = readdirSync(join(root, 'plugins', 'pm-widgets', 'skills')).sort();
  expect('the bundle holds exactly the three skills', bundle.join(',') === 'widget-brief,widget-fix,widget-review');
  expect('no other skill in the library is named for widgets', readdirSync(join(root, 'skills')).filter((n) => /widget/.test(n)).length === 3);
  expect('each skill links the limits file and builds nothing', bundle.every((n) => /docs\/widgets\/LIMITS\.md/.test(read('skills', n, 'SKILL.md'))) && /does not build the widget/.test(read('skills', 'widget-brief', 'SKILL.md')));

  // Held out: ten each, and the descriptions are the ones they were written against.
  const held = json('evals', 'routing', 'widgets-held-out.json');
  const sha = (s) => createHash('sha256').update(s).digest('hex');
  expect('thirty held-out requests, ten for each skill', held.cases.length === 30 && bundle.every((n) => held.cases.filter((c) => c.expected === n).length === 10));
  expect('no skill description changed since the held-out requests were written (if one must, write thirty new requests)', bundle.every((n) => sha((read('skills', n, 'SKILL.md').match(/^description: (.*)$/m) || [])[1] || '') === held.descriptions_sha256[n]));
  expect('the held-out page says who wrote the requests', /same assistant wrote the descriptions and the requests/.test(read('docs', 'widgets', 'HELD-OUT.md')));

  // Failures and the glance lines say what they are.
  const fails = json('data', 'widget-failures.json').failures;
  expect('no failure is marked as seen on a device', fails.every((f) => f.seen_on_device === false) && /seen on a device, 0 of/.test(read('docs', 'widgets', 'FAILURES.md')));
  expect('each failure gives one request, or says there is nothing to ask', fails.every((f) => f.ask && f.meaning && f.on_phone && ['help page', 'reasoning'].includes(f.source)));
  const lts = json('data', 'lts.json').skills.map((s) => s.name).sort();
  const glance = json('data', 'glance.json').glance;
  expect('there is a glance line for each long-term-support skill and no other', Object.keys(glance).sort().join() === lts.join() && Object.values(glance).every((g) => g.length <= 100));

  // The ledger, the README and the contributing rule.
  const ledger = read('docs', 'WIDGETS-TWENTY.md');
  expect('the ledger has twenty rows', [...ledger.matchAll(/^\| (\d+) \| /gm)].map((m) => +m[1]).join() === Array.from({ length: 20 }, (_, i) => i + 1).join());
  expect('the ledger says nothing was run on a phone when it was written', /Nothing here was run on a phone/.test(ledger));
  expect('the ledger counts the tested briefs as the briefs do', tested.length === 0 || /has been run once on an iPhone|have been run on/.test(ledger));
  expect('a tested brief says what was and was not checked', tested.every((b) => /## Seen on the phone/.test(b) && /Not checked yet:/.test(b)));
  const readme = read('README.md');
  const block = (readme.match(/<!-- WIDGETS:START -->([\s\S]*?)<!-- WIDGETS:END -->/) || [, ''])[1];
  expect('the README has the widgets section, the true count of briefs and a link to the limits', /## .*Widgets \(beta\)/.test(readme) && block.includes(`**${briefs.length} widget prompts**`) && /docs\/widgets\/LIMITS\.md/.test(readme));
  expect('the README counts the briefs run on a phone as the briefs do', block.includes(`${tested.length} run on a real phone so far`));
  expect('every picture of a widget in the README is one a tested brief names', [...readme.matchAll(/docs\/widgets\/briefs\/([\w./-]+\.(?:png|jpe?g|gif|webp))/g)].every((m) => tested.some((b) => b.includes(m[1].split('/').pop()))));
  // Ready is not tested: the word is only a label for "written and checked by the script".
  expect('every brief is ready or tested, and a ready one says it has not been on a phone', briefs.every((b) => /^status: (ready|tested)$/m.test(b)) && briefs.filter((b) => /^status: ready$/m.test(b)).every((b) => /It has not been on a phone yet|尚未在手机上运行过/.test(b)));
  expect('the track page says what ready means and gives the true count', read('docs', 'widgets', 'README.md').includes(`Run on a real phone so far: ${tested.length} of ${briefs.length}.`) && /not yet on a phone/.test(read('docs', 'widgets', 'README.md')));
  const names = briefs.map((b) => (b.match(/^name: (.+)$/m) || [])[1]);
  expect('no two briefs share a name, and each has its page', new Set(names).size === names.length && names.every((n) => existsSync(join(root, 'web', 'widgets', `${n}.html`))) && readdirSync(join(root, 'web', 'widgets')).length === names.length);
  expect('a page shows a picture only for a tested brief, and the gallery says its pictures are captures', briefs.every((b) => { const n = (b.match(/^name: (.+)$/m) || [])[1]; return /^status: tested$/m.test(b) || !/<img/.test(read('web', 'widgets', `${n}.html`)); }) && /none is drawn or generated/.test(read('web', 'widgets.html')));
  expect('the site data the briefs read is there', (() => { const d = json('web', 'widgets.json'); return d.data.cnWorkdays && d.data.solarTerms.length > 0 && d.data.exams.length > 0 && Number.isInteger(d.data.sponsorPlaces.open) && d.simoPuzzles.length > 0 && d.seenOnARealPhone === tested.length; })());
  expect('the sitemap lists the widget pages', /web', 'widgets'/.test(read('scripts', 'build-skill-pages.mjs')) && /widgets\.html/.test(read('scripts', 'build-skill-pages.mjs')));
  expect('contributing asks for a real-device screenshot, the device, the system version and all seven lines', /## Widget briefs/.test(read('CONTRIBUTING.md')) && /real-device screenshot/i.test(read('CONTRIBUTING.md')) && /device model and the operating system version/.test(read('CONTRIBUTING.md')) && /All seven lines/.test(read('CONTRIBUTING.md')));
  expect('the Action says it is untested', /Untested in GitHub Actions/.test(read('action', 'widget-lint', 'README.md')) && existsSync(join(root, 'action', 'widget-lint', 'action.yml')));
  expect('the issue form requires a screenshot, a device and a system version', ['id: screenshot', 'id: device', 'id: os'].every((k) => read('.github', 'ISSUE_TEMPLATE', 'widget-brief.yml').includes(k)));
  expect('no em dash in the track', ![...files.filter((f) => f.endsWith('.md')).map((f) => readFileSync(f, 'utf8')), ledger, ...bundle.map((n) => read('skills', n, 'SKILL.md'))].some((t) => /[—–]/.test(t)));
}
if (failed.length || wrong.length) {
  for (const f of failed) console.error(`✗ ${f}\n`);
  for (const w of wrong) console.error(`✗ ${w}`);
  process.exit(1);
}
console.log('widgets track: checks pass');
