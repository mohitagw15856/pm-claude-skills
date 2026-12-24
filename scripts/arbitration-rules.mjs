#!/usr/bin/env node
// Arbitral institutions as dated data (data/arbitration-rules.json), and the rule
// that keeps it honest: a time limit or threshold may only be filled in by someone
// who has read the institution's current rules and says where and when.
//
//   node scripts/arbitration-rules.mjs            what is verified, what is waiting, what has gone stale
//   node scripts/arbitration-rules.mjs --check    validate the file (no network); fails on a number with no source
//   node scripts/arbitration-rules.mjs --selftest
//
// An entry is stale 12 months after checked_on. See issue #496 (rule-change watch).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const LIMITS = ['answer_days', 'defence_days', 'emergency_arbitrator', 'expedited_threshold'];

export function validate(doc, today) {
  const errs = [];
  const ids = new Set();
  for (const i of doc.institutions || []) {
    const at = `institutions.${i.id || '?'}`;
    if (!/^[a-z0-9-]+$/.test(i.id || '')) errs.push(`${at}: id must be lowercase letters, digits and hyphens`);
    if (ids.has(i.id)) errs.push(`${at}: id used twice`);
    ids.add(i.id);
    for (const k of ['name', 'name_zh', 'site', 'rules_edition']) if (!i[k] || typeof i[k] !== 'string') errs.push(`${at}: ${k} is required`);
    if (/^https?:|\//.test(i.site || '')) errs.push(`${at}: site is a bare host name, with no scheme or path`);
    if (i.in_force_from !== null && !DATE.test(i.in_force_from || '')) errs.push(`${at}: in_force_from must be YYYY-MM-DD or null`);
    if (typeof i.verified !== 'boolean') errs.push(`${at}: verified must be true or false`);
    if (i.checked_on !== null && (!DATE.test(i.checked_on || '') || i.checked_on > today)) errs.push(`${at}: checked_on must be a past date as YYYY-MM-DD, or null`);
    if (i.source_url !== null && !/^https:\/\//.test(i.source_url || '')) errs.push(`${at}: source_url must start https:// or be null`);
    if (i.verified && (!i.source_url || !i.checked_on)) errs.push(`${at}: verified needs both source_url and checked_on`);
    const limits = i.limits || {};
    for (const k of Object.keys(limits)) if (!LIMITS.includes(k)) errs.push(`${at}: unknown limit ${k}`);
    const filled = LIMITS.filter((k) => limits[k] !== null && limits[k] !== undefined);
    if (filled.length && !i.verified) errs.push(`${at}: ${filled.join(', ')} filled in but the entry is not verified. Read the current rules, then set source_url, checked_on and verified.`);
    for (const k of ['answer_days', 'defence_days']) {
      const v = limits[k];
      if (v !== null && v !== undefined && !(Number.isInteger(v) && v > 0 && v <= 365)) errs.push(`${at}: ${k} must be a whole number of days from 1 to 365, or null`);
    }
  }
  return errs;
}

export function status(i, today) {
  if (!i.verified) return 'unverified';
  const due = new Date(i.checked_on + 'T00:00:00Z'); due.setUTCFullYear(due.getUTCFullYear() + 1);
  return due.toISOString().slice(0, 10) < today ? 'stale' : 'verified';
}

function selftest() {
  const base = { id: 'x', name: 'X', name_zh: '某', site: 'x.org', rules_edition: 'Rules (2024)', in_force_from: '2024-01-01', source_url: null, checked_on: null, verified: false, limits: { answer_days: null } };
  const v = (o) => validate({ institutions: [{ ...base, ...o }] }, '2026-12-24');
  const good = { verified: true, source_url: 'https://x.org/rules', checked_on: '2026-06-01', limits: { answer_days: 30 } };
  const ok = [
    v({}).length === 0,
    v({ limits: { answer_days: 30 } }).length === 1,
    v(good).length === 0,
    v({ ...good, checked_on: '2027-01-01' }).length === 1,
    v({ ...good, limits: { answer_days: 0 } }).length === 1,
    v({ verified: true }).length === 1,
    v({ site: 'https://x.org' }).length === 1,
    v({ limits: { made_up: 1 } }).length >= 1,
    status({ ...base, ...good }, '2026-12-24') === 'verified' && status({ ...base, ...good }, '2027-06-02') === 'stale' && status(base, '2026-12-24') === 'unverified',
    validate({ institutions: [base, base] }, '2026-12-24').some((e) => e.includes('twice')),
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`arbitration-rules selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`arbitration-rules selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('arbitration-rules.mjs')) {
  if (process.argv.includes('--selftest')) selftest();
  else {
    const doc = JSON.parse(readFileSync(join(root, 'data', 'arbitration-rules.json'), 'utf8'));
    const today = new Date().toISOString().slice(0, 10);
    const errs = validate(doc, today);
    if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
    if (process.argv.includes('--check')) console.log(`arbitration rules: ${doc.institutions.length} institutions, file is valid ✓`);
    else {
      for (const i of doc.institutions) {
        const filled = LIMITS.filter((k) => i.limits && i.limits[k] !== null && i.limits[k] !== undefined).length;
        console.log(`${status(i, today).padEnd(11)} ${i.id.padEnd(7)} ${i.rules_edition} (in force ${i.in_force_from || 'unknown'}), ${filled} of ${LIMITS.length} limits filled${i.checked_on ? ', checked ' + i.checked_on : ''}`);
      }
      const waiting = doc.institutions.filter((i) => status(i, today) !== 'verified').length;
      console.log(`\n${waiting} of ${doc.institutions.length} need a person to read the current rules. Edition names and dates are unverified too.`);
    }
  }
}
