// `pm-claude-skills goal` — a long-term goal, a check-in rhythm and a plain record
// of how it is going. Personal agents take a goal, plan it and follow up; this is
// the same loop as a local file, so any assistant (or none) can run it.
//
//   ./.pm-skills/goals.json       this project
//   ~/.pm-skills/goals.json       you, on this machine (--global; PM_SKILLS_HOME overrides ~/.pm-skills)
//
//   pm-claude-skills goal add "Cut onboarding drop-off to 15%" --by 2027-03-31 --every 14 --skill okr-builder
//   pm-claude-skills goal list                 # every open goal, with the next check-in date
//   pm-claude-skills goal due                  # goals whose check-in is today or overdue (exit 0 either way)
//   pm-claude-skills goal checkin 1 "Step 3 rewrite shipped; drop-off 19%" --status on-track
//   pm-claude-skills goal done 1               # close a goal (add --note "why")
//   pm-claude-skills goal show 1               # one goal with its whole check-in history
//   pm-claude-skills goal path
//
// `due` prints, for each goal, the prompt to paste into an assistant so the
// check-in is a real review and not a tick. Nothing here calls a model or leaves
// your machine. --today YYYY-MM-DD overrides the clock (for tests).
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';

const HOME_DIR = process.env.PM_SKILLS_HOME || join(homedir(), '.pm-skills');
const STATUSES = ['on-track', 'at-risk', 'off-track'];
const DAY = 86400000;

function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--global' || a === '-g') o.global = true;
    else if (a === '--json') o.json = true;
    else if (a === '--all') o.all = true;
    else if (['--by', '--every', '--skill', '--status', '--note', '--today'].includes(a)) o[a.slice(2)] = argv[++i];
    else o._.push(a);
  }
  return o;
}

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
const toDate = (s) => new Date(s + 'T00:00:00Z');
const fmt = (d) => d.toISOString().slice(0, 10);
const addDays = (s, n) => fmt(new Date(toDate(s).getTime() + n * DAY));
const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);

function load(file) {
  if (!existsSync(file)) return { version: 1, goals: [] };
  try {
    const d = JSON.parse(readFileSync(file, 'utf8'));
    if (!Array.isArray(d.goals)) throw new Error('no goals array');
    return d;
  } catch (e) { throw new Error(`${file} is not a readable goals file (${e.message}). Fix or remove it.`); }
}
function save(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}
const lastTouch = (g) => (g.checkins.length ? g.checkins[g.checkins.length - 1].date : g.created);
const nextDue = (g) => addDays(lastTouch(g), g.every);
const lastStatus = (g) => (g.checkins.length ? g.checkins[g.checkins.length - 1].status : 'not started');

function prompt(g, today) {
  const hist = g.checkins.slice(-3).map((c) => `  - ${c.date} (${c.status}): ${c.note}`).join('\n') || '  - none yet';
  const left = g.by ? `${daysBetween(today, g.by)} days to ${g.by}` : 'no deadline set';
  return [
    `Goal check-in. Goal: "${g.text}" (${left}).`,
    'Recent check-ins:', hist,
    'Ask me what has changed since the last check-in, then tell me, in under 120 words:',
    'whether this is on track, at risk or off track and the one fact that decides it;',
    'the single next step and its date; and whether the goal or the deadline should change.',
    g.skill ? `Use the ${g.skill} skill for the structure.` : 'Do not invent progress I have not reported.',
  ].join('\n');
}

export async function run(argv) {
  const o = parseArgs(argv);
  const sub = o._[0] || 'list';
  const file = join(o.global ? HOME_DIR : join(process.cwd(), '.pm-skills'), 'goals.json');
  const today = o.today || fmt(new Date());
  if (!isDate(today)) { console.error('Error: --today must be YYYY-MM-DD.'); return 2; }
  if (sub === 'path') { console.log(file); return 0; }

  let data;
  try { data = load(file); } catch (e) { console.error(`Error: ${e.message}`); return 2; }
  const find = (id) => data.goals.find((g) => String(g.id) === String(id));

  if (sub === 'add') {
    const text = o._.slice(1).join(' ').trim();
    if (!text) { console.error('Usage: pm-claude-skills goal add "the goal" [--by YYYY-MM-DD] [--every days] [--skill name]'); return 2; }
    if (o.by !== undefined && !isDate(o.by)) { console.error('Error: --by must be a date, YYYY-MM-DD.'); return 2; }
    const every = o.every === undefined ? 14 : Number(o.every);
    if (!Number.isInteger(every) || every < 1 || every > 365) { console.error('Error: --every is a whole number of days, 1 to 365.'); return 2; }
    if (o.skill !== undefined && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(o.skill)) { console.error('Error: --skill must be a skill name such as okr-builder.'); return 2; }
    const id = data.goals.reduce((m, g) => Math.max(m, Number(g.id) || 0), 0) + 1;
    const g = { id, text, created: today, by: o.by || null, every, skill: o.skill || null, state: 'open', checkins: [] };
    data.goals.push(g);
    save(file, data);
    console.log(`Goal ${id} added. First check-in due ${nextDue(g)} (every ${every} days). File: ${file}`);
    return 0;
  }

  if (sub === 'list' || sub === 'due') {
    let goals = data.goals.filter((g) => o.all || g.state === 'open');
    if (sub === 'due') goals = goals.filter((g) => g.state === 'open' && nextDue(g) <= today);
    if (o.json) { console.log(JSON.stringify(goals.map((g) => ({ ...g, next_due: g.state === 'open' ? nextDue(g) : null, status: lastStatus(g) })), null, 2)); return 0; }
    if (!goals.length) {
      console.log(sub === 'due' ? 'No check-ins due.' : `No goals yet. Add one:\n  npx pm-claude-skills goal add "what you want to be true" --by 2027-03-31 --every 14`);
      return 0;
    }
    for (const g of goals) {
      const due = nextDue(g);
      const late = g.state === 'open' && due < today ? ` (${daysBetween(due, today)} days overdue)` : '';
      const dl = g.by ? `, by ${g.by}${g.state === 'open' && g.by < today ? ' (deadline passed)' : ''}` : '';
      console.log(`${g.id}. ${g.text}${dl}\n   ${g.state === 'open' ? `${lastStatus(g)}; next check-in ${due}${late}` : `closed ${g.closed || ''}`}`);
      if (sub === 'due') console.log(`\n${prompt(g, today).replace(/^/gm, '   ')}\n\n   Then record it: npx pm-claude-skills goal checkin ${g.id} "what happened" --status on-track\n`);
    }
    return 0;
  }

  if (sub === 'show') {
    const g = find(o._[1]);
    if (!g) { console.error(`Error: no goal ${o._[1] || ''}. Run: pm-claude-skills goal list --all`); return 2; }
    if (o.json) { console.log(JSON.stringify(g, null, 2)); return 0; }
    console.log(`${g.id}. ${g.text}\n   created ${g.created}${g.by ? `, by ${g.by}` : ''}, every ${g.every} days, ${g.state}${g.skill ? `, skill ${g.skill}` : ''}`);
    for (const c of g.checkins) console.log(`   ${c.date}  ${c.status.padEnd(9)}  ${c.note}`);
    if (!g.checkins.length) console.log('   no check-ins yet');
    return 0;
  }

  if (sub === 'checkin') {
    const g = find(o._[1]);
    const note = o._.slice(2).join(' ').trim();
    if (!g || !note) { console.error('Usage: pm-claude-skills goal checkin <id> "what happened" [--status on-track|at-risk|off-track]'); return 2; }
    if (g.state !== 'open') { console.error(`Error: goal ${g.id} is closed.`); return 2; }
    const status = o.status || 'on-track';
    if (!STATUSES.includes(status)) { console.error(`Error: --status is one of ${STATUSES.join(', ')}.`); return 2; }
    g.checkins.push({ date: today, status, note });
    save(file, data);
    console.log(`Recorded (${status}). Next check-in ${nextDue(g)}.`);
    return 0;
  }

  if (sub === 'done') {
    const g = find(o._[1]);
    if (!g) { console.error('Usage: pm-claude-skills goal done <id> [--note "how it ended"]'); return 2; }
    g.state = 'closed'; g.closed = today;
    if (o.note) g.outcome = o.note;
    save(file, data);
    console.log(`Goal ${g.id} closed.`);
    return 0;
  }

  console.error(`Unknown goal command "${sub}". Use: add | list | due | checkin | show | done | path`);
  return 2;
}
