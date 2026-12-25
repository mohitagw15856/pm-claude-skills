#!/usr/bin/env node
// The register of named reviewers (data/law-reviewers.json). A review counts only
// when a real, qualified person has read the skill and an output it produced, said
// what they found, and agreed in writing to be named. This script keeps the
// register honest: it refuses an entry that lacks any of those.
//
//   node scripts/law-reviewers.mjs            list the reviews on file
//   node scripts/law-reviewers.mjs --check    validate the register
//   node scripts/law-reviewers.mjs --selftest
//
// reviewers: [{ id, name, qualification, jurisdiction, consent_to_be_named: true, consent_recorded: "YYYY-MM-DD", profile_url? }]
// reviews:   [{ skill, reviewer, date, read: ["skill", "output"], verdict, notes }]
// verdict is one of: "fit for the stated use", "fit with changes", "not fit".
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERDICTS = ['fit for the stated use', 'fit with changes', 'not fit'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const load = () => JSON.parse(readFileSync(join(root, 'data', 'law-reviewers.json'), 'utf8'));

export function validate(doc, skillExists = (s) => existsSync(join(root, 'skills', s, 'SKILL.md'))) {
  const errs = [], ids = new Set();
  for (const r of doc.reviewers || []) {
    if (!r.id || ids.has(r.id)) errs.push(`reviewer id missing or repeated: ${r.id}`); ids.add(r.id);
    for (const k of ['name', 'qualification', 'jurisdiction']) if (!r[k] || !String(r[k]).trim()) errs.push(`${r.id}: ${k} is required`);
    if (r.consent_to_be_named !== true) errs.push(`${r.id}: consent_to_be_named must be true. Nobody is named without their consent.`);
    if (!DATE.test(r.consent_recorded || '')) errs.push(`${r.id}: consent_recorded must be the date the consent was given (YYYY-MM-DD)`);
    if (r.profile_url && !/^https:\/\//.test(r.profile_url)) errs.push(`${r.id}: profile_url must start https://`);
  }
  for (const [i, v] of (doc.reviews || []).entries()) {
    const at = `reviews[${i}]`;
    if (!skillExists(v.skill)) errs.push(`${at}: no such skill: ${v.skill}`);
    if (!ids.has(v.reviewer)) errs.push(`${at}: reviewer ${v.reviewer} is not in the reviewers list`);
    if (!DATE.test(v.date || '')) errs.push(`${at}: date must be YYYY-MM-DD`);
    if (!VERDICTS.includes(v.verdict)) errs.push(`${at}: verdict must be one of: ${VERDICTS.join('; ')}`);
    if (!Array.isArray(v.read) || !v.read.includes('skill') || !v.read.includes('output')) errs.push(`${at}: read must include both "skill" and "output": a review of the instructions alone is not a review of what they produce`);
    if (v.verdict !== 'fit for the stated use' && !(v.notes || '').trim()) errs.push(`${at}: say in notes what has to change`);
  }
  return errs;
}
// skill -> [{ name, qualification, jurisdiction, date, verdict }]
export function bySkill(doc) {
  const who = new Map((doc.reviewers || []).map((r) => [r.id, r]));
  const out = {};
  for (const v of doc.reviews || []) { const r = who.get(v.reviewer); if (r) (out[v.skill] = out[v.skill] || []).push({ name: r.name, qualification: r.qualification, jurisdiction: r.jurisdiction, date: v.date, verdict: v.verdict }); }
  return out;
}

if (process.argv[1] && process.argv[1].endsWith('law-reviewers.mjs')) {
  if (process.argv.includes('--selftest')) {
    const person = { id: 'a', name: 'A. Person', qualification: 'Solicitor', jurisdiction: 'England and Wales', consent_to_be_named: true, consent_recorded: '2027-01-05' };
    const review = { skill: 's', reviewer: 'a', date: '2027-01-06', read: ['skill', 'output'], verdict: 'fit with changes', notes: 'Section 3 overstates.' };
    const yes = () => true;
    const ok = [
      validate({ reviewers: [person], reviews: [review] }, yes).length === 0 && validate(load()).length === 0,
      validate({ reviewers: [{ ...person, consent_to_be_named: false }], reviews: [] }, yes).length === 1,
      validate({ reviewers: [person], reviews: [{ ...review, read: ['skill'] }] }, yes).length === 1 && validate({ reviewers: [person], reviews: [{ ...review, notes: '' }] }, yes).length === 1,
      validate({ reviewers: [person], reviews: [{ ...review, reviewer: 'ghost', verdict: 'great' }] }, () => false).length === 3,
      bySkill({ reviewers: [person], reviews: [review] }).s[0].name === 'A. Person',
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`law-reviewers selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`law-reviewers selftest: ${ok.length} checks passed`);
  } else {
    const doc = load(), errs = validate(doc);
    if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
    if (process.argv.includes('--check')) console.log(`data/law-reviewers.json: ${doc.reviewers.length} reviewers, ${doc.reviews.length} reviews, all well formed`);
    else { const b = bySkill(doc); console.log(Object.keys(b).length ? Object.entries(b).map(([s, rs]) => `${s}: ${rs.map((r) => `${r.name} (${r.qualification}, ${r.jurisdiction}), ${r.date}: ${r.verdict}`).join('; ')}`).join('\n') : 'No skill has a named reviewer yet. See docs/law/REVIEWERS.md for how to become the first.'); }
  }
}
