#!/usr/bin/env node
// The disagreement panel. Give one request to several models and look only at
// where their answers differ: a figure one of them alone states, a date two of
// three give, a sentence nobody else backs. Where models agree they may all be
// wrong; where they disagree, at least one is, and that is where a reviewer's
// time is best spent.
//
//   node scripts/disagree.mjs a.md b.md c.md                         compare answers already written
//   node scripts/disagree.mjs --ask request.md --models m1,m2,m3 [--skill <name>] [--base http://localhost:11434] [--out <folder>]
//   node scripts/disagree.mjs --selftest
//
// --ask runs the request on models served on this machine (Ollama), one after the
// other, and costs nothing. Nothing here calls a hosted model.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { disagreement } from './lib/text-compare.mjs';
import { chatOllama, slug } from './lib/chat.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// The runner's header says which model wrote an output; it is not part of the answer.
const body = (t) => t.split('\n').filter((l, i) => !(i < 6 && /^(# .*output on the sample matter|> )/.test(l))).join('\n');

export function report(r) {
  const L = [`${r.answers.length} answers compared: ${r.answers.join(', ')}`, `About ${r.agreement}% of the sentences have a counterpart in at least one other answer.`, ''];
  if (r.facts.length) { L.push('FIGURES, DATES AND REFERENCES NOT IN EVERY ANSWER'); for (const f of r.facts) L.push(`  ${f.kind.replace(/s$/, '')} ${f.value}: only in ${f.only_in.join(', ')}`); L.push(''); }
  else L.push('Every figure, date and clause reference appears in all the answers.', '');
  if (r.sentences.length) { L.push('SENTENCES NO OTHER ANSWER BACKS'); for (const s of r.sentences) L.push(`  [${s.only_in}] ${s.sentence.slice(0, 260)}`); }
  L.push('', 'Agreement is not correctness. Check the points above first, then read the rest.');
  return L.join('\n');
}

if (process.argv[1] && process.argv[1].endsWith('disagree.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  try {
    if (argv.includes('--selftest')) {
      const r = disagreement([
        { label: 'a', text: 'The notice period is 28 days from 3 March 2026. The Contractor gave notice late.\nThe bond may be called on demand.' },
        { label: 'b', text: 'The notice period is 28 days from 3 March 2026. The Contractor gave its notice late.\nThe bond may be called on demand.' },
        { label: 'c', text: 'The notice period is 42 days from 3 March 2026. The Contractor gave notice late.\nThe Employer has waived the time bar by its conduct in April.' },
      ]);
      const same = disagreement([{ label: 'a', text: 'One sentence about the claim here.' }, { label: 'b', text: 'One sentence about the claim here.' }]);
      const ok = [
        r.facts.some((f) => f.value === '42' && f.only_in.join() === 'c') && r.facts.some((f) => f.value === '28' && f.only_in.join() === 'a,b') && !r.facts.some((f) => f.kind === 'dates'),
        r.sentences.length === 1 && r.sentences[0].only_in === 'c' && /waived/.test(r.sentences[0].sentence),
        same.agreement === 100 && !same.facts.length && report(r).includes('only in c'),
        body('# x: output on the sample matter\n\n> Written by m\n\nAnswer').trim() === 'Answer',
      ];
      const bad = ok.findIndex((x) => !x);
      if (bad > -1) { console.error(`disagree selftest failed at check ${bad + 1}`); process.exit(1); }
      console.log(`disagree selftest: ${ok.length} checks passed`);
    } else if (arg('ask')) {
      const models = arg('models').split(',').map((m) => m.trim()).filter(Boolean);
      if (models.length < 2) throw new Error('Name at least two models with --models a,b,c (as your local model server lists them).');
      const base = arg('base', 'http://localhost:11434');
      if (!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?/.test(base)) throw new Error('--base must be a model server on this machine. This tool does not send a request to a hosted model.');
      const system = arg('skill') ? readFileSync(join(root, 'skills', arg('skill'), 'SKILL.md'), 'utf8') : '';
      const ask = readFileSync(arg('ask'), 'utf8');
      const out = resolve(arg('out', 'disagreement')); mkdirSync(out, { recursive: true });
      const answers = [];
      for (const m of models) { process.stderr.write(`running ${m}...\n`); const text = await chatOllama(base, m, system, ask); writeFileSync(join(out, slug(m) + '.md'), text + '\n'); answers.push({ label: m, text }); }
      const rep = report(disagreement(answers)); writeFileSync(join(out, 'disagreement.txt'), rep + '\n'); console.log(rep);
    } else {
      const files = argv.filter((a) => !a.startsWith('--'));
      if (files.length < 2 || !files.every((f) => existsSync(f))) throw new Error('Give two or more answer files, or --ask with --models. See the top of scripts/disagree.mjs.');
      const names = files.map((f) => basename(f));
      const labels = new Set(names).size === names.length ? names : files.map((f) => basename(dirname(resolve(f))) + '/' + basename(f));
      const r = disagreement(files.map((f, i) => ({ label: labels[i], text: body(readFileSync(f, 'utf8')) })));
      console.log(argv.includes('--json') ? JSON.stringify(r, null, 2) : report(r));
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}
