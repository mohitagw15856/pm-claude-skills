#!/usr/bin/env node
// Runs Simo's checks on the papers of a repository and writes what she found to the
// job summary. Inputs arrive as environment variables (see action.yml). Zero dependencies.
import { readdirSync, statSync, existsSync, appendFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, relative, extname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lookAt } from '../../scripts/simo-world.mjs';

const SITE = 'https://mohitagw15856.github.io/pm-claude-skills/';
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'vendor']);
const cell = (s) => String(s).replace(/[\u0000-\u001f]/g, ' ').replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/@/g, '@\u200b').slice(0, 300);

export function papers(input, cwd = process.cwd()) {
  const out = []; const walk = (d) => { for (const f of readdirSync(d).sort()) { if (SKIP.has(f) || f.startsWith('.')) continue; const p = join(d, f); const st = statSync(p); if (st.isDirectory()) walk(p); else if (['.md', '.txt'].includes(extname(f).toLowerCase()) && st.size < 2_000_000) out.push(p); } };
  for (const line of String(input || '.').split('\n').map((s) => s.trim()).filter(Boolean)) {
    const p = resolve(cwd, line); if (!p.startsWith(resolve(cwd))) continue;   // never read outside the repository
    if (!existsSync(p)) continue; if (statSync(p).isDirectory()) walk(p); else out.push(p);
  }
  return [...new Set(out)].slice(0, 500);
}
export function summary(results, cwd = process.cwd()) {
  const hit = results.filter((r) => r.found.length); const n = hit.reduce((a, r) => a + r.found.length, 0);
  const face = `<img src="${SITE}simo/${n ? 'worry' : 'tick'}.svg" width="72" height="72" alt="Simo ${n ? 'looking worried' : 'holding up a tick'}" align="left">`;
  const head = n ? `**Simo found ${n} thing${n === 1 ? '' : 's'} to look at in ${hit.length} of ${results.length} paper${results.length === 1 ? '' : 's'}.**` : `**Simo read ${results.length} paper${results.length === 1 ? '' : 's'} and found nothing.**`;
  const rows = hit.flatMap((r) => r.found.map((f) => `| \`${cell(relative(cwd, r.file))}\` | ${r.as} | ${cell(f)} |`));
  return { findings: n, markdown: [`${face}\n\n${head}`, 'These are arithmetic, dates and names checked by a script. A finding is something to read, not always a mistake, and a clean result is not advice.', '<br clear="left">', ...(rows.length ? ['', '| Paper | Read as | What to look at |', '|---|---|---|', ...rows.slice(0, 60), ...(rows.length > 60 ? [`| | | and ${rows.length - 60} more |`] : [])] : []), ''].join('\n') };
}
function selftest() {
  const d = mkdtempSync(join(tmpdir(), 'simo-action-'));
  writeFileSync(join(d, 'payslip-march.txt'), 'Gross pay 3,000.00\nPension 150.00\nNet pay 2,950.00\n'); writeFileSync(join(d, 'invoice-ok.md'), 'Widgets 2 x 10.00   20.00\nTotal   20.00\n'); writeFileSync(join(d, 'notes.json'), '{}');
  const files = papers('.', d), res = files.map(lookAt), s = summary(res, d);
  const t = [
    ['it reads .md and .txt papers and nothing else', files.length === 2],
    ['a path outside the repository is not read', papers('../..', d).length === 0],
    ['it finds the wrong net pay and passes the correct invoice', s.findings === 1 && /payslip-march\.txt/.test(s.markdown) && !/invoice-ok/.test(s.markdown.split('|---|')[1] || '')],
    ['a clean run says so and says it is not advice', /found nothing/.test(summary([{ file: join(d, 'a.md'), as: 'contract', found: [] }], d).markdown) && /not advice/.test(s.markdown)],
    ['text from a paper cannot break the table or mention anyone', cell('a|b <img> @team') === 'a\\|b &lt;img> @\u200bteam'],
  ];
  let fail = 0; for (const [name, ok] of t) { console.log(`${ok ? '  ✓' : '  ✗'} ${name}`); if (!ok) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`); process.exit(fail ? 1 : 0);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--selftest')) selftest();
  const env = process.env; const s = summary(papers(env.SIMO_PATH).map(lookAt));
  console.log(s.markdown);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, s.markdown + '\n');
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `findings=${s.findings}\n`);
  if (env.SIMO_COMMENT === 'true' && /^\d+$/.test(env.SIMO_PR || '') && /^[\w.-]+\/[\w.-]+$/.test(env.SIMO_REPO || '')) {
    const r = spawnSync('gh', ['pr', 'comment', env.SIMO_PR, '--repo', env.SIMO_REPO, '--body', s.markdown], { stdio: 'inherit' });
    if (r.status !== 0) console.error('The comment could not be posted. The summary is still on the job page.');
  }
  process.exit(env.SIMO_STRICT === 'true' && s.findings ? 1 : 0);
}
