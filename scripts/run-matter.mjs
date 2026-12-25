#!/usr/bin/env node
// Run the legal skills against a sample matter on a model on your own machine, and keep
// what each one produced. Free: nothing leaves the machine and no API key is used.
//
//   node scripts/run-matter.mjs --model gemma3:12b                    every skill in the matter's tasks.json
//   node scripts/run-matter.mjs --model gemma3:12b --skills a,b       only these
//   node scripts/run-matter.mjs --model gemma3:12b --bare             the same requests with no skill, into outputs-bare/
//   node scripts/run-matter.mjs --plan                                list what would run
//   node scripts/run-matter.mjs --model gemma3:12b --privileged       refuse every address that is not this machine
//   node scripts/run-matter.mjs --model deepseek-chat --openai-base https://api.deepseek.com --key-env DEEPSEEK_API_KEY
//                                                                     the same requests on a hosted, OpenAI-compatible model
//                                                                     (a mainland provider, or a firm's gateway); into outputs-<model>/
//   node scripts/run-matter.mjs --selftest
//
//   --matter   folder under examples/matters/ (default kestrel-ridge)
//   --force    run again even where an output exists
//   --local    Ollama address (default http://localhost:11434)
//   --ctx      context window to ask for, in tokens (default 16384)
//
// --privileged   install the network guard (scripts/lib/net-guard.mjs): any request to a host
//                other than this machine is refused. --allow-host a,b names extra hosts you trust.
// --openai-base  a hosted endpoint. It costs the caller money and the papers leave the machine;
//                the sample matters are invented, so that is safe for them and for nothing else.
//
// --ack-personal  with --openai-base: send papers that appear to hold personal information
//                (identity, mobile or bank card numbers, email addresses). Without it they are held.
// --memory       put the matter's recorded memory (scripts/matter-memory.mjs) before each request;
//                the receipt then carries the memory's hash as well.
// Each output gets a receipt in <outputs>/receipts/<skill>.json: hashes of the skill text, the
// input and the output, plus the model. scripts/check-receipts.mjs verifies them.
//
// Each output is written unedited, with the model, the date and the papers it was given at
// the top. A run that stops can be started again: finished skills are skipped.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { installGuard, hostOf } from './lib/net-guard.mjs';
import { chatOllama, chatOpenAI, slug } from './lib/chat.mjs';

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

export { clean } from './lib/chat.mjs';
import { clean } from './lib/chat.mjs';
import { context as memoryContext } from './matter-memory.mjs';
import { scanPersonal } from './lib/law-checks.mjs';

export function header({ skill, model, date, used, bare, seconds }) {
  return [
    `# ${skill}: output on the sample matter`,
    '',
    `> Written by \`${model}\` on a laptop on ${date}, ${bare ? 'with no skill loaded' : 'with the skill loaded'}, in ${seconds} seconds. Unedited. Not reviewed by a lawyer. The matter is invented.`,
    `> Papers given: ${used.length ? used.join(', ') : 'none (the request carries its own text)'}.`,
    '',
  ].join('\n');
}

const sha = (x) => createHash('sha256').update(x).digest('hex');

// What produced an output, in a form a reader can check: scripts/check-receipts.mjs.
export function receipt({ skill, skillText, model, host, bare, input, output, used, version }) {
  return {
    schema: 'pm-skills/output-receipt/1',
    skill,
    skill_sha256: bare ? null : sha(skillText),
    library_version: version,
    model,
    model_host: host,
    with_skill: !bare,
    papers: used,
    input_sha256: sha(input),
    output_sha256: sha(output),
  };
}

function selftest() {
  const dir = join(root, 'examples', 'matters', 'kestrel-ridge');
  const { text, used } = buildInput(dir, { ask: 'Q', files: ['01', '05'] });
  const ok = [
    used.length === 2 && used[0].startsWith('01-') && used[1].startsWith('05-'),
    text.startsWith('Q\n') && text.includes('===== 05-performance-bond.md ====='),
    clean('<think>x</think>\nAnswer') === 'Answer',
    header({ skill: 's', model: 'm', date: 'd', used: [], bare: true, seconds: 3 }).includes('with no skill loaded'),
    (() => { const r = receipt({ skill: 's', skillText: 'T', model: 'm', host: 'localhost', bare: false, input: 'in', output: 'out', used: ['01-a.md'], version: '1.0.0' }); return r.skill_sha256 === sha('T') && r.input_sha256 === sha('in') && r.output_sha256 === sha('out') && r.with_skill === true; })(),
    receipt({ skill: 's', skillText: 'T', model: 'm', host: 'h', bare: true, input: 'i', output: 'o', used: [], version: '1' }).skill_sha256 === null,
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
  const model = arg('model', '');
  const openaiBase = arg('openai-base', '');
  // A hosted model writes into its own folder, so local and hosted outputs are never mixed.
  const outDir = join(dir, (bare ? 'outputs-bare' : 'outputs') + (openaiBase && model ? '-' + slug(model) : ''));
  const todo = names.filter((n) => has('force') || !existsSync(join(outDir, n + '.md')));
  if (has('plan')) { console.log(`${todo.length} to run, ${names.length - todo.length} already done, into ${outDir}`); for (const n of todo) console.log('  ' + n); return; }
  if (!model) { console.error('Name the model: --model gemma3:12b (see `ollama list`).'); process.exit(1); }
  const base = openaiBase || arg('local', 'http://localhost:11434');
  const keyEnv = arg('key-env', '');
  const key = keyEnv ? process.env[keyEnv] : '';
  if (openaiBase && keyEnv && !key) { console.error(`--key-env ${keyEnv} is not set in this shell.`); process.exit(1); }
  const guard = has('privileged') ? installGuard({ allow: arg('allow-host', '').split(',').map((h) => h.trim()).filter(Boolean) }) : null;
  if (guard && !guard.allowed(hostOf(base))) { console.error(`Privileged mode: ${hostOf(base) || base} is not this machine. Name it with --allow-host if your firm runs it, or drop --privileged for an invented matter.`); process.exit(1); }
  if (openaiBase) console.log(`Hosted endpoint: the papers are sent to ${hostOf(base)}. Use this for invented matters only.`);
  const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
  const ctx = Number(arg('ctx', '16384')) || 16384;
  mkdirSync(outDir, { recursive: true });
  let done = 0;
  for (const n of todo) {
    const skillFile = join(root, 'skills', n, 'SKILL.md');
    if (!existsSync(skillFile)) { console.error(`skip ${n}: no such skill`); continue; }
    const { text, used } = buildInput(dir, tasks[n]);
    const system = bare ? '' : readFileSync(skillFile, 'utf8');
    // --memory: what people have recorded on the matter goes in front of the request.
    const memory = has('memory') ? memoryContext(dir) : '';
    // A hosted endpoint is somebody else's computer: say what personal information the papers hold first.
    if (openaiBase && !has('ack-personal')) {
      const personal = scanPersonal(text);
      if (personal.total) { console.error(`held ${n}: the papers appear to hold ${personal.found.map((f) => `${f.count} ${f.type}`).join(', ')}. Nothing was sent. Redact (scripts/redact.mjs) or add --ack-personal once someone has decided they may go to ${hostOf(base)}.`); continue; }
    }
    const t0 = Date.now();
    try {
      const out = openaiBase ? await chatOpenAI(base, model, system, memory + text, key) : await chatOllama(base, model, system, memory + text, ctx);
      if (!out) throw new Error('empty answer');
      const seconds = Math.round((Date.now() - t0) / 1000);
      const body = header({ skill: n, model, date: new Date().toISOString().slice(0, 10), used, bare, seconds }) + '\n' + out + '\n';
      writeFileSync(join(outDir, n + '.md'), body);
      mkdirSync(join(outDir, 'receipts'), { recursive: true });
      writeFileSync(join(outDir, 'receipts', n + '.json'), JSON.stringify({ ...receipt({ skill: n, skillText: system, model, host: hostOf(base), bare, input: text, output: body, used, version }), written: new Date().toISOString(), memory_sha256: memory ? createHash('sha256').update(memory).digest('hex') : null }, null, 2) + '\n');
      done++;
      console.log(`${done}/${todo.length} ${n} (${seconds}s)`);
    } catch (e) { console.error(`failed ${n}: ${e.message}`); }
  }
  console.log(`Wrote ${done} output(s) to ${outDir}`);
  if (guard) console.log(guard.blocked.length ? `Privileged mode refused ${guard.blocked.length} request(s): ${[...new Set(guard.blocked)].join(', ')}` : 'Privileged mode: no request to another machine was attempted.');
}

if (process.argv[1] && process.argv[1].endsWith('run-matter.mjs')) main().catch((e) => { console.error(e.message); process.exit(1); });
