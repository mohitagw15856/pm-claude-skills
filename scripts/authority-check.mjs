#!/usr/bin/env node
// Authority limits: one portable file that says what an agent may spend, send,
// sign, share or delete on a person's behalf, and a checker any agent can call
// before it acts. The answer is one of three words: allow, ask or deny.
//
//   node scripts/authority-check.mjs --limits authority.json --action '{"type":"spend","amount":42,"currency":"USD","payee":"Acme"}'
//   node scripts/authority-check.mjs --limits authority.json --check     validate the file
//   node scripts/authority-check.mjs --selftest
//
// The format is schemas/authority-limits.schema.json; data/authority-limits.example.json
// is a filled-in example. Rules that never bend: an action of a kind the file does not
// mention is "ask", never "allow"; an expired file answers "ask" to everything; "deny"
// in the file cannot be turned into "allow" by anything in the action. `spend` in the
// CLI keeps the ledger for purchases (docs/SPEND-LEDGER.md); this is the wider rule
// book, for actions that are not purchases too.
import { readFileSync } from 'node:fs';

const VERDICTS = ['allow', 'ask', 'deny'];
const KINDS = ['spend', 'send', 'sign', 'share', 'delete'];
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

export function validate(doc) {
  const errs = [];
  if (doc.version !== 1) errs.push('version must be 1');
  if (!doc.principal || typeof doc.principal !== 'string') errs.push('principal: say whose authority this is');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(doc.expires || '')) errs.push('expires must be YYYY-MM-DD: authority that never expires is not allowed');
  const L = doc.limits || {};
  for (const k of Object.keys(L)) if (!KINDS.includes(k)) errs.push(`limits.${k}: unknown kind (use ${KINDS.join(', ')})`);
  for (const k of KINDS) {
    const d = L[k] && L[k].default;
    if (L[k] && d !== undefined && !VERDICTS.includes(d)) errs.push(`limits.${k}.default must be allow, ask or deny`);
  }
  if (L.spend) {
    const s = L.spend;
    for (const k of ['per_action', 'per_day']) if (s[k] !== undefined && !(num(s[k]) >= 0)) errs.push(`limits.spend.${k} must be a number, 0 or more`);
    if ((s.per_action !== undefined || s.per_day !== undefined) && !/^[A-Z]{3}$/.test(s.currency || '')) errs.push('limits.spend.currency must be a three-letter code when an amount is set');
    if (s.above !== undefined && !['ask', 'deny'].includes(s.above)) errs.push('limits.spend.above must be ask or deny');
    if (s.new_payee !== undefined && !['ask', 'deny'].includes(s.new_payee)) errs.push('limits.spend.new_payee must be ask or deny');
  }
  if (L.send) {
    if (L.send.external !== undefined && !VERDICTS.includes(L.send.external)) errs.push('limits.send.external must be allow, ask or deny');
    if (L.send.internal_domains !== undefined && (!Array.isArray(L.send.internal_domains) || L.send.internal_domains.some((d) => !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)))) errs.push('limits.send.internal_domains must be a list of bare domains');
  }
  if (L.share && L.share.public !== undefined && !['ask', 'deny'].includes(L.share.public)) errs.push('limits.share.public must be ask or deny: publishing is never pre-approved');
  if (L.sign && L.sign.default === 'allow') errs.push('limits.sign.default cannot be allow: a signature is never pre-approved');
  return errs;
}

const domainOf = (addr) => String(addr || '').toLowerCase().split('@').pop().trim();
const worst = (a, b) => (VERDICTS.indexOf(a) >= VERDICTS.indexOf(b) ? a : b);

export function decide(doc, action, today) {
  const out = (verdict, reason) => ({ verdict, reason });
  if (!action || !KINDS.includes(action.type)) return out('ask', `"${action && action.type}" is not a kind of action this file covers.`);
  if (!doc.expires || doc.expires < today) return out('ask', `This authority expired on ${doc.expires || 'an unknown date'}.`);
  const L = (doc.limits || {})[action.type];
  if (!L) return out('ask', `The file sets no limit for ${action.type}.`);
  const base = L.default || 'ask';
  if (base === 'deny') return out('deny', `${action.type} is denied by default.`);

  if (action.type === 'spend') {
    const amount = num(action.amount);
    if (!(amount >= 0)) return out('ask', 'The amount is missing or is not a number.');
    if (L.currency && action.currency !== L.currency) return out('ask', `The limit is in ${L.currency}; this is in ${action.currency || 'an unstated currency'}.`);
    const over = L.above || 'ask';
    if (L.per_action !== undefined && amount > L.per_action) return out(over, `${amount} is over the limit of ${L.per_action} for one action.`);
    const spent = action.spent_today === undefined ? NaN : num(action.spent_today);
    if (L.per_day !== undefined) {
      if (!(spent >= 0)) return out('ask', 'There is a daily limit but the amount already spent today was not given.');
      if (spent + amount > L.per_day) return out(over, `${spent} already spent today plus ${amount} is over the daily limit of ${L.per_day}.`);
    }
    if (action.new_payee === true && L.new_payee) return out(L.new_payee, 'This payee has not been paid before.');
    if (L.per_action === undefined && L.per_day === undefined) return out(worst(base, 'ask'), 'No amount limit is set, so a person decides.');
    return out(base, base === 'allow' ? 'Within the limits.' : 'Within the limits, but the file asks for a yes each time.');
  }
  if (action.type === 'send') {
    const to = Array.isArray(action.to) ? action.to : [];
    if (!to.length) return out('ask', 'No recipient was given.');
    const inside = new Set(L.internal_domains || []);
    const outside = to.filter((a) => !inside.has(domainOf(a)));
    if (outside.length) return out(worst(base, L.external || 'ask'), `${outside.length} recipient(s) outside ${[...inside].join(', ') || 'the named domains'}: ${outside.slice(0, 3).join(', ')}.`);
    if (Number(action.attachments) > 0 && L.attachments) return out(worst(base, L.attachments), 'The message carries an attachment.');
    return out(base, base === 'allow' ? 'Every recipient is inside the named domains.' : 'The file asks for a yes each time.');
  }
  if (action.type === 'share') {
    if (action.audience === 'public') return out(L.public || 'ask', 'This would make it public.');
    return out(base, 'Shared with named people only.');
  }
  // sign, delete: the default is the whole rule, and sign can never be allow.
  return out(action.type === 'sign' ? worst(base, 'ask') : base, `${action.type} follows the file's default.`);
}

function selftest() {
  const doc = { version: 1, principal: 'A. Person', expires: '2027-06-30', limits: {
    spend: { default: 'allow', per_action: 50, per_day: 200, currency: 'USD', above: 'ask', new_payee: 'ask' },
    send: { default: 'allow', internal_domains: ['firm.example'], external: 'ask', attachments: 'ask' },
    sign: { default: 'deny' }, share: { default: 'ask', public: 'deny' }, delete: { default: 'ask' },
  } };
  const d = (a, doc2 = doc, day = '2026-12-24') => decide(doc2, a, day).verdict;
  const ok = [
    validate(doc).length === 0,
    d({ type: 'spend', amount: 0, currency: 'USD', spent_today: 0 }) === 'allow',
    d({ type: 'spend', amount: 50, currency: 'USD', spent_today: 150 }) === 'allow',
    d({ type: 'spend', amount: 50.01, currency: 'USD', spent_today: 0 }) === 'ask',
    d({ type: 'spend', amount: 40, currency: 'USD', spent_today: 180 }) === 'ask',
    d({ type: 'spend', amount: 40, currency: 'USD' }) === 'ask',
    d({ type: 'spend', amount: 40, currency: 'EUR', spent_today: 0 }) === 'ask',
    d({ type: 'spend', amount: '40', currency: 'USD', spent_today: 0 }) === 'ask',
    d({ type: 'spend', amount: 10, currency: 'USD', spent_today: 0, new_payee: true }) === 'ask',
    d({ type: 'send', to: ['a@firm.example'] }) === 'allow',
    d({ type: 'send', to: ['a@firm.example', 'b@firm.example.evil.test'] }) === 'ask',
    d({ type: 'send', to: ['a@firm.example'], attachments: 1 }) === 'ask',
    d({ type: 'send', to: [] }) === 'ask',
    d({ type: 'sign' }) === 'deny',
    d({ type: 'sign' }, { ...doc, limits: { sign: { default: 'ask' } } }) === 'ask',
    d({ type: 'share', audience: 'public' }) === 'deny' && d({ type: 'share', audience: 'named' }) === 'ask',
    d({ type: 'delete' }) === 'ask',
    d({ type: 'transfer-ownership' }) === 'ask' && d(null) === 'ask',
    d({ type: 'spend', amount: 1, currency: 'USD', spent_today: 0 }, doc, '2027-07-01') === 'ask',
    d({ type: 'spend', amount: 1 }, { ...doc, limits: {} }) === 'ask',
    validate({ ...doc, limits: { sign: { default: 'allow' } } }).length === 1,
    validate({ ...doc, expires: undefined }).length === 1,
    validate({ ...doc, limits: { share: { public: 'allow' } } }).length === 1,
    validate({ ...doc, limits: { spend: { per_action: -1, currency: 'USD' } } }).length === 1,
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`authority-check selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`authority-check selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('authority-check.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 ? argv[i + 1] : undefined; };
  if (argv.includes('--selftest')) selftest();
  else {
    const file = arg('limits');
    if (!file) { console.error('Usage: authority-check.mjs --limits <file> (--check | --action \'<json>\')   or   --selftest'); process.exit(2); }
    const doc = JSON.parse(readFileSync(file, 'utf8'));
    const errs = validate(doc);
    if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(2); }
    if (argv.includes('--check')) console.log(`authority limits: ${file} is valid ✓ (expires ${doc.expires})`);
    else {
      let action;
      try { action = JSON.parse(arg('action') || ''); } catch { console.error('--action must be JSON, for example \'{"type":"send","to":["a@firm.example"]}\''); process.exit(2); }
      const r = decide(doc, action, new Date().toISOString().slice(0, 10));
      console.log(JSON.stringify(r));
      process.exit(r.verdict === 'allow' ? 0 : r.verdict === 'ask' ? 3 : 4);
    }
  }
}
