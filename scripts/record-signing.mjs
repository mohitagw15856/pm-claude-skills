#!/usr/bin/env node
// Write a small file that says whether the release bundle in this deploy was signed.
//
// The site deploy signs the bundle with GitHub's build provenance, which needs Sigstore's
// public log. When the log is down the deploy carries on unsigned, and this file tells a
// reader (and the next person debugging a failed `gh attestation verify`) which it was.
//
//   node scripts/record-signing.mjs --outcome success --out web/releases/signing.json
//   node scripts/record-signing.mjs --selftest
//
// --outcome is the signing step's outcome as GitHub reports it: success, failure,
// cancelled or skipped. Anything other than success is recorded as unsigned.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function record(outcome, now = new Date()) {
  const known = ['success', 'failure', 'cancelled', 'skipped'];
  const o = known.includes(outcome) ? outcome : 'unknown';
  const signed = o === 'success';
  return {
    signed,
    outcome: o,
    checkedAt: now.toISOString(),
    note: signed
      ? 'Signed with GitHub build provenance. Verify with: gh attestation verify <file> -R mohitagw15856/pm-claude-skills'
      : 'Not signed: the signing step did not succeed in this deploy, usually because the public signing log was unavailable. Verification will fail until the next deploy signs it.',
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
  if (argv.includes('--selftest')) {
    const a = record('success', new Date('2026-12-18T00:00:00Z'));
    const b = record('failure');
    const c = record('$(rm -rf /)');
    const ok = a.signed && a.checkedAt === '2026-12-18T00:00:00.000Z' && !b.signed && b.outcome === 'failure' && !c.signed && c.outcome === 'unknown';
    console.log(ok ? 'record-signing selftest: 3 checks passed' : 'record-signing selftest failed');
    process.exit(ok ? 0 : 1);
  }
  const out = opt('--out');
  if (!out) { console.error('Pass --out <file> and --outcome <success|failure|cancelled|skipped>.'); process.exit(1); }
  const r = record(opt('--outcome'));
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(resolve(out), JSON.stringify(r, null, 2) + '\n');
  console.log(`${r.signed ? 'Signed' : 'Not signed'}: wrote ${out}`);
}
