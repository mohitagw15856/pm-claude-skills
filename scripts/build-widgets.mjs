#!/usr/bin/env node
// The pages of the widgets track, built from the brief files so that a status shown anywhere
// is the status in the brief. Writes docs/widgets/README.md, FAILURES.md and HELD-OUT.md,
// web/widgets.json, web/widgets.html, one page for each brief under web/widgets/, and the
// line between the WIDGETS markers in README.md.
//
//   node scripts/build-widgets.mjs            write
//   node scripts/build-widgets.mjs --check    exit 1 if any file is out of date
//   node scripts/build-widgets.mjs --selftest
//
// No picture is ever drawn here. A page shows a screenshot only when a brief names one that
// a person took on a phone.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, DIR, briefFiles, parseBrief, limitsFrom, SOURCES } from './check-widgets.mjs';
import { RULES } from './build-simo-kit.mjs';
import { mainSponsors, MAX_MAIN } from './build-sponsor-block.mjs';
import { loadSkills } from './lib/skill-corpus.mjs';
import { buildIndex, rank as bm25 } from './lib/bm25.mjs';
import { BODY_WEIGHT, score } from './routing-eval.mjs';

const SITE = 'https://mohitagw15856.github.io/pm-claude-skills';
const REPO = 'https://github.com/mohitagw15856/pm-claude-skills';
const RAW = 'https://raw.githubusercontent.com/mohitagw15856/pm-claude-skills/main';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cell = (s) => String(s).replace(/\|/g, '\\|');
export const kind = (uses) => uses.replace(/\s*[（(].*?[)）]/g, '');
const read = (...p) => readFileSync(join(ROOT, ...p), 'utf8');
const json = (...p) => JSON.parse(read(...p));

// The folders under docs/widgets/briefs/, in the order the pages show them.
export const GROUPS = [
  ['', 'The six core briefs', 'The six the track started with.'],
  ['agent', 'An agent that works while you are away', 'A scheduled task or one morning request does the thinking; the widget shows the result.'],
  ['time', 'Time, seen differently', 'What is left of the day, the week, the year and the plan.'],
  ['learn', 'Learning that adapts', 'One card, one word, one character at a time.'],
  ['world', 'The world, as one verdict', 'A public source turned into a single word you can act on.'],
  ['maker', 'For a repository and its maintainers', 'Stars, downloads, reviews and releases.'],
  ['tap', 'One tap', 'A button on the Home Screen, and on iPhone in Control Center or on the Action button.'],
  ['china', 'China, and Simo', 'Working weekends, solar terms, exam dates and drafting practice.'],
  ['shared', 'Getting round "no sharing"', 'A widget cannot be shared, but a sheet can.'],
  ['more', 'From the first twenty ideas', 'The first batch beyond the core six.'],
];
const groupOf = (file) => { const d = relative(join(DIR, 'briefs'), dirname(file)); return d === '.' ? '' : d; };

export function briefs() {
  return briefFiles().map((f) => {
    const { fm, body } = parseBrief(readFileSync(f, 'utf8'));
    const risksAt = body.indexOf('## Known risks');
    return {
      ...fm, title: (body.match(/^# (.+)$/m) || [, fm.name])[1], path: relative(ROOT, f), group: groupOf(f), core: groupOf(f) === '',
      prompt: (body.match(/```text\n([\s\S]+?)```/) || [, ''])[1].trim(),
      lines: [...body.matchAll(/^\d\.\s+\*\*(.+?)[:：]\*\*\s*(.*)$/gm)].map((m) => [m[1], m[2]]),
      risks: risksAt < 0 ? [] : [...body.slice(risksAt).matchAll(/^- (.*)$/gm)].map((m) => m[1]),
      // Every picture a tested brief shows: captures a person took, named in the brief itself.
      shots: fm.status === 'tested' ? [...body.matchAll(/^!\[([^\]]*)\]\(([^)\s]+)\)$/gm)].map((m) => ({ alt: m[1], file: m[2] })) : [],
    };
  });
}
export function counts(list) {
  return { all: list.length, core: list.filter((b) => b.core).length, tested: list.filter((b) => b.status === 'tested').length };
}
const statusCell = (b) => (b.status === 'tested' ? `tested on ${b.tested_on}` : 'ready');
const link = (from, to) => relative(join(ROOT, from), join(ROOT, to)) || '.';
export function table(list, from) {
  return ['| Widget | What it does | Uses | Status |', '|---|---|---|---|', ...list.map((b) => `| [${cell(b.title)}](${link(from, b.path)}) | ${cell(b.job)} | ${kind(b.uses)} | ${statusCell(b)} |`)].join('\n');
}

// Inline Markdown to HTML, for the lines and risks of a brief. Links to files become links to the repository.
export function inline(md, fromPath) {
  let s = esc(md);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
    const href = /^https?:/.test(u) ? u : `${REPO}/blob/main/${relative(ROOT, join(ROOT, dirname(fromPath), u.replace(/#.*$/, '')))}`;
    return `<a href="${href}">${t}</a>`;
  });
  return s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function heldOut() {
  const set = json('evals', 'routing', 'widgets-held-out.json');
  const index = buildIndex(loadSkills(ROOT), { bodyWeight: BODY_WEIGHT });
  const rank = (p, k) => bm25(index, p, { topK: k }).map((x) => x.skill);
  const by = {};
  for (const s of ['widget-brief', 'widget-review', 'widget-fix']) by[s] = score(set.cases.filter((c) => c.expected === s), rank);
  const got = set.cases.map((c) => ({ ...c, got: rank(c.prompt, 5) }));
  return { written: set.written, all: score(set.cases, rank), by, got };
}

// Data only this library has, for the briefs that read it from the site.
function siteData() {
  const hol = json('data', 'cn-holidays.json').years;
  const terms = json('data', 'solar-terms.json').terms;
  const exams = json('data', 'cn-exam-dates.json').exams;
  const taken = mainSponsors(json('sponsors.json').sponsors).length;
  return {
    note: 'Read by widget briefs. cnWorkdays is not checked date by date against the State Council notices; an exam date with confirmed false is an estimate from the usual rule.',
    cnWorkdays: Object.fromEntries(Object.entries(hol).map(([y, v]) => [y, { holidays: v.holidays, workdays: v.workdays }])),
    solarTerms: Object.keys(terms).sort().flatMap((y) => terms[y].map((t) => [t[0], t[1]])),
    exams: Object.values(exams).flatMap((e) => Object.values(e.dates || {}).map((d) => ({ label: e.label, labelEn: e.labelEn, date: d.date, confirmed: !!d.confirmed }))).sort((a, b) => a.date.localeCompare(b.date)),
    sponsorPlaces: { taken, open: Math.max(0, MAX_MAIN - taken) },
  };
}

const device = (b) => b.tested_on.split(',')[0].trim();
function readme(list, limits) {
  const c = counts(list);
  const shots = list.filter((b) => b.status === 'tested');
  const part = ([key, head, lead]) => { const rows = list.filter((b) => b.group === key); return rows.length ? `## ${head}\n\n${lead}\n\n${table(rows, 'docs/widgets')}\n` : ''; };
  return `# Claude widget prompts for iPhone, iPad and Android (beta)

<!-- Generated by scripts/build-widgets.mjs from the brief files. Edit a brief, then run npm run regen. -->

Claude can make a Home Screen widget when you ask in a chat. A widget cannot be shared, so what a library can give you is the prompt. Here are **${c.all} widget prompts**, each written from a seven-line brief, each ready to paste into a Claude chat. Browse them on [the gallery page](${SITE}/widgets.html).

${shots.map((b) => `<p align="center">${b.shots.map((x) => `<a href="${link('docs/widgets', b.path)}"><img src="${link('docs/widgets', join(dirname(b.path), x.file))}" height="380" alt="${esc(x.alt)}"></a>`).join(' ')}<br><sub>${esc(b.title)}, captured on ${esc(device(b))}</sub></p>\n`).join('\n')}
**Run on a real phone so far: ${c.tested} of ${c.all}.** A prompt is marked \`tested\` only when a person records the device and adds a real screenshot. The rest are \`ready\`: written to the seven lines, passing the check below, and not yet on a phone. Run one and [tell us the device](${REPO}/issues/new?template=widget-brief.yml) ([how](../../CONTRIBUTING.md#widget-briefs)).

Every limit (plans, refresh timing, the daily Claude cap, what a widget cannot use) is in one file: **[LIMITS.md](LIMITS.md)**, last checked ${limits.lastChecked}. Nothing else in this track states a limit.

## How to use one

1. Open a brief below and copy the block under "Prompt to paste". Fill in anything in square brackets.
2. Paste it into a chat in the Claude app. Claude says what it cannot do, then builds the widget.
3. Add it to your Home Screen: touch and hold, add a widget, and choose Claude.

## The seven lines

- **Job:** one thing, readable in two seconds.
- **Source:** one named place the content comes from.
- **States:** what shows when there is nothing yet, when the data is old, when loading failed, and when the daily Claude limit is reached.
- **Smallest size:** what stays at the smallest size, and what drops.
- **Refresh:** no promised interval; a visible "updated" time.
- **Claude budget:** how many times a day the widget asks Claude, with the sum shown.
- **Locked phone:** what must never show while the phone is locked ([LOCK-SCREEN.md](LOCK-SCREEN.md)).

${GROUPS.map(part).filter(Boolean).join('\n')}
## The three skills

| Skill | What it does |
|---|---|
| [\`widget-brief\`](../../skills/widget-brief/SKILL.md) | Turns a want into the seven lines, then into one prompt to paste. Asks at most three questions and will not put two jobs in one widget. |
| [\`widget-review\`](../../skills/widget-review/SKILL.md) | Reads a widget prompt you already have: which of the seven lines are missing, and which limits it would break. |
| [\`widget-fix\`](../../skills/widget-fix/SKILL.md) | Takes a widget that went wrong and returns the one change to ask Claude for. |

They do not build a widget. Claude does that when the prompt is pasted into a chat. Install: \`npx pm-claude-skills add pm-widgets\`. How well ordinary requests reach them: [HELD-OUT.md](HELD-OUT.md).

## Tools with no model in them

\`\`\`bash
node scripts/check-widgets.mjs                      # every brief: fields, honest status, one connector, cap, no restated limit
node scripts/check-widgets.mjs --lint my-prompt.txt # any widget prompt: the seven lines, and limits it would break
node scripts/check-widgets.mjs --budget --asks-per-refresh 1 --taps 5 --fixed 1
node scripts/check-widgets.mjs --fetch              # have the two help pages changed since LIMITS.md was written?
\`\`\`

The lint matches words, so it can be wrong in both directions. It is also a GitHub Action: [\`action/widget-lint\`](../../action/widget-lint/README.md).

## Also here

- [FAILURES.md](FAILURES.md): what a widget says when it goes wrong, and the one thing to do.
- [RECIPES.md](RECIPES.md): feeding a widget from a scheduled task, the one way to combine several apps.
- [LOCK-SCREEN.md](LOCK-SCREEN.md): what must never show on a locked phone.
- [widgets.json](${SITE}/widgets.json): every brief as data, plus the calendar data some briefs read.
- [\`data/glance.json\`](../../data/glance.json): the two-second line of each long-term-support skill.
`;
}

function failures() {
  const { failures: F } = json('data', 'widget-failures.json');
  const where = { both: 'iPhone, iPad and Android', ios: 'iPhone and iPad', android: 'Android' };
  const part = (src, head, lead) => [`## ${head}`, '', lead, '', ...F.filter((f) => f.source === src).flatMap((f) => [`### ${f.shows}`, '', `*${where[f.platform]}*`, '', `- **What it means:** ${f.meaning}`, `- **On the phone first:** ${f.on_phone}`, `- **The one change to ask Claude for:** ${f.ask}`, ''])];
  return [
    '# When a widget goes wrong', '',
    '<!-- Generated by scripts/build-widgets.mjs from data/widget-failures.json. -->', '',
    `None of these was seen on a phone by this project: seen on a device, 0 of ${F.length}. The first part restates what Anthropic's two help pages say each notice means. The second part is this track's own reasoning about failures the pages do not name. When you meet one on a real phone, [open an issue](${REPO}/issues/new?template=widget-brief.yml) with the device and what fixed it, and the entry will say so.`, '',
    'No limit number is written here. They are in [LIMITS.md](LIMITS.md). The `widget-fix` skill works from this list.', '',
    ...part('help page', 'Notices the help pages name', 'Many of these are fixed on the phone, and asking Claude for a change would spend usage for nothing.'),
    ...part('reasoning', 'Failures with no notice', 'Reasoned, not observed. Each "ask" is one change, worded to paste into the chat where the widget was made.'),
  ].join('\n');
}

function heldOutDoc(h) {
  const pct = (x) => `${Math.round(x * 100)}%`;
  const rows = Object.entries(h.by).map(([s, r]) => `| \`${s}\` | ${r.cases} | ${pct(r.top1)} | ${pct(r.top3)} | ${pct(r.top5)} |`);
  return `# Held-out phrasings for the widget skills

<!-- Generated by scripts/build-widgets.mjs from evals/routing/widgets-held-out.json. -->

Thirty requests, ten for each skill, written on ${h.written} after the three descriptions were fixed. The descriptions were not changed afterwards, whatever the score. They are held out in time, not in authorship: the same assistant wrote the descriptions and the requests, so read the figures as a floor check and not as proof.

The ranker is the library's BM25 search over all live skills (\`scripts/routing-eval.mjs\`). No model is called.

| Skill | Requests | First | In the first three | In the first five |
|---|---:|---:|---:|---:|
${rows.join('\n')}
| **All** | ${h.all.cases} | ${pct(h.all.top1)} | ${pct(h.all.top3)} | ${pct(h.all.top5)} |

If a description is ever edited, these thirty are spent: write thirty new ones and say so here.

## Every request, and what it reached

| Request | Expected | Reached first |
|---|---|---|
${h.got.map((c) => `| ${cell(c.prompt)} | \`${c.expected}\` | \`${c.got[0] || 'nothing'}\`${c.got[0] === c.expected ? '' : c.got.includes(c.expected) ? ` (expected was number ${c.got.indexOf(c.expected) + 1})` : ' (expected not in five)'} |`).join('\n')}
`;
}

const STYLE = `<style>
  .sw { max-width: 920px; margin: 0 auto; padding: 26px 22px 80px; }
  .sw h1 { font-size: 30px; line-height: 1.2; margin: 6px 0 8px; }
  .sw h2 { font-size: 20px; margin: 34px 0 10px; }
  .sw p, .sw li { line-height: 1.65; }
  .lead { color: var(--muted, #8b95a3); font-size: 17px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
  .card { border: 1px solid var(--border, #343a41); border-radius: 16px; background: var(--panel, #1c2024); padding: 14px 16px; }
  .card h3 { margin: 0 0 6px; font-size: 16px; }
  .card p { margin: 4px 0; font-size: 14px; }
  .tag { display: inline-block; border: 1px solid var(--border, #343a41); border-radius: 999px; padding: 1px 9px; font-size: 12px; margin-right: 6px; }
  .shots { display: flex; gap: 18px; flex-wrap: wrap; align-items: flex-start; }
  .shots img, .shot { max-width: 100%; height: auto; border-radius: 18px; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; border: 1px solid var(--border, #343a41); border-radius: 12px; padding: 14px 16px; font-size: 14px; line-height: 1.55; }
</style>`;
const head = (title, desc, path, ld) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${SITE}/${path}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:type" content="article" />
<meta property="og:url" content="${SITE}/${path}" />
<meta name="twitter:card" content="summary" />
<link rel="icon" href="${path.includes('/') ? '../' : ''}simo.svg" type="image/svg+xml" />
<link rel="stylesheet" href="${path.includes('/') ? '../' : ''}styles.css" />
${STYLE}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>`;
const shotUrl = (b, file = b.screenshot) => `${RAW}/${join(dirname(b.path), file)}`;
const pics = (b, w) => b.shots.map((x) => `<img class="shot" src="${shotUrl(b, x.file)}" width="${w}" alt="${esc(x.alt)}" loading="lazy">`).join('\n');

// One page for each brief: a place a search for "Claude widget for X" can land.
export function briefPage(b, limits) {
  const title = `${b.title}: a Claude widget prompt for iPhone and Android`;
  const desc = `${b.job}. A prompt to paste into Claude to make this Home Screen widget, with the seven-line brief behind it and its known risks.`;
  const ld = { '@context': 'https://schema.org', '@type': 'TechArticle', headline: title, description: desc, inLanguage: 'en', isAccessibleForFree: true, url: `${SITE}/widgets/${b.name}.html`, isPartOf: { '@type': 'CollectionPage', name: 'Claude widget prompts', url: `${SITE}/widgets.html` } };
  const state = b.status === 'tested'
    ? `<p><strong>Run on a real phone:</strong> ${esc(b.tested_on)}.</p>\n<div class="shots">\n${pics(b, 320)}\n</div>`
    : `<p><strong>Ready to paste.</strong> It has not been on a phone yet. If you run it, <a href="${REPO}/issues/new?template=widget-brief.yml">tell us the device</a> and it will be marked tested.</p>`;
  return `${head(title, desc, `widgets/${b.name}.html`, ld)}
<body>
<main class="sw">
<p><a href="../index.html">PM Skills</a> · <a href="../widgets.html">Claude widget prompts</a></p>
<h1>${esc(b.title)}</h1>
<p class="lead">${esc(b.job)}.</p>
<p><span class="tag">${esc(kind(b.uses))}</span><span class="tag">${esc(kind(b.platforms))}</span><span class="tag">Claude requests a day: ${esc((b.claude_requests_per_day.match(/^\d+/) || ['?'])[0])}</span></p>
${state}
<h2>The prompt to paste into Claude</h2>
<p>Fill in anything in square brackets, then paste this into a chat in the Claude app.</p>
<pre>${esc(b.prompt)}</pre>
<h2>The seven-line brief behind it</h2>
<ol>
${b.lines.map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${inline(v, b.path)}</li>`).join('\n')}
</ol>
<h2>Known risks</h2>
<ul>
${b.risks.map((r) => `<li>${inline(r, b.path)}</li>`).join('\n')}
</ul>
<h2>Before you rely on it</h2>
<p>Widgets are in beta. What a widget can use, how often it updates and how often it may ask Claude are in one file, last checked ${esc(limits.lastChecked)}: <a href="${REPO}/blob/main/docs/widgets/LIMITS.md">the widget limits</a>. If the widget goes wrong, see <a href="${REPO}/blob/main/docs/widgets/FAILURES.md">what to ask Claude for</a>.</p>
<p><a href="${REPO}/blob/main/${esc(b.path)}">This brief in the repository</a> · <a href="../widgets.html">All widget prompts</a></p>
</main>
</body>
</html>
`;
}

function page(list, limits) {
  const c = counts(list);
  const shots = list.filter((b) => b.status === 'tested');
  const title = `Claude widget prompts for iPhone and Android: ${c.all} ideas to paste`;
  const desc = `${c.all} prompts for Claude Home Screen widgets on iPhone, iPad and Android: an overnight agent report, a word of the day, a shared rota and more. Each comes with a seven-line brief and says whether it has been run on a real phone.`;
  const faq = [
    ['What is a Claude widget?', 'A small panel on your Home Screen that Claude builds when you ask for one in a chat. It works on iPhone, iPad and Android.'],
    ['How do I make a widget from one of these prompts?', 'Open a prompt, fill in anything in square brackets, and paste it into a chat in the Claude app. Claude builds the widget; you then add it to your Home Screen from the list of Claude widgets.'],
    ['Can I share a Claude widget with someone?', 'No. A widget cannot be shared, which is why this page gives prompts. Another person pastes the same prompt and gets their own.'],
    ['How often does a widget update, and how often can it ask Claude?', 'The phone decides when a widget refreshes, and each widget may ask Claude a set number of times a day. The current figures are in the limits file linked on this page, written from Anthropic\'s help pages.'],
    ['Have these prompts been run on a real phone?', `${c.tested} of ${c.all} so far. Each prompt page says whether it has been run, and on which device. The rest are written to the same seven lines and are ready to paste.`],
    ['Can one widget use two apps?', 'A widget uses one connected app. A scheduled task can read several and the widget shows what the task wrote; the prompts in the first group work that way.'],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: title, description: desc, url: `${SITE}/widgets.html`, mainEntity: { '@type': 'ItemList', numberOfItems: c.all, itemListElement: list.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.title, url: `${SITE}/widgets/${b.name}.html` })) } },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] };
  const card = (b) => `<div class="card"><h3><a href="widgets/${esc(b.name)}.html">${esc(b.title)}</a></h3><p>${esc(b.job)}.</p><p><span class="tag">${esc(kind(b.uses))}</span><span class="tag">${b.status === 'tested' ? 'run on a phone' : 'ready'}</span></p></div>`;
  const part = ([key, h, lead]) => { const rows = list.filter((b) => b.group === key); return rows.length ? `<h2 id="${key || 'core'}">${esc(h)}</h2>\n<p>${esc(lead)}</p>\n<div class="grid">\n${rows.map(card).join('\n')}\n</div>` : ''; };
  return `${head(title, desc, 'widgets.html', ld)}
<body>
<main class="sw">
<p><a href="index.html">PM Skills</a></p>
<h1>Claude widget prompts for iPhone and Android</h1>
<p class="lead">Claude can make a Home Screen widget when you ask in a chat. Here are ${c.all} prompts to paste, each written from a seven-line brief: what it shows, where the content comes from, what it does when something is missing, and what it must never show on a locked phone.</p>
<h2>On a real phone</h2>
${shots.length ? `<div class="shots">\n${shots.map((b) => `${pics(b, 320)}\n<p><a href="widgets/${esc(b.name)}.html">${esc(b.title)}</a>, captured on ${esc(device(b))}</p>`).join('\n')}\n</div>` : '<p>None yet.</p>'}
<p><strong>Run on a real phone so far: ${c.tested} of ${c.all}.</strong> Every picture on this page is a capture from a person's own device; none is drawn or generated. Run a prompt and <a href="${REPO}/issues/new?template=widget-brief.yml">send the device and a screenshot</a> to add yours.</p>
<h2>How to use one</h2>
<ol>
<li>Open a prompt below and copy it. Fill in anything in square brackets.</li>
<li>Paste it into a chat in the Claude app. Claude says what it cannot do, then builds the widget.</li>
<li>Touch and hold your Home Screen, add a widget, and choose Claude.</li>
</ol>
<p>Every limit is in one file, last checked ${esc(limits.lastChecked)}: <a href="${REPO}/blob/main/docs/widgets/LIMITS.md">the widget limits</a>, written from Anthropic's help pages for <a href="${SOURCES.ios}">iPhone and iPad</a> and <a href="${SOURCES.android}">Android</a>.</p>
${GROUPS.map(part).filter(Boolean).join('\n')}
<h2>Write your own</h2>
<p>Three skills go with these: <code>widget-brief</code> plans a widget and writes the prompt, <code>widget-review</code> checks a prompt you already have, and <code>widget-fix</code> finds the one change to ask for when a widget goes wrong. <a href="${REPO}/blob/main/docs/widgets/README.md">How the track works</a>.</p>
<h2>Questions</h2>
${faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join('\n')}
</main>
</body>
</html>
`;
}

export function outputs() {
  const list = briefs();
  const limits = limitsFrom(readFileSync(join(DIR, 'LIMITS.md'), 'utf8'));
  const c = counts(list);
  const o = {};
  o['docs/widgets/README.md'] = readme(list, limits);
  o['docs/widgets/FAILURES.md'] = failures();
  o['docs/widgets/HELD-OUT.md'] = heldOutDoc(heldOut());
  o['web/widgets.json'] = JSON.stringify({
    note: 'Briefs for Claude Home Screen widgets. status is ready until a person records a device and a real screenshot; then it is tested.',
    limits: `${REPO}/blob/main/docs/widgets/LIMITS.md`, limitsLastChecked: limits.lastChecked, seenOnARealPhone: c.tested,
    briefs: list.map((b) => ({ name: b.name, title: b.title, job: b.job, uses: kind(b.uses), group: b.group || 'core', status: b.status, tested_on: b.tested_on === 'null' ? null : b.tested_on, page: `${SITE}/widgets/${b.name}.html`, url: `${REPO}/blob/main/${b.path}` })),
    simoLines: RULES.map((r) => ({ en: r[1].replace(/\|/g, ' '), zh: r[2] })),
    simoPuzzles: json('data', 'simo', 'puzzles.json').puzzles.map((p) => ({ title: p.title, clause: p.clause, why: p.why, lesson: p.lesson })),
    data: siteData(),
  }, null, 1) + '\n';
  o['web/widgets.html'] = page(list, limits);
  for (const b of list) o[`web/widgets/${b.name}.html`] = briefPage(b, limits);
  const text = read('README.md');
  const block = `<!-- WIDGETS:START -->\n**${c.all} widget prompts**, from an overnight agent report to a shared rota · ${c.tested} run on a real phone so far · **[browse them all](docs/widgets/README.md)** · [gallery](${SITE}/widgets.html) · [the limits, in one file](docs/widgets/LIMITS.md)\n<!-- WIDGETS:END -->`;
  if (/<!-- WIDGETS:START -->[\s\S]*?<!-- WIDGETS:END -->/.test(text)) o['README.md'] = text.replace(/<!-- WIDGETS:START -->[\s\S]*?<!-- WIDGETS:END -->/, block);
  return o;
}

function selftest() {
  const base = { job: 'Do', platforms: 'ios, android (none)', claude_requests_per_day: '0 (none)', prompt: 'Make <it>.', lines: [['Job', 'See [LIMITS.md](../LIMITS.md) and `x`']], risks: ['**a** <b>'] };
  const list = [{ ...base, name: 'a', title: 'A | b', uses: 'connector (GitHub)', status: 'ready', tested_on: 'null', shots: [], path: 'docs/widgets/briefs/a.md', group: '', core: true }, { ...base, name: 'c', title: 'C', uses: 'connector (a calendar), claude', status: 'tested', tested_on: 'Pixel 9, Android 16 (partly)', screenshot: 'c.jpg', shots: [{ alt: 'c', file: 'c.jpg' }], path: 'docs/widgets/briefs/more/c.md', group: 'more', core: false }];
  const L = { lastChecked: '2026-12-29' };
  const T = [
    ['counts tell tested from ready', counts(list).tested === 1 && counts(list).core === 1],
    ['a pipe in a title does not break the table', table(list, 'docs/widgets').includes('A \\| b')],
    ['links are relative to the page', table(list, 'docs/widgets').includes('(briefs/a.md)') && table(list, 'docs/widgets').includes('(briefs/more/c.md)')],
    ['a ready brief never shows a device', !table([list[0]], 'docs/widgets').includes('tested on')],
    ['uses is shown without its brackets', kind('connector (a calendar), claude') === 'connector, claude' && kind('website (https://x.test/a.json)') === 'website'],
    ['the gallery escapes text and says none when no screenshot exists', page([{ ...list[0], title: '<b>x</b>' }], L).includes('&lt;b&gt;x&lt;/b&gt;') && page([list[0]], L).includes('None yet')],
    ['a brief page escapes the prompt and turns links and code into HTML', briefPage(list[0], L).includes('Make &lt;it&gt;.') && briefPage(list[0], L).includes(`<a href="${REPO}/blob/main/docs/widgets/LIMITS.md">LIMITS.md</a>`) && briefPage(list[0], L).includes('<code>x</code>') && briefPage(list[0], L).includes('<strong>a</strong> &lt;b&gt;')],
    ['only a tested brief page carries a picture', !briefPage(list[0], L).includes('<img') && briefPage(list[1], L).includes(`${RAW}/docs/widgets/briefs/more/c.jpg`)],
    ['every group in use has a heading', briefs().every((b) => GROUPS.some((g) => g[0] === b.group))],
    ['every brief gave a prompt, seven lines and at least one risk to its page', briefs().every((b) => b.prompt && b.lines.length === 7 && b.risks.length >= 1)],
    ['no two briefs share a name, so no page overwrites another', new Set(briefs().map((b) => b.name)).size === briefs().length],
  ];
  let bad = 0;
  for (const [name, ok] of T) { if (!ok) bad++; console.log(`${ok ? '✓' : '✗'} ${name}`); }
  console.log(`\n${T.length - bad}/${T.length} passed`);
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--selftest')) selftest();
  const o = outputs();
  if (process.argv.includes('--check')) {
    const stale = Object.entries(o).filter(([p, c]) => !existsSync(join(ROOT, p)) || readFileSync(join(ROOT, p), 'utf8') !== c).map(([p]) => p);
    if (stale.length) { console.error(`Out of date: ${stale.slice(0, 8).join(', ')}${stale.length > 8 ? ` and ${stale.length - 8} more` : ''}. Run: node scripts/build-widgets.mjs`); process.exit(1); }
    console.log(`widgets pages up to date (${Object.keys(o).length} files)`);
  } else {
    for (const [p, c] of Object.entries(o)) { mkdirSync(dirname(join(ROOT, p)), { recursive: true }); writeFileSync(join(ROOT, p), c); }
    console.log(`wrote ${Object.keys(o).length} files`);
  }
}
