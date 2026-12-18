#!/usr/bin/env node
// Run the legal skills against a sample matter on a model on your own machine, and keep
// what each one produced. Free: nothing leaves the machine and no API key is used.
//
//   node scripts/run-matter.mjs --model gemma3:12b                    every skill in the matter's tasks.json
//   node scripts/run-matter.mjs --model gemma3:12b --skills a,b       only these
//   node scripts/run-matter.mjs --model gemma3:12b --bare             the same requests with no skill, into outputs-bare/
//   node scripts/run-matter.mjs --plan                                list what would run
//   node scripts/run-matter.mjs --selftest
//
//   --matter   folder under examples/matters/ (default kestrel-ridge)
//   --force    run again even where an output exists
//   --local    Ollama address (default http://localhost:11434)
//   --ctx      context window to ask for, in tokens (default 16384)
//
// Each output is written unedited, with the model, the date and the papers it was given at
// the top. A run that stops can be started again: finished skills are skipped.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const has = (n) => process.argv.includes('--' + n);

// The message handed to the model: the request, the date, then each paper in full.
export function buildInput(dir, task) {
  const names = readdirSync(dir).filter((f) => /^\d\d-.*\.md$/.test(f));
  const parts = [task.ask, '', 'Today is 12 January 2026.'];
  const used = [];
  for (const id of task.files || []) {
    const f = names.find((n) => n.startsWith(id + '-'));
    if (!f) throw new Error(`No paper starting ${id}- in ${dir}`);
    used.push(f);
    parts.push('', `===== ${f} =====`, readFileSync(join(dir, f), 'utf8').trim());
  }
  return { text: parts.join('\n'), used };
}

// Strip a model's hidden reasoning block, if it prints one.
export const clean = (s) => String(s || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();

export function header({ skill, model, date, used, bare, seconds }) {
  return [
    `# ${skill}: output on the sample matter`,
    '',
    `> Written by \`${model}\` on a laptop on ${date}, ${bare ? 'with no skill loaded' : 'with the skill loaded'}, in ${seconds} seconds. Unedited. Not reviewed by a lawyer. The matter is invented.`,
    `> Papers given: ${used.length ? used.join(', ') : 'none (the request carries its own text)'}.`,
    '',
  ].join('\n');
}

async function chat(base, model, system, user, ctx) {
  const res = await fetch(base.replace(/\/$/, '') + '/api/chat', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model, stream: false, options: { num_ctx: ctx, temperature: 0.2 }, messages: [...(system ? [{ role: 'system', content: system }] : []), { role: 'user', content: user }] }),
  });
  if (!res.ok) throw new Error(`Model server answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  return clean(j.message && j.message.content);
}

function selftest() {
  const dir = join(root, 'examples', 'matters', 'kestrel-ridge');
  const { text, used } = buildInput(dir, { ask: 'Q', files: ['01', '05'] });
  const ok = [
    used.length === 2 && used[0].startsWith('01-') && used[1].startsWith('05-'),
    text.startsWith('Q\n') && text.includes('===== 05-performance-bond.md ====='),
    clean('<think>x</think>\nAnswer') === 'Answer',
    header({ skill: 's', model: 'm', date: 'd', used: [], bare: true, seconds: 3 }).includes('with no skill loaded'),
    (() => { try { buildInput(dir, { ask: 'Q', files: ['99'] }); return false; } catch { return true; } })(),
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`run-matter selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`run-matter selftest: ${ok.length} checks passed`);
}

async function main() {
  if (has('selftest')) return selftest();
  const matter = arg('matter', 'kestrel-ridge');
  if (!/^[a-z0-9-]+$/.test(matter)) { console.error('--matter must be a folder name: lowercase letters, digits and hyphens.'); process.exit(1); }
  const dir = join(root, 'examples', 'matters', matter);
  if (!existsSync(join(dir, 'tasks.json'))) { console.error(`No tasks.json in ${dir}`); process.exit(1); }
  const tasks = JSON.parse(readFileSync(join(dir, 'tasks.json'), 'utf8')).tasks;
  const only = arg('skills', '');
  const names = (only ? only.split(',').map((s) => s.trim()).filter(Boolean) : Object.keys(tasks));
  const unknown = names.filter((n) => !tasks[n]);
  if (unknown.length) { console.error(`Not in tasks.json: ${unknown.join(', ')}`); process.exit(1); }
  const bare = has('bare');
  const outDir = join(dir, bare ? 'outputs-bare' : 'outputs');
  const todo = names.filter((n) => has('force') || !existsSync(join(outDir, n + '.md')));
  if (has('plan')) { console.log(`${todo.length} to run, ${names.length - todo.length} already done, into ${outDir}`); for (const n of todo) console.log('  ' + n); return; }
  const model = arg('model', '');
  if (!model) { console.error('Name the model: --model gemma3:12b (see `ollama list`).'); process.exit(1); }
  const base = arg('local', 'http://localhost:11434');
  const ctx = Number(arg('ctx', '16384')) || 16384;
  mkdirSync(outDir, { recursive: true });
  let done = 0;
  for (const n of todo) {
    const skillFile = join(root, 'skills', n, 'SKILL.md');
    if (!existsSync(skillFile)) { console.error(`skip ${n}: no such skill`); continue; }
    const { text, used } = buildInput(dir, tasks[n]);
    const system = bare ? '' : readFileSync(skillFile, 'utf8');
    const t0 = Date.now();
    try {
      const out = await chat(base, model, system, text, ctx);
      if (!out) throw new Error('empty answer');
      const seconds = Math.round((Date.now() - t0) / 1000);
      writeFileSync(join(outDir, n + '.md'), header({ skill: n, model, date: new Date().toISOString().slice(0, 10), used, bare, seconds }) + '\n' + out + '\n');
      done++;
      console.log(`${done}/${todo.length} ${n} (${seconds}s)`);
    } catch (e) { console.error(`failed ${n}: ${e.message}`); }
  }
  console.log(`Wrote ${done} output(s) to ${outDir}`);
}

if (process.argv[1] && process.argv[1].endsWith('run-matter.mjs')) main().catch((e) => { console.error(e.message); process.exit(1); });
