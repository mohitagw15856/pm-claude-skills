#!/usr/bin/env node
// The approval inbox on a phone. Run this on the laptop that holds the inbox
// (scripts/approval-inbox.mjs) and open the address it prints on a phone on the
// same network: read each draft, then approve or decline it with your name. The
// drafts stay on the laptop; the phone is only a screen.
//
//   node scripts/inbox-serve.mjs [--inbox <folder>] [--port 8477]            this machine only
//   node scripts/inbox-serve.mjs --lan [--inbox <folder>] [--port 8477]      also phones on the same network
//   node scripts/inbox-serve.mjs --selftest
//
// Be clear about what this is. The address holds a long random token, and anyone
// who has the address can read the drafts and decide them. With --lan the page
// travels over your local network unencrypted, so use it on a network you trust
// (not a hotel or a cafe), and stop it when you are done. It serves the inbox and
// nothing else: no file on the laptop can be fetched through it.
import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { networkInterfaces, tmpdir } from 'node:os';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { add, decide, list } from './approval-inbox.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HEADERS = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" };
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };

function page(inbox, token, note = '') {
  const items = list(inbox).map((i) => ({ ...i, content: JSON.parse(readFileSync(join(inbox, 'pending', i.id + '.json'), 'utf8')).content }));
  const cards = items.map((i) => `<article><h2>${esc(i.title)}</h2><p class="act">On a yes: ${esc(i.action)}</p><p class="muted">Added ${esc(i.added.slice(0, 16).replace('T', ' '))} · ${esc(i.id)}</p><pre>${esc(i.content)}</pre>
<form method="post" action="/t/${token}/decide"><input type="hidden" name="id" value="${esc(i.id)}"><label>Your name <input name="by" required autocomplete="name"></label><label>Reason, if you decline <input name="reason"></label><div class="row"><button name="verdict" value="approved" class="yes">Approve</button><button name="verdict" value="rejected">Decline</button></div></form></article>`).join('\n');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Approval inbox (${items.length} waiting)</title><style>
body{margin:0;font:16px/1.55 system-ui,sans-serif;background:#fbfaf7;color:#1f2328}main{max-width:720px;margin:0 auto;padding:16px}
@media (prefers-color-scheme:dark){body{background:#14171a;color:#e8eaed}article,input,button{background:#1c2024!important;color:#e8eaed!important;border-color:#343a41!important}.muted{color:#a3acb6!important}}
article{background:#fff;border:1px solid #d8dce1;border-radius:14px;padding:4px 16px 16px;margin:16px 0}h1{font-size:22px}h2{font-size:18px;margin:14px 0 4px}
.act{font-weight:600}.muted{color:#5b6470;font-size:14px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.55 ui-monospace,Menlo,monospace;max-height:50vh;overflow:auto;border:1px solid #d8dce1;border-radius:10px;padding:10px}
label{display:block;font-size:14px;font-weight:600;margin:10px 0}input{display:block;width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #d8dce1;border-radius:10px}
.row{display:flex;gap:10px}button{flex:1;font:inherit;padding:12px;border-radius:10px;border:1px solid #d8dce1;background:#fff}button.yes{background:#1f6f5c!important;color:#fff!important;border-color:#1f6f5c!important}
</style></head><body><main><h1>Approval inbox</h1>${note ? `<p role="status" class="act">${esc(note)}</p>` : ''}<p class="muted">${items.length ? `${items.length} waiting. Read the draft before you decide: an approval carries your name.` : 'Nothing is waiting.'}</p>${cards}</main></body></html>`;
}

// One request in, one answer out. No file system path ever comes from the request.
export function respond({ method, path, body = '' }, { inbox, token }) {
  const m = /^\/t\/([a-f0-9]+)\/(decide)?$/.exec(path || '');
  if (!m || !same(m[1], token)) return { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }, body: 'Not found.' };
  if (method === 'GET' && !m[2]) return { status: 200, headers: HEADERS, body: page(inbox, token) };
  if (method === 'POST' && m[2]) {
    const f = new URLSearchParams(body);
    try {
      const verdict = f.get('verdict');
      if (verdict !== 'approved' && verdict !== 'rejected') throw new Error('Choose approve or decline.');
      decide(inbox, f.get('id') || '', verdict, { by: f.get('by') || '', reason: f.get('reason') || '' });
      return { status: 200, headers: HEADERS, body: page(inbox, token, `${verdict === 'approved' ? 'Approved' : 'Declined'}, and recorded under the name ${f.get('by')}.`) };
    } catch (e) { return { status: 400, headers: HEADERS, body: page(inbox, token, `Not recorded: ${e.message}`) }; }
  }
  return { status: 405, headers: { 'content-type': 'text/plain; charset=utf-8', allow: 'GET, POST' }, body: 'Method not allowed.' };
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'serve-'));
  try {
    const token = 'ab'.repeat(24), ctx = { inbox: tmp, token };
    const id = add(tmp, { title: 'Update <b>', action: 'send email to board@firm.example', content: 'Draft <script>alert(1)</script>' });
    const id2 = add(tmp, { title: 'Second', action: 'file a notice', content: 'Two' });
    const get = respond({ method: 'GET', path: `/t/${token}/` }, ctx);
    const noName = respond({ method: 'POST', path: `/t/${token}/decide`, body: `id=${id}&verdict=approved&by=` }, ctx);
    const yes = respond({ method: 'POST', path: `/t/${token}/decide`, body: `id=${id}&verdict=approved&by=A+Person` }, ctx);
    const noReason = respond({ method: 'POST', path: `/t/${token}/decide`, body: `id=${id2}&verdict=rejected&by=A` }, ctx);
    const ok = [
      get.status === 200 && get.body.includes('&lt;script&gt;') && !get.body.includes('<script>') && get.headers['content-security-policy'].includes("default-src 'none'"),
      respond({ method: 'GET', path: '/' }, ctx).status === 404 && respond({ method: 'GET', path: `/t/${'cd'.repeat(24)}/` }, ctx).status === 404 && respond({ method: 'GET', path: `/t/${token}/../../etc/passwd` }, ctx).status === 404,
      noName.status === 400 && /Not recorded/.test(noName.body),
      yes.status === 200 && existsSync(join(tmp, 'approved', id + '.json')) && JSON.parse(readFileSync(join(tmp, 'approved', id + '.json'), 'utf8')).by === 'A Person',
      noReason.status === 400 && existsSync(join(tmp, 'pending', id2 + '.json')),
      respond({ method: 'POST', path: `/t/${token}/decide`, body: `id=../../x&verdict=approved&by=A` }, ctx).status === 400 && respond({ method: 'DELETE', path: `/t/${token}/` }, ctx).status === 405,
      readdirSync(join(tmp, 'pending')).length === 1,
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`inbox-serve selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`inbox-serve selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('inbox-serve.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  if (argv.includes('--selftest')) selftest();
  else {
    const inbox = resolve(arg('inbox', join('.pm-skills', 'inbox')));
    if (!existsSync(join(inbox, 'pending'))) { console.error(`No inbox at ${inbox}. Add something first with scripts/approval-inbox.mjs.`); process.exit(1); }
    const token = randomBytes(24).toString('hex'), port = Number(arg('port', '8477')), lan = argv.includes('--lan');
    createServer((req, res) => {
      const chunks = []; let size = 0;
      req.on('data', (c) => { size += c.length; if (size > 20000) req.destroy(); else chunks.push(c); });
      req.on('end', () => { const r = respond({ method: req.method, path: (req.url || '').split('?')[0], body: Buffer.concat(chunks).toString('utf8') }, { inbox, token }); res.writeHead(r.status, r.headers); res.end(r.body); });
    }).listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
      console.log(`Inbox: ${inbox}\nOn this machine:  http://127.0.0.1:${port}/t/${token}/`);
      if (lan) for (const list of Object.values(networkInterfaces())) for (const a of list || []) if (a.family === 'IPv4' && !a.internal) console.log(`On your network:   http://${a.address}:${port}/t/${token}/`);
      console.log(lan ? 'Anyone on this network who has that address can read and decide the drafts. Use a network you trust. Ctrl+C stops it.' : 'Add --lan to open it to a phone on the same network. Ctrl+C stops it.');
    });
  }
}
