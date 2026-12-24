#!/usr/bin/env node
// Link check for the official bodies in data/cn-official-sources.json. Each body
// with a site is fetched once and the answer recorded with the date, in
// data/cn-official-sources-linkcheck.json.
//
//   node scripts/verify-cn-sources.mjs            fetch each site and write the record (network)
//   node scripts/verify-cn-sources.mjs --check    validate the record's shape (no network)
//
// This answers one narrow question: does the address still resolve to that body's
// site. It does not make an entry "verified": that word in the sources file means a
// person has confirmed the body, its hotline and what it handles. Many mainland
// government sites refuse or time out for a request from abroad, so "no answer"
// here is not proof that a site is down; run it again from a mainland network.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'data', 'cn-official-sources.json');
const OUT = join(root, 'data', 'cn-official-sources-linkcheck.json');
const HOST = /^[a-z0-9.-]+\.[a-z]{2,}$/;

async function probe(site) {
  for (const url of [`https://www.${site}/`, `https://${site}/`, `http://www.${site}/`]) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'link-check/1.0' } });
      const final = new URL(res.url).hostname;
      return { url, status: res.status, final_host: final, same_site: final === site || final.endsWith('.' + site) };
    } catch { /* try the next form */ }
  }
  return { url: null, status: null, final_host: null, same_site: false };
}

export function validate(rec, bodies) {
  const errs = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rec.checked_on || '')) errs.push('checked_on must be YYYY-MM-DD');
  for (const [id, r] of Object.entries(rec.results || {})) {
    if (!bodies[id]) errs.push(`${id}: not a body in cn-official-sources.json`);
    else if (bodies[id].site !== r.site) errs.push(`${id}: site differs from cn-official-sources.json; run the check again`);
    if (r.status !== null && !(Number.isInteger(r.status) && r.status >= 100 && r.status <= 599)) errs.push(`${id}: status must be an HTTP status or null`);
    if (typeof r.same_site !== 'boolean') errs.push(`${id}: same_site must be true or false`);
  }
  for (const [id, b] of Object.entries(bodies)) if (b.site && !(rec.results || {})[id]) errs.push(`${id}: has a site but no link-check result`);
  return errs;
}

const bodies = JSON.parse(readFileSync(SRC, 'utf8')).bodies;
if (process.argv.includes('--check')) {
  if (!existsSync(OUT)) { console.error(`${OUT} is missing. Run: node scripts/verify-cn-sources.mjs`); process.exit(1); }
  const errs = validate(JSON.parse(readFileSync(OUT, 'utf8')), bodies);
  if (errs.length) { console.error(errs.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
  console.log('cn official sources link check: record is valid ✓');
} else {
  const results = {};
  for (const [id, b] of Object.entries(bodies)) {
    if (!b.site) continue;
    if (!HOST.test(b.site)) { console.error(`${id}: "${b.site}" is not a bare host name; skipped`); continue; }
    const r = await probe(b.site);
    results[id] = { site: b.site, ...r };
    console.log(`${r.status === null ? 'no answer' : r.status}  ${id.padEnd(10)} ${b.site}${r.final_host && !r.same_site ? ' -> ' + r.final_host : ''}`);
  }
  const answered = Object.values(results).filter((r) => r.status !== null).length;
  writeFileSync(OUT, JSON.stringify({
    _note: 'Written by scripts/verify-cn-sources.mjs. Whether each official site answered a request on the date below, from where the script was run. It does not verify the body, its hotline or what it handles.',
    checked_on: new Date().toISOString().slice(0, 10),
    results,
  }, null, 2) + '\n');
  console.log(`\n${answered} of ${Object.keys(results).length} answered. Wrote ${OUT}`);
}
