#!/usr/bin/env node
// Export a piece of this library as a small repository of its own, ready to push.
// Two targets:
//
//   bilingual-diff        one file, one job: do the English and Chinese versions of a
//                         contract say the same thing? No dependencies.
//   legal-agent-skills    the legal skills, the document checks and their data.
//
//   node scripts/export-standalone.mjs <target> --out <folder>
//   node scripts/export-standalone.mjs --selftest
//
// It writes files and nothing else: it does not create a repository, and it does
// not push. The names are working names; the folder is yours to rename. The source
// of truth stays here, so re-export after a change and do not edit the copy.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, cpSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
const version = () => JSON.parse(read('package.json')).version;

const MAIN = `
// ---------- command line ----------
const argv = process.argv.slice(2);
const files = argv.filter((a) => !a.startsWith('--'));
const readPaper = async (f) => (/\\.docx$/i.test(f) ? docxText(new Uint8Array(readFileSync(f)), async (u8) => new Uint8Array(inflateRawSync(u8))) : readFileSync(f, 'utf8'));
if (!files.length || argv.includes('--help')) {
  console.log('Usage: node bilingual-diff.mjs <english> <chinese>     two files (.md, .txt, .docx)\\n       node bilingual-diff.mjs <both>                 one file holding both languages\\n       --json  print JSON     --strict  exit 1 when the versions differ');
  process.exit(files.length ? 0 : 2);
}
try {
  let a, b;
  if (files.length > 1) { a = await readPaper(files[0]); b = await readPaper(files[1]); } else { const s = splitBilingual(await readPaper(files[0])); a = s.en; b = s.zh; }
  const r = diffVersions(a, b);
  if (argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    console.log('Aligned by ' + r.aligned_by + '. First version: ' + r.clauses.a + ' clauses. Second version: ' + r.clauses.b + '.');
    if (r.only_in_a.length) console.log('Clauses only in the first: ' + r.only_in_a.join(', '));
    if (r.only_in_b.length) console.log('Clauses only in the second: ' + r.only_in_b.join(', '));
    for (const d of r.differences) console.log(d.clause + ': ' + d.kind + ' differ. Only in the first: ' + (d.only_in_a.join(', ') || 'none') + '. Only in the second: ' + (d.only_in_b.join(', ') || 'none') + '.');
    if (!r.differences.length && !r.only_in_a.length && !r.only_in_b.length) console.log('No differences in numbers, dates, percentages or cross-references. The wording was not compared.');
  }
  if (argv.includes('--strict') && (r.differences.length || r.only_in_a.length || r.only_in_b.length)) process.exit(1);
} catch (e) { console.error(e.message); process.exit(2); }
`;

// The picture for the README: the same clause in two languages, the difference marked.
export const beforeAfter = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 300" role="img" aria-label="The English version says payment within 30 days and a cap of 10 per cent; the Chinese version says 60 days and 5 per cent. bilingual-diff marks both.">
<rect width="760" height="300" rx="14" fill="#fbfaf7"/>
<g font-family="system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif" font-size="15" fill="#1f2328">
<text x="28" y="38" font-size="13" fill="#5b6470">English version</text><text x="400" y="38" font-size="13" fill="#5b6470">中文版</text>
<rect x="20" y="50" width="350" height="150" rx="10" fill="#ffffff" stroke="#d8dce1"/><rect x="390" y="50" width="350" height="150" rx="10" fill="#ffffff" stroke="#d8dce1"/>
<text x="36" y="80" font-weight="600">2. Price and payment</text><text x="36" y="106">The Buyer shall pay each invoice</text><text x="36" y="128">within</text><rect x="84" y="112" width="68" height="22" rx="5" fill="#fde2cf"/><text x="90" y="128" font-weight="600" fill="#9a3412">30 days</text><text x="158" y="128">of receipt.</text>
<text x="36" y="160">Liquidated damages are capped</text><text x="36" y="182">at</text><rect x="54" y="166" width="44" height="22" rx="5" fill="#fde2cf"/><text x="60" y="182" font-weight="600" fill="#9a3412">10%</text><text x="104" y="182">.</text>
<text x="406" y="80" font-weight="600">第二条 价款与支付</text><text x="406" y="106">买方应在收到发票后</text><rect x="406" y="112" width="60" height="22" rx="5" fill="#fde2cf"/><text x="412" y="128" font-weight="600" fill="#9a3412">60日内</text><text x="472" y="128">付款。</text>
<text x="406" y="160">违约金上限为</text><rect x="502" y="144" width="38" height="22" rx="5" fill="#fde2cf"/><text x="508" y="160" font-weight="600" fill="#9a3412">5%</text><text x="546" y="160">。</text>
<rect x="20" y="218" width="720" height="62" rx="10" fill="#14171a"/>
<text x="36" y="244" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13.5" fill="#5cc2a6">2: numbers differ. Only in the first: 30. Only in the second: 60.</text>
<text x="36" y="266" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13.5" fill="#5cc2a6">3: percents differ. Only in the first: 10. Only in the second: 5.</text>
</g></svg>
`;

export function exportBilingualDiff(out) {
  mkdirSync(join(out, 'example'), { recursive: true });
  const lib = read('scripts', 'lib', 'law-checks.mjs').replace(/^export /gm, '');
  writeFileSync(join(out, 'bilingual-diff.mjs'), `#!/usr/bin/env node\n// bilingual-diff ${version()}: do the two language versions of a contract say the same thing?\n// One file, no dependencies. Generated from https://github.com/mohitagw15856/pm-claude-skills\n// (scripts/lib/law-checks.mjs); change it there. MIT licence.\nimport { readFileSync } from 'node:fs';\nimport { inflateRawSync } from 'node:zlib';\n\n${lib}${MAIN}`);
  for (const f of ['README.md', 'example/en.md', 'example/zh.md']) writeFileSync(join(out, f), read('examples', 'standalone', 'bilingual-diff', f));
  writeFileSync(join(out, 'before-after.svg'), beforeAfter());
  writeFileSync(join(out, 'LICENSE'), read('LICENSE'));
  writeFileSync(join(out, 'package.json'), JSON.stringify({ name: 'bilingual-diff', version: version(), description: 'Do the English and Chinese versions of a contract say the same thing? One file, no dependencies, no model.', type: 'module', bin: { 'bilingual-diff': 'bilingual-diff.mjs' }, license: 'MIT', private: true }, null, 2) + '\n');
  return readdirSync(out);
}

export function exportLegal(out) {
  const skills = readdirSync(join(root, 'skills')).filter((s) => s.startsWith('law-') && existsSync(join(root, 'skills', s, 'SKILL.md'))).sort();
  for (const s of skills) cpSync(join(root, 'skills', s), join(out, 'skills', s), { recursive: true });
  mkdirSync(join(out, 'tools', 'lib'), { recursive: true }); mkdirSync(join(out, 'data'), { recursive: true });
  for (const f of ['law-check.mjs', 'lib/law-checks.mjs']) writeFileSync(join(out, 'tools', f), read('scripts', f));
  for (const f of ['cn-holidays.json', 'legal-glossary.json', 'legal-glossary.csv']) writeFileSync(join(out, 'data', f), read('data', f));
  writeFileSync(join(out, 'README.md'), read('examples', 'standalone', 'legal-agent-skills', 'README.md').replace('{{COUNT}}', String(skills.length)).replace('{{VERSION}}', version()));
  writeFileSync(join(out, 'LICENSE'), read('LICENSE'));
  if (existsSync(join(root, 'web', 'law-warranty.json'))) writeFileSync(join(out, 'WARRANTY.json'), read('web', 'law-warranty.json'));
  const title = (s) => ((/^#\s+(.+)$/m.exec(read('skills', s, 'SKILL.md').replace(/^---[\s\S]*?---/, '')) || [])[1] || s).replace(/\s+Skill$/, '');
  writeFileSync(join(out, 'SKILLS.md'), ['# The skills', '', ...skills.map((s) => `- [${title(s)}](skills/${s}/SKILL.md)`), ''].join('\n'));
  writeFileSync(join(out, 'package.json'), JSON.stringify({ name: 'legal-agent-skills', version: version(), description: 'Skills and document checks for cross-border legal work between English and Chinese.', type: 'module', license: 'MIT', private: true }, null, 2) + '\n');
  return skills.length;
}

if (process.argv[1] && process.argv[1].endsWith('export-standalone.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  try {
    if (argv.includes('--selftest')) {
      const tmp = mkdtempSync(join(tmpdir(), 'standalone-'));
      try {
        const a = join(tmp, 'bd'), b = join(tmp, 'legal');
        exportBilingualDiff(a); const n = exportLegal(b);
        // The exported file must work with nothing beside it but its examples.
        const run = (args, cwd) => { try { return { out: execFileSync(process.execPath, args, { cwd, encoding: 'utf8', stdio: 'pipe' }), code: 0 }; } catch (e) { return { out: String(e.stdout || ''), code: e.status }; } };
        const diff = run(['bilingual-diff.mjs', 'example/en.md', 'example/zh.md', '--strict'], a);
        const tool = run(['tools/law-check.mjs', 'days', '--from', '2027-01-29', '--add', '1', '--unit', 'working', '--json'], b);
        const ok = [
          diff.code === 1 && diff.out.includes('Only in the first: 30. Only in the second: 60.') && diff.out.includes('Only in the first: 10. Only in the second: 5.') && diff.out.includes('Clauses only in the second: 6'),
          read('examples', 'standalone', 'bilingual-diff', 'README.md').includes(diff.out.trim().split('\n')[3]),
          !readFileSync(join(a, 'bilingual-diff.mjs'), 'utf8').includes('export ') && existsSync(join(a, 'before-after.svg')) && existsSync(join(a, 'LICENSE')),
          n >= 40 && tool.code === 0 && JSON.parse(tool.out).date === '2027-01-31' && readFileSync(join(b, 'README.md'), 'utf8').includes(`${n} skills`) && !readFileSync(join(b, 'README.md'), 'utf8').includes('{{'),
          readdirSync(join(b, 'skills')).every((s) => s.startsWith('law-')),
        ];
        const bad = ok.findIndex((x) => !x);
        if (bad > -1) { console.error(`export-standalone selftest failed at check ${bad + 1}`); process.exit(1); }
        console.log(`export-standalone selftest: ${ok.length} checks passed`);
      } finally { rmSync(tmp, { recursive: true, force: true }); }
    } else {
      const target = argv[0], out = arg('out') && resolve(arg('out'));
      if (!out || !['bilingual-diff', 'legal-agent-skills'].includes(target)) throw new Error('Use: export-standalone.mjs bilingual-diff|legal-agent-skills --out <folder>');
      if (existsSync(out) && readdirSync(out).some((f) => f !== '.git')) throw new Error(`${out} is not empty. Export into a new folder (a .git folder alone is fine).`);
      mkdirSync(out, { recursive: true });
      if (target === 'bilingual-diff') { exportBilingualDiff(out); console.log(`Wrote the bilingual-diff repository to ${out}`); }
      else console.log(`Wrote ${exportLegal(out)} legal skills and the document checks to ${out}`);
      console.log('Nothing was published. To publish: create an empty repository, then git init, add, commit and push from that folder.');
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}
