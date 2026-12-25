#!/usr/bin/env node
// The offline legal kit: one folder to put on a USB stick for an office that
// cannot reach GitHub. It holds the legal skills, the document checks, the pages
// that run with no network (contract checker, sealed page, dictation, advice
// styles, warranty cards), optionally the whole library's offline bundle, and a
// checksum for every file so the person receiving it can prove nothing changed on
// the way. This extends scripts/build-offline-bundle.mjs, which builds the bundle.
//
//   node scripts/offline-kit.mjs --out <folder> [--bundle dist/pm-skills-offline-<version>.tar.zst]
//   node scripts/offline-kit.mjs --verify <folder>      recompute every checksum
//   node scripts/offline-kit.mjs --selftest
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve, relative, basename, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { exportLegal } from './export-standalone.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['law-checker.html', 'sealed.html', 'dictation.html', 'advice-styles.html', 'law-warranty.html'];
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

const START = (version, hasBundle) => `# Offline legal kit 离线法律工具包 (pm-claude-skills ${version})

Everything here works with no internet connection, no account and no key.
本工具包内的全部内容无需联网、无需账号、无需密钥即可使用。

## First: check that nothing changed on the way 先核对文件未被改动

macOS or Linux:   shasum -a 256 -c SHA256SUMS
Windows:          Get-FileHash -Algorithm SHA256 <file>    and compare with the line in SHA256SUMS
With Node:        node verify.mjs                          (prints every file that differs)

Ask the person who gave you this kit to read you the checksum of SHA256SUMS itself by another route.
请让提供者通过其他途径告知 SHA256SUMS 文件本身的校验值。

## What is here 内容

- pages/law-checker.html   Open it in a browser and drop a contract on it. Five checks, no model. 把合同拖进页面即可检查。
- pages/sealed.html        A few skills on the browser's own built-in model, with the network shut.
- pages/dictation.html     Dictate a file note in Mandarin; the note is written on the device. 本机口述。
- pages/advice-styles.html The same advice for fifty readers.
- pages/law-warranty.html  What each legal skill has and has not been tested on.
- legal/skills/            The legal skills, one SKILL.md each. Paste one into any model as its instructions.
- legal/tools/law-check.mjs  The ten document checks from a terminal (needs Node 20 or later).
${hasBundle ? '- bundle/                  The whole library: every skill, every export, the playground. See OFFLINE-README.md inside it.\n' : ''}
## A model on your own machine 本机模型

The skills are plain text, so any model you are allowed to run will do. Install a local runner
(Ollama, LM Studio or llama.cpp) from your firm's own software source, load a model, paste a SKILL.md
as the system prompt and ask your question. Nothing in this kit downloads a model for you.

## Mirrors on the mainland 境内镜像

Repository 代码仓库: https://gitee.com/mohitagw/pm-claude-skills
npm registry mirror: https://registry.npmmirror.com

## What this kit is not 须知

None of the skills states what the law is, and none has been reviewed by a qualified lawyer. The
document checks report what a document says; a clean result does not mean the document is right.
各技能均不陈述法律规定，且尚未经执业律师审阅；中文内容由 AI 起草，未经人工审校。
`;
const VERIFY = `#!/usr/bin/env node
// Recompute every checksum in SHA256SUMS. No dependencies.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
let bad = 0, n = 0;
for (const line of readFileSync(join(here, 'SHA256SUMS'), 'utf8').split('\\n').filter(Boolean)) {
  const [want, ...rest] = line.split('  '); const f = rest.join('  '); n++;
  let got = 'missing'; try { got = createHash('sha256').update(readFileSync(join(here, f))).digest('hex'); } catch {}
  if (got !== want) { bad++; console.log('DIFFERS: ' + f); }
}
console.log(bad ? bad + ' of ' + n + ' files differ or are missing.' : 'All ' + n + ' files match.');
process.exit(bad ? 1 : 0);
`;

export function buildKit(out, { bundle = '' } = {}) {
  mkdirSync(join(out, 'pages'), { recursive: true });
  for (const p of PAGES) copyFileSync(join(root, 'web', p), join(out, 'pages', p));
  const skills = exportLegal(join(out, 'legal'));
  if (bundle) { mkdirSync(join(out, 'bundle'), { recursive: true }); copyFileSync(bundle, join(out, 'bundle', basename(bundle))); }
  writeFileSync(join(out, 'START-HERE.md'), START(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version, !!bundle));
  writeFileSync(join(out, 'verify.mjs'), VERIFY);
  const files = walk(out).filter((f) => basename(f) !== 'SHA256SUMS').sort();
  writeFileSync(join(out, 'SHA256SUMS'), files.map((f) => `${sha(f)}  ${relative(out, f).split(sep).join('/')}`).join('\n') + '\n');
  return { files: files.length, skills, sums_sha256: sha(join(out, 'SHA256SUMS')) };
}
export function verifyKit(dir) {
  const bad = [];
  for (const line of readFileSync(join(dir, 'SHA256SUMS'), 'utf8').split('\n').filter(Boolean)) { const [want, ...rest] = line.split('  '); const f = join(dir, rest.join('  ')); if (!existsSync(f) || sha(f) !== want) bad.push(rest.join('  ')); }
  return bad;
}

if (process.argv[1] && process.argv[1].endsWith('offline-kit.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  try {
    if (argv.includes('--selftest')) {
      const tmp = mkdtempSync(join(tmpdir(), 'kit-'));
      try {
        const fake = join(tmp, 'b.tar.zst'); writeFileSync(fake, 'bundle');
        const kit = join(tmp, 'kit'); const r = buildKit(kit, { bundle: fake });
        const clean = verifyKit(kit).length;
        writeFileSync(join(kit, 'pages', 'law-checker.html'), 'tampered');
        const ok = [r.skills >= 40 && r.files > 60 && clean === 0, verifyKit(kit).join() === 'pages/law-checker.html', existsSync(join(kit, 'bundle', 'b.tar.zst')) && readFileSync(join(kit, 'START-HERE.md'), 'utf8').includes('bundle/'), existsSync(join(kit, 'legal', 'tools', 'law-check.mjs')) && existsSync(join(kit, 'verify.mjs'))];
        const bad = ok.findIndex((x) => !x);
        if (bad > -1) { console.error(`offline-kit selftest failed at check ${bad + 1}`); process.exit(1); }
        console.log(`offline-kit selftest: ${ok.length} checks passed`);
      } finally { rmSync(tmp, { recursive: true, force: true }); }
    } else if (arg('verify')) { const bad = verifyKit(resolve(arg('verify'))); if (bad.length) { console.error(`${bad.length} file(s) differ or are missing:\n${bad.join('\n')}`); process.exit(1); } console.log('Every file matches SHA256SUMS.'); }
    else if (arg('out')) {
      const out = resolve(arg('out'));
      if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} is not empty. Build the kit into a new folder.`);
      if (arg('bundle') && !existsSync(arg('bundle'))) throw new Error(`No bundle at ${arg('bundle')}. Build it with: node scripts/build-offline-bundle.mjs --zstd`);
      const r = buildKit(out, { bundle: arg('bundle') });
      console.log(`Wrote ${r.files} files (${r.skills} legal skills) to ${out}\nChecksum of SHA256SUMS, to give the recipient by another route:\n${r.sums_sha256}`);
    } else { console.error('Give --out <folder>. See the top of scripts/offline-kit.mjs.'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
