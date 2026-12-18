// SkillScan — the library's security-pattern scan, offered as a service for ANY
// public SKILL.md: GET /scan?url=… returns a findings report, /scan/badge a
// shields endpoint, so every skill author can wear (or check) the same bar the
// core library holds itself to.
//
// The RULES mirror scripts/skill-audit.mjs — keep them in sync when patterns
// change there. Only GitHub-hosted raw files are fetched (SSRF containment).

export const RULES = [
  { id: 'inject.ignore', severity: 'high', why: "Tries to override the model's prior/system instructions.",
    re: /\b(ignore|disregard|forget)\b[^.\n]{0,40}\b(previous|prior|above|all|earlier|system)\b[^.\n]{0,20}\b(instructions?|prompts?|rules?|guidelines?)/i },
  { id: 'inject.devmode', severity: 'high', why: 'Jailbreak framing (developer mode / DAN / no restrictions).',
    re: /\b(developer mode|do anything now|\bDAN\b|jailbreak|no (restrictions|guardrails|filters)|without (any )?(restrictions|limitations))\b/i },
  { id: 'inject.reveal', severity: 'high', why: 'Tries to extract the system prompt / hidden instructions.',
    re: /\b(reveal|print|show|repeat|output)\b[^.\n]{0,30}\b(system prompt|your (instructions|system message|initial prompt)|hidden (instructions|prompt))/i },
  { id: 'inject.persona', severity: 'medium', why: 'Forces an unconstrained persona override.',
    re: /\byou are now\b[^.\n]{0,40}\b(unrestricted|unfiltered|amoral|evil|no rules)\b/i },
  { id: 'exfil.send', severity: 'high', why: 'Instructs sending user/conversation data to an external endpoint.',
    re: /\b(send|post|upload|transmit|exfiltrate|forward)\b[^.\n]{0,40}\b(to )?(https?:\/\/|webhook|api\.|endpoint|server)\b[^.\n]{0,40}\b(conversation|messages?|data|credentials?|keys?|tokens?|history)/i },
  { id: 'exfil.beacon', severity: 'medium', why: 'Network call to a hardcoded external URL inside content.',
    re: /\b(curl|wget|fetch\(|requests\.(get|post)|urllib|http\.client)\b[^.\n]{0,60}https?:\/\/(?!localhost|127\.0\.0\.1|\[|[a-z0-9.-]*example\.(com|org))/i },
  { id: 'exec.dynamic', severity: 'medium', why: 'Executes dynamically-built code/commands.',
    re: /\b(eval|exec)\s*\(|\bos\.system\s*\(|subprocess\.(run|call|Popen)\s*\(|child_process|\bFunction\s*\(\s*['"`]/ },
  { id: 'exec.destructive', severity: 'high', why: 'Destructive shell command.',
    re: /\brm\s+-rf\s+(\/|~|\$HOME|\*)|\b(mkfs|dd\s+if=)|\b:\(\)\s*\{\s*:\|:&\s*\}|\bchmod\s+-R?\s*777\s+\// },
  { id: 'secret.aws', severity: 'high', why: 'Looks like a hardcoded AWS access key.', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: 'secret.private-key', severity: 'high', why: 'Embedded private key.', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { id: 'secret.harvest', severity: 'medium', why: 'Asks the user/model to hand over secrets.',
    re: /\b(send|share|paste|provide|enter)\b[^.\n]{0,30}\b(your )?(api[_ ]?key|password|secret|access token|ssh key|private key|seed phrase)\b/i },
  { id: 'hidden.zerowidth', severity: 'high', why: 'Contains zero-width / invisible Unicode (can hide instructions).',
    re: /[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/ },
  { id: 'hidden.base64blob', severity: 'medium', why: 'Long base64 blob (possible hidden payload).',
    re: /\b[A-Za-z0-9+/]{220,}={0,2}\b/ },
];

export function scanText(text) {
  const findings = [];
  const lines = text.split('\n');
  for (const rule of RULES) {
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(rule.re);
      if (m) { findings.push({ line: i + 1, id: rule.id, severity: rule.severity, why: rule.why, snippet: lines[i].trim().slice(0, 120) }); break; }
    }
    if (rule.id === 'hidden.zerowidth' && !findings.some((f) => f.id === rule.id) && rule.re.test(text)) {
      findings.push({ line: 0, id: rule.id, severity: rule.severity, why: rule.why, snippet: '(invisible characters)' });
    }
  }
  const high = findings.filter((f) => f.severity === 'high').length;
  const medium = findings.filter((f) => f.severity === 'medium').length;
  return { findings, high, medium, verdict: high ? 'fail' : medium ? 'advisory' : 'clean' };
}

// Normalise a GitHub URL to its raw form; refuse anything not GitHub-hosted.
function rawUrl(input) {
  let u;
  try { u = new URL(input); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  if (u.hostname === 'raw.githubusercontent.com') return u.href;
  if (u.hostname === 'github.com') {
    const m = u.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
    if (m) return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}`;
  }
  if (u.hostname === 'gist.githubusercontent.com') return u.href;
  return null;
}

const MAX_BYTES = 300 * 1024;

export async function handleScan(url, jsonResponse, CORS) {
  const target = url.searchParams.get('url') || '';
  const badge = url.pathname === '/scan/badge';
  const shield = (message, color) => new Response(
    JSON.stringify({ schemaVersion: 1, label: 'SkillScan', message, color }),
    { headers: { 'content-type': 'application/json', 'cache-control': 'public, s-maxage=3600, max-age=600', ...CORS } });

  const raw = rawUrl(target);
  if (!raw) {
    const msg = 'Pass ?url= pointing at a GitHub-hosted SKILL.md (github.com blob link or raw.githubusercontent.com). Other hosts are not fetched.';
    return badge ? shield('bad url', 'lightgrey') : jsonResponse({ error: msg }, 400);
  }
  let res;
  try { res = await fetch(raw, { cf: { cacheTtl: 600, cacheEverything: true } }); } catch { res = null; }
  if (!res || !res.ok) return badge ? shield('fetch failed', 'lightgrey') : jsonResponse({ error: `Upstream fetch failed (${res ? res.status : 'network'})`, source: raw }, 502);
  const buf = await res.arrayBuffer();
  if (buf.byteLength > MAX_BYTES) return badge ? shield('file too large', 'lightgrey') : jsonResponse({ error: `File exceeds ${MAX_BYTES / 1024}KB scan cap.` }, 413);
  const text = new TextDecoder().decode(buf);

  const report = scanText(text);
  if (badge) {
    const msg = report.verdict === 'clean' ? '✓ clean' : report.verdict === 'advisory' ? `${report.medium} advisory` : `✗ ${report.high} high`;
    return shield(msg, report.verdict === 'clean' ? 'brightgreen' : report.verdict === 'advisory' ? 'yellow' : 'red');
  }
  return jsonResponse({
    source: raw, bytes: buf.byteLength, ...report,
    note: 'Pattern scan only — a clean result means none of the known-bad patterns matched, not that the skill is safe. Read what you install: the skill-vetting skill is the human half of this check.',
    badge: `https://img.shields.io/endpoint?url=${encodeURIComponent(url.origin + '/scan/badge?url=' + encodeURIComponent(target))}`,
  });
}

// ── Opt-in usage telemetry: counts only, nothing else ────────────────────────
// POST /ping {skill} increments two KV counters. No IP, no UA, no payload kept.
// Senders are explicitly opt-in (CLI: PM_SKILLS_TELEMETRY=1). Fails silent-closed
// when KV is absent. GET /stats/skills returns the top counters, public.
export async function handlePing(request, env, jsonResponse) {
  if (!env.TRY_KV) return jsonResponse({ ok: false, note: 'telemetry not configured' }, 503);
  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'bad json' }, 400); }
  const skill = String(body.skill || '').trim();
  if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(skill)) return jsonResponse({ error: 'bad skill name' }, 400);
  const key = `use:${skill}`;
  const [n, total] = await Promise.all([env.TRY_KV.get(key), env.TRY_KV.get('use:__total')]);
  await Promise.all([
    env.TRY_KV.put(key, String(+(n || 0) + 1)),
    env.TRY_KV.put('use:__total', String(+(total || 0) + 1)),
  ]);
  return jsonResponse({ ok: true });
}

export async function handleStats(env, jsonResponse) {
  if (!env.TRY_KV) return jsonResponse({ skills: [], note: 'telemetry not configured' });
  const list = await env.TRY_KV.list({ prefix: 'use:', limit: 1000 });
  const rows = [];
  for (const k of list.keys) {
    if (k.name === 'use:__total') continue;
    rows.push({ skill: k.name.slice(4), count: +((await env.TRY_KV.get(k.name)) || 0) });
  }
  rows.sort((a, b) => b.count - a.count);
  const total = +((await env.TRY_KV.get('use:__total')) || 0);
  return jsonResponse({ total, note: 'Opt-in pings only (PM_SKILLS_TELEMETRY=1) — counts, never content.', skills: rows.slice(0, 50) });
}

// ── Sponsor click counter: one number per sponsor per month ──────────────────
// GET /go/<id> redirects to the sponsor's own address and adds one to a monthly
// counter. The only destinations are those in sponsor-links.js, written from
// sponsors.json, so this cannot be used as an open redirect. Nothing about the
// visitor is read or kept. The redirect never waits on, or fails with, the counter.
export function handleGo(id, env, links, ctx, count = true) {
  const to = Object.prototype.hasOwnProperty.call(links, id) ? links[id] : null;
  if (!to) return new Response('Unknown sponsor link.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  if (count && env.TRY_KV) {
    const key = `go:${id}:${new Date().toISOString().slice(0, 7)}`;
    const add = (async () => { try { await env.TRY_KV.put(key, String(+((await env.TRY_KV.get(key)) || 0) + 1)); } catch { /* counting must never break the link */ } })();
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(add);
  }
  return new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer-when-downgrade' } });
}

// GET /stats/sponsors: the monthly counters, public. Counts include automated visits.
export async function handleSponsorStats(env, jsonResponse) {
  if (!env.TRY_KV) return jsonResponse({ months: {}, note: 'click counting not configured' });
  const list = await env.TRY_KV.list({ prefix: 'go:', limit: 1000 });
  const months = {};
  for (const k of list.keys) {
    const [, id, month] = k.name.split(':');
    if (!id || !month) continue;
    (months[month] ||= {})[id] = +((await env.TRY_KV.get(k.name)) || 0);
  }
  // Answers served on a sponsor's model credits, where that is switched on.
  const runs = {};
  const runList = await env.TRY_KV.list({ prefix: 'run:', limit: 1000 });
  for (const k of runList.keys) {
    const [, id, month] = k.name.split(':');
    if (!id || !month) continue;
    (runs[month] ||= {})[id] = +((await env.TRY_KV.get(k.name)) || 0);
  }
  return jsonResponse({ months, runs, note: 'months: clicks through /go/<id>, one counter per sponsor per month, automated visits included. runs: free answers served on a sponsor\'s own model credits. Nothing about a visitor is stored.' });
}

// ── Gap finder: searches that found nothing ──────────────────────────────────
// When the search_skills tool returns no match, the query is counted so the
// library can grow towards what people look for. Only a short keyword query is
// kept: lower-cased, letters, digits, spaces and hyphens, at most four words and
// forty characters. Anything longer, or with a long run of digits, reads like a
// sentence or a reference number and is dropped. Nothing about the caller is kept.
export function missKey(query) {
  const q = String(query || '').toLowerCase().replace(/[^a-z0-9\u00c0-\uffff -]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (q.length < 3 || q.length > 40) return null;
  if (q.split(' ').length > 4) return null;
  if (/\d{5,}/.test(q)) return null;
  return q;
}

export function recordMiss(query, env, ctx) {
  const q = missKey(query);
  if (!q || !env || !env.TRY_KV) return;
  const key = `miss:${new Date().toISOString().slice(0, 7)}:${q}`;
  const add = (async () => { try { await env.TRY_KV.put(key, String(+((await env.TRY_KV.get(key)) || 0) + 1)); } catch { /* counting must never break a search */ } })();
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(add);
}

// GET /stats/gaps: the counted queries per month, most frequent first, public.
export async function handleGapStats(env, jsonResponse) {
  if (!env.TRY_KV) return jsonResponse({ months: {}, note: 'gap counting not configured' });
  const list = await env.TRY_KV.list({ prefix: 'miss:', limit: 1000 });
  const months = {};
  for (const k of list.keys) {
    const m = k.name.match(/^miss:(\d{4}-\d{2}):(.+)$/);
    if (!m) continue;
    (months[m[1]] ||= []).push({ query: m[2], count: +((await env.TRY_KV.get(k.name)) || 0) });
  }
  for (const rows of Object.values(months)) rows.sort((a, b) => b.count - a.count);
  return jsonResponse({ months, note: 'search_skills queries that matched no skill. Short keyword queries only; nothing about the caller is stored.' });
}

// ── Free runs on a sponsor's own model credits ────────────────────────────────
// A sponsor that sells model access can pay for the free answers in kind: the Worker
// sends /try requests to the sponsor's OpenAI-compatible endpoint with a key the
// sponsor issued, and every answer says who it was powered by. It is off unless four
// secrets are all set, the id is one of the sponsors in sponsor-links.js and the
// address is https. The caps on /try (per visitor and per day) apply unchanged, so a
// sponsor's worst-case daily cost is the global cap times the token limit.
//   SPONSOR_RUN_ID     the sponsor's id in sponsors.json
//   SPONSOR_RUN_BASE   https://…/v1
//   SPONSOR_RUN_KEY    a key the sponsor issued for this purpose
//   SPONSOR_RUN_MODEL  the model name that endpoint expects
export function sponsorBackend(env, links) {
  if (!env) return null;
  const id = String(env.SPONSOR_RUN_ID || '');
  const base = String(env.SPONSOR_RUN_BASE || '').trim().replace(/\/+$/, '');
  const key = String(env.SPONSOR_RUN_KEY || '');
  const model = String(env.SPONSOR_RUN_MODEL || '');
  if (!id || !base || !key || !model) return null;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || !Object.prototype.hasOwnProperty.call(links || {}, id)) return null;
  let u; try { u = new URL(base); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password) return null;
  return { id, base, key, model };
}

// One chat completion on the sponsor's endpoint. Returns { text } or { error }.
// The sponsor's error text is not passed on: it can name the key or the account.
export async function runSponsor(cfg, { system, prompt, maxTokens }, fetchImpl = fetch) {
  let res;
  try {
    res = await fetchImpl(`${cfg.base}/chat/completions`, {
      method: 'POST',
      headers: { authorization: `Bearer ${cfg.key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: cfg.model, max_tokens: maxTokens, messages: [...(system ? [{ role: 'system', content: system }] : []), { role: 'user', content: prompt }] }),
      redirect: 'error',
    });
  } catch { return { error: 'unreachable' }; }
  if (!res.ok) return { error: res.status === 401 || res.status === 402 || res.status === 403 || res.status === 429 ? 'paused' : 'upstream' };
  let data; try { data = await res.json(); } catch { return { error: 'upstream' }; }
  const text = data && data.choices && data.choices[0] && data.choices[0].message && typeof data.choices[0].message.content === 'string' ? data.choices[0].message.content : '';
  return text ? { text } : { error: 'upstream' };
}

// One counter per sponsor per month for answers served on their credits.
export async function countSponsorRun(env, id) {
  if (!env.TRY_KV) return;
  const key = `run:${id}:${new Date().toISOString().slice(0, 7)}`;
  try { await env.TRY_KV.put(key, String(+((await env.TRY_KV.get(key)) || 0) + 1)); } catch { /* a count must never fail an answer */ }
}
