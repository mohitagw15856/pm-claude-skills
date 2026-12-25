#!/usr/bin/env node
// Everything with Simo, the mascot, in it, generated from scripts/lib/mascot.mjs so there is one Simo.
//
//   docs/brand/simo.svg, simo-mark.svg          the mark, with and without a background
//   docs/brand/simo-<pose>{,-dark}.svg         eight animated poses for light and dark pages
//   docs/brand/simo-poses.svg                  all eight on one sheet
//   docs/readme-assets/simo-checker{,-light}.svg   Simo finding four mistakes in a contract (the README's opening picture)
//   web/docs-assets/social-simo.svg            the 1280 by 640 social image
//   web/simo.svg                               the site icon
//
//   node scripts/build-mascot.mjs            write them all
//   node scripts/build-mascot.mjs --check    exit 1 if any is out of date
//   node scripts/build-mascot.mjs --png      also render web/docs-assets/social-simo.png (needs CHROMIUM_PATH and PLAYWRIGHT_PATH)
//   node scripts/build-mascot.mjs --selftest
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { simoParts, simoSvg, BRAND as B, POSES } from './lib/mascot.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONT = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei','Noto Sans CJK SC',Helvetica,Arial,sans-serif"`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function mark(withBackground) {
  const p = simoParts('wave', 'light', { animate: false });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 80 80" role="img" aria-label="Simo, the PM Skills mascot">
  ${withBackground ? `<rect width="80" height="80" rx="18" fill="${B.sage}"/>` : ''}
  ${p.body}
</svg>
`;
}
export function sheet() {
  const names = Object.keys(POSES); const W = 960, H = Math.ceil(names.length / 4) * 150, cell = W / 4;
  const cells = names.map((n, i) => {
    const x = (i % 4) * cell, y = Math.floor(i / 4) * 150;
    return `<g transform="translate(${x + cell / 2 - 48},${y + 12}) scale(1.2)">${simoParts(n, 'light', { animate: false }).body}</g><text x="${x + cell / 2}" y="${y + 136}" text-anchor="middle" font-size="14" fill="${B.ink}" opacity=".7">${n}</text>`;
  }).join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="Simo, the PM Skills mascot, in ${names.length} poses: ${names.join(', ')}">
  <rect width="${W}" height="${H}" rx="16" fill="${B.bgLight}"/>
  ${cells}
</svg>
`;
}
const FINDINGS = [
  ['Sum in words does not match the digits', '壹亿柒仟贰佰万元整  ≠  ¥172,800,000.00'],
  ['The two languages disagree', 'Clause 11: 21 days in English, 14 日 in Chinese'],
  ['Credit code has a wrong check character', '91110105MA7KQ2XH38: the last character should be 3'],
  ['One party, two spellings', 'Halden Earthworks / Haldon Earthworks'],
];
export function checker(theme) {
  const dark = theme === 'dark';
  const c = dark ? { bg: B.bgDark, card: '#1f242b', line: '#3a424d', ink: '#eef1f4', muted: '#9aa4b1', paper: '#f4f1ea', mark: '#f2b3bf' } : { bg: B.bgLight, card: '#ffffff', line: '#e6dfd2', ink: B.ink, muted: '#69707a', paper: '#ffffff', mark: '#f2b3bf' };
  const W = 920, H = 320;
  const simo = simoParts('read', theme);
  const rows = [58, 74, 90, 106, 130, 146, 162, 186, 202, 218];
  const hot = [1, 4, 6, 8];
  const paper = rows.map((y, i) => `<rect x="268" y="${y + 36}" width="${[150, 176, 132, 168, 180, 120, 172, 156, 178, 96][i]}" height="7" rx="3.5" fill="${hot.includes(i) ? c.mark : '#d9d4c8'}"${hot.includes(i) ? ` class="hit h${hot.indexOf(i)}"` : ''}/>`).join('');
  const chips = FINDINGS.map(([t, s], i) => `<g class="chip c${i}"><rect x="496" y="${72 + i * 52}" width="400" height="44" rx="10" fill="${c.card}" stroke="${c.line}"/><circle cx="518" cy="${94 + i * 52}" r="9" fill="${B.blossom}"/><path d="M514.5 ${90.5 + i * 52}l7 7m0-7l-7 7" stroke="${B.ink}" stroke-width="2" stroke-linecap="round"/><text x="536" y="${90 + i * 52}" font-size="13.5" font-weight="700" fill="${c.ink}">${esc(t)}</text><text x="536" y="${107 + i * 52}" font-size="11.5" fill="${c.muted}">${esc(s)}</text></g>`).join('\n  ');
  const delays = FINDINGS.map((_, i) => `.c${i},.h${i}{animation-delay:${(0.8 + i * 1.3).toFixed(1)}s}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="Simo, the PM Skills mascot, a small cartoon lawyer, reads a bilingual contract through a magnifying glass. Four mistakes appear one after another: the sum in words does not match the digits, the English and Chinese versions give different periods, a credit code has a wrong check character, and one party is spelled two ways. No model is used and nothing is uploaded.">
  <style>${simo.css}
    @keyframes chip{0%{opacity:0;transform:translateX(14px)}5%,86%{opacity:1;transform:none}94%,100%{opacity:0;transform:none}}
    .chip{opacity:0;animation:chip 11s ease-out infinite}
    @keyframes hit{0%{opacity:.25}5%,86%{opacity:1}94%,100%{opacity:.25}}
    .hit{opacity:.25;animation:hit 11s ease-out infinite}
    ${delays}
    @media (prefers-reduced-motion: reduce){.chip,.hit{animation:none!important;opacity:1!important}}
  </style>
  <rect width="${W}" height="${H}" rx="16" fill="${c.bg}"/>
  <text x="32" y="42" font-size="21" font-weight="700" fill="${c.ink}">Four mistakes in a bilingual contract. Found in one second.</text>
  <g transform="translate(18,84) scale(2.7)">${simo.body}</g>
  <rect x="246" y="72" width="226" height="208" rx="10" fill="${c.paper}" stroke="${dark ? '#0b0d10' : c.line}" stroke-width="1.5"/>
  <text x="268" y="${72 + 20}" font-size="9.5" font-weight="700" fill="#8a8477" letter-spacing=".08em">SUBCONTRACT · 分包合同</text>
  ${paper}
  ${chips}
  <text x="496" y="${H - 22}" font-size="12.5" fill="${c.muted}">No model. No upload. The page cannot make a network request.</text>
</svg>
`;
}
export function social() {
  const W = 1280, H = 640; const simo = simoParts('wave', 'light', { animate: false });
  const serif = `font-family="'Songti SC','STSong','Noto Serif CJK SC','SimSun','PingFang SC',serif"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT} role="img" aria-label="PM Skills: skills for AI agents, one Markdown file each. Simo, a small cartoon lawyer in a black robe and red scarf with round glasses and a plum blossom in her hair, waves hello.">
  <rect width="${W}" height="${H}" fill="${B.bgLight}"/>
  <circle cx="262" cy="330" r="240" fill="${B.sage}" opacity=".45"/>
  <circle cx="1170" cy="96" r="120" fill="${B.sky}" opacity=".5"/>
  <circle cx="1080" cy="610" r="150" fill="${B.blossom}" opacity=".4"/>
  <circle cx="520" cy="70" r="26" fill="${B.sun}" opacity=".8"/>
  <g transform="translate(40,92) scale(5.5)">${simo.body}</g>
  <text x="560" y="212" font-size="104" font-weight="800" fill="${B.ink}" letter-spacing="-2">PM Skills</text>
  <text x="564" y="280" font-size="35" fill="${B.ink}" opacity=".82">Skills for AI agents. One Markdown file each.</text>
  <text x="564" y="334" font-size="33" fill="${B.ink}" opacity=".82">给 AI 智能体的技能库 · 一个文件，一项技能</text>
  <rect x="564" y="382" width="600" height="64" rx="32" fill="${B.ink}"/>
  <text x="864" y="424" text-anchor="middle" font-size="27" font-weight="600" fill="${B.bgLight}">Hi, I'm Simo 思墨. I check before you sign.</text>
  <rect x="564" y="486" width="54" height="54" rx="11" fill="${B.seal}" transform="rotate(-6 591 513)"/>
  <text x="591" y="531" text-anchor="middle" font-size="40" font-weight="700" fill="${B.bgLight}" transform="rotate(-6 591 513)" ${serif}>技</text>
  <text x="642" y="523" font-size="25" fill="${B.ink}" opacity=".6">github.com/mohitagw15856/pm-claude-skills</text>
</svg>
`;
}
export function outputs() {
  const o = {};
  o['docs/brand/simo.svg'] = mark(true);
  o['docs/brand/simo-mark.svg'] = mark(false);
  for (const p of Object.keys(POSES)) { o[`docs/brand/simo-${p}.svg`] = simoSvg(p, 'light'); o[`docs/brand/simo-${p}-dark.svg`] = simoSvg(p, 'dark'); }
  o['docs/brand/simo-poses.svg'] = sheet();
  o['docs/readme-assets/simo-checker.svg'] = checker('dark');
  o['docs/readme-assets/simo-checker-light.svg'] = checker('light');
  o['web/docs-assets/social-simo.svg'] = social();
  o['web/simo.svg'] = mark(true);
  return o;
}

function selftest() {
  const o = outputs(); const all = Object.values(o);
  const t = [
    ['every pose is drawn for light and dark', Object.keys(POSES).every((p) => o[`docs/brand/simo-${p}.svg`] && o[`docs/brand/simo-${p}-dark.svg`])],
    ['every image has a label for screen readers', all.every((s) => /role="img" aria-label="[^"]{10,}"/.test(s))],
    ['every animated image stops for people who ask for less motion', all.filter((s) => /@keyframes/.test(s)).every((s) => /prefers-reduced-motion/.test(s))],
    ['the mark and the social image are still', !/@keyframes/.test(o['docs/brand/simo.svg']) && !/@keyframes/.test(o['web/docs-assets/social-simo.svg'])],
    ['the checker picture shows all four findings in both themes', ['simo-checker.svg', 'simo-checker-light.svg'].every((f) => FINDINGS.every(([t1]) => o['docs/readme-assets/' + f].includes(esc(t1))))],
    ['no image loads anything from outside itself', all.every((s) => !/href=|url\(|<image|<script|@import/.test(s))],
    ['an unknown pose is refused', (() => { try { simoParts('dance'); return false; } catch { return true; } })()],
    ['the output is stable', JSON.stringify(outputs()) === JSON.stringify(o)],
  ];
  let fail = 0;
  for (const [name, ok] of t) { console.log(`${ok ? '  ✓' : '  ✗'} ${name}`); if (!ok) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`);
  process.exit(fail ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) selftest();
  const o = outputs();
  if (a.includes('--check')) {
    const stale = Object.entries(o).filter(([f, s]) => !existsSync(join(root, f)) || readFileSync(join(root, f), 'utf8') !== s).map(([f]) => f);
    if (stale.length) console.error(`Out of date: ${stale.join(', ')}. Run node scripts/build-mascot.mjs`);
    process.exit(stale.length ? 1 : 0);
  }
  for (const [f, s] of Object.entries(o)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), s); }
  console.log(`Wrote ${Object.keys(o).length} images of Simo.`);
  if (a.includes('--png')) {
    const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
    const browser = await pw.chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
    await page.setContent(`<html><body style="margin:0">${o['web/docs-assets/social-simo.svg']}</body></html>`);
    await page.screenshot({ path: join(root, 'web', 'docs-assets', 'social-simo.png') });
    await browser.close();
    console.log('Wrote web/docs-assets/social-simo.png. Upload it under the repository\'s Settings, General, Social preview.');
  }
}
