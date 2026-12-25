#!/usr/bin/env node
// Four small tools for agents that work for hours, where the scarce thing is the
// attention of the person who has to answer for the result. None uses a model.
//
//   checkpoints <skill>                     the points at which a long run should stop and check, read from the skill
//   decisions <output.md> --papers <dir>    each decision in an output with the facts behind it and where they are in the papers
//   budget <items.json> [--capacity 10]     which drafts a person must read, which are sampled and which are only logged
//   commit --terms <file> --principal P --agent A --limit 50000 --currency USD --amount 42000 --key priv.pem [--expires 2027-01-31]
//   verify <record.json> --pub pub.pem [--terms <file>]
//   keygen <dir>
//   --selftest
//
// Limits: checkpoints are only as good as the skill's own "Done when" lines.
// decisions finds sentences that recommend or decide by their wording, and "no
// support found" means the figure is not in the papers, not that the decision is
// wrong. budget sizes review to risk and reversibility as you label them. A
// commitment record shows that a key signed these terms within a stated limit; it
// is not a contract and proves nothing about who holds the key.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash, generateKeyPairSync, sign as edSign, verify as edVerify, createPrivateKey, createPublicKey } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { ROOT, parseSkill } from './lib/skill-corpus.mjs';
import { extractFacts as rawFacts } from './lib/law-checks.mjs';
// Dates and figures only: a clause number or a percentage alone is too common to be evidence.
const extractFacts = (t) => { const f = rawFacts(t); return [...f.dates.map((v) => ({ kind: 'date', value: v })), ...f.numbers.filter((v) => String(v).length >= 3).map((v) => ({ kind: 'figure', value: v }))]; };
import { sentences } from './lib/text-compare.mjs';

const sha = (s) => createHash('sha256').update(s).digest('hex');

// ── 1. Checkpoints ──────────────────────────────────────────────────────────
export function checkpoints(skillText, name = '') {
  const { body, sections } = parseSkill(skillText);
  const points = [];
  const lines = body.split('\n');
  lines.forEach((l, i) => {
    const step = l.match(/^\s*(\d+)[.)]\s+\*\*(.+?)\*\*/);
    if (!step) return;
    const rest = lines.slice(i, i + 14).join(' ');
    const done = rest.match(/\*\*Done when:?\*\*:?\s*(.+?)(?=\s+\d+[.)]\s+\*\*|$)/);
    points.push({ after: step[2].replace(/[.:]$/, ''), check: done ? done[1].replace(/\s+/g, ' ').trim() : null });
  });
  let source = 'the skill\'s numbered phases';
  if (!points.length) {
    source = 'the skill\'s output sections';
    let on = false;
    for (const l of lines) { const h2 = l.match(/^##\s+(.+)$/); if (h2) { on = /^output/i.test(h2[1]); continue; } const h3 = l.match(/^###\s+(.+)$/); if (on && h3) points.push({ after: h3[1].trim(), check: `the "${h3[1].trim()}" section is written and every figure in it is traced to a source` }); }
  }
  if (!points.length) { source = 'nothing the skill states'; for (const s of sections.slice(0, 6)) points.push({ after: s, check: null }); }
  return {
    schema: 'pm-skills/checkpoints/1', skill: name, source,
    checkpoints: points.map((p, i) => ({ n: i + 1, ...p, verified_by_a_script: false })),
    stop_and_ask: ['a checkpoint\'s check cannot be met from what was supplied', 'the next step would send, pay, delete or publish anything', 'two sources disagree on a date, a figure or a name', 'the work so far has taken more than twice the time expected'],
  };
}

// ── 2. Decisions and their evidence ─────────────────────────────────────────
const DECIDE = /\b(recommend|we advise|advise that|should (?:not )?(?:be|send|serve|give|pay|call|issue|accept|reject|wait|proceed|instruct|seek|request)|propose|decide[ds]?|the next step is|must (?:be|send|serve|give)|do not (?:send|pay|sign|serve|accept))\b|建议|应当|应立即|不应|需要决定/i;
export function decisions(output, papers) {
  const lineOf = new Map();
  for (const [file, text] of Object.entries(papers)) text.split('\n').forEach((l, i) => { for (const f of extractFacts(l)) { const k = `${f.kind}:${f.value}`; if (!lineOf.has(k)) lineOf.set(k, []); lineOf.get(k).push(`${file}:${i + 1}`); } });
  const rows = [];
  for (const s of sentences(output)) {
    if (!DECIDE.test(s) || s.length < 25) continue;
    const facts = extractFacts(s).map((f) => ({ kind: f.kind, value: f.value, found_in: (lineOf.get(`${f.kind}:${f.value}`) || []).slice(0, 3) }));
    rows.push({ decision: s, facts, unsupported: facts.filter((f) => !f.found_in.length).length });
  }
  return rows;
}
export function decisionPack(rows, title = 'Decisions and the evidence behind them') {
  const L = [`# ${title}`, '', `${rows.length} sentence(s) in this output recommend or decide something. Each is listed with the dates and figures it relies on and where those appear in the papers. A figure marked "not in the papers" is one to check before relying on the sentence.`, ''];
  rows.forEach((r, i) => {
    L.push(`## ${i + 1}. ${r.decision.slice(0, 160)}${r.decision.length > 160 ? '…' : ''}`, '');
    if (!r.facts.length) L.push('States no date or figure. Whether it follows from the papers is for the reader.', '');
    else { L.push('| Relies on | Where it is in the papers |', '|---|---|'); for (const f of r.facts) L.push(`| ${f.value} (${f.kind}) | ${f.found_in.length ? f.found_in.join(', ') : '**not in the papers**'} |`); L.push(''); }
  });
  return L.join('\n').trimEnd() + '\n';
}

// ── 3. Review budget ────────────────────────────────────────────────────────
// Review is sized to risk and to whether the action can be undone, and relaxed
// only as the record of earlier decisions earns it. Anything over the reviewer's
// capacity is held, never waved through.
export function sampleRate(record = {}) {
  const ok = record.approved || 0, no = record.rejected || 0;
  if (no > 0 && no / (ok + no) > 0.05) return 1;
  if (ok >= 100) return 0.1;
  if (ok >= 50) return 0.25;
  if (ok >= 20) return 0.5;
  return 1;
}
export function budget(items, { capacity = 10 } = {}) {
  const rank = { high: 3, medium: 2, low: 1 };
  const rows = items.map((it) => {
    const risk = rank[it.risk] ? it.risk : 'high';
    const reversible = it.reversible === true;
    let level, why;
    if (!reversible || risk === 'high') { level = 'must review'; why = !reversible ? 'cannot be undone' : 'high risk'; }
    else {
      const rate = sampleRate(it.record);
      if (risk === 'low' && rate <= 0.1) { level = 'log only'; why = 'low risk, can be undone, and a record of 100 or more approvals'; }
      else {
        const pick = parseInt(sha(String(it.id)).slice(0, 8), 16) / 0xffffffff < rate;
        level = pick ? 'review (sampled)' : 'log only'; why = `can be undone; ${Math.round(rate * 100)}% of such items are sampled on this record`;
      }
    }
    return { id: it.id, title: it.title, risk, reversible, level, why };
  });
  const need = rows.filter((r) => r.level !== 'log only').sort((a, b) => (a.level === 'must review' ? 0 : 1) - (b.level === 'must review' ? 0 : 1) || rank[b.risk] - rank[a.risk]);
  need.forEach((r, i) => { if (i >= capacity) { r.held = true; r.why += '; over today\'s capacity, so it is held until someone can read it'; } });
  return { capacity, to_review: need.filter((r) => !r.held).length, held: need.filter((r) => r.held).length, logged: rows.filter((r) => r.level === 'log only').length, rows };
}

// ── 4. Commitment record ────────────────────────────────────────────────────
const canonical = (o) => JSON.stringify(o, Object.keys(o).sort());
export function keygen() { const { publicKey, privateKey } = generateKeyPairSync('ed25519'); return { pub: publicKey.export({ type: 'spki', format: 'pem' }), priv: privateKey.export({ type: 'pkcs8', format: 'pem' }) }; }
export function commit({ terms, principal, agent, limit, currency, amount, expires = null, privPem, now = new Date() }) {
  if (!terms || !principal || !agent) throw new Error('terms, principal and agent are all needed');
  if (!(Number.isFinite(limit) && Number.isFinite(amount))) throw new Error('limit and amount must be numbers');
  if (amount > limit) throw new Error(`the amount ${amount} is over the authority of ${limit} ${currency}; nothing was signed`);
  if (expires && now.toISOString().slice(0, 10) > expires) throw new Error(`the authority expired on ${expires}; nothing was signed`);
  const body = { schema: 'pm-skills/commitment/1', terms_sha256: sha(terms), principal, agent, authority_limit: limit, currency, amount, authority_expires: expires, signed_at: now.toISOString() };
  const signature = edSign(null, Buffer.from(canonical(body)), createPrivateKey(privPem)).toString('base64');
  return { ...body, signature };
}
export function verifyCommit(record, pubPem, terms = null) {
  const { signature, ...body } = record; const problems = [];
  let ok = false; try { ok = edVerify(null, Buffer.from(canonical(body)), createPublicKey(pubPem), Buffer.from(signature || '', 'base64')); } catch { ok = false; }
  if (!ok) problems.push('the signature does not match the record');
  if (terms !== null && sha(terms) !== record.terms_sha256) problems.push('the terms are not the ones that were signed');
  if (record.amount > record.authority_limit) problems.push('the amount is over the stated authority');
  if (record.authority_expires && record.signed_at.slice(0, 10) > record.authority_expires) problems.push('signed after the authority expired');
  return { valid: problems.length === 0, problems };
}

function selftest() {
  const prd = readFileSync(join(ROOT, 'skills', 'prd-template', 'SKILL.md'), 'utf8');
  const cp = checkpoints(prd, 'prd-template');
  const cp2 = checkpoints('---\nname: x\n---\n## Output Format\n\n### Chronology\n\n### Gaps\n', 'x');
  const papers = { 'a.md': 'The bond is USD 24,600,000.\nIt expires on 30 June 2026.' };
  const d = decisions('We recommend that the contractor serve notice before 30 June 2026 for the USD 24,600,000 bond. The weather was poor. We advise that the client should pay USD 9,999,999 at once.', papers);
  const b = budget([
    { id: 1, title: 'Pay supplier', risk: 'low', reversible: false },
    { id: 2, title: 'Board memo', risk: 'high', reversible: true },
    { id: 3, title: 'Weekly note', risk: 'low', reversible: true, record: { approved: 150, rejected: 0 } },
    { id: 4, title: 'Unlabelled', reversible: true },
    { id: 5, title: 'Update', risk: 'medium', reversible: true, record: { approved: 3 } },
  ], { capacity: 2 });
  const k = keygen(); const terms = 'Deliver 40 units by 1 March for USD 42,000.';
  const rec = commit({ terms, principal: 'Buyer Ltd', agent: 'purchasing agent', limit: 50000, currency: 'USD', amount: 42000, expires: '2027-01-31', privPem: k.priv, now: new Date('2026-12-25T10:00:00Z') });
  const thrown = (fn) => { try { fn(); return ''; } catch (e) { return e.message; } };
  const t = [
    ['a skill with numbered phases gives one checkpoint a phase, each with its "Done when"', cp.checkpoints.length >= 3 && cp.source.includes('numbered') && cp.checkpoints.every((c) => c.check) && /problem statement/i.test(cp.checkpoints[0].check)],
    ['a skill without phases falls back to its output sections', cp2.checkpoints.length === 2 && cp2.source.includes('output sections')],
    ['stopping before anything is sent or paid is always on the list', cp.stop_and_ask.some((s) => /send, pay/.test(s))],
    ['two deciding sentences are found; the remark about weather is not', d.length === 2],
    ['a supported decision points at the paper and line of each fact', d[0].unsupported === 0 && d[0].facts.some((f) => f.found_in[0] === 'a.md:2') && d[0].facts.some((f) => f.found_in[0] === 'a.md:1')],
    ['a figure that is in no paper is marked', d[1].unsupported === 1 && /not in the papers/.test(decisionPack(d))],
    ['what cannot be undone, is high risk or is unlabelled must be reviewed', ['Pay supplier', 'Board memo', 'Unlabelled'].every((n) => b.rows.find((r) => r.title === n).level === 'must review')],
    ['a low-risk reversible item with a long clean record is only logged', b.rows.find((r) => r.id === 3).level === 'log only'],
    ['a thin record means every item is reviewed, and capacity holds the overflow', b.rows.find((r) => r.id === 5).level === 'review (sampled)' && b.to_review === 2 && b.held === 2 && b.rows.filter((r) => r.held).every((r) => /held/.test(r.why))],
    ['a rejected share over five per cent resets sampling to all', sampleRate({ approved: 90, rejected: 10 }) === 1 && sampleRate({ approved: 60 }) === 0.25],
    ['a commitment within authority signs and verifies with its terms', verifyCommit(rec, k.pub, terms).valid],
    ['changed terms, a changed amount and another key all fail', !verifyCommit(rec, k.pub, terms + ' ').valid && !verifyCommit({ ...rec, amount: 49000 }, k.pub).valid && !verifyCommit(rec, keygen().pub).valid],
    ['over the limit or after expiry, nothing is signed', /over the authority/.test(thrown(() => commit({ terms, principal: 'P', agent: 'A', limit: 100, currency: 'USD', amount: 101, privPem: k.priv }))) && /expired/.test(thrown(() => commit({ terms, principal: 'P', agent: 'A', limit: 100, currency: 'USD', amount: 1, expires: '2026-01-01', privPem: k.priv, now: new Date('2026-12-25') })))],
  ];
  let fail = 0;
  for (const [name, ok] of t) { console.log(`${ok ? '  ✓' : '  ✗'} ${name}`); if (!ok) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`);
  process.exit(fail ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  if (a.includes('--selftest')) selftest();
  const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  try {
    if (a[0] === 'checkpoints') { const f = existsSync(a[1]) ? a[1] : join(ROOT, 'skills', a[1], 'SKILL.md'); console.log(JSON.stringify(checkpoints(readFileSync(f, 'utf8'), a[1]), null, 1)); }
    else if (a[0] === 'decisions') {
      const dir = opt('--papers'); const papers = {};
      if (dir) for (const f of readdirSync(dir).filter((x) => /\.(md|txt)$/.test(x)).sort()) papers[f] = readFileSync(join(dir, f), 'utf8');
      const md = decisionPack(decisions(readFileSync(a[1], 'utf8'), papers));
      if (opt('--out')) { writeFileSync(opt('--out'), md); console.log(`Wrote ${opt('--out')}`); } else process.stdout.write(md);
    } else if (a[0] === 'budget') {
      const b = budget(JSON.parse(readFileSync(a[1], 'utf8')), { capacity: +opt('--capacity', '10') });
      for (const r of b.rows) console.log(`  ${(r.held ? 'HELD' : r.level).padEnd(17)} ${String(r.title).slice(0, 40).padEnd(40)} ${r.why}`);
      console.log(`\nTo read today: ${b.to_review}. Held for want of capacity: ${b.held}. Logged only: ${b.logged}.`);
    } else if (a[0] === 'keygen') { const k = keygen(); mkdirSync(a[1], { recursive: true }); writeFileSync(join(a[1], 'commit-key.pem'), k.priv, { mode: 0o600 }); writeFileSync(join(a[1], 'commit-key.pub.pem'), k.pub); console.log(`Wrote the private key and the public key to ${a[1]}. Keep the private key off shared drives.`); }
    else if (a[0] === 'commit') {
      const rec = commit({ terms: readFileSync(opt('--terms'), 'utf8'), principal: opt('--principal'), agent: opt('--agent'), limit: +opt('--limit'), currency: opt('--currency', 'USD'), amount: +opt('--amount'), expires: opt('--expires', null), privPem: readFileSync(opt('--key'), 'utf8') });
      const out = opt('--out', 'commitment.json'); writeFileSync(out, JSON.stringify(rec, null, 1) + '\n'); console.log(`Signed. Record written to ${out}. This is evidence of what was signed and under what authority, not a contract.`);
    } else if (a[0] === 'verify') {
      const v = verifyCommit(JSON.parse(readFileSync(a[1], 'utf8')), readFileSync(opt('--pub'), 'utf8'), opt('--terms') ? readFileSync(opt('--terms'), 'utf8') : null);
      console.log(v.valid ? 'Valid: the record is as signed and within its stated authority.' : 'NOT VALID: ' + v.problems.join('; ')); process.exit(v.valid ? 0 : 1);
    } else { console.error('Usage: long-run.mjs checkpoints|decisions|budget|keygen|commit|verify   (see the header of this file)'); process.exit(2); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
