#!/usr/bin/env node
// The prove command's local-model mode, run end to end against a stand-in server on
// localhost. No real model, no network beyond loopback, no API key.
import { createServer } from 'node:http';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run, localBase } from '../../bin/prove.mjs';
import { toEntry } from '../../scripts/uplift-ledger.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
let fails = 0;
const ok = (label, cond) => { if (!cond) { fails++; console.error(`  ✗ ${label}`); } };
const throws = (label, fn) => { try { fn(); fails++; console.error(`  ✗ ${label}: did not throw`); } catch { /* expected */ } };

ok('the default is the Ollama address', localBase(undefined) === 'http://localhost:11434/v1');
ok('a trailing slash is dropped', localBase('http://127.0.0.1:1234/v1/') === 'http://127.0.0.1:1234/v1');
throws('a remote host is refused', () => localBase('https://example.com/v1'));
throws('a host that only starts with localhost is refused', () => localBase('http://localhost.example.com/v1'));
throws('a file URL is refused', () => localBase('file:///etc/passwd'));

const seen = [];
const server = createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    const j = JSON.parse(body); seen.push(j);
    const system = (j.messages.find((m) => m.role === 'system') || {}).content || '';
    const judging = system.includes('You judge which of two responses');
    const withSkill = system.includes('Follow this skill exactly');
    const content = judging ? '{"winner": 0, "why": "same"}' : withSkill ? 'A structured answer.' : 'An answer.';
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ choices: [{ message: { content }, finish_reason: 'stop' }], usage: { prompt_tokens: withSkill ? 900 : 40, completion_tokens: withSkill ? 60 : 50 } }));
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const dir = mkdtempSync(join(tmpdir(), 'prove-local-'));
const log = console.log; const err = console.error; const out = [];
console.log = (...a) => out.push(a.join(' ')); console.error = (...a) => out.push(a.join(' '));
const stdoutWrite = process.stdout.write.bind(process.stdout); process.stdout.write = () => true;
let code; let code2; let code3;
try {
  writeFileSync(join(dir, 'tasks.txt'), 'Write notes for a planning meeting about the launch.\nSummarise the decisions from the weekly review.\n');
  const receipt = join(dir, 'receipt.json');
  code = await run(['--skill', join(root, 'skills', 'meeting-notes'), '--tasks', join(dir, 'tasks.txt'), '--local', `http://127.0.0.1:${port}/v1`, '--model', 'tiny', '--judge', '--out', receipt]);
  code2 = await run(['--skill', join(root, 'skills', 'meeting-notes'), '--tasks', join(dir, 'tasks.txt'), '--local']);
  code3 = await run(['--skill', join(root, 'skills', 'meeting-notes'), '--tasks', join(dir, 'tasks.txt'), '--local', 'https://example.com/v1', '--model', 'tiny']);
  console.log = log; console.error = err; process.stdout.write = stdoutWrite;
  ok('a local run finishes without an API key', code === 0);
  const r = JSON.parse(readFileSync(receipt, 'utf8'));
  ok('the receipt names the model as local', r.config.model === 'local:tiny' && r.config.local === true);
  ok('token counts come from the server', r.summary.median_skill_input_overhead_tokens === 860 && r.summary.median_output_delta_tokens === 10);
  ok('the judge ran and both ties are counted', r.summary.judge.ties === 2);
  ok('the server was sent the bare model name', seen.every((j) => j.model === 'tiny') && seen.length === 6);
  ok('the receipt carries the local-model caveat', r.caveats.some((c) => c.includes('local model')));
  ok('the uplift ledger accepts the receipt', toEntry(r, 'octocat').model === 'local:tiny');
  ok('--local without --model is refused', code2 === 1);
  ok('--local with a remote address is refused before any call', code3 === 1);
} finally {
  console.log = log; console.error = err; process.stdout.write = stdoutWrite;
  server.close(); rmSync(dir, { recursive: true, force: true });
}
console.log(fails ? `prove-local: ${fails} failure(s)\n${out.join('\n')}` : 'prove-local: 14 passed ✓');
process.exit(fails ? 1 : 0);
