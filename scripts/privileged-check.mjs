#!/usr/bin/env node
// Privileged matter mode: is this shell set up so that client material stays on
// this machine? Two parts.
//
//   node scripts/privileged-check.mjs              report on this shell's environment
//   node scripts/privileged-check.mjs --strict     the same, exit 1 if anything points off the machine
//   node scripts/privileged-check.mjs --selftest   prove the network guard refuses every non-local address
//
// The report names any hosted-model key that is set (the name only, never the
// value) and any model address that is not this machine. It reads environment
// variables only: it cannot see a key stored in a tool's own settings. The guard itself is in
// scripts/lib/net-guard.mjs and is switched on by `run-matter.mjs --privileged`
// and `sheet-skill.mjs --privileged`.
import http from 'node:http';
import https from 'node:https';
import { installGuard, isLoopback, hostOf } from './lib/net-guard.mjs';

const KEYS = ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'GEMINI_API_KEY', 'GOOGLE_API_KEY', 'DEEPSEEK_API_KEY', 'DASHSCOPE_API_KEY', 'MOONSHOT_API_KEY', 'ARK_API_KEY', 'ZHIPU_API_KEY', 'OPENROUTER_API_KEY', 'MODELSCOPE_API_KEY', 'HF_TOKEN'];
const ADDRS = ['OPENAI_BASE_URL', 'ANTHROPIC_BASE_URL', 'OLLAMA_HOST', 'PM_SKILLS_BASE_URL', 'PM_SKILLS_COMPAT_BASE_URL'];

export function inspect(env) {
  const keys = KEYS.filter((k) => env[k] !== undefined && env[k] !== '');
  const addrs = [];
  for (const k of ADDRS) {
    const v = env[k];
    if (v === undefined || v === '') continue;
    const host = hostOf(/^[a-z]+:\/\//i.test(v) ? v : 'http://' + v);
    addrs.push({ name: k, host: host || '(unreadable)', local: isLoopback(host) });
  }
  return { keys, addrs, clean: keys.length === 0 && addrs.every((a) => a.local) };
}

async function selftest() {
  const g = installGuard({ allow: ['models.firm.internal'] });
  const refused = async (fn) => { try { await fn(); return false; } catch (e) { return e.code === 'EPRIVILEGED'; } };
  const ok = [
    await refused(() => fetch('https://api.openai.com/v1/chat/completions')),
    await refused(() => fetch(new URL('https://api.deepseek.com/chat/completions'))),
    await refused(() => fetch('http://localhost.evil.example/')),
    await refused(() => fetch('http://127.0.0.1.evil.example/')),
    await refused(() => https.request('https://example.com/')),
    await refused(() => http.get({ hostname: 'example.com', path: '/' })),
    await refused(() => https.request({ host: 'example.com:443' })),
    await refused(() => fetch('not a url')),
    g.allowed('localhost') && g.allowed('127.0.0.1') && g.allowed('::1') && g.allowed('[::1]') && g.allowed('ollama.localhost'),
    g.allowed('models.firm.internal') && !g.allowed('models.firm.internal.example.com'),
    g.blocked.length === 8,
    (() => { g.restore(); return globalThis.fetch !== undefined && !inspect({ OPENAI_API_KEY: 'x' }).clean; })(),
    inspect({ OLLAMA_HOST: '127.0.0.1:11434' }).clean && !inspect({ OPENAI_BASE_URL: 'https://api.example.com/v1' }).clean && inspect({}).clean,
    inspect({ OPENAI_API_KEY: '' }).clean,
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`privileged-check selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`privileged-check selftest: ${ok.length} checks passed (no request left this machine)`);
}

if (process.argv[1] && process.argv[1].endsWith('privileged-check.mjs')) {
  if (process.argv.includes('--selftest')) await selftest();
  else {
    const r = inspect(process.env);
    console.log('Privileged matter mode: this shell');
    console.log(r.keys.length ? `  ✗ hosted-model keys set: ${r.keys.join(', ')} (unset them for this shell, or a tool may use one)` : '  ✓ no hosted-model key is set');
    for (const a of r.addrs) console.log(a.local ? `  ✓ ${a.name} points at this machine (${a.host})` : `  ✗ ${a.name} points off this machine (${a.host})`);
    if (!r.addrs.length) console.log('  ✓ no model address is set (the local default, localhost:11434, applies)');
    console.log(r.clean ? '\nNothing here points off the machine. Run the skills with --privileged so the guard enforces it.' : '\nFix the lines marked ✗, then run the skills with --privileged.');
    if (!r.clean && process.argv.includes('--strict')) process.exit(1);
  }
}
