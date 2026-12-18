import { readFileSync } from 'node:fs';
// Minimal multi-provider completion client (Node 18+ fetch, zero dependencies).
// Used by the Council for cross-provider adversarial review — the point is that
// the critic is a DIFFERENT vendor's model than the author.
//
// Keys come from the environment: ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, MODEL_API_KEY (Meta).
//
// "compatible" is any service that speaks the OpenAI Chat Completions format, which
// most model gateways and inference hosts do. Set three variables and it joins the list:
//   PM_SKILLS_COMPAT_BASE_URL   for example https://api.example.com/v1 (https only)
//   PM_SKILLS_COMPAT_API_KEY    the key for that service
//   PM_SKILLS_COMPAT_MODEL      the model name that service expects
// See docs/PROVIDERS.md. Nothing is sent anywhere unless you set these yourself.

import { modelFor, requestShape } from './models.mjs';

const PROVIDERS = {
  anthropic: {
    env: 'ANTHROPIC_API_KEY',
    defaultModel: modelFor('default'),
    async complete({ key, model, system, user, maxTokens }) {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model, ...requestShape(model, maxTokens), system, messages: [{ role: 'user', content: user }] }),
      });
      if (!res.ok) throw new Error(`anthropic ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return (await res.json()).content.map((c) => c.text || '').join('');
    },
  },
  openai: {
    env: 'OPENAI_API_KEY',
    defaultModel: 'gpt-4o',
    async complete({ key, model, system, user, maxTokens }) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
      });
      if (!res.ok) throw new Error(`openai ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return (await res.json()).choices[0].message.content || '';
    },
  },
  gemini: {
    env: 'GEMINI_API_KEY',
    defaultModel: 'gemini-2.5-flash',
    async complete({ key, model, system, user, maxTokens }) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { maxOutputTokens: maxTokens } }),
      });
      if (!res.ok) throw new Error(`gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const j = await res.json();
      return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    },
  },
  // Meta Model API (Muse Spark and kin). OpenAI-compatible Chat Completions at
  // https://api.meta.ai/v1; the key is MODEL_API_KEY (dev.meta.ai/docs/sdks, read
  // 2026-12-07). Pay-as-you-go with no free tier on the pricing page, so this
  // provider is only used when the user sets the key and names it. Not run here.
  meta: {
    env: 'MODEL_API_KEY',
    defaultModel: 'muse-spark-1.3',
    async complete({ key, model, system, user, maxTokens }) {
      const res = await fetch('https://api.meta.ai/v1/chat/completions', {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
      });
      if (!res.ok) throw new Error(`meta ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return (await res.json()).choices?.[0]?.message?.content || '';
    },
  },
  compatible: {
    env: 'PM_SKILLS_COMPAT_API_KEY',
    get defaultModel() { return process.env.PM_SKILLS_COMPAT_MODEL || (compatPreset() || {}).model || ''; },
    async complete({ key, model, system, user, maxTokens }) {
      const base = compatBase();
      if (!model) throw new Error('PM_SKILLS_COMPAT_MODEL not set (the model name your service expects)');
      const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
      });
      if (!res.ok) throw new Error(`compatible ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return (await res.json()).choices?.[0]?.message?.content || '';
    },
  },
};

// PM_SKILLS_COMPAT_PRESET=<id> names a service this package already knows the address
// of (bin/lib/provider-presets.json), so only the key has to be set. An explicit base
// address or model always wins over the preset.
let PRESETS = null;
export function compatPresets() {
  if (!PRESETS) { try { PRESETS = JSON.parse(readFileSync(new URL('./provider-presets.json', import.meta.url), 'utf8')).presets || {}; } catch { PRESETS = {}; } }
  return PRESETS;
}
export function compatPreset(id = process.env.PM_SKILLS_COMPAT_PRESET) {
  const key = String(id || '').trim().toLowerCase();
  if (!key) return null;
  const all = compatPresets();
  if (!Object.prototype.hasOwnProperty.call(all, key)) throw new Error(`Unknown PM_SKILLS_COMPAT_PRESET "${key}". Known: ${Object.keys(all).join(', ') || 'none'}`);
  return all[key];
}

// The base address for the "compatible" provider: https only, no trailing slash.
export function compatBase(value = process.env.PM_SKILLS_COMPAT_BASE_URL || (compatPreset() || {}).base) {
  const base = String(value || '').trim().replace(/\/+$/, '');
  if (!base) throw new Error('PM_SKILLS_COMPAT_BASE_URL not set (for example https://api.example.com/v1)');
  let u; try { u = new URL(base); } catch { throw new Error('PM_SKILLS_COMPAT_BASE_URL is not a valid address'); }
  if (u.protocol !== 'https:') throw new Error('PM_SKILLS_COMPAT_BASE_URL must start with https://');
  return base;
}

function compatPresetOk() { try { const p = compatPreset(); return !!(p && p.base && (p.model || process.env.PM_SKILLS_COMPAT_MODEL)); } catch { return false; } }

export function provider(id) {
  const p = PROVIDERS[id];
  if (!p) throw new Error(`Unknown provider "${id}" — use: ${Object.keys(PROVIDERS).join(', ')}`);
  return p;
}
export function available() {
  return Object.entries(PROVIDERS).filter(([id, p]) => process.env[p.env] && (id !== 'compatible' || ((process.env.PM_SKILLS_COMPAT_BASE_URL && process.env.PM_SKILLS_COMPAT_MODEL) || compatPresetOk()))).map(([id]) => id);
}
export async function complete(id, { model, system, user, maxTokens = 4096 }) {
  const p = provider(id);
  const key = process.env[p.env];
  if (!key) throw new Error(`${p.env} not set (needed for provider "${id}")`);
  return p.complete({ key, model: model || p.defaultModel, system, user, maxTokens });
}
