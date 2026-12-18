#!/usr/bin/env node
// Run one skill on a mainland model service through its OpenAI-compatible endpoint.
// Zero dependencies. The key comes from the environment and the request goes straight
// from this machine to the provider; nothing passes through this project's servers.
//
//   node integrations/cn-models/run-skill.mjs --provider deepseek --skill cn-weekly-report --input "…" --dry-run
//   PM_LLM_API_KEY=… node integrations/cn-models/run-skill.mjs --provider qwen --skill cn-fupan --input "…"
//   PM_LLM_API_KEY=… node integrations/cn-models/run-skill.mjs --base-url http://localhost:11434/v1/chat/completions --model qwen3 --skill prd-template --input "…"
//   node integrations/cn-models/run-skill.mjs --list        providers and their built-in models
//   node integrations/cn-models/run-skill.mjs --selftest
//
// Running it spends your own quota with the provider you choose. The maintainers have
// not run it against a live key: use --dry-run first.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function loadProviders() {
  return JSON.parse(readFileSync(join(here, 'providers.json'), 'utf8')).providers;
}

const stripFrontmatter = (md) => md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim();

// The Chinese translation when there is one, else the English master.
export function skillText(name, { base = root } = {}) {
  if (!NAME.test(String(name || ''))) throw new Error('--skill must be a skill name such as cn-weekly-report');
  for (const p of [join(base, 'skills-i18n', 'zh', name, 'SKILL.md'), join(base, 'skills', name, 'SKILL.md')]) {
    if (existsSync(p)) return { text: stripFrontmatter(readFileSync(p, 'utf8')), zh: p.includes('skills-i18n') };
  }
  throw new Error(`no skill named ${name}`);
}

export function endpointOk(url) {
  let u;
  try { u = new URL(String(url || '')); } catch { return false; }
  if (u.username || u.password) return false;
  // Plain http is allowed only for a model on this machine.
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  return u.protocol === 'https:' || (u.protocol === 'http:' && local);
}

export function buildRequest({ url, model, skill, input }) {
  if (!endpointOk(url)) throw new Error('the endpoint must be https (http is allowed for localhost only)');
  if (!model) throw new Error('no model id: pass --model');
  if (!String(input || '').trim()) throw new Error('give the task with --input "…"');
  return {
    url,
    body: {
      model,
      stream: false,
      messages: [
        { role: 'system', content: '请严格按照下面这份技能说明完成用户的任务。信息不全时按说明处理；不要编造事实，不要把未经核实的金额、期限或政策条款当作事实写出。\n\n' + skill },
        { role: 'user', content: String(input) },
      ],
    },
  };
}

// Reasoning models may return their thinking inline; keep only the answer.
export const stripThink = (s) => String(s || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();

function selftest() {
  let pass = 0, fail = 0;
  const check = (n, ok) => { if (ok) pass++; else { fail++; console.error('  ✗ ' + n); } };
  const throws = (fn) => { try { fn(); return false; } catch { return true; } };
  const providers = loadProviders();
  check('providers.json lists DeepSeek and Qwen', providers.deepseek && providers.qwen);
  check('every provider endpoint is https chat/completions', Object.values(providers).every((p) => endpointOk(p.url) && p.url.endsWith('/chat/completions') && p.models.length));
  check('https endpoint accepted', endpointOk('https://api.example.com/v1/chat/completions'));
  check('http refused for a remote host', !endpointOk('http://api.example.com/v1/chat/completions'));
  check('http accepted for localhost', endpointOk('http://localhost:11434/v1/chat/completions'));
  check('credentials in the address refused', !endpointOk('https://u:p@api.example.com/v1'));
  check('a path is not a skill name', throws(() => skillText('../../etc/passwd')));
  check('an unknown skill is refused', throws(() => skillText('no-such-skill-here')));
  const s = skillText('cn-weekly-report');
  check('a skill loads without its frontmatter', s.text.length > 200 && !s.text.startsWith('---'));
  const r = buildRequest({ url: providers.deepseek.url, model: providers.deepseek.models[0], skill: s.text, input: '本周完成三件事' });
  check('the request carries the skill as the system message', r.body.messages[0].content.includes(s.text.slice(0, 60)));
  check('the request carries the task as the user message', r.body.messages[1].content === '本周完成三件事');
  check('an empty task is refused', throws(() => buildRequest({ url: providers.deepseek.url, model: 'm', skill: 'x', input: '  ' })));
  check('a missing model is refused', throws(() => buildRequest({ url: providers.deepseek.url, model: '', skill: 'x', input: 'y' })));
  check('thinking is stripped from the answer', stripThink('<think>hmm</think>\n答案') === '答案');
  console.log(`cn-models run-skill: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

async function main() {
  const argv = process.argv.slice(2);
  const flag = (n) => argv.includes(`--${n}`);
  const opt = (n) => { const i = argv.indexOf(`--${n}`); return i !== -1 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  if (flag('selftest')) return selftest();
  const providers = loadProviders();
  if (flag('list')) {
    for (const [id, p] of Object.entries(providers)) console.log(`${id.padEnd(11)} ${p.label}\n            ${p.models.join(', ')}`);
    return;
  }
  const provider = opt('provider');
  const p = provider ? providers[provider] : null;
  if (provider && !p) throw new Error(`unknown provider ${provider}. Known: ${Object.keys(providers).join(', ')}`);
  const url = opt('base-url') || (p && p.url);
  if (!url) throw new Error('Usage: run-skill.mjs --provider <id> --skill <name> --input "…" [--model <id>] [--dry-run]   (or --base-url <address> --model <id>)');
  const skill = skillText(opt('skill'));
  const req = buildRequest({ url, model: opt('model') || (p && p.models[0]), skill: skill.text, input: opt('input') });

  if (flag('dry-run')) {
    console.log(`POST ${req.url}\nmodel: ${req.body.model}\nskill: ${opt('skill')} (${skill.zh ? '中文版' : 'English master'}, ${skill.text.length} characters)\nuser: ${req.body.messages[1].content}`);
    console.log('\nDry run: nothing was sent.');
    return;
  }
  const key = process.env.PM_LLM_API_KEY || '';
  const local = new URL(url).protocol === 'http:';
  if (!key && !local) throw new Error('set PM_LLM_API_KEY to your key for this provider');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 180000);
  try {
    const r = await fetch(req.url, { method: 'POST', headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) }, body: JSON.stringify(req.body), signal: ctl.signal });
    const text = await r.text();
    let j = null;
    try { j = JSON.parse(text); } catch { /* not JSON */ }
    if (!r.ok || !j || !j.choices) throw new Error(`the provider answered HTTP ${r.status}: ${(j && j.error && j.error.message) || text.slice(0, 300)}`);
    console.log(stripThink(j.choices[0] && j.choices[0].message && j.choices[0].message.content));
  } finally { clearTimeout(timer); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
