// One place for "send a system text and a user text to a model, get the answer".
// Two routes, both free of dependencies:
//   chatOllama   a model server on this machine (Ollama's /api/chat)
//   chatOpenAI   any OpenAI-compatible endpoint (/chat/completions): a firm's own
//                gateway, or a mainland provider such as DeepSeek, Qwen, Kimi or Doubao
// Neither is called by anything automatic. A hosted endpoint costs the caller money
// and sends the text off the machine: the scripts that use it say so before they run.

// Strip a model's hidden reasoning block, if it prints one.
export const clean = (s) => String(s || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();

export async function chatOllama(base, model, system, user, ctx = 16384) {
  const res = await fetch(String(base).replace(/\/$/, '') + '/api/chat', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model, stream: false, options: { num_ctx: ctx, temperature: 0.2 }, messages: [...(system ? [{ role: 'system', content: system }] : []), { role: 'user', content: user }] }),
  });
  if (!res.ok) throw new Error(`Model server answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  return clean(j.message && j.message.content);
}

export async function chatOpenAI(base, model, system, user, key) {
  const headers = { 'content-type': 'application/json' };
  if (key) headers.authorization = `Bearer ${key}`;
  const res = await fetch(String(base).replace(/\/$/, '') + '/chat/completions', {
    method: 'POST', headers,
    body: JSON.stringify({ model, temperature: 0.2, messages: [...(system ? [{ role: 'system', content: system }] : []), { role: 'user', content: user }] }),
  });
  if (!res.ok) throw new Error(`Endpoint answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  return clean(j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content);
}

// A short folder-safe label for a model id: "deepseek-chat", "qwen-max", "gemma3-12b".
export const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
