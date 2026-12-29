#!/usr/bin/env node
// Keeps the widgets track honest, with no model in it. A widget brief here is a prompt for
// Claude's Home Screen widgets that nobody has run until a person says which phone they ran
// it on, so this refuses a brief that claims more than its record shows, and one that
// restates a limit that only docs/widgets/LIMITS.md may state.
//
//   node scripts/check-widgets.mjs                    check every brief (exit 1 on a problem)
//   node scripts/check-widgets.mjs --lint <file>      read any widget prompt: seven lines, and limits it would break
//   node scripts/check-widgets.mjs --lint <file> --json
//   node scripts/check-widgets.mjs --budget --asks-per-refresh 1 --taps 5 --fixed 1
//   node scripts/check-widgets.mjs --fetch            say whether the two help pages changed (--record stores the new hashes)
//   node scripts/check-widgets.mjs --selftest
//
// --lint works by looking for words, so it can miss a line that is there in other words and
// can pass one that is only mentioned. It reads a prompt; it does not run a widget.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, basename, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DIR = join(ROOT, 'docs', 'widgets');
export const FIELDS = ['name', 'job', 'uses', 'claude_requests_per_day', 'sizes', 'platforms', 'lock_screen_safe', 'status', 'tested_on', 'screenshot'];
export const USES = ['connector', 'website', 'claude', 'scheduled-task', 'none'];
export const SOURCES = { ios: 'https://support.claude.com/en/articles/18999074', android: 'https://support.claude.com/en/articles/18999073' };
const HASHES = join(ROOT, 'data', 'widget-limits-source.json');
const empty = (v) => v === undefined || v === '' || v === 'null' || v === '~';

// The numbers, read from the comment at the foot of LIMITS.md, and its "Last checked" date.
export function limitsFrom(text) {
  const m = text.match(/<!--\s*limits:\s*(\{[\s\S]*?\})\s*-->/);
  const date = (text.match(/^Last checked:\s*(\d{4}-\d{2}-\d{2})/m) || [])[1] || null;
  if (!m) return { error: 'LIMITS.md has no "<!-- limits: {...} -->" line', lastChecked: date };
  try { return { ...JSON.parse(m[1]), lastChecked: date }; } catch (e) { return { error: `the limits line in LIMITS.md is not JSON (${e.message})`, lastChecked: date }; }
}
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

// Frontmatter is flat "key: value" lines; nothing here needs a YAML parser.
export function parseBrief(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { fm: {}, body: text, noFrontmatter: true };
  const fm = {};
  for (const line of m[1].split('\n')) { const k = line.match(/^([a-z_]+):\s*(.*)$/); if (k) fm[k[1]] = k[2].trim(); }
  return { fm, body: m[2] };
}

// Wording that restates a limit. Built from the limits themselves, so a change there moves the check.
export function limitPatterns(limits) {
  const out = [];
  const n = limits.claude_requests_per_day;
  if (n) out.push([new RegExp(`\\b${n}\\s+(times|requests|asks|questions)\\b|\\b${n}\\s+(a|per)\\s+day\\b`, 'i'), 'the daily Claude cap']);
  const [a, b] = limits.refresh_minutes || [];
  if (a && b) out.push([new RegExp(`\\b${a}\\s*(to|-)\\s*${b}\\b|\\bevery\\s+${a}\\s+minutes\\b|\\b${b}\\s+minutes\\b`, 'i'), 'the refresh timing']);
  const d = limits.open_app_days;
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  if (d) out.push([new RegExp(`\\b(${d}|${words[d] || d})\\s+days?\\b`, 'i'), 'the open-the-app rule']);
  if (limits.android_text_characters) out.push([new RegExp(`\\b${limits.android_text_characters}\\s+characters\\b`, 'i'), 'the typed-text length']);
  out.push([/\biOS\s*2\d(\.\d)?\b|\biPadOS\s*2\d|\bAndroid\s+1\d\b|\bWebView\s+\d{3}\b/i, 'a system version'], [/\b(Pro|Max|Ultra)\s+plans?\b|\bPro,\s*Max\b/, 'the plans']);
  return out;
}
export function repeatsLimit(text, limits) {
  const hits = [];
  for (const [re, what] of limitPatterns(limits)) { const m = text.match(re); if (m) hits.push(`restates ${what} ("${m[0]}"); link LIMITS.md instead`); }
  return hits;
}

// Everything wrong with one brief. `has(path)` says whether a screenshot file exists.
export function briefProblems(file, text, limits, has = () => true) {
  const out = [];
  const { fm, body, noFrontmatter } = parseBrief(text);
  if (noFrontmatter) return ['has no frontmatter'];
  for (const f of FIELDS) {
    if (!(f in fm)) out.push(`frontmatter is missing ${f}`);
    else if (empty(fm[f]) && !['tested_on', 'screenshot'].includes(f)) out.push(`${f} is empty`);
  }
  if (fm.name && fm.name !== basename(file, '.md')) out.push(`name "${fm.name}" does not match the file name`);
  const status = fm.status;
  if (status && !['ready', 'tested'].includes(status)) out.push(`status must be ready or tested, not "${status}"`);
  if (status === 'tested') {
    if (empty(fm.tested_on)) out.push('status is tested but tested_on is empty (device model and OS version)');
    if (empty(fm.screenshot)) out.push('status is tested but screenshot is empty');
    else if (!has(fm.screenshot)) out.push(`screenshot ${fm.screenshot} does not exist`);
  }
  if (status === 'ready' && (!empty(fm.tested_on) || !empty(fm.screenshot))) out.push('status is ready but tested_on or screenshot is filled in; a brief with a device and a real screenshot is tested');
  if (fm.uses) {
    const kinds = fm.uses.replace(/\([^)]*\)/g, '').split(/[,+]|\band\b/).map((s) => s.trim()).filter(Boolean);
    for (const k of kinds) if (!USES.includes(k)) out.push(`uses "${k}" is not one of ${USES.join(', ')}`);
    const named = (fm.uses.match(/connector\s*\(([^)]*)\)/g) || []).join(' ');
    if (kinds.filter((k) => k === 'connector').length > 1 || /,|\band\b|\+/.test(named.replace(/such as|for example/g, ''))) out.push('uses lists more than one connector; a widget can use one connected app');
  }
  if (fm.claude_requests_per_day) {
    const m = fm.claude_requests_per_day.match(/^(\d+)\s*[（(](.+)[)）]\s*$/);
    if (!m) out.push('claude_requests_per_day must be a number followed by its reasoning in brackets');
    else if (limits.claude_requests_per_day && +m[1] > limits.claude_requests_per_day) out.push(`claude_requests_per_day is ${m[1]}, over the cap in LIMITS.md`);
  }
  if (fm.lock_screen_safe && !/^(yes|no)\s*[（(].+[)）]\s*$/.test(fm.lock_screen_safe)) out.push('lock_screen_safe must be yes or no followed by the reason in brackets');
  if (fm.platforms && !/\b(ios|android)\b/.test(fm.platforms)) out.push('platforms must name ios, android or both');
  if (!/LIMITS\.md/.test(body)) out.push('does not link LIMITS.md');
  for (const h of ['## Known risks']) if (!body.includes(h)) out.push(`has no "${h}" section`);
  if (!/```text\n[\s\S]+?```/.test(body)) out.push('has no paste-ready prompt in a text block');
  if ((body.match(/^\d\.\s+\*\*/gm) || []).length !== 7) out.push('the brief does not have seven numbered lines');
  // tested_on names a device and its system version, which is a record and not a limit.
  out.push(...repeatsLimit(text.replace(/^tested_on:.*$/m, ''), limits));
  return out;
}

// The seven lines, by the words that usually carry them.
const STATES = { empty: /no data|nothing|empty|none yet|not yet|no \w+ (yet|listed|marked)/i, stale: /stale|out of date|more than a (day|week)|old\b|earlier day/i, error: /fail|error|could not|couldn't|cannot load/i, limit: /limit/i };
export function lint(prompt, limits) {
  const t = String(prompt || '');
  const missingStates = Object.entries(STATES).filter(([, re]) => !re.test(t)).map(([k]) => k);
  const lines = [
    ['Job', /\b(show|shows|display|track|count|tell me|remind)\b/i.test(t), ''],
    ['Source', /connector|calendar|github|gmail|e-?mail|website|https?:\/\/|public (page|file|json)|no app|scheduled task|sheet/i.test(t), ''],
    ['States', missingStates.length === 0, missingStates.length ? `no words for: ${missingStates.join(', ')}` : ''],
    ['Smallest size', /smallest|small size|at small\b|smaller size/i.test(t), ''],
    ['Refresh', /\bupdated\b|last (loaded|updated|ran|checked)|timestamp|time (the|it) (data|content|was)/i.test(t), ''],
    ['Claude budget', /claude/i.test(t) && /(a day|per day|\bonce\b|never|do not ask|don't ask|0 requests|no requests)/i.test(t), ''],
    ['Locked phone', /lock(ed)?\b|lock ?screen/i.test(t), ''],
  ].map(([line, present, note]) => ({ line, present, note }));

  const breaks = [];
  const [lo, hi] = limits.refresh_minutes || [];
  const every = t.match(/every\s+(\d+)?\s*(second|minute)s?/i);
  if (/real[- ]?time|\blive\b|every second/i.test(t) || (every && (every[2].toLowerCase() === 'second' || !every[1] || (lo && +every[1] < lo)))) breaks.push({ heading: 'How often a widget updates', why: 'asks for updates faster than a phone gives a widget' });
  const cap = limits.claude_requests_per_day;
  const perDay = [...t.matchAll(/(\d+)\s+(times|requests)\s+(a|per)\s+day/gi)].map((m) => +m[1]);
  if (cap && perDay.some((n) => n > cap)) breaks.push({ heading: 'Claude requests', why: `asks Claude ${Math.max(...perDay)} times a day, over the cap` });
  if (/claude/i.test(t) && /(each|every) (time|refresh)|on (each|every) (refresh|update|load)|whenever it (refreshes|updates)/i.test(t)) breaks.push({ heading: 'Claude requests', why: `asks Claude on every refresh; ${lo && hi ? budget({ asksPerRefresh: 1 }, limits).summary : 'work out the daily count'}` });
  const APPS = { gmail: /gmail/i, calendar: /calendar/i, github: /github/i, slack: /slack/i, notion: /notion/i, drive: /google drive|\bdrive\b/i, outlook: /outlook/i, linear: /\blinear\b/i, jira: /jira/i, asana: /asana/i, todoist: /todoist/i, sheets: /google sheets/i };
  const apps = Object.entries(APPS).filter(([, re]) => re.test(t)).map(([k]) => k);
  if (apps.length > (limits.connected_apps_per_widget || 1) && !/scheduled task/i.test(t)) breaks.push({ heading: 'One connected app per widget', why: `names ${apps.length} apps (${apps.join(', ')}) with no scheduled task to combine them` });
  const banned = (t.match(/stripe|strava|quickbooks|turbotax|credit karma|claude docs|claude data/gi) || []).map((s) => s.toLowerCase());
  if (banned.length) breaks.push({ heading: 'What a widget cannot use', why: `needs ${[...new Set(banned)].join(', ')}` });
  if (/share (it|this|the widget) with|send (it|the widget) to my/i.test(t)) breaks.push({ heading: 'No sharing', why: 'asks for a widget that is shared' });
  if (/notif|alert me|\balarm\b|\bring\b|buzz/i.test(t)) breaks.push({ heading: 'What a widget cannot use', why: 'expects a notification or a ring; the Android page says a widget does neither' });
  if (/android/i.test(t) && /lock ?screen/i.test(t)) breaks.push({ heading: 'Lock Screen, Control Center and the Action button', why: 'asks for a lock screen widget on Android' });
  if (/android/i.test(t) && /\b(my )?location\b|where i am|near me/i.test(t)) breaks.push({ heading: 'What a widget cannot use', why: 'uses location on Android' });
  return { lines, missing: lines.filter((l) => !l.present).map((l) => l.line), breaks };
}

// How many times a day a widget would ask Claude. The phone picks the refresh rate, so this is a range.
export function budget({ asksPerRefresh = 0, taps = 0, fixed = 0 } = {}, limits) {
  const [fast, slow] = limits.refresh_minutes || [];
  const cap = limits.claude_requests_per_day;
  const few = Math.floor(1440 / slow), many = Math.floor(1440 / fast);
  const low = asksPerRefresh * few + taps + fixed, high = asksPerRefresh * many + taps + fixed;
  const verdict = high <= cap ? 'inside the cap' : low > cap ? 'over the cap on any day' : 'over the cap on a day the phone refreshes often';
  return { low, high, cap, refreshesPerDay: [few, many], verdict, summary: `${low} to ${high} requests a day against a cap of ${cap}: ${verdict}` };
}

// The article text of a help page, for comparing one fetch with the next.
export function articleText(html) {
  const a = (html.match(/<article[\s\S]*?<\/article>/) || [html])[0];
  return a.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
}
export const sha = (s) => createHash('sha256').update(s).digest('hex');

export function briefFiles(dir = join(DIR, 'briefs')) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).sort()) { const p = join(dir, f); if (statSync(p).isDirectory()) out.push(...briefFiles(p)); else if (f.endsWith('.md')) out.push(p); }
  return out;
}
// Other files in the track that must link the limits and not restate them.
function proseFiles() {
  const out = readdirSync(DIR).filter((f) => f.endsWith('.md') && f !== 'LIMITS.md').map((f) => join(DIR, f));
  for (const s of ['widget-brief', 'widget-review', 'widget-fix']) out.push(join(ROOT, 'skills', s, 'SKILL.md'));
  for (const f of ['data/widget-failures.json', 'docs/WIDGETS-TWENTY.md']) out.push(join(ROOT, f));
  return out.filter(existsSync);
}

export function checkAll(today = new Date().toISOString().slice(0, 10)) {
  const problems = [], warnings = [];
  const limitsFile = join(DIR, 'LIMITS.md');
  if (!existsSync(limitsFile)) return { problems: ['docs/widgets/LIMITS.md is missing'], warnings, briefs: 0 };
  const lt = readFileSync(limitsFile, 'utf8');
  const limits = limitsFrom(lt);
  if (limits.error) problems.push(limits.error);
  if (!limits.lastChecked) problems.push('LIMITS.md has no "Last checked: YYYY-MM-DD" line');
  else if (daysBetween(limits.lastChecked, today) > 30) warnings.push(`LIMITS.md was last checked on ${limits.lastChecked}, more than 30 days ago; run node scripts/check-widgets.mjs --fetch`);
  for (const u of Object.values(SOURCES)) if (!lt.includes(u)) problems.push(`LIMITS.md does not link ${u}`);
  const files = briefFiles();
  const core = files.filter((f) => dirname(f) === join(DIR, 'briefs'));
  if (core.length !== 6) problems.push(`docs/widgets/briefs/ holds ${core.length} briefs; the core set is six (others go in briefs/more/)`);
  for (const f of files) {
    const rel = relative(ROOT, f);
    for (const p of briefProblems(f, readFileSync(f, 'utf8'), limits, (s) => existsSync(join(dirname(f), s)))) problems.push(`${rel}: ${p}`);
  }
  for (const f of proseFiles()) for (const p of repeatsLimit(readFileSync(f, 'utf8').replace(/tested on [^|\n]*/g, ''), limits)) problems.push(`${relative(ROOT, f)}: ${p}`);
  return { problems, warnings, briefs: files.length, limits };
}

function selftest() {
  const L = { claude_requests_per_day: 30, refresh_minutes: [15, 60], open_app_days: 7, connected_apps_per_widget: 1, android_text_characters: 500 };
  const good = `---\nname: x\njob: Show one thing\nuses: connector (GitHub)\nclaude_requests_per_day: 0 (nothing is asked)\nsizes: small upward\nplatforms: ios, android\nlock_screen_safe: yes (public)\nstatus: ready\ntested_on: null\nscreenshot: null\n---\n# X\nSee [LIMITS.md](../LIMITS.md).\n\`\`\`text\nMake it.\n\`\`\`\n${[1, 2, 3, 4, 5, 6, 7].map((i) => `${i}. **L:** a`).join('\n')}\n## Known risks\n- none\n`;
  const P = (t, has) => briefProblems('x.md', t, L, has);
  const T = [
    ['a complete brief passes', P(good).length === 0],
    ['a missing field is caught', P(good.replace('sizes: small upward\n', '')).some((p) => p.includes('missing sizes'))],
    ['tested with no device or picture is caught', P(good.replace('status: ready', 'status: tested')).filter((p) => p.includes('status is tested')).length === 2],
    ['tested with a picture that is not there is caught', P(good.replace('status: ready', 'status: tested').replace('tested_on: null', 'tested_on: Pixel 9, Android 16').replace('screenshot: null', 'screenshot: shots/x.png'), () => false).some((p) => p.includes('does not exist'))],
    ['tested with device and picture passes', P(good.replace('status: ready', 'status: tested').replace('tested_on: null', 'tested_on: Pixel 9, Android 16').replace('screenshot: null', 'screenshot: shots/x.png'), () => true).length === 0],
    ['ready with a picture is caught', P(good.replace('screenshot: null', 'screenshot: mock.png')).some((p) => p.includes('ready but'))],
    ['two connectors are caught', P(good.replace('connector (GitHub)', 'connector (GitHub, Slack)')).some((p) => p.includes('more than one connector')) && P(good.replace('connector (GitHub)', 'connector (GitHub), connector (Slack)')).some((p) => p.includes('more than one connector'))],
    ['one connector with an example is not two', P(good.replace('connector (GitHub)', 'connector (a calendar such as Google Calendar)')).length === 0],
    ['a count over the cap is caught', P(good.replace('0 (nothing is asked)', '48 (each half hour)')).some((p) => p.includes('over the cap'))],
    ['a count with no reasoning is caught', P(good.replace('0 (nothing is asked)', '0')).some((p) => p.includes('reasoning'))],
    ['a restated cap is caught', P(good.replace('- none', '- It may ask 30 times a day.')).some((p) => p.includes('daily Claude cap'))],
    ['a restated refresh time is caught', P(good.replace('- none', '- It reloads every 15 to 60 minutes.')).some((p) => p.includes('refresh timing'))],
    ['a restated seven days is caught', P(good.replace('- none', '- Open the app within seven days.')).some((p) => p.includes('open-the-app'))],
    ['a brief with no link to the limits is caught', P(good.replace('See [LIMITS.md](../LIMITS.md).', '')).some((p) => p.includes('does not link'))],
    ['limits are read from the comment', limitsFrom('Last checked: 2026-12-29\n<!-- limits: {"claude_requests_per_day": 30} -->').claude_requests_per_day === 30],
    ['thirty one days is counted', daysBetween('2026-12-29', '2027-01-29') === 31],
    ['budget: one ask per refresh breaks the cap', budget({ asksPerRefresh: 1 }, L).high === 96 && budget({ asksPerRefresh: 1 }, L).low === 24 && /over the cap/.test(budget({ asksPerRefresh: 1 }, L).verdict)],
    ['budget: one fixed ask a day is inside', budget({ fixed: 1, taps: 5 }, L).verdict === 'inside the cap'],
    ['lint finds all seven in a full prompt', lint('Show my next train. Source: one public page https://x.test. If there is nothing show "No data", if it is more than a day old say so, if a load fails say "Could not update", and keep it when the limit is reached. At the smallest size show the time only. Show "Updated" with the time. Do not ask Claude, 0 requests a day. On a locked phone show nothing private.', L).missing.length === 0],
    ['lint names the missing lines of a thin prompt', lint('Make me a widget that shows my email.', L).missing.length >= 5],
    ['lint catches a fast refresh, two apps, a barred app and a Claude call on each refresh', (() => { const b = lint('Live dashboard of my Gmail and Google Calendar and Stripe balance, refreshing every minute, and ask Claude for a summary each time it refreshes.', L).breaks.map((x) => x.heading); return ['How often a widget updates', 'One connected app per widget', 'What a widget cannot use', 'Claude requests'].every((h) => b.includes(h)); })()],
    ['lint allows several apps behind a scheduled task', !lint('A scheduled task reads my Gmail and my calendar each morning; show what it wrote.', L).breaks.some((b) => b.heading.startsWith('One connected'))],
    ['lint catches a lock screen on Android', lint('On Android, put it on my lock screen.', L).breaks.some((b) => b.heading.startsWith('Lock Screen'))],
    ['a device record in a status cell is not a restated limit', repeatsLimit('| x | tested on iPhone 15, iOS 27.0.1 |'.replace(/tested on [^|\n]*/g, ''), L).length === 0],
    ['article text ignores markup', articleText('<html><article><h1>A</h1><script>x()</script><p>b&nbsp;c</p></article></html>') === 'A b c'],
  ];
  let bad = 0;
  for (const [name, ok] of T) { if (!ok) bad++; console.log(`${ok ? '✓' : '✗'} ${name}`); }
  console.log(`\n${T.length - bad}/${T.length} passed`);
  process.exit(bad ? 1 : 0);
}

async function fetchPages(record) {
  const stored = existsSync(HASHES) ? JSON.parse(readFileSync(HASHES, 'utf8')) : { pages: {} };
  let changed = 0;
  for (const [k, url] of Object.entries(SOURCES)) {
    const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!res.ok) { console.log(`${k}: could not be read (HTTP ${res.status})`); changed++; continue; }
    const h = sha(articleText(await res.text()));
    const was = stored.pages[k] && stored.pages[k].sha256;
    if (h === was) console.log(`${k}: unchanged since ${stored.pages[k].read}`);
    else { changed++; console.log(`${k}: ${was ? 'CHANGED since ' + stored.pages[k].read : 'no stored copy'}. Read ${url} and update docs/widgets/LIMITS.md and its change log.`); }
    if (record) stored.pages[k] = { url, sha256: h, read: new Date().toISOString().slice(0, 10) };
  }
  if (record) { stored._note = 'sha256 of the article text of each help page when docs/widgets/LIMITS.md was last written from it. Compared by node scripts/check-widgets.mjs --fetch.'; writeFileSync(HASHES, JSON.stringify(stored, null, 2) + '\n'); console.log('recorded'); }
  process.exit(changed && !record ? 1 : 0);
}

async function main() {
  const argv = process.argv.slice(2);
  const val = (flag, d) => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : d; };
  if (argv.includes('--selftest')) return selftest();
  if (argv.includes('--fetch')) return fetchPages(argv.includes('--record'));
  const limits = limitsFrom(readFileSync(join(DIR, 'LIMITS.md'), 'utf8'));
  if (argv.includes('--budget')) {
    const b = budget({ asksPerRefresh: +val('--asks-per-refresh', 0), taps: +val('--taps', 0), fixed: +val('--fixed', 0) }, limits);
    console.log(`The phone refreshes a widget about ${b.refreshesPerDay[0]} to ${b.refreshesPerDay[1]} times a day (docs/widgets/LIMITS.md).`);
    console.log(b.summary);
    process.exit(b.high > b.cap ? 1 : 0);
  }
  if (argv.includes('--lint')) {
    const file = val('--lint');
    if (!file || !existsSync(file)) { console.error('Usage: node scripts/check-widgets.mjs --lint <file with one widget prompt> [--json]'); process.exit(2); }
    const r = lint(readFileSync(file, 'utf8'), limits);
    if (argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
    else {
      for (const l of r.lines) console.log(`${l.present ? '✓' : '✗'} ${l.line}${l.note ? ` (${l.note})` : ''}`);
      for (const b of r.breaks) console.log(`! ${b.why}  [LIMITS.md: ${b.heading}]`);
      console.log(`\n${7 - r.missing.length} of 7 lines found, ${r.breaks.length} limit problem(s). Found by matching words; nothing was run on a phone.`);
    }
    process.exit(r.missing.length || r.breaks.length ? 1 : 0);
  }
  const r = checkAll();
  for (const w of r.warnings) console.log(`warning: ${w}`);
  for (const p of r.problems) console.log(`✗ ${p}`);
  console.log(r.problems.length ? `\n${r.problems.length} problem(s) in the widgets track` : `widgets: ${r.briefs} briefs checked, no problems`);
  process.exit(r.problems.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
