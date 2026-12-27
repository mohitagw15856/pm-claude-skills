#!/usr/bin/env node
// Simo's world on the command line (docs/SIMO-WORLD.md). Every command runs on this
// machine: no model, no key, no network. None of them posts, pays, signs or sends.
//
//   pause   --kind pay --what "the March invoice" --to "Example Ltd" --amount 1946 --currency GBP --undo no [--agent NAME] [--log FILE]
//   decide  <id> yes|no --by NAME --log FILE          record a person's answer to a pause
//   seal    <file> --checks amounts,terms [--keys DIR]   sign a record of which checks ran and whether they found anything
//   verify  <file> [--seal FILE]                         check a seal against the file it names
//   keygen  --name "Your Name" [--keys DIR]              make a signing key (never overwritten)
//   paper   invoice|payslip|lease|bill <file> [--json]   sums and dates on an everyday paper
//   minutes <file> [--json]                              actions with no owner or no date
//   diff    <before> <after> [--svg OUT]                 the three changes that matter most
//   watch   <folder> [--once]                            check each paper as it lands in a folder
//   second-opinion --skill NAME --output FILE            one line on what an output left out
//   ask     "what I need"                                the skill for a job, in Simo's words
//   class   --answers FOLDER [--out FILE.csv]            mark a class set of puzzle answers
//   share-counts [--year 2026] [--log FILE]              counts you may choose to share, never a document
//   mistake-report                                       the report from the counts people shared
//   portrait --hair bob --glasses round [--holds book] [--skin warm] [--top #7fa08a] --out FILE.svg
//   news    --lesson "Add up the parts" [--zh "..."] --out FILE.svg
//   fixes   --refresh                                    rebuild data/simo/fixes.json from the commit history
//   year    [--year 2026]                                the releases of a year, for her birthday on 25 December
//   --selftest
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync, readdirSync, statSync, watch as fsWatch, mkdtempSync } from 'node:fs';
import { join, dirname, basename, extname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homedir, tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash, createPrivateKey, createPublicKey, sign as edSign, verify as edVerify } from 'node:crypto';
import * as W from './lib/simo-world.mjs';
import { simoSays } from '../bin/simo-ascii.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOME = join(homedir(), '.pm-skills');
const sha = (x) => createHash('sha256').update(x).digest('hex');
const read = (f) => { if (!f || !existsSync(f)) throw new Error(`No file at ${f || '(nothing given)'}.`); return readFileSync(f, 'utf8'); };
const flags = (a) => { const o = { _: [] }; for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) { const k = a[i].slice(2); if (a[i + 1] === undefined || a[i + 1].startsWith('--')) o[k] = true; else o[k] = a[++i]; } else o._.push(a[i]); } return o; };
const say = (pose, line) => console.log(simoSays(pose, line));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : /(?:x|s|ch)$/.test(w) ? 'es' : 's'}`;

// ── The pause ─────────────────────────────────────────────────────────────────
export function pauseText(rec) {
  const rows = W.pauseLines(rec); const w = Math.max(...rows.map((r) => r[0].length));
  return [`Pause ${rec.id} · ${rec.status}${rec.agent ? ' · asked by ' + rec.agent : ''}`, ...rows.map(([k, v]) => `  ${k.padEnd(w)}  ${v}`), rec.status === 'waiting' ? '  Nothing has been done. A person says yes or no.' : `  ${rec.status === 'approved' ? 'Approved' : 'Refused'} by ${rec.decided_by} at ${rec.decided_at}.`].join('\n');
}

// ── The seal: a signed record of which checks ran ─────────────────────────────────
export const SEAL_SCHEMA = 'simo/seal/1';
const LAW = ['amounts', 'terms', 'entities'];
export const SEAL_CHECKS = [...LAW, ...Object.keys(W.PAPERS), 'minutes'];
// Runs one check and says only whether it found anything.
export function runCheck(name, file) {
  if (LAW.includes(name)) { const r = spawnSync(process.execPath, [join(root, 'scripts', 'law-check.mjs'), name, file, '--strict', '--quiet', '--json'], { encoding: 'utf8' }); if (r.status !== 0 && r.status !== 1) throw new Error(`The ${name} check could not run: ${String(r.stderr).trim().split('\n')[0]}`); return r.status === 1; }
  if (name === 'minutes') return W.minutesCheck(read(file)).findings.length > 0;
  if (W.PAPERS[name]) return W.paperCheck(name, read(file)).findings.length > 0;
  throw new Error(`No check called ${name}. A seal can cover: ${SEAL_CHECKS.join(', ')}.`);
}
export function sealFile(file, checks, keys, now = new Date()) {
  if (!checks.length) throw new Error('Name the checks the seal covers, for example --checks amounts,terms.');
  const priv = createPrivateKey(read(join(keys, 'signing-key.pem'))), pub = read(join(keys, 'signing-key.pub.pem'));
  const payload = { schema: SEAL_SCHEMA, subject_name: basename(file), subject_sha256: sha(readFileSync(file)), checks: checks.map((name) => ({ name, found_something: runCheck(name, file) })), tool: `pm-claude-skills ${JSON.parse(read(join(root, 'package.json'))).version}`, signer: existsSync(join(keys, 'signer.txt')) ? read(join(keys, 'signer.txt')).trim() : '', sealed_at: now.toISOString(), means: 'These checks ran on this exact file. It does not say the file is right, and it is not advice.' };
  const doc = { ...payload, public_key: pub, signature: edSign(null, Buffer.from(W.canonical(payload)), priv).toString('base64') };
  writeFileSync(file + '.simo-seal.json', JSON.stringify(doc, null, 2) + '\n');
  return doc;
}
export function verifySeal(file, sealPath = file + '.simo-seal.json') {
  if (!existsSync(sealPath)) return { ok: false, why: 'there is no seal beside the file' };
  let d; try { d = JSON.parse(readFileSync(sealPath, 'utf8')); } catch { return { ok: false, why: 'the seal is not readable' }; }
  const { public_key, signature, ...payload } = d;
  if (payload.schema !== SEAL_SCHEMA) return { ok: false, why: 'that is not a Simo seal' };
  let good = false; try { good = edVerify(null, Buffer.from(W.canonical(payload)), createPublicKey(public_key), Buffer.from(String(signature), 'base64')); } catch { /* a broken key is a failed check */ }
  if (!good) return { ok: false, why: 'the seal was changed after it was signed' };
  if (sha(readFileSync(file)) !== payload.subject_sha256) return { ok: false, why: 'the file has changed since it was sealed' };
  return { ok: true, signer: payload.signer, sealed_at: payload.sealed_at, checks: payload.checks, key: sha(createPublicKey(public_key).export({ type: 'spki', format: 'der' })).slice(0, 16) };
}

// ── A folder that Simo watches ────────────────────────────────────────────────
const PAPER_EXT = new Set(['.md', '.txt']);
export function lookAt(file) {
  const text = read(file), name = basename(file).toLowerCase(); const found = [];
  const kind = /invoice|发票/.test(name) ? 'invoice' : /payslip|pay-slip|工资/.test(name) ? 'payslip' : /lease|tenancy|租/.test(name) ? 'lease' : /bill|账单/.test(name) ? 'bill' : /minutes|meeting|纪要/.test(name) ? 'minutes' : '';
  if (kind === 'minutes') found.push(...W.minutesCheck(text).findings.map((f) => f.message));
  else if (kind) found.push(...W.paperCheck(kind, text).findings.map((f) => f.message));
  else for (const c of ['amounts', 'terms']) { try { if (runCheck(c, file)) found.push(`The ${c} check found something: node scripts/law-check.mjs ${c} "${file}"`); } catch { /* a check that cannot read the file says nothing */ } }
  return { file, as: kind || 'contract', found };
}
function watchFolder(dir, once) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`No folder at ${dir}.`);
  const seen = new Map();
  const look = (f) => {
    const p = join(dir, f); if (!PAPER_EXT.has(extname(f).toLowerCase()) || !existsSync(p)) return;
    const m = statSync(p).mtimeMs; if (seen.get(f) === m) return; seen.set(f, m);
    const r = lookAt(p);
    say(r.found.length ? 'worry' : 'tick', r.found.length ? `${f}: ${plural(r.found.length, 'thing')} to look at.` : `${f}: I read it as a ${r.as} and found nothing.`);
    for (const x of r.found) console.log(`    · ${x}`);
  };
  for (const f of readdirSync(dir).sort()) look(f);
  if (once) return;
  say('read', `Watching ${dir}. Save a .md or .txt paper here and I will read it. Ctrl+C to stop.`);
  let t = null; fsWatch(dir, (_, f) => { if (!f) return; clearTimeout(t); t = setTimeout(() => look(String(f)), 250); });
}

// ── One line after a skill has run ──────────────────────────────────────────────
export async function secondOpinion(skill, outputFile) {
  if (!/^[a-z0-9-]+$/.test(String(skill))) throw new Error('Give the skill by its folder name, such as prd-template.');
  const { cover } = await import('./instruction-coverage.mjs');
  const c = cover(read(join(root, 'skills', skill, 'SKILL.md')), read(outputFile));
  const missed = c.rows.filter((r) => r.label === 'not followed');
  if (!c.instructions) return { pose: 'think', line: `I could not find an instruction in ${skill} that a script can check.`, missed: [] };
  if (!missed.length) return { pose: 'tick', line: `Every instruction a script can check was followed (${c.followed} of ${c.followed}). ${c.needs_a_reader} more need a reader.`, missed: [] };
  const first = missed[0]; const what = first.kind === 'max_words' ? `the limit of ${first.n} words (it has ${first.words})` : `the "${first.text}" ${first.kind}`;
  return { pose: 'worry', line: `I would look again at ${what}${missed.length > 1 ? `, and ${plural(missed.length - 1, 'other thing')}` : ''}.`, missed: missed.map((m) => m.text || m.kind) };
}

// ── Ask Simo: the skill for a job ─────────────────────────────────────────────────
export async function ask(question, topK = 3) {
  const q = String(question || '').trim(); if (!q) throw new Error('Ask me something, for example: ask "write up what went wrong last night".');
  const { loadSkills } = await import('./lib/skill-corpus.mjs'); const { buildIndex, rank } = await import('./lib/bm25.mjs');
  const skills = loadSkills(root); const got = rank(buildIndex(skills, { bodyWeight: 0.2 }), q, { topK });
  const by = new Map(skills.map((s) => [s.name, s]));
  return { question: q, picks: got.map((g) => ({ skill: g.skill, why: String(by.get(g.skill).description).replace(/\s+/g, ' ').slice(0, 140) })) };
}
export function askText(a) {
  if (!a.picks.length) return 'I read the whole shelf and found nothing for that. Try other words.';
  return [`I would start with ${a.picks[0].skill}.`, ...a.picks.map((p, i) => `  ${i + 1}. ${p.skill}: ${p.why}`), 'I match words, not meaning, so read the first before you trust it.'].join('\n');
}

// ── A class set of puzzle answers ───────────────────────────────────────────────
export function markClass(dir) {
  const key = JSON.parse(read(join(root, 'data', 'simo', 'puzzles.json'))).puzzles.map((p) => ({ id: p.id, right: p.right, lesson: p.lesson }));
  return readdirSync(dir).filter((f) => /\.(txt|md)$/.test(f)).sort().map((f) => { const m = W.markAnswers(key, read(join(dir, f))); const miss = m.rows.find((r) => !r.right); return { pupil: basename(f, extname(f)), right: m.right, of: m.of, feedback: miss ? `Look again at ${miss.id}. ${miss.lesson}` : 'Every one found. Read it twice anyway.' }; });
}
const csv = (rows) => [Object.keys(rows[0] || { pupil: '', right: '', of: '', feedback: '' }).join(','), ...rows.map((r) => Object.values(r).map((v) => { let s = String(v); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(','))].join('\n') + '\n';

// ── The report from shared counts ───────────────────────────────────────────────
export function mistakeReport(data) {
  const sum = {}; let runs = 0; const list = (data.contributions || []).filter((c) => c && c.schema === 'simo/counts/1');
  for (const c of list) { runs += Number(c.runs) || 0; for (const [k, v] of Object.entries(c.findings || {})) sum[k] = (sum[k] || 0) + (Number(v) || 0); }
  return { contributions: list.length, runs, ranked: Object.entries(sum).sort((a, b) => b[1] - a[1]) };
}

// ── The fixes on the wall, from the commit history ──────────────────────────────────
export function fixesFromLog(log, today) {
  const fixes = [];
  for (const l of log.split('\n')) {
    const [commit, date, ...rest] = l.split('|'); const s = rest.join('|'); if (!/^fix[(:]/.test(s)) continue;
    const pr = s.match(/\(#(\d+)\)\s*$/);
    fixes.push({ commit, date, what: s.replace(/\s*\(#\d+\)\s*$/, '').replace(/^fix(\([^)]*\))?:\s*/, '').replace(/(\d{3,}) skills\b/g, '$1 of the skills').slice(0, 110), pr: pr ? Number(pr[1]) : null });
  }
  return { _note: 'Merged fixes that touched a skill, from the commit history. Refresh with: node scripts/simo-world.mjs fixes --refresh', as_of: today, fixes: fixes.slice(0, 48) };
}

// ── A year of releases ────────────────────────────────────────────────────────────
export function yearOf(changelog, year) {
  return [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\] - (.+?) - (\d{4})-(\d{2})-(\d{2})$/gm)].filter((m) => m[3] === String(year)).map((m) => ({ version: m[1], name: m[2], date: `${m[3]}-${m[4]}-${m[5]}` })).reverse();
}

function selftest() {
  const t = []; const ok = (name, v) => t.push([name, !!v]); const fails = (fn) => { try { fn(); return false; } catch { return true; } };
  const tmp = mkdtempSync(join(tmpdir(), 'simo-world-')); const at = new Date('2026-12-27T10:00:00Z');
  const p = W.pauseRecord({ kind: 'pay', what: 'the March invoice', to: 'Example Ltd', amount: '1,946', currency: 'gbp', undo: 'no' }, at);
  ok('a pause answers the four questions in order', W.pauseLines(p).map((r) => r[0]).join() === 'What,To whom,How much,Can it be undone' && /GBP 1,946\.00/.test(pauseText(p)) && /Nothing has been done/.test(pauseText(p)));
  ok('a payment with no amount, and a pause with no "what", are refused', fails(() => W.pauseRecord({ kind: 'pay', what: 'x' })) && fails(() => W.pauseRecord({ kind: 'send' })));
  ok('an unknown "can it be undone" is shown as a no', /treat it as no/.test(W.pauseLines(W.pauseRecord({ kind: 'send', what: 'the letter' }, at))[3][1]));
  const yes = W.pauseDecide(p, true, 'Mo', at);
  ok('a decision needs a name and can be made once', yes.status === 'approved' && fails(() => W.pauseDecide(p, true, '')) && fails(() => W.pauseDecide(yes, false, 'Mo')));
  ok('the log keeps the last word on each pause and counts lines it cannot read', (() => { const l = W.pauseLog([JSON.stringify(p), JSON.stringify(yes), 'not json'].join('\n')); return l.approved.length === 1 && l.waiting.length === 0 && l.unread === 1; })());
  const inv = 'Invoice date: 2026-03-10\nDue date: 2026-03-01\nDesign work 10 x 150.00   1,500.00\nHosting 3 x 40   130.00\nSubtotal   1,620.00\nVAT 20%   326.00\nTotal   1,946.00';
  ok('an invoice: a wrong line, a wrong sum, wrong tax and a due date before the invoice', W.paperCheck('invoice', inv).findings.map((f) => f.rule).sort().join() === 'dates,line,sum,tax');
  ok('a correct invoice is clean, and a date is not read as money', W.paperCheck('invoice', 'Invoice date: 2026-03-10\nDue date: 2026-04-09\nDesign work 10 x 150.00   1,500.00\nHosting 3 x 40   120.00\nSubtotal   1,620.00\nVAT 20%   324.00\nTotal   1,944.00').findings.length === 0);
  ok('a payslip: deductions that do not add up, and a net that does not follow', W.paperCheck('payslip', 'Gross pay 3,000.00\nIncome tax 400.00\nPension 150.00\nTotal deductions 540.00\nNet pay 2,450.00').findings.map((f) => f.rule).join() === 'sum,net');
  ok('a lease: ends before it starts, a year that is not twelve months, a deposit that is not two', W.paperCheck('lease', 'Term from 1 March 2026 to 28 February 2026\nMonthly rent 8,000\nAnnual rent 98,000\nDeposit of two months 15,000').findings.map((f) => f.rule).join() === 'dates,year,deposit');
  ok('a bill: a line charged twice, a wrong total, and paid plus owed', W.paperCheck('bill', 'Consultation 1 x 200 200.00\nBlood test 80.00\nBlood test 80.00\nTotal 350.00\nInsurance paid 250.00\nYou owe 110.00').findings.map((f) => f.rule).join() === 'twice,sum,balance');
  ok('minutes: an action with no owner and no date is found, a full one is not', (() => { const m = W.minutesCheck('## Actions\n- Priya to send the draft by Friday\n- Book the room'); return m.actions === 2 && m.findings.map((f) => f.rule).join() === 'owner,date'; })());
  const d = W.diffThree('The Supplier shall deliver within 30 days. Fees are 5,000 a month. Either party may terminate on notice.', 'The Supplier shall deliver within 45 days. Fees are 5,000 a month. Either party may not terminate on notice. A new line was added here.');
  ok('two versions: the changed figure first, the added "not" second', d.total === 3 && d.top[0].why.includes('a figure') && /not terminate/.test(d.top[1].after));
  ok('the same puzzle for everyone in a week, and a marked answer sheet', W.isoWeek(new Date('2026-12-27T00:00:00Z')).week === 52 && W.puzzleFor(new Array(12).fill(0), new Date('2026-12-21T00:00:00Z')) === W.puzzleFor(new Array(12).fill(0), new Date('2026-12-27T00:00:00Z')) && W.markAnswers([{ id: 'p01', right: 'b', lesson: '' }, { id: 'p02', right: 'a', lesson: '' }], 'p01: b\nP02) c').right === 1);
  ok('shared counts hold a year and numbers, and nothing else', JSON.stringify(W.shareCounts('{"date":"2026-05-01","check":"amounts","findings":2,"file":"secret.docx"}\n{"date":"2025-05-01","check":"terms","findings":9}', 2026)) === '{"schema":"simo/counts/1","year":2026,"runs":1,"findings":{"amounts":2}}');
  ok('the report from no shared counts says there are none', mistakeReport({ contributions: [] }).contributions === 0);
  // A seal, end to end, with a key made for the test.
  const paper = join(tmp, 'payslip.txt'); writeFileSync(paper, 'Gross pay 3,000.00\nPension 150.00\nNet pay 2,850.00\n');
  execFileSync(process.execPath, [fileURLToPath(import.meta.url), 'keygen', '--name', 'Test Signer', '--keys', join(tmp, 'k')], { stdio: 'pipe' });
  const s = sealFile(paper, ['payslip'], join(tmp, 'k'), at);
  ok('a seal names the file, the checks and what it does not mean', s.checks[0].found_something === false && /not advice/.test(s.means) && verifySeal(paper).ok && verifySeal(paper).signer === 'Test Signer');
  writeFileSync(paper, 'Gross pay 3,000.00\nPension 150.00\nNet pay 2,950.00\n');
  ok('a seal fails once the file changes', verifySeal(paper).why === 'the file has changed since it was sealed');
  const forged = JSON.parse(readFileSync(paper + '.simo-seal.json', 'utf8')); forged.checks[0].found_something = true; forged.subject_sha256 = sha(readFileSync(paper)); writeFileSync(join(tmp, 'forged.json'), JSON.stringify(forged));
  ok('a seal fails once the seal itself is edited, and a seal needs at least one known check', verifySeal(paper, join(tmp, 'forged.json')).why === 'the seal was changed after it was signed' && fails(() => sealFile(paper, [], join(tmp, 'k'))) && fails(() => sealFile(paper, ['astrology'], join(tmp, 'k'))));
  ok('a watched folder reads a payslip by its name', lookAt(paper).as === 'payslip' && lookAt(paper).found.length === 1);
  ok('the class sheet is safe to open in a spreadsheet', csv([{ pupil: '=cmd', right: 1, of: 2, feedback: 'a, "b"' }]).split('\n')[1] === `'=cmd,1,2,"a, ""b"""`);
  ok('the wall reads only fixes, with their pull request', (() => { const f = fixesFromLog('abc|2026-12-01|fix(skills): one thing (#12)\ndef|2026-12-02|feat: not this (#13)', '2026-12-27'); return f.fixes.length === 1 && f.fixes[0].pr === 12 && f.fixes[0].what === 'one thing'; })());
  ok('a year of releases is read from the changelog, oldest first', (() => { const y = yearOf(read(join(root, 'CHANGELOG.md')), 2026); return y.length > 3 && y[0].date <= y[y.length - 1].date; })());
  let fail = 0; for (const [name, v] of t) { console.log(`${v ? '  ✓' : '  ✗'} ${name}`); if (!v) fail++; }
  console.log(fail ? `${fail} failed.` : `All ${t.length} checks pass.`); process.exit(fail ? 1 : 0);
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2); const f = flags(rest);
  if (cmd === '--selftest') return selftest();
  if (!cmd || cmd === '--help' || cmd === 'help') { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 23).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); return; }
  if (cmd === 'pause') {
    const rec = W.pauseRecord(f); if (f.log) { mkdirSync(dirname(resolve(f.log)), { recursive: true }); appendFileSync(f.log, JSON.stringify(rec) + '\n'); }
    if (f.json) console.log(JSON.stringify(rec)); else { say('think', 'Wait. Read this before anything happens.'); console.log(pauseText(rec)); if (!f.log) console.log('  (Not written anywhere. Add --log FILE to keep it.)'); }
  } else if (cmd === 'decide') {
    if (!f.log) throw new Error('Say which log holds the pause (--log FILE).'); if (!/^(yes|no)$/.test(f._[1] || '')) throw new Error('Say yes or no: decide <id> yes --by NAME --log FILE');
    const all = W.pauseLog(read(f.log)); const rec = [...all.waiting, ...all.approved, ...all.refused].find((r) => r.id === f._[0]); if (!rec) throw new Error(`No pause ${f._[0]} in that log.`);
    const done = W.pauseDecide(rec, f._[1] === 'yes', f.by === true ? '' : f.by); appendFileSync(f.log, JSON.stringify(done) + '\n'); say(done.status === 'approved' ? 'tick' : 'worry', `Recorded: ${done.status} by ${done.decided_by}. I have done nothing else.`);
  } else if (cmd === 'keygen') {
    const { keygen } = await import('./sign-output.mjs'); const dir = f.keys || join(HOME, 'simo-keys'); const fp = keygen(dir, f.name === true ? '' : f.name); console.log(`Key made in ${dir}. Fingerprint ${fp}. Keep signing-key.pem private.`);
  } else if (cmd === 'seal') {
    const file = f._[0]; read(file); const doc = sealFile(file, String(f.checks === true ? '' : f.checks || '').split(',').map((s) => s.trim()).filter(Boolean), f.keys || join(HOME, 'simo-keys'));
    const found = doc.checks.filter((c) => c.found_something).map((c) => c.name); say('seal', found.length ? `Sealed, and it says that ${found.join(' and ')} found something.` : `Sealed: ${doc.checks.map((c) => c.name).join(', ')} ran and found nothing.`); console.log(`  ${file}.simo-seal.json\n  This records that the checks ran on this exact file. It is not advice.`);
  } else if (cmd === 'verify') {
    const r = verifySeal(f._[0], f.seal || undefined); if (!r.ok) { say('worry', `Not valid: ${r.why}.`); process.exit(1); }
    say('tick', `Valid. Sealed by ${r.signer || 'an unnamed key'} at ${r.sealed_at}.`); for (const c of r.checks) console.log(`  ${c.name}: ${c.found_something ? 'found something' : 'found nothing'}`); console.log(`  Key ${r.key}. Anyone can make a key; ask the signer for theirs and compare.`);
  } else if (cmd === 'paper' || cmd === 'minutes') {
    const r = cmd === 'minutes' ? W.minutesCheck(read(f._[0])) : W.paperCheck(f._[0], read(f._[1]));
    if (f.json) { console.log(JSON.stringify(r, null, 2)); } else {
      for (const x of r.findings) console.log(`  line ${x.line}: ${x.message}`);
      const n = r.findings.length; const none = cmd === 'minutes' ? `${plural(r.actions, 'action')}, each with a name and a date.` : r.looked.length ? `I checked ${r.looked.join(', ')} and found nothing. That is all I checked.` : 'I could not find the lines I know how to check, so I checked nothing.';
      say(n ? 'worry' : r.looked && !r.looked.length ? 'think' : 'tick', n ? `${plural(n, 'thing')} to look at.` : none);
    }
    if (f.strict && r.findings.length) process.exit(1);
  } else if (cmd === 'diff') {
    const r = W.diffThree(read(f._[0]), read(f._[1]));
    if (f.svg) { const { diffComic } = await import('./build-simo-world.mjs'); writeFileSync(f.svg, diffComic(r)); console.log(`Wrote ${f.svg}`); }
    r.top.forEach((c, i) => console.log(`${i + 1}. ${c.kind} (${c.why.join(', ')})\n   before: ${c.before || 'nothing'}\n   after:  ${c.after || 'nothing'}`));
    say(r.total ? 'read' : 'tick', r.total ? `${plural(r.total, 'change')}. These ${Math.min(3, r.total)} first.` : 'The two versions say the same thing.');
  } else if (cmd === 'watch') { watchFolder(f._[0], !!f.once);
  } else if (cmd === 'second-opinion') { const r = await secondOpinion(f.skill, f.output); say(r.pose, r.line);
  } else if (cmd === 'ask') { const a = await ask(f._.join(' ')); say(a.picks.length ? 'point' : 'think', a.picks.length ? `For "${a.question.slice(0, 60)}":` : 'Nothing found.'); console.log(askText(a));
  } else if (cmd === 'class') {
    const rows = markClass(f.answers); if (f.out) { writeFileSync(f.out, csv(rows)); console.log(`Wrote ${f.out} for ${plural(rows.length, 'pupil')}.`); } else process.stdout.write(csv(rows));
  } else if (cmd === 'share-counts') {
    const log = f.log || join(HOME, 'simo-log.jsonl'); console.log(JSON.stringify(W.shareCounts(existsSync(log) ? readFileSync(log, 'utf8') : '', f.year || new Date().getFullYear()), null, 2)); console.error('These are counts only. Nothing was sent. To share them, paste this into the "Share my counts" issue form.');
  } else if (cmd === 'mistake-report') {
    const r = mistakeReport(JSON.parse(read(join(root, 'data', 'simo', 'mistake-counts.json')))); if (!r.contributions) say('think', 'No one has shared counts yet, so there is no report.'); else { r.ranked.forEach(([k, v], i) => console.log(`${i + 1}. ${k}: ${v}`)); say('read', `From ${plural(r.contributions, 'person')} and ${plural(r.runs, 'run')}.`); }
  } else if (cmd === 'portrait') {
    const { portrait } = await import('./lib/cast.mjs'); if (!f.out || f.out === true) throw new Error('Say where to save it (--out FILE.svg).'); writeFileSync(f.out, portrait({ hair: f.hair, glasses: f.glasses, holds: f.holds, skin: f.skin, hairColour: f['hair-colour'], top: f.top, size: f.size })); console.log(`Wrote ${f.out}. Made from the words you gave, not from a picture.`);
  } else if (cmd === 'news') {
    const { lessonPanel } = await import('./build-simo-world.mjs'); if (!f.lesson || f.lesson === true || !f.out || f.out === true) throw new Error('Give the lesson and where to save it: news --lesson "Add up the parts" --out panel.svg'); writeFileSync(f.out, lessonPanel(String(f.lesson), f.zh === true ? '' : f.zh || '')); console.log(`Wrote ${f.out}. Keep to the drafting lesson: never the law, never the people (docs/simo/NEWS-RULES.md).`);
  } else if (cmd === 'fixes') {
    if (!f.refresh) throw new Error('fixes --refresh rebuilds the list from the commit history.');
    const log = execFileSync('git', ['log', '-n', '400', '--format=%h|%ad|%s', '--date=short', '--', 'skills'], { cwd: root, encoding: 'utf8' }).trim();
    const out = fixesFromLog(log, new Date().toISOString().slice(0, 10)); writeFileSync(join(root, 'data', 'simo', 'fixes.json'), JSON.stringify(out, null, 1) + '\n'); console.log(`${plural(out.fixes.length, 'fix')} on the wall. Now run node scripts/build-simo-world.mjs`);
  } else if (cmd === 'year') {
    const y = f.year || new Date().getFullYear(); const list = yearOf(read(join(root, 'CHANGELOG.md')), y); for (const r of list) console.log(`${r.date}  v${r.version}  ${r.name}`); say('cheer', `${plural(list.length, 'named release')} in ${y}.`);
  } else throw new Error(`No command called ${cmd}. Run with --help.`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(2); });
