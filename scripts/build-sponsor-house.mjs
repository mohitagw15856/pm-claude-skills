#!/usr/bin/env node
// Simo's sponsor room: thirty sponsorship items drawn and built from sponsors.json and
// data/sponsors/house.json. Empty lists are shown as empty. No amount is invented.
//
//   node scripts/build-sponsor-house.mjs                 write the pictures, the page and the documents
//   node scripts/build-sponsor-house.mjs --check         fail if a committed file is out of date, or a rule is broken
//   node scripts/build-sponsor-house.mjs --selftest      run the built-in cases
//   node scripts/build-sponsor-house.mjs kit <handle> [--number 7] [--out dir]     a supporter kit: seal, thank-you card, wallpaper
//   node scripts/build-sponsor-house.mjs logo <file.svg|png> --name "Acme" [--out dir]   light and dark plates at three widths
//   node scripts/build-sponsor-house.mjs colleague --name "Acme" --colour "#2f6b47" [--out file.svg]
//
// Zero dependencies. The click counter, the monthly report and the price tables already
// existed (scripts/sponsor-report.mjs, scripts/build-sponsor-block.mjs); this adds to them.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, extname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { simoParts, BRAND as B } from './lib/mascot.mjs';
import { figure } from './lib/cast.mjs';
import { page } from './build-simo-pages.mjs';
import { mainSponsors, MAX_MAIN, slug } from './build-sponsor-block.mjs';
import { sealSvg } from './lib/simo-office.mjs';
import { releases, facts } from './build-simo-office.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'https://github.com/mohitagw15856/pm-claude-skills/';
const BLOB = REPO + 'blob/main/';
const FONT = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Hiragino Sans','Microsoft YaHei','Noto Sans CJK SC',Helvetica,Arial,sans-serif"`;
const SERIF = `font-family="'Songti SC','STSong','Noto Serif CJK SC','SimSun',Georgia,serif"`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const still = (pose) => simoParts(pose, 'light', { animate: false }).body;
const at = (body, x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">${body}</g>`;
const svg = (w, h, alt, inner, bg = B.bgLight) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${FONT} role="img" aria-label="${esc(alt)}"><rect width="${w}" height="${h}" rx="22" fill="${bg}"/>${inner}</svg>\n`;
const seal = (name, x, y, size, number) => sealSvg(name, { size, number }).replace(/^<svg /, `<svg x="${x}" y="${y}" `);
const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s));
const pad3 = (n) => String(n).padStart(3, '0');

export function load() {
  const S = json('sponsors.json'); const H = json('data/sponsors/house.json');
  return { S, H, main: mainSponsors(S.sponsors), open: MAX_MAIN - mainSponsors(S.sponsors).length };
}

// ── Rules a build refuses to break ─────────────────────────────────────────
export function problems({ S, H, main }) {
  const out = []; const cats = {};
  for (const s of main) { const c = H.categories[slug(s.name)]; if (!c) out.push(`${s.name} has no category in data/sponsors/house.json.`); else if (cats[c]) out.push(`${s.name} and ${cats[c]} share the category "${c}": one main sponsor per category.`); else cats[c] = s.name; }
  const names = new Set((S.sponsors || []).map((s) => slug(s.name)));
  for (const k of Object.keys(H.quotes)) if (!names.has(k)) out.push(`A quote is on file for ${k}, who is not a current sponsor.`);
  for (const [k, q] of Object.entries(H.quotes)) if (String(q).split(/\s+/).length > 40) out.push(`The quote from ${k} is over 40 words.`);
  const nums = H.founding.map((f) => f.number); if (new Set(nums).size !== nums.length || nums.some((n) => !(n >= 1 && n <= 100))) out.push('Founding numbers must be 1 to 100, each used once.');
  const perQ = {}; for (const q of H.questions) { const key = slug(q.sponsor) + ' ' + q.quarter; perQ[key] = (perQ[key] || 0) + 1; if (perQ[key] > 1) out.push(`${q.sponsor} has more than one question in ${q.quarter}: one per quarter.`); if (!names.has(slug(q.sponsor))) out.push(`A question is filed for ${q.sponsor}, who is not a current sponsor.`); }
  for (const e of H.episodes) if (e.verdict_changed) out.push(`The episode "${e.title}" records a changed verdict: an underwriter is credited at the end and never changes one.`);
  for (const l of H.ledger) if (typeof l.amount !== 'number' || !/^\d{4}-\d{2}$/.test(l.month) || !l.what) out.push('Each ledger line needs a month (YYYY-MM), an amount and what it was for.');
  for (const g of H.goals) if (g.monthly !== null && !(g.monthly > 0)) out.push(`The goal "${g.name}" has an amount that is not a positive number.`);
  for (const a of H.adoptions) if (!existsSync(join(root, 'skills', a.skill, 'SKILL.md'))) out.push(`An adoption names ${a.skill}, which is not a skill.`);
  return out;
}

// ── Pictures ────────────────────────────────────────────────────────────────
export function door({ main, open }) {
  const plates = Array.from({ length: MAX_MAIN }, (_, i) => main[i] || null);
  const plate = (s, i) => { const y = 96 + i * 78; return s
    ? `<g transform="translate(250,${y})"><rect width="300" height="58" rx="8" fill="#d9b96a" stroke="#8b6b2a" stroke-width="2"/><rect x="6" y="6" width="288" height="46" rx="5" fill="none" stroke="#8b6b2a" stroke-width="1"/><text x="150" y="37" text-anchor="middle" font-size="22" font-weight="700" fill="#3a2a10" ${SERIF}>${esc(cut(s.name, 22))}</text><rect width="60" height="58" rx="8" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;.5;0" dur="4s" begin="${i}s" repeatCount="indefinite"/><animate attributeName="x" values="0;240;0" dur="4s" begin="${i}s" repeatCount="indefinite"/></rect></g>`
    : `<g transform="translate(250,${y})"><rect width="300" height="58" rx="8" fill="none" stroke="#d9c69a" stroke-width="2" stroke-dasharray="7 6"/><text x="150" y="36" text-anchor="middle" font-size="16" fill="#ecdcb8">This plate is free</text></g>`; };
  const inner = `<rect x="210" y="30" width="380" height="330" rx="10" fill="#7a4a2e"/><rect x="226" y="46" width="348" height="314" rx="6" fill="#8f5a38"/><circle cx="546" cy="216" r="9" fill="#d9b96a"/>${plates.map(plate).join('')}${at(still(main.length ? 'tea' : 'wave'), 30, 150, 2.2)}<text x="400" y="78" text-anchor="middle" font-size="15" font-weight="700" fill="#f3e3c4" letter-spacing="2">SIMO'S OFFICE</text>`;
  return svg(640, 380, `The door of Simo's office with ${MAX_MAIN} brass nameplates. ${main.length ? main.map((s) => s.name).join(', ') + (main.length === 1 ? ' is' : ' are') + ' on the door.' : 'None is taken.'} ${open} ${open === 1 ? 'plate is' : 'plates are'} free.`, inner);
}
export function sealScroll({ S, H }) {
  const who = [...(S.sponsors || []).map((s) => s.name), ...H.founding.map((f) => f.name)]; const n = Math.max(6, who.length); const w = 120 + n * 92;
  const cells = Array.from({ length: n }, (_, i) => who[i] ? seal(who[i], 60 + i * 92, 62, 76) + `<text x="${98 + i * 92}" y="158" text-anchor="middle" font-size="11" fill="#5b6370">${esc(cut(who[i], 13))}</text>` : `<rect x="${64 + i * 92}" y="66" width="68" height="68" rx="8" fill="none" stroke="#cdbf9f" stroke-width="2" stroke-dasharray="5 5"/>`).join('');
  return svg(w, 190, `A scroll of sponsor seals. ${who.length ? who.join(', ') : 'No seals yet'}. ${n - who.length} places are empty.`, `<rect x="30" y="18" width="${w - 60}" height="154" fill="#fffdf8" stroke="#cfa97c" stroke-width="3"/><rect x="18" y="10" width="${w - 36}" height="14" rx="7" fill="#8b5a3c"/><rect x="18" y="166" width="${w - 36}" height="14" rx="7" fill="#8b5a3c"/><text x="${w / 2}" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="${B.ink}" ${SERIF}>With thanks to the sponsors</text>${cells}`, '#f3ead8');
}
export function lanterns({ main, H, open }) {
  const lit = [...main.map((s) => ({ name: s.name, big: true })), ...H.individuals.map((p) => ({ name: p.name }))]; const dark = Array.from({ length: open }, () => ({ big: true, off: true }));
  const all = [...lit, ...dark, ...Array.from({ length: Math.max(0, 9 - lit.length - dark.length) }, () => ({ off: true }))];
  const one = (l, i) => { const x = 70 + (i % 9) * 82, y = 70 + Math.floor(i / 9) * 150 + (i % 2) * 14, k = l.big ? 1 : 0.72; const fill = l.off ? '#3a3f48' : B.seal;
    return `<g transform="translate(${x},${y}) scale(${k})"><line x1="0" y1="-50" x2="0" y2="-32" stroke="#8a8f98" stroke-width="2"/><rect x="-12" y="-34" width="24" height="8" rx="3" fill="#cfa97c"/><ellipse cx="0" cy="0" rx="30" ry="27" fill="${fill}"${l.off ? '' : ' opacity=".96"'}/>${l.off ? '' : `<ellipse cx="0" cy="0" rx="13" ry="20" fill="#f2d27a" opacity=".55"><animate attributeName="opacity" values=".4;.7;.4" dur="${3 + (i % 3)}s" repeatCount="indefinite"/></ellipse>`}<rect x="-12" y="26" width="24" height="7" rx="3" fill="#cfa97c"/><line x1="0" y1="33" x2="0" y2="52" stroke="#c8452f" stroke-width="3"/>${l.name ? `<text x="0" y="74" text-anchor="middle" font-size="${l.big ? 13 : 15}" fill="#e7ebf0">${esc(cut(l.name, 12))}</text>` : ''}</g>`; };
  const rows = Math.ceil(all.length / 9);
  return svg(800, 60 + rows * 150, `A wall of lanterns. ${lit.length} ${lit.length === 1 ? 'is' : 'are'} lit${lit.length ? ', for ' + lit.map((l) => l.name).join(', ') : ''}. ${all.length - lit.length} are unlit and free.`, all.map(one).join(''), '#15181d');
}
export function envelopes(H) {
  const one = (e, i) => `<g transform="translate(${40 + i * 250},40)"><rect width="210" height="290" rx="14" fill="${B.seal}"/><path d="M0 14 Q105 120 210 14 L210 0 Q105 0 0 0Z" fill="#a8371f"/><circle cx="105" cy="92" r="30" fill="#f2d27a"/><text x="105" y="103" text-anchor="middle" font-size="${e.zh.length > 2 ? 17 : 26}" font-weight="700" fill="${B.seal}" ${SERIF} lang="zh-CN">${esc(e.zh)}</text><text x="105" y="178" text-anchor="middle" font-size="54" font-weight="800" fill="#f2d27a">${e.amount}</text><text x="105" y="206" text-anchor="middle" font-size="13" fill="#fbe9c9">one-off, in US dollars</text>${e.gets.match(/.{1,30}(?:\s|$)/g).slice(0, 4).map((l, k) => `<text x="105" y="${236 + k * 16}" text-anchor="middle" font-size="12" fill="#fff">${esc(l.trim())}</text>`).join('')}</g>`;
  return svg(800, 370, `Three red envelopes for Spring Festival, for one-off gifts of ${H.envelopes.map((e) => e.amount).join(', ')} US dollars.`, H.envelopes.map(one).join(''));
}
export function goalsScroll(H) {
  const rows = H.goals.map((g, i) => `<g transform="translate(70,${92 + i * 62})"><circle cx="10" cy="14" r="9" fill="none" stroke="${B.seal}" stroke-width="2.5"/><text x="34" y="13" font-size="17" font-weight="700" fill="${B.ink}">${esc(g.name)}</text><text x="34" y="33" font-size="12.5" fill="#5b6370">${esc(cut(g.does, 88))}</text><text x="624" y="-2" text-anchor="end" font-size="12" font-weight="700" fill="${g.monthly ? B.seal : '#8a8f98'}">${g.monthly ? '$' + g.monthly + ' a month' : 'amount to be set'}</text></g>`).join('');
  const h = 130 + H.goals.length * 62;
  return svg(740, h, `A scroll of ${H.goals.length} funding goals: ${H.goals.map((g) => g.name).join('; ')}.`, `<rect x="30" y="20" width="680" height="${h - 40}" fill="#fffdf8" stroke="#cfa97c" stroke-width="3"/><rect x="18" y="12" width="704" height="14" rx="7" fill="#8b5a3c"/><rect x="18" y="${h - 26}" width="704" height="14" rx="7" fill="#8b5a3c"/><text x="370" y="62" text-anchor="middle" font-size="19" font-weight="700" fill="${B.ink}" ${SERIF}>What the money is for, in order</text>${rows}`, '#f3ead8');
}
export function foundingWall(H) {
  const by = new Map(H.founding.map((f) => [f.number, f]));
  const cells = Array.from({ length: 100 }, (_, i) => { const n = i + 1, x = 40 + (i % 20) * 37, y = 70 + Math.floor(i / 20) * 44, f = by.get(n); return f ? seal(f.name, x, y, 32, pad3(n)) : `<rect x="${x}" y="${y}" width="32" height="32" rx="5" fill="none" stroke="#cdbf9f" stroke-width="1.5"/><text x="${x + 16}" y="${y + 20}" text-anchor="middle" font-size="9" fill="#a89a7a">${pad3(n)}</text>`; }).join('');
  return svg(820, 310, `The founding hundred: one hundred numbered seals. ${H.founding.length} are taken and ${100 - H.founding.length} are free.`, `<text x="410" y="44" text-anchor="middle" font-size="19" font-weight="700" fill="${B.ink}" ${SERIF}>The founding hundred: ${H.founding.length} taken, ${100 - H.founding.length} free</text>${cells}`);
}
export function colleague(name, colour) {
  const f = figure({ hair: 'bob', glasses: 'none', holds: 'cup', top: colour, animate: false });
  return svg(420, 250, `Simo and a colleague in ${name}'s colour, each holding a cup.`, `${at(still('tea'), 40, 30, 2.2)}${at(f.body, 210, 30, 2.2)}<text x="210" y="232" text-anchor="middle" font-size="14" fill="#5b6370">Simo, and a colleague from ${esc(cut(name, 24))}</text>`);
}
export function trophy(title, who, seals = []) {
  return svg(640, 360, `${title}. Awarded to ${who}.`, `<rect x="20" y="20" width="600" height="320" rx="14" fill="none" stroke="${B.rim}" stroke-width="3"/>${at(still('cheer'), 40, 110, 2)}<text x="400" y="86" text-anchor="middle" font-size="15" font-weight="700" fill="${B.seal}" letter-spacing="2">${esc(title.toUpperCase())}</text><text x="400" y="150" text-anchor="middle" font-size="34" font-weight="800" fill="${B.ink}" ${SERIF}>${esc(cut(who, 22))}</text><line x1="270" y1="172" x2="530" y2="172" stroke="${B.rim}" stroke-width="2"/>${seals.slice(0, 2).map((s, i) => seal(s, 330 + i * 90 - (seals.length > 1 ? 45 : 0), 200, 76)).join('')}<text x="400" y="318" text-anchor="middle" font-size="12" fill="#5b6370">A card from a mascot. It records thanks, not a qualification.</text>`);
}
export function thanks(name, number) {
  return svg(1200, 630, `Simo says thank you to ${name}${number ? ', founding supporter number ' + pad3(number) : ''}.`, `${at(still('cheer'), 90, 150, 4.2)}<text x="520" y="220" font-size="38" fill="#5b6370">Thank you,</text><text x="520" y="300" font-size="72" font-weight="800" fill="${B.ink}" ${SERIF}>${esc(cut(name, 16))}</text><text x="520" y="368" font-size="28" fill="${B.ink}">for keeping an open skills library open.</text>${seal(name, 520, 410, 130, number ? pad3(number) : '')}<text x="680" y="470" font-size="22" fill="#5b6370">github.com/mohitagw15856/pm-claude-skills</text><text x="680" y="505" font-size="20" fill="#8a8f98" lang="zh-CN">思墨 谢谢你</text>`);
}
export function wallpaper(name, wide) {
  const w = wide ? 2560 : 1170, h = wide ? 1440 : 2532, k = wide ? 9 : 8;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${FONT} role="img" aria-label="A wallpaper: Simo with a cup of tea on cream, and the seal of ${esc(name)} in the corner."><rect width="${w}" height="${h}" fill="${B.bgLight}"/>${at(still('tea'), w / 2 - 40 * k, h / 2 - 40 * k, k)}${seal(name, w - 260, h - 260, 160)}</svg>\n`;
}
export function plates(name, dataUri) {
  const out = {};
  for (const theme of ['light', 'dark']) for (const width of [830, 400, 260]) { const h = Math.round(width * 0.21); out[`${slug(name)}-${theme}-${width}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" role="img" aria-label="${esc(name)}"><rect width="${width}" height="${h}" rx="${Math.round(h * 0.12)}" fill="${theme === 'light' ? '#ffffff' : '#15181d'}"/><image href="${dataUri}" x="${Math.round(width * 0.08)}" y="${Math.round(h * 0.16)}" width="${Math.round(width * 0.84)}" height="${Math.round(h * 0.68)}" preserveAspectRatio="xMidYMid meet"/></svg>\n`; }
  return out;
}

// ── Documents ───────────────────────────────────────────────────────────────
export function pledge() {
  return `# Simo's sponsor pledge

Sponsors keep this library free. This page says what their money buys and what it never buys, in my words. It restates rules that already bind the project in [SPONSORS.md](../SPONSORS.md); where the two differ, that file wins.

## What a sponsor buys

- **Thanks, in public.** A plate on [my door](https://mohitagw15856.github.io/pm-claude-skills/sponsor-house.html), a seal on the scroll, a lit lantern, and the logo row at the top of the README.
- **A report.** Each month: views, visitors, referrers and downloads, from first-party sources. See [what you get back each month](../SPONSORS.md#what-you-get-back-each-month).
- **A fair place.** Three main sponsors at most, one per category, at equal size.

## What a sponsor never buys

1. **A recommendation inside a skill.** No unsponsored skill names a sponsor or links to one. \`scripts/check-sponsored-skills.mjs\` fails the build if one does without saying so at the top.
2. **A score, a rank or a verdict.** Eval scores, the leaderboard, the routing test and my verdicts in "Simo v. The Hype" are not for sale. An underwritten episode credits its underwriter at the end; the verdict is written before the credit is added.
3. **A default.** No agent instruction in this library steers an undecided user to a sponsor's product.
4. **Silence.** If a sponsor's product fails a check here, the result is published like any other.
5. **A second logo in its category.** A rival is offered the waiting list.

## What I will always say

- That a skill is sponsored, in its first line, and how to do the job without the paid product.
- That a referral code or a tracking tag is in a link, where one is.
- When a sponsorship ends, on the day it ends.

## If this pledge is broken

Open an issue and quote the line. A broken pledge is treated as a defect and fixed in the open.

_Simo is a mascot. This pledge is the project's, and the maintainer is answerable for it._
`;
}
export function yearReport(year, { S, H, main }) {
  const rel = releases().filter((r) => r.date.startsWith(String(year))); const F = facts(); const spent = H.ledger.filter((l) => l.month.startsWith(String(year)));
  return `# Simo's report to sponsors, ${year}

Written by \`scripts/build-sponsor-house.mjs\` from the repository's own records. Where a figure is missing, it says so.

## What was shipped

- **${rel.length} releases** are recorded in the changelog for ${year}${rel.length ? `, from v${rel[rel.length - 1].version} to v${rel[0].version}` : ''}.
- The library holds **${F.skills.toLocaleString('en-GB')} skill files**, of which **${F.withCase.toLocaleString('en-GB')}** have a written test case.

## What the money did

${spent.length ? spent.map((l) => `- ${l.month}: ${l.amount} for ${l.what}`).join('\n') : 'No ledger lines are published for this year. Income and spending have not been entered in `data/sponsors/house.json`, so I will not describe them.'}

## What did not work

- The right skill is first only ${(Math.round(F.first * 1000) / 10)}% of the time on the routing test, and in the first five ${(Math.round(F.infive * 1000) / 10)}% of the time. Finding is the weakest part of this library.
- ${F.seeded} of ${F.ruleSkills} rule-based skills have a review date set by a script. None has been read against the current rule by a named person.
- Several things were built and never tried where they run. They are listed in [lost and found](https://mohitagw15856.github.io/pm-claude-skills/simo-lost.html).

## Who was on the door

${(() => { const past = (json('data/sponsors/house.json').past || []).filter((p) => Number(p.since.slice(0, 4)) <= year && Number(p.removed.slice(0, 4)) >= year); const lines = [...main.map((s) => `- ${s.name}, since ${s.since}`), ...past.map((p) => `- ${p.name}, from ${p.since}; the placement was removed on ${p.removed}`)]; return lines.length ? lines.join('\n') : '- Nobody.'; })()}

## What is next

${H.goals.map((g) => `- ${g.name}: ${g.does}`).join('\n')}

_Thank you. A mascot wrote the sentences; the figures come from the files named in [docs/EIGHTY.md](../EIGHTY.md)._
`;
}

// ── The page ────────────────────────────────────────────────────────────────
const CSS = `
  .pic { max-width: 100%; height: auto; border-radius: 14px; display: block; margin: 12px 0; }
  .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; }
  .card { border: 1px solid var(--border, #343a41); border-radius: 14px; padding: 12px 16px; } .card h3 { margin: 4px 0 6px; }
  table.t { border-collapse: collapse; width: 100%; } table.t td, table.t th { border-bottom: 1px solid var(--border, #343a41); padding: 8px 6px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  .foot { margin-top: 44px; border-top: 1px solid var(--border, #343a41); padding-top: 14px; }
`;
export function housePage(L) {
  const { S, H, main, open } = L; const doc = (p, label) => `<a href="${BLOB}${p}">${label}</a>`; const img = (f, alt) => `<img class="pic" src="simo/sponsors/${f}" alt="${esc(alt)}" loading="lazy" />`;
  const none = (list, word) => (list.length ? '' : `<p class="small">No ${word} yet.</p>`);
  const body = `  <div class="hero"><div class="stage"><img src="simo/tea.svg" width="130" height="130" alt="Simo holding a cup of tea" /></div><div>
  <h1>Simo's sponsor room</h1><p class="lead" lang="zh-CN">思墨的会客室</p>
  <p class="lead">Sponsors keep the library free. This room shows who they are, what is open, and exactly what a sponsor gets and never gets. ${open} of ${MAX_MAIN} main places ${open === 1 ? 'is' : 'are'} open.</p>
  <p><a class="btn primary" href="${esc(S.contact)}">Ask about a main place</a> <a class="btn" href="${esc(S.sponsorUrl)}">Sponsor as a person</a> <a class="btn" href="sponsor-stats.html">The numbers</a></p></div></div>
  <section class="panel"><h2>The door</h2>${img('door.svg', `Simo's office door with ${MAX_MAIN} brass nameplates; ${main.length} taken and ${open} free.`)}
  <p>Three plates, never more, at equal size. ${esc(H.category_rule)}</p>
  <table class="t"><thead><tr><th scope="col">Plate</th><th scope="col">Category</th><th scope="col">In their words</th></tr></thead><tbody>${Array.from({ length: MAX_MAIN }, (_, i) => main[i] ? `<tr><td><strong>${esc(main[i].name)}</strong>, since ${esc(main[i].since)}</td><td>${esc(H.categories[slug(main[i].name)] || '')}</td><td>${H.quotes[slug(main[i].name)] ? '“' + esc(H.quotes[slug(main[i].name)]) + '”' : '<span class="small">No quote supplied.</span>'}</td></tr>` : `<tr><td>Free</td><td>Any category not already taken</td><td></td></tr>`).join('')}</tbody></table></section>
  <section class="panel"><h2>What a main place includes</h2><div class="row">
  <div class="card"><h3>Numbers before you buy</h3><p><a href="sponsor-stats.html">The reach page</a> shows stars, views, visitors, referrers and downloads, from GitHub and the registries.</p></div>
  <div class="card"><h3>A report each month</h3><p>Views, visitors, referrers, downloads and, if you want it, clicks through a counting address. ${doc('SPONSORS.md#what-you-get-back-each-month', 'What it contains')}.</p></div>
  <div class="card"><h3>More than the README</h3><p>The same term covers the README row, the site wall, the release notes line and, as a separate placement, the Chinese README and its mirrors. ${doc('SPONSORS.md#placements-for-companies', 'Placements')}.</p></div>
  <div class="card"><h3>Proof, if it is true</h3><p>If your product has been tested with the library, your plate links to the test on <a href="works-with.html">the works-with page</a>. If it has not, it does not.</p></div>
  <div class="card"><h3>One file from you</h3><p>Send one logo. <code>node scripts/build-sponsor-house.mjs logo</code> makes light and dark plates at the three widths the row uses.</p></div>
  <div class="card"><h3>A trial term</h3><p>${esc(H.trial)}</p></div>
  <div class="card"><h3>Your own two lines</h3><p>A quote of up to forty words, in your words, beside your plate. It is never written for you.</p></div>
  <div class="card"><h3>Plain terms</h3><p>${esc(H.notice)} ${doc('SPONSORS.md#terms', 'All terms')}.</p></div></div></section>
  <section class="panel"><h2>Her pledge</h2><p>Sponsors buy thanks, never a recommendation inside a skill, a score, a rank or a verdict. ${doc('docs/SPONSOR-PLEDGE.md', 'Read the pledge')}.</p></section>
  <section class="panel"><h2>Red envelopes <span lang="zh-CN">红包</span></h2>${img('envelopes.svg', `Three red envelopes: ${H.envelopes.map((e) => e.amount + ' dollars').join(', ')}.`)}
  <p>For Spring Festival: a one-off gift in a lucky amount, through <a href="${esc(S.sponsorUrl)}">GitHub Sponsors</a> as a custom one-time amount.</p><ul>${H.envelopes.map((e) => `<li><strong>$${e.amount}</strong>: ${esc(e.gets)}</li>`).join('')}</ul></section>
  <section class="panel"><h2>The lantern wall</h2>${img('lanterns.svg', 'A wall of lanterns, lit for sponsors and unlit where a place is free.')}</section>
  <section class="panel"><h2>The founding hundred</h2>${img('founding.svg', `One hundred numbered seals; ${H.founding.length} taken.`)}<p>The first hundred people to send a triple-luck envelope get a numbered seal, 001 to 100. A number is never issued twice.</p></section>
  <section class="panel"><h2>Adopt a skill</h2><p>${esc(H.adoption_note)}</p>${H.adoptions.length ? `<ul>${H.adoptions.map((a) => `<li><a href="skill/${esc(a.skill)}.html">${esc(a.skill)}</a>, kept sharp by ${esc(a.by)}</li>`).join('')}</ul>` : none(H.adoptions, 'skill has been adopted')}</section>
  <section class="panel"><h2>What the money is for</h2>${img('goals.svg', 'A scroll of funding goals.')}<p class="small">Amounts are not set yet, so none is shown.</p>
  <h3>The ledger</h3>${H.ledger.length ? `<table class="t"><thead><tr><th scope="col">Month</th><th scope="col">Amount</th><th scope="col">For</th></tr></thead><tbody>${H.ledger.map((l) => `<tr><td>${esc(l.month)}</td><td>${esc(l.amount)}</td><td>${esc(l.what)}</td></tr>`).join('')}</tbody></table>` : '<p class="small">No lines have been entered. Simo keeps the book; she does not make up figures for it.</p>'}</section>
  <section class="panel"><h2>Other ways in</h2><div class="row">
  <div class="card"><h3>Sponsor a language</h3><p>Pay for a native speaker to review one language. Open: ${H.languages.filter((l) => !l.sponsor).map((l) => `<span lang="${esc(l.code)}">${esc(l.name)}</span>`).join(', ') || 'none'}.</p></div>
  <div class="card"><h3>Sponsor a review</h3><p>Pay a named practitioner to read the skills in your field. ${doc('docs/EXPERT-REVIEW-PROGRAM.md', 'How reviews work')}.</p></div>
  <div class="card"><h3>The scholarship desk</h3><p>Fund one month of the Skill Cup for students or teachers. Each winner gets a card with two seals.${none(H.scholarships, 'month has been funded')}</p></div>
  <div class="card"><h3>The Cup prize</h3><p>Fund the monthly prize. ${doc('docs/SPONSOR-THE-CUP.md', 'How it works')}.</p></div>
  <div class="card"><h3>The apprentice fund</h3><p>A small bounty for a first-time contributor's first merged skill, with papers signed by Simo.${none(H.apprentices, 'apprentice has been paid')}</p></div>
  <div class="card"><h3>An underwritten episode</h3><p>Underwrite one trial or one comic. You are credited at the end. The verdict is written first and is not shown to you before it is published.${none(H.episodes, 'episode has been underwritten')}</p></div>
  <div class="card"><h3>A sponsor's question</h3><p>Each main sponsor may put one real work problem to <a href="simo-letters.html">Letters to Simo</a> each quarter. The answer is public.${none(H.questions, 'question has been asked')}</p></div>
  <div class="card"><h3>A colleague in your colour</h3><p>A drawn colleague beside Simo in a colour you choose, made only when you ask for one. <a href="simo/sponsors/colleague-sample.svg">A sample</a>.</p></div></div></section>
  <p class="small foot"><a href="simo-office.html">Simo's office</a> · <a href="sponsor.html">Sponsor page</a> · ${doc('SPONSORS.md', 'SPONSORS.md')} · Simo is a mascot. Terms are in SPONSORS.md and are agreed with the maintainer, not with a drawing.</p>`;
  return page({ file: 'sponsor-house.html', title: "Simo's sponsor room | PM Skills", description: 'Who sponsors the library, which places are open, and what a sponsor gets and never gets.', body, css: CSS });
}

export function outputs() {
  const L = load(); const out = {}; const both = (name, s) => { out['docs/brand/sponsors/' + name] = s; out['web/simo/sponsors/' + name] = s; };
  both('door.svg', door(L)); both('seal-scroll.svg', sealScroll(L)); both('lanterns.svg', lanterns(L)); both('envelopes.svg', envelopes(L.H)); both('goals.svg', goalsScroll(L.H)); both('founding.svg', foundingWall(L.H));
  both('colleague-sample.svg', colleague('Your company', '#2f6b47')); both('trophy-sample.svg', trophy('Skill Cup prize', 'This month\'s winner', ['Simo', 'Sponsor'])); both('apprentice-sample.svg', trophy('Apprenticeship papers', 'A new contributor', ['Simo'])); both('thanks-sample.svg', thanks('your-handle', 0));
  out['web/sponsor-house.html'] = housePage(L); out['docs/SPONSOR-PLEDGE.md'] = pledge(); out['docs/sponsors/REPORT-2026.md'] = yearReport(2026, L);
  return out;
}

function selftest() {
  const t = []; const ok = (n, c) => t.push([n, !!c]); const L = load();
  ok('the live data breaks no rule', problems(L).length === 0);
  const two = { ...L, main: [{ name: 'A Co' }, { name: 'B Co' }], H: { ...L.H, categories: { 'a-co': 'hosting', 'b-co': 'hosting' } } };
  ok('two sponsors in one category are refused', problems(two).some((p) => /share the category/.test(p)));
  ok('a sponsor with no category is refused', problems({ ...L, main: [{ name: 'New Co' }] }).some((p) => /no category/.test(p)));
  ok('a quote for a stranger is refused', problems({ ...L, H: { ...L.H, quotes: { stranger: 'hello' } } }).some((p) => /not a current sponsor/.test(p)));
  ok('a founding number cannot be used twice', problems({ ...L, H: { ...L.H, founding: [{ name: 'a', number: 7 }, { name: 'b', number: 7 }] } }).length === 1);
  ok('two questions in a quarter are refused', problems({ ...L, H: { ...L.H, questions: [{ sponsor: L.main[0] ? L.main[0].name : 'x', quarter: '2027-Q1' }, { sponsor: L.main[0] ? L.main[0].name : 'x', quarter: '2027-Q1' }] } }).some((p) => /one per quarter/.test(p)));
  ok('a changed verdict is refused', problems({ ...L, H: { ...L.H, episodes: [{ title: 't', verdict_changed: true }] } }).length === 1);
  ok('an adoption of a missing skill is refused', problems({ ...L, H: { ...L.H, adoptions: [{ skill: 'no-such-skill-here', by: 'x' }] } }).length === 1);
  ok('the door has three plates and says how many are free', (door(L).match(/This plate is free/g) || []).length === L.open && L.open + L.main.length === 3);
  ok('an empty door is drawn', /None is taken/.test(door({ main: [], open: 3 })));
  ok('the founding wall has a hundred places', (foundingWall(L.H).match(/<rect x=/g) || []).length + L.H.founding.length === 100);
  ok('a taken founding number shows its seal', /number 007/.test(foundingWall({ founding: [{ name: 'ada', number: 7 }] })));
  ok('goals with no amount say so', /amount to be set/.test(goalsScroll(L.H)) || L.H.goals.every((g) => g.monthly));
  ok('the pledge names the five things money never buys', (pledge().match(/^\d\. \*\*/gm) || []).length === 5);
  ok('the report invents no money', L.H.ledger.length > 0 || /have not been entered/.test(yearReport(2026, L)));
  ok('plates come in two themes and three widths', Object.keys(plates('Acme', 'data:image/svg+xml;base64,AA==')).length === 6);
  ok('the kit card carries the number', /number 007/.test(thanks('ada', 7)));
  const out = outputs();
  ok('no output prints undefined or NaN', Object.values(out).every((v) => !/\bundefined\b|\bNaN\b/.test(v)));
  ok('no em dash in new words', Object.values(out).every((v) => !v.includes('\u2014')));
  const bad = t.filter((x) => !x[1]); for (const [n, p] of t) console.log(`${p ? '✓' : '✗'} ${n}`); console.log(`${t.length - bad.length} of ${t.length} cases pass.`); return bad.length === 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2); const flag = (n) => { const i = a.indexOf('--' + n); return i === -1 ? undefined : a[i + 1]; };
  const put = (dir, files) => { mkdirSync(dir, { recursive: true }); for (const [f, s] of Object.entries(files)) writeFileSync(join(dir, f), s); console.log(`Wrote ${Object.keys(files).length} files to ${dir}`); };
  if (a.includes('--selftest')) process.exit(selftest() ? 0 : 1);
  if (a[0] === 'kit') { const who = a[1]; if (!who || who.startsWith('--')) { console.error('Usage: kit <handle> [--number 7] [--out dir]'); process.exit(2); } const n = Number(flag('number')) || 0; put(flag('out') || join(process.cwd(), 'simo-kit-' + slug(who)), { 'seal.svg': sealSvg(who, { size: 400, number: n ? pad3(n) : '' }) + '\n', 'thank-you.svg': thanks(who, n), 'wallpaper-desktop.svg': wallpaper(who, true), 'wallpaper-phone.svg': wallpaper(who, false) }); process.exit(0); }
  if (a[0] === 'logo') { const file = a[1], name = flag('name'); if (!file || !name || !existsSync(file)) { console.error('Usage: logo <file.svg|png> --name "Acme" [--out dir]'); process.exit(2); } const mime = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' }[extname(file).toLowerCase()]; if (!mime) { console.error('A logo is an SVG, PNG or JPEG file.'); process.exit(2); } put(flag('out') || join(process.cwd(), 'sponsor-logo-' + slug(name)), plates(name, `data:${mime};base64,${readFileSync(file).toString('base64')}`)); console.log(`From ${basename(file)}. Plates for a README must be served as files; check each one by eye before it is used.`); process.exit(0); }
  if (a[0] === 'colleague') { const name = flag('name'), colour = flag('colour'); if (!name || !/^#[0-9a-fA-F]{6}$/.test(colour || '')) { console.error('Usage: colleague --name "Acme" --colour "#2f6b47" [--out file.svg]'); process.exit(2); } const f = flag('out') || join(process.cwd(), 'colleague-' + slug(name) + '.svg'); writeFileSync(f, colleague(name, colour)); console.log('Wrote ' + f); process.exit(0); }
  const L = load(); const wrong = problems(L); if (wrong.length) { console.error('Sponsor rules broken:\n- ' + wrong.join('\n- ')); process.exit(1); }
  const out = outputs(); const stale = [];
  for (const [p, body] of Object.entries(out)) { const full = join(root, p); if (a.includes('--check')) { if (!existsSync(full) || readFileSync(full, 'utf8') !== body) stale.push(p); continue; } mkdirSync(dirname(full), { recursive: true }); writeFileSync(full, body); }
  if (a.includes('--check')) { if (stale.length) { console.error(`The sponsor room is out of date (${stale.length} files, first ${stale[0]}): run node scripts/build-sponsor-house.mjs`); process.exit(1); } console.log(`Sponsor room: ${Object.keys(out).length} files up to date. ✓`); } else console.log(`Sponsor room: wrote ${Object.keys(out).length} files.`);
}
