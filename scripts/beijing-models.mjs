#!/usr/bin/env node
// The Beijing model pack. Three of the mainland's large models are built by
// companies headquartered in Beijing: Kimi (Moonshot AI), GLM (Zhipu) and Doubao
// (ByteDance). This prints the exact command that runs a sample matter on each,
// through the matter runner's OpenAI-compatible route, so a Beijing office can
// see the legal skills on the models it is allowed to use.
//
//   node scripts/beijing-models.mjs [--matter kestrel-ridge]     print the commands
//   node scripts/beijing-models.mjs --check                      the presets still match web/providers.js
//   node scripts/beijing-models.mjs --selftest
//
// It runs nothing and spends nothing. Each command sends the papers of an invented
// matter to that provider and is billed to your own key; do not point it at real
// papers. Endpoints and model names are read from web/providers.js, the one place
// the playground keeps them. None of these has been run with a real key by the
// maintainers. ERNIE (Baidu) is not here: the library reaches it only through
// ModelScope, not Baidu's own endpoint.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PACK = [
  { id: 'kimi', maker: 'Moonshot AI 月之暗面', key_env: 'MOONSHOT_API_KEY' },
  { id: 'glm', maker: 'Zhipu AI 智谱', key_env: 'ZHIPU_API_KEY' },
  { id: 'doubao', maker: 'ByteDance 字节跳动 (Volcano Engine Ark)', key_env: 'ARK_API_KEY' },
];
export function presets(source = readFileSync(join(root, 'web', 'providers.js'), 'utf8')) {
  return PACK.map((p) => {
    const block = (new RegExp(`PROVIDERS\\.${p.id}\\s*=\\s*openAICompatible\\(\\{([\\s\\S]*?)\\}\\);`).exec(source) || [])[1] || '';
    const url = (/url:\s*'([^']+)'/.exec(block) || [])[1] || '';
    const models = [...((/models:\s*\[([\s\S]*?)\]\s*,?\s*\n/.exec(block) || [])[1] || '').matchAll(/\['([^']+)',\s*'([^']+)'\]/g)].map((m) => ({ id: m[1], label: m[2] }));
    const label = (/label:\s*'([^']+)'/.exec(block) || [])[1] || p.id;
    return { ...p, label, base: url.replace(/\/chat\/completions$/, ''), models };
  });
}
export const command = (p, model, matter) => `${p.key_env}=<your key> node scripts/run-matter.mjs --matter ${matter} --openai-base ${p.base} --key-env ${p.key_env} --model ${model}`;

if (process.argv[1] && process.argv[1].endsWith('beijing-models.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  if (argv.includes('--selftest')) {
    const fake = "PROVIDERS.kimi = openAICompatible({\n name: 'Kimi', label: 'Kimi X',\n url: 'https://api.example.cn/v1/chat/completions',\n models: [['k-1', 'K One'], ['k-2', 'K Two']],\n});";
    const p = presets(fake);
    const ok = [p[0].base === 'https://api.example.cn/v1' && p[0].models.length === 2 && p[0].label === 'Kimi X', p[1].base === '' && p[1].models.length === 0, command(p[0], 'k-1', 'm').endsWith('--openai-base https://api.example.cn/v1 --key-env MOONSHOT_API_KEY --model k-1'), !command(p[0], 'k-1', 'm').includes('sk-')];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`beijing-models selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`beijing-models selftest: ${ok.length} checks passed`);
  } else {
    const ps = presets();
    const broken = ps.filter((p) => !/^https:\/\//.test(p.base) || !p.models.length);
    if (argv.includes('--check')) {
      if (broken.length) { console.error(`web/providers.js no longer has an endpoint and models for: ${broken.map((p) => p.id).join(', ')}`); process.exit(1); }
      console.log(`Beijing model pack: ${ps.length} providers, ${ps.reduce((n, p) => n + p.models.length, 0)} models, all present in web/providers.js`);
    } else {
      const matter = arg('matter', 'kestrel-ridge');
      if (!existsSync(join(root, 'examples', 'matters', matter))) { console.error(`No sample matter called ${matter}`); process.exit(1); }
      console.log(`Each command sends the invented ${matter} papers to the provider named and bills your key. Outputs land in examples/matters/${matter}/outputs-<model>/ with receipts.\n`);
      for (const p of ps) { console.log(`# ${p.label}, ${p.maker}`); for (const m of p.models) console.log(command(p, m.id, matter)); console.log(''); }
      console.log('Add --plan to any command to see what would run without sending anything.\nTo compare the answers afterwards: node scripts/disagree.mjs <the same skill\'s output from each folder>');
    }
  }
}
