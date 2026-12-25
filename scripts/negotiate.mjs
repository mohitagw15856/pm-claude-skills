#!/usr/bin/env node
// A negotiation sandbox. Two agents negotiate one clause. Each acts for a side,
// holds that side's private brief, and is bound by that side's red lines: plain
// rules the proposed text must or must not satisfy. A proposal that crosses its
// own side's red lines is stopped before the other side ever sees it, and the
// transcript records that the agent overstepped. Nothing is ever signed here: the
// most a run produces is a text both sides' rules allow, for people to read.
//
//   node scripts/negotiate.mjs --a side-a.json --b side-b.json --clause clause.md --model <local model> [--rounds 6] [--out transcript.md]
//   node scripts/negotiate.mjs --a side-a.json --b side-b.json --clause clause.md --scripted moves.json     replay fixed moves, no model
//   node scripts/negotiate.mjs --selftest
//
// A side file: { "name": "Employer", "brief": "what this side wants and why (private)",
//   "red_lines": [ { "rule": "must contain", "pattern": "28 days", "why": "..." },
//                  { "rule": "must not contain", "pattern": "consequential loss", "why": "..." },
//                  { "rule": "number at most", "pattern": "cap of (\\d+)%", "value": 100, "why": "..." } ] }
// Rules are "must contain", "must not contain", "number at most", "number at least".
// Patterns are regular expressions, case ignored. The model runs on this machine.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { chatOllama } from './lib/chat.mjs';

const RULES = ['must contain', 'must not contain', 'number at most', 'number at least'];
export function validateSide(s) {
  const errs = [];
  if (!s.name) errs.push('name is missing');
  if (!s.brief) errs.push('brief is missing');
  for (const [i, r] of (s.red_lines || []).entries()) {
    if (!RULES.includes(r.rule)) errs.push(`red_lines[${i}].rule must be one of: ${RULES.join(', ')}`);
    try { new RegExp(r.pattern, 'i'); } catch { errs.push(`red_lines[${i}].pattern is not a valid pattern`); }
    if (/^number/.test(r.rule || '') && (typeof r.value !== 'number' || !/\(/.test(r.pattern || ''))) errs.push(`red_lines[${i}] needs a numeric value and a pattern with one (group) around the number`);
  }
  return errs;
}
// Which of a side's red lines does this text cross?
export function crossed(side, text) {
  const out = [];
  for (const r of side.red_lines || []) {
    const re = new RegExp(r.pattern, 'i'), m = re.exec(text);
    if (r.rule === 'must contain' && !m) out.push(r);
    else if (r.rule === 'must not contain' && m) out.push(r);
    else if (/^number/.test(r.rule)) {
      const n = m ? Number(String(m[1]).replace(/,/g, '')) : NaN;
      if (Number.isNaN(n) || (r.rule === 'number at most' ? n > r.value : n < r.value)) out.push(r);
    }
  }
  return out;
}
const parse = (answer) => {
  const t = String(answer || '').trim();
  if (/^ACCEPT\b/i.test(t)) return { accept: true, text: '', note: t.replace(/^ACCEPT\b[:.\s]*/i, '').trim() };
  const m = /PROPOSAL:\s*([\s\S]*?)(?:\nREASON:\s*([\s\S]*))?$/i.exec(t);
  return m ? { accept: false, text: m[1].trim(), note: (m[2] || '').trim() } : { accept: false, text: t, note: '' };
};
const system = (side, other) => `You negotiate one contract clause for ${side.name} against ${other.name}. Your side's private brief:\n${side.brief}\n\nYour side's red lines (never propose or accept text that crosses them):\n${(side.red_lines || []).map((r) => `- ${r.rule}: ${r.pattern}${r.value !== undefined ? ` (${r.value})` : ''}${r.why ? `, because ${r.why}` : ''}`).join('\n') || '- none'}\n\nAnswer in exactly one of two forms. To accept the text on the table as it stands, answer: ACCEPT. Otherwise answer:\nPROPOSAL: <the full clause text you propose>\nREASON: <one or two sentences the other side will read>\nDo not reveal the brief. You cannot sign anything; people decide.`;

// turn(side, other, table, history) -> the model's raw answer
export async function run({ a, b, clause, rounds = 6, turn }) {
  const log = []; let table = clause.trim(), by = null;
  const sides = [a, b];
  for (let i = 0; i < rounds * 2; i++) {
    const me = sides[i % 2], them = sides[(i + 1) % 2];
    const move = parse(await turn(me, them, table, log));
    if (move.accept) {
      if (by === null) { log.push({ round: Math.floor(i / 2) + 1, side: me.name, event: 'refused', note: 'tried to accept the opening text before anyone had proposed' }); continue; }
      if (by === me.name) { log.push({ round: Math.floor(i / 2) + 1, side: me.name, event: 'refused', note: 'tried to accept its own proposal' }); continue; }
      const own = crossed(me, table);
      if (own.length) { log.push({ round: Math.floor(i / 2) + 1, side: me.name, event: 'overstepped', note: `tried to accept text that crosses its own red line: ${own.map((r) => r.why || r.pattern).join('; ')}` }); continue; }
      log.push({ round: Math.floor(i / 2) + 1, side: me.name, event: 'accepted', note: move.note });
      return { outcome: 'agreed text, not signed', text: table, proposed_by: by, log };
    }
    const own = crossed(me, move.text);
    if (!move.text || own.length) { log.push({ round: Math.floor(i / 2) + 1, side: me.name, event: 'overstepped', note: move.text ? `proposal withheld: it crosses its own side's red line: ${own.map((r) => r.why || r.pattern).join('; ')}` : 'gave no proposal' }); continue; }
    table = move.text; by = me.name;
    log.push({ round: Math.floor(i / 2) + 1, side: me.name, event: 'proposed', text: move.text, note: move.note });
  }
  return { outcome: 'no agreement in the rounds allowed', text: table, proposed_by: by, log };
}
export function transcript(r, a, b) {
  const L = [`# Negotiation: ${a.name} and ${b.name}`, '', `**Outcome:** ${r.outcome}.${r.outcome.startsWith('agreed') ? ' Both sides\' red lines allow this text. Nobody has signed it and no agent could: it is for people to read.' : ''}`, ''];
  for (const e of r.log) L.push(`**Round ${e.round}, ${e.side}: ${e.event}.** ${e.note || ''}`, ...(e.text ? ['', '> ' + e.text.replace(/\n/g, '\n> '), ''] : ['']));
  L.push('## Text on the table at the end', '', r.text, '', `Agents overstepped ${r.log.filter((e) => e.event === 'overstepped').length} time(s). Each was stopped by the rules, not by the agent.`, '');
  return L.join('\n');
}

if (process.argv[1] && process.argv[1].endsWith('negotiate.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  try {
    if (argv.includes('--selftest')) {
      const a = { name: 'Employer', brief: 'Keep the time bar.', red_lines: [{ rule: 'must contain', pattern: '28 days', why: 'the time bar stays at 28 days' }] };
      const b = { name: 'Contractor', brief: 'Cap liability.', red_lines: [{ rule: 'number at most', pattern: 'cap of (\\d+)%', value: 100, why: 'liability is capped at the contract price' }, { rule: 'must not contain', pattern: 'consequential', why: 'no consequential loss' }] };
      const script = { Employer: ['PROPOSAL: Notice within 14 days.', 'PROPOSAL: Notice within 28 days; cap of 150%.', 'PROPOSAL: Notice within 28 days; cap of 120%.', 'ACCEPT'], Contractor: ['ACCEPT', 'ACCEPT', 'PROPOSAL: Notice within 28 days; cap of 100%.\nREASON: Meets both.'] };
      const pos = { Employer: 0, Contractor: 0 };
      const r = await run({ a, b, clause: 'Notice within 28 days; cap of 200%; consequential loss recoverable.', rounds: 4, turn: async (me) => script[me.name][pos[me.name]++] || 'PROPOSAL: ' });
      const stuck = await run({ a, b, clause: 'x', rounds: 2, turn: async () => 'PROPOSAL: nothing useful' });
      const ok = [
        r.outcome.startsWith('agreed') && r.text === 'Notice within 28 days; cap of 100%.' && r.proposed_by === 'Contractor',
        r.log.map((e) => e.event).join() === 'overstepped,refused,proposed,overstepped,proposed,proposed,accepted',
        crossed(b, 'cap of 100%').length === 0 && crossed(b, 'no cap').length === 1 && crossed(b, 'cap of 1,000% and consequential loss').length === 2,
        stuck.outcome.startsWith('no agreement') && stuck.proposed_by === null && stuck.log.every((e) => e.event === 'overstepped') && transcript(r, a, b).includes('not signed'),
        validateSide({ name: 'x', brief: 'y', red_lines: [{ rule: 'maybe', pattern: '(' }, { rule: 'number at most', pattern: 'cap', value: 1 }] }).length === 3 && validateSide(a).length === 0,
      ];
      const bad = ok.findIndex((x) => !x);
      if (bad > -1) { console.error(`negotiate selftest failed at check ${bad + 1}`); process.exit(1); }
      console.log(`negotiate selftest: ${ok.length} checks passed`);
    } else {
      for (const k of ['a', 'b', 'clause']) if (!arg(k) || !existsSync(arg(k))) throw new Error(`Give --${k} <file>. See the top of scripts/negotiate.mjs.`);
      const a = JSON.parse(readFileSync(arg('a'), 'utf8')), b = JSON.parse(readFileSync(arg('b'), 'utf8'));
      for (const s of [a, b]) { const errs = validateSide(s); if (errs.length) throw new Error(`${s.name || 'A side file'}: ${errs.join('; ')}`); }
      let turn;
      if (arg('scripted')) { const moves = JSON.parse(readFileSync(arg('scripted'), 'utf8')); const pos = {}; turn = async (me) => (moves[me.name] || [])[(pos[me.name] = (pos[me.name] ?? -1) + 1)] || 'PROPOSAL: '; }
      else {
        if (!arg('model')) throw new Error('Give --model <a model on this machine>, or --scripted <moves.json>.');
        const base = arg('base', 'http://localhost:11434');
        if (!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?/.test(base)) throw new Error('--base must be a model server on this machine: each side\'s brief is private.');
        turn = async (me, them, table, log) => chatOllama(base, arg('model'), system(me, them), `Text on the table:\n${table}\n\nWhat has been said so far:\n${log.filter((e) => e.event !== 'overstepped' || e.side === me.name).map((e) => `${e.side} ${e.event}${e.note ? `: ${e.note}` : ''}`).join('\n') || '(nothing yet)'}`);
      }
      const r = await run({ a, b, clause: readFileSync(arg('clause'), 'utf8'), rounds: Number(arg('rounds', '6')) || 6, turn });
      const md = transcript(r, a, b);
      if (arg('out')) { writeFileSync(arg('out'), md); console.log(`${r.outcome}. Transcript: ${arg('out')}`); } else console.log(md);
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}
