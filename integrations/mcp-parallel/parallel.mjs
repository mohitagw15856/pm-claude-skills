#!/usr/bin/env node
// One script, several tool calls at once: search the hosted PM Skills MCP server
// for a few needs in parallel, then fetch the best match for each in parallel.
// This is the pattern "code mode" agent APIs use: the model writes one script
// that runs tool calls side by side, instead of one round trip per call.
//
//   node integrations/mcp-parallel/parallel.mjs "weekly report" "approve a purchase" "handoff"
//   node integrations/mcp-parallel/parallel.mjs --card "action receipt"     # fetch paste cards, where the server offers get_card
//
// Read-only: every tool it calls is marked readOnlyHint on the server. No key, no dependencies.
const SERVER = process.env.PM_SKILLS_MCP || 'https://pm-skills-mcp.pm-claude-skills.workers.dev/';
let id = 0;

export async function call(method, params, { server = SERVER, fetchImpl = fetch } = {}) {
  const res = await fetchImpl(server, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
  });
  if (!res.ok) throw new Error(`${method}: HTTP ${res.status}`);
  const body = await res.json();
  if (body.error) throw new Error(`${method}: ${body.error.message}`);
  return body.result;
}
export const tool = (name, args, opts) => call('tools/call', { name, arguments: args }, opts).then((r) => r.structuredContent || {});

// Search for every need at once, then fetch the top match for each at once.
// A failed call is reported for that need; it does not sink the others.
export async function run(needs, { card = false, ...opts } = {}) {
  const tools = (await call('tools/list', {}, opts)).tools.map((t) => t.name);
  const useCard = card && tools.includes('get_card');
  const found = await Promise.allSettled(needs.map((q) => tool('search_skills', { query: q, limit: 1 }, opts)));
  const picks = found.map((r, i) => ({ need: needs[i], name: r.status === 'fulfilled' ? (r.value.matches || [])[0]?.name : null, error: r.status === 'rejected' ? r.reason.message : null }));
  const got = await Promise.allSettled(picks.map((p) => (p.name ? tool(useCard ? 'get_card' : 'get_skill', { name: p.name }, opts) : Promise.resolve(null))));
  return picks.map((p, i) => {
    const g = got[i];
    const text = g.status === 'fulfilled' && g.value ? (g.value.card || g.value.instructions || '') : '';
    return { ...p, kind: useCard ? 'card' : 'skill', characters: text.length, text, error: p.error || (g.status === 'rejected' ? g.reason.message : null) || (p.name ? null : 'no match') };
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const card = process.argv.includes('--card');
  const needs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  if (!needs.length) { console.error('Usage: node integrations/mcp-parallel/parallel.mjs [--card] "need one" "need two" ...'); process.exit(2); }
  const t0 = Date.now();
  const out = await run(needs, { card });
  for (const r of out) console.log(r.error ? `${r.need}: ${r.error}` : `${r.need}: ${r.name} (${r.kind}, ${r.characters} characters)`);
  console.error(`\n(${needs.length} searches and ${out.filter((r) => r.name).length} fetches in ${Date.now() - t0} ms, each batch in parallel.)`);
}
