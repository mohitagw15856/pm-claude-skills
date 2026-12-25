#!/usr/bin/env node
// Simo's command: the things the mascot does that are not pictures on a page.
//
//   node scripts/simo.mjs say <pose> "one line"            Simo in a terminal (wave, tick, worry, think, sleep, read)
//   node scripts/simo.mjs card --name <login> --pr <n> [--what "fixed the lease skill"] [--out card.svg]
//                                                           a thank-you card for a merged contribution, and the comment to post
//   node scripts/simo.mjs react <running|passed|failed|merged> [--name <login>]
//                                                           the comment Simo would leave on a pull request
//   node scripts/simo.mjs release-art --version v95.0.0 --name "Simo everywhere" --bullet a --bullet b --bullet c --out art.svg
//   node scripts/simo.mjs report [--year 2026] [--log <file>] [--out report.html]
//                                                           a year of checks, from the local log that law-check --log writes
//   node scripts/simo.mjs --selftest
//
// Nothing here posts anything or reaches the network. card and react print a
// comment for a person to post. Zero dependencies.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { simoParts, BRAND as B } from './lib/mascot.mjs';
import { releaseArt } from './build-simo-kit.mjs';
import { simoSays, ASCII_POSES } from '../bin/simo-ascii.mjs';

const RAW = 'https://raw.githubusercontent.com/mohitagw15856/pm-claude-skills/main/docs/brand/';
const FONT = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',Helvetica,Arial,sans-serif"`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// A GitHub login: letters, digits and single hyphens. Anything else is refused, since it goes into a comment.
export const login = (s) => { if (!/^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/.test(String(s))) throw new Error(`"${s}" is not a GitHub login`); return String(s); };
const plain = (s, max) => String(s).replace(/[\u0000-\u001f\u007f<>`\[\]()!|*_~#@]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export function card({ name, pr, what = '' }) {
  const who = login(name), n = Number(pr); if (!Number.isInteger(n) || n < 1) throw new Error('--pr must be a pull request number');
  const did = plain(what, 60); const W = 800, H = 420;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="Thank you, ${who}, for pull request ${n} to PM Skills. Simo, the mascot, cheers.">
  <rect width="${W}" height="${H}" rx="24" fill="${B.bgLight}"/>
  <circle cx="170" cy="215" r="150" fill="${B.sage}" opacity=".45"/>
  <g transform="translate(40,85) scale(3.2)">${simoParts('cheer', 'light', { animate: false }).body}</g>
  <text x="340" y="110" font-size="20" font-weight="700" fill="${B.seal}" letter-spacing="1">THANK YOU · 谢谢</text>
  <text x="340" y="176" font-size="${who.length > 16 ? 40 : 54}" font-weight="800" fill="${B.ink}">${esc(who)}</text>
  <text x="340" y="226" font-size="24" fill="${B.ink}" opacity=".85">Pull request #${n} is merged into PM Skills.</text>
  ${did ? `<text x="340" y="264" font-size="21" fill="${B.ink}" opacity=".7">${esc(did)}</text>` : ''}
  <text x="340" y="356" font-size="17" fill="${B.ink}" opacity=".55">github.com/mohitagw15856/pm-claude-skills</text>
</svg>
`;
  const comment = `<img src="${RAW}simo-cheer.svg" width="96" align="right" alt="Simo, the PM Skills mascot, cheering">\n\nThank you, @${who}. Pull request #${n} is merged${did ? `: ${did}` : ''}.\n\nSimo read it twice. You are now in the contributors list in the README.\n`;
  return { svg, comment };
}

const REACT = {
  running: ['read', 'Simo is reading this. The checks are running.'],
  passed: ['tick', 'Every check passed. A maintainer still reads it before it merges.'],
  failed: ['think', 'A check did not pass. Open the failing check for the line it stopped on; `npm run check` runs the same gates on your machine.'],
  merged: ['cheer', 'Merged. Thank you.'],
};
export function react(state, name) {
  if (!REACT[state]) throw new Error(`react takes one of: ${Object.keys(REACT).join(', ')}`);
  const [pose, line] = REACT[state];
  return `<img src="${RAW}simo-${pose}.svg" width="72" align="right" alt="Simo, the PM Skills mascot">\n\n${name ? `@${login(name)}, ` : ''}${name ? line[0].toLowerCase() + line.slice(1) : line}\n`;
}

export function report(lines, year) {
  const rows = lines.map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((r) => r && typeof r.date === 'string' && r.date.startsWith(String(year)) && typeof r.check === 'string' && Number.isFinite(r.findings));
  const by = {}; for (const r of rows) { by[r.check] ||= { runs: 0, findings: 0 }; by[r.check].runs++; by[r.check].findings += r.findings; }
  const months = new Set(rows.map((r) => r.date.slice(0, 7)));
  return { year, runs: rows.length, findings: rows.reduce((a, r) => a + r.findings, 0), clean: rows.filter((r) => !r.findings).length, months_active: months.size, by_check: by, top: Object.entries(by).sort((a, b) => b[1].findings - a[1].findings).map(([k]) => k)[0] || null };
}
export function reportHtml(r) {
  const face = simoParts(r.runs ? 'cheer' : 'sleep', 'light', { animate: false }).body;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Simo's report for ${r.year}</title>
<style>body{margin:0;background:#fbf7ef;color:#2b2f36;font:17px/1.6 system-ui,-apple-system,"Segoe UI","PingFang SC",sans-serif}main{max-width:680px;margin:0 auto;padding:30px 22px 60px}h1{font-size:30px;margin:8px 0}.big{font-size:54px;font-weight:800;color:#c8452f;line-height:1.1}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #e6dfd1}.small{font-size:14px;opacity:.7}</style></head>
<body><main>
<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 80 80" role="img" aria-label="Simo, the PM Skills mascot">${face}</svg>
<h1>Simo's report for ${r.year}</h1>
${r.runs ? `<p class="big">${r.runs} check${r.runs === 1 ? '' : 's'}</p>
<p>${r.findings} point${r.findings === 1 ? '' : 's'} found before a paper went out. ${r.clean} run${r.clean === 1 ? '' : 's'} found nothing. Active in ${r.months_active} month${r.months_active === 1 ? '' : 's'}.${r.top && r.by_check[r.top].findings ? ` The check that found most: <strong>${esc(r.top)}</strong>.` : ''}</p>
<table><thead><tr><th scope="col">Check</th><th scope="col">Runs</th><th scope="col">Points found</th></tr></thead><tbody>
${Object.entries(r.by_check).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.runs}</td><td>${v.findings}</td></tr>`).join('\n')}
</tbody></table>` : '<p>No checks were logged this year. Add <code>--log</code> to <code>node scripts/law-check.mjs</code> to keep a count.</p>'}
<p class="small">Made on this machine from a log that holds only dates, check names and counts. No file name or content is kept, and nothing was sent anywhere. A count of points found is not a count of mistakes: some are false alarms.</p>
</main></body></html>
`;
}

function selftest() {
  const c = card({ name: 'octo-cat', pr: 12, what: 'fixed <b>the</b> [lease](x) skill' });
  const refused = (f) => { try { f(); return false; } catch { return true; } };
  const r = report(['{"date":"2026-03-01","check":"amounts","findings":2}', '{"date":"2026-03-09","check":"terms","findings":0}', '{"date":"2025-03-09","check":"terms","findings":9}', 'not json', '{"date":"2026-05-01","check":"amounts","findings":1}'], 2026);
  const t = [
    ['a card names the contributor and the pull request', c.svg.includes('octo-cat') && c.svg.includes('#12') && c.comment.includes('@octo-cat')],
    ['markup in what was done is taken out of the card and the comment', !/<b>|\[lease\]|\(x\)/.test(c.svg + c.comment)],
    ['a name that is not a GitHub login is refused', refused(() => card({ name: 'a b](http://x)', pr: 1 })) && refused(() => react('merged', '@everyone')) && refused(() => login('-x'))],
    ['a pull request number must be a whole number', refused(() => card({ name: 'a', pr: '1; rm' }))],
    ['each reaction uses a pose that suits it and never claims a review happened', react('passed').includes('simo-tick') && react('passed').includes('still reads it') && react('failed').includes('simo-think') && refused(() => react('approved'))],
    ['the report counts only the year asked for and skips broken lines', r.runs === 3 && r.findings === 3 && r.clean === 1 && r.months_active === 2 && r.top === 'amounts'],
    ['the report page says a point found is not always a mistake and loads nothing', reportHtml(r).includes('false alarms') && !/src=|href=|<script/.test(reportHtml(r))],
    ['an empty year gives a page that says so', reportHtml(report([], 2026)).includes('No checks were logged')],
    ['every terminal pose prints a line', ASCII_POSES.every((p) => simoSays(p, 'x').split('\n').length === 6)],
    ['control characters are taken out of what Simo says in a terminal', !/\u001b/.test(simoSays('wave', 'a\u001b[31mb'))],
  ];
  let fail = 0;
  for (const [name, ok] of t) { console.log(`${ok ? '  ✓' : '  ✗'} ${name}`); if (!ok) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`);
  process.exit(fail ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2); const cmd = argv[0];
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] !== undefined ? argv[i + 1] : d; };
  const all = (n) => argv.flatMap((a, i) => (a === '--' + n && argv[i + 1] !== undefined ? [argv[i + 1]] : []));
  try {
    if (argv.includes('--selftest')) selftest();
    else if (cmd === 'say') console.log(simoSays(argv[1] || 'wave', argv[2] || 'I check before you sign.'));
    else if (cmd === 'card') { const c = card({ name: arg('name'), pr: arg('pr'), what: arg('what') }); if (arg('out')) { writeFileSync(arg('out'), c.svg); console.error(`Wrote ${arg('out')}`); } console.log(c.comment); }
    else if (cmd === 'react') console.log(react(argv[1], arg('name')));
    else if (cmd === 'release-art') { const b = all('bullet'); if (!arg('version') || !arg('name') || b.length !== 3 || !arg('out')) throw new Error('release-art needs --version, --name, three --bullet lines and --out'); writeFileSync(arg('out'), releaseArt([arg('version'), arg('name'), b])); console.log(`Wrote ${arg('out')}`); }
    else if (cmd === 'report') {
      const file = arg('log', join(homedir(), '.pm-skills', 'simo-log.jsonl')); const year = Number(arg('year', String(new Date().getFullYear())));
      const r = report(existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean) : [], year);
      if (arg('out')) { writeFileSync(arg('out'), reportHtml(r)); console.log(`Wrote ${arg('out')}`); }
      console.log(simoSays(r.runs ? 'tick' : 'sleep', r.runs ? `${r.runs} checks in ${year}, ${r.findings} points found, ${r.clean} clean.` : `No checks logged in ${year}. Add --log to law-check to keep a count.`));
    }
    else { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 15).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(cmd ? 2 : 0); }
  } catch (e) { console.error(e.message); process.exit(2); }
}
