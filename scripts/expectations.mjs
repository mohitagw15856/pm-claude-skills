#!/usr/bin/env node
// Plain-language expectations. Anyone who uses a skill can say what a good answer
// must contain, in ordinary sentences, without writing code or JSON:
//
//   evals/expectations/<skill>.txt
//     # what a good notice draft must have
//     must mention: Assumptions and gaps
//     must mention one of: to confirm | to verify
//     must not mention: [insert
//     must match: \bnotice\b.*\b(clause|sub-clause)\b
//     at least 25 lines
//     no more than 400 lines
//
//   node scripts/expectations.mjs                         run every file against the published outputs for that skill
//   node scripts/expectations.mjs --skill <name> --output <file.md>   run one skill's file against any output
//   node scripts/expectations.mjs --check                 validate every file's syntax (no outputs needed)
//   node scripts/expectations.mjs --selftest
//
// These checks need no model: they read the text. "mention" ignores case. They
// cannot judge whether an answer is right, only whether it has the parts a good
// one has. Published outputs are looked for in examples/matters/*/outputs/.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(root, 'evals', 'expectations');
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parse(text) {
  const rules = []; const errs = [];
  String(text).split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    let m;
    if ((m = /^must mention one of:\s*(.+)$/i.exec(line))) {
      const any = m[1].split('|').map((s) => s.trim()).filter(Boolean);
      if (any.length < 2) errs.push(`line ${i + 1}: "one of" needs two or more phrases separated by |`);
      else rules.push({ kind: 'any', any, line: i + 1, text: line });
    } else if ((m = /^must mention:\s*(.+)$/i.exec(line))) rules.push({ kind: 'has', phrase: m[1].trim(), line: i + 1, text: line });
    else if ((m = /^must not mention:\s*(.+)$/i.exec(line))) rules.push({ kind: 'lacks', phrase: m[1].trim(), line: i + 1, text: line });
    else if ((m = /^must match:\s*(.+)$/i.exec(line))) {
      try { rules.push({ kind: 'match', re: new RegExp(m[1].trim(), 'is'), line: i + 1, text: line }); } catch (e) { errs.push(`line ${i + 1}: not a valid pattern (${e.message})`); }
    } else if ((m = /^at least (\d+) lines$/i.exec(line))) rules.push({ kind: 'min', n: Number(m[1]), line: i + 1, text: line });
    else if ((m = /^no more than (\d+) lines$/i.exec(line))) rules.push({ kind: 'max', n: Number(m[1]), line: i + 1, text: line });
    else errs.push(`line ${i + 1}: not understood: "${line}"`);
  });
  if (!rules.length && !errs.length) errs.push('no expectations in the file');
  return { rules, errs };
}

export function run(rules, output) {
  const low = String(output).toLowerCase();
  const lines = String(output).split(/\r?\n/).filter((l) => l.trim()).length;
  return rules.map((r) => {
    const pass = r.kind === 'has' ? low.includes(r.phrase.toLowerCase())
      : r.kind === 'lacks' ? !low.includes(r.phrase.toLowerCase())
      : r.kind === 'any' ? r.any.some((p) => low.includes(p.toLowerCase()))
      : r.kind === 'match' ? r.re.test(String(output))
      : r.kind === 'min' ? lines >= r.n
      : lines <= r.n;
    return { ...r, pass };
  });
}

function files() {
  return existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.txt')).sort() : [];
}

function publishedOutputs(skill) {
  const base = join(root, 'examples', 'matters');
  const out = [];
  for (const m of existsSync(base) ? readdirSync(base).sort() : []) {
    const f = join(base, m, 'outputs', skill + '.md');
    if (existsSync(f)) out.push({ matter: m, file: f });
  }
  return out;
}

function selftest() {
  const { rules, errs } = parse('# c\nmust mention: Assumptions and gaps\nmust mention one of: to confirm | to verify\nmust not mention: [insert\nmust match: notice.*clause\nat least 3 lines\nno more than 9 lines\n');
  const good = 'Notice under\nClause 20.1\n\n**Assumptions and gaps:** dates TO CONFIRM\nfour\n';
  const r = run(rules, good);
  const ok = [
    errs.length === 0 && rules.length === 6,
    r.every((x) => x.pass),
    run(rules, 'short [insert name]').filter((x) => !x.pass).length === 5,
    parse('must mention one of: only one').errs.length === 1,
    parse('must match: ([').errs.length === 1,
    parse('should be nice').errs.length === 1,
    parse('# only a comment\n').errs.length === 1,
    parse('must mention: a\r\nat least 2 lines\r\n').rules.length === 2,
    run(parse('at least 0 lines').rules, '')[0].pass,
  ];
  const bad = ok.findIndex((x) => !x);
  if (bad > -1) { console.error(`expectations selftest failed at check ${bad + 1}`); process.exit(1); }
  console.log(`expectations selftest: ${ok.length} checks passed`);
}

if (process.argv[1] && process.argv[1].endsWith('expectations.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] ? argv[i + 1] : ''; };
  if (argv.includes('--selftest')) selftest();
  else if (argv.includes('--check')) {
    let bad = 0;
    for (const f of files()) {
      const skill = f.slice(0, -4);
      const errs = [...(NAME.test(skill) && existsSync(join(root, 'skills', skill, 'SKILL.md')) ? [] : [`no skill named ${skill}`]), ...parse(readFileSync(join(DIR, f), 'utf8')).errs];
      if (errs.length) { bad++; console.error(`✗ evals/expectations/${f}: ${errs.join('; ')}`); }
    }
    if (bad) process.exit(1);
    console.log(`expectations: ${files().length} file(s) valid ✓`);
  } else if (arg('skill')) {
    const skill = arg('skill'); const f = join(DIR, skill + '.txt');
    if (!NAME.test(skill) || !existsSync(f)) { console.error(`No expectations file for ${skill} in evals/expectations/.`); process.exit(2); }
    if (!arg('output') || !existsSync(arg('output'))) { console.error('--output <file> is required.'); process.exit(2); }
    const res = run(parse(readFileSync(f, 'utf8')).rules, readFileSync(arg('output'), 'utf8'));
    for (const r of res) console.log(`${r.pass ? '✓' : '✗'} ${r.text}`);
    if (res.some((r) => !r.pass)) process.exit(1);
  } else {
    let met = 0; let total = 0;
    for (const f of files()) {
      const skill = f.slice(0, -4);
      const { rules } = parse(readFileSync(join(DIR, f), 'utf8'));
      const outs = publishedOutputs(skill);
      if (!outs.length) { console.log(`${skill}: ${rules.length} expectation(s), no published output to run them on yet`); continue; }
      for (const o of outs) {
        const res = run(rules, readFileSync(o.file, 'utf8'));
        const failed = res.filter((r) => !r.pass);
        met += res.length - failed.length; total += res.length;
        console.log(`${skill} on ${o.matter}: ${res.length - failed.length} of ${res.length} met${failed.length ? '\n' + failed.map((r) => `  ✗ ${r.text}`).join('\n') : ''}`);
      }
    }
    console.log(`\n${met} of ${total} expectation(s) met across the published outputs.`);
  }
}
