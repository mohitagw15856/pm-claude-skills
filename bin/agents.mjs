// `pm-claude-skills agents`: one command for every agent app the library is set up for.
//
//   pm-claude-skills agents                              # list the agents and how a skill reaches each
//   pm-claude-skills agents show gemini-tasks            # what is known about one, with sources and dates
//   pm-claude-skills agents card prd-template --for dots # a paste card, with that agent's usual style
//   pm-claude-skills agents card action-receipt --glance # or --chat, --drive, --pocket, --full
//   pm-claude-skills agents card cn-weekly-report --zh    # 中文技能卡（有译文时用译文），附微信长度规则
//   pm-claude-skills agents cards                        # list the prebuilt pocket cards (cards/)
//   pm-claude-skills agents packs | agents pack family   # starter packs by situation, as paste cards
//   pm-claude-skills agents watch [--due]                # launches and rumours to look at again
//
// The registry is data/agents.json. Most facts in it come from one third-party
// source and say so. Nothing here calls a model or any vendor's service.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { card, pocket, STYLE_RULES } from './muse.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (rel, fallback) => { try { return JSON.parse(readFileSync(join(ROOT, rel), 'utf8')); } catch { return fallback; } };
export const registry = () => load('data/agents.json', { agents: [] });
const days = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);

export function routeLine(a) {
  const r = [];
  if (a.routes.folder) r.push(`folder: ${a.routes.folder}`);
  if (a.routes.connector === 'yes' || a.routes.connector === 'reported') r.push(`connector (${a.routes.connector === 'yes' ? 'supported' : 'reported, unverified'})`);
  if (a.routes.paste) r.push(`paste card: pm-claude-skills agents card <skill> --for ${a.id}`);
  return r.length ? r.join(' | ') : 'no route known yet';
}

export async function run(argv) {
  const flag = (f) => argv.includes(f);
  const val = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
  const skip = new Set([val('--for'), val('--today')].filter(Boolean));
  const args = argv.filter((a) => !a.startsWith('--') && !skip.has(a));
  const sub = args[0] || 'list';
  const reg = registry();
  const today = val('--today') || new Date().toISOString().slice(0, 10);
  try {
    if (sub === 'list') {
      if (!reg.agents.length) { console.error('No agent registry found in this install.'); return 2; }
      for (const a of reg.agents) console.log(`${a.id}: ${a.name} (${a.maker}), ${a.kind}\n   ${routeLine(a)}`);
      console.error(`\n(${reg.agents.length} agents. Details and sources: pm-claude-skills agents show <id>)`);
      return 0;
    }
    if (sub === 'show') {
      const a = reg.agents.find((x) => x.id === args[1]);
      if (!a) { console.error(`No agent "${args[1] || ''}". List them: pm-claude-skills agents`); return 2; }
      console.log(`${a.name} (${a.maker})\nKind: ${a.kind}\nActs for you: ${a.acts}\nHow a skill reaches it: ${routeLine(a)}${a.hub ? `\nGuide: ${a.hub}` : ''}\n\nWhat is known:`);
      for (const f of a.facts) console.log(`- ${f.claim}\n  ${f.confidence}, read ${f.checked}${days(f.checked, today) > reg.reverify_days ? ' (due for re-checking)' : ''}: ${f.source}`);
      return 0;
    }
    if (sub === 'card') {
      if (!args[1]) { console.error('Usage: pm-claude-skills agents card <skill> [--for <agent>] [--zh] [--chat | --glance | --drive | --pocket | --full]'); return 2; }
      const id = val('--for');
      const a = id ? reg.agents.find((x) => x.id === id) : null;
      if (id && !a) { console.error(`No agent "${id}". List them: pm-claude-skills agents`); return 2; }
      if (a && !a.routes.paste) { console.error(`${a.name} is not something you paste a skill into. See: pm-claude-skills agents show ${a.id}`); return 2; }
      const zh = flag('--zh') || Boolean(a && a.region === 'cn');
      const style = ['chat', 'glance', 'drive', 'weixin'].find((s) => flag('--' + s)) || (a && a.default_style) || null;
      const out = flag('--pocket') ? pocket(args[1], { zh }) : card(args[1], { full: flag('--full'), style, zh });
      console.log(out);
      console.error(`\n(${out.length} characters${style && !flag('--pocket') ? `, ${style} rules added` : ''}. Paste it into ${a ? a.name : 'your agent'}. Not run on any agent by this project.)`);
      return 0;
    }
    if (sub === 'cards') {
      const dir = join(ROOT, 'cards');
      const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.txt')).sort() : [];
      if (!files.length) { console.error('No prebuilt cards in this install. Make one: pm-claude-skills agents card <skill> --pocket'); return 2; }
      if (args[1]) {
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(args[1]) || !files.includes(args[1] + '.txt')) { console.error(`No prebuilt card "${args[1]}". List them: pm-claude-skills agents cards`); return 2; }
        console.log(readFileSync(join(dir, args[1] + '.txt'), 'utf8').trimEnd());
        return 0;
      }
      console.log(files.map((f) => f.replace(/\.txt$/, '')).join('\n'));
      console.error(`\n(${files.length} pocket cards, each under 1,500 characters. Print one: pm-claude-skills agents cards <skill>)`);
      return 0;
    }
    if (sub === 'packs' || sub === 'pack') {
      const packs = load('data/agent-packs.json', { packs: [] }).packs;
      if (!packs.length) { console.error('No starter packs found in this install.'); return 2; }
      if (sub === 'packs') { for (const p of packs) console.log(`${p.id}: ${p.title}\n   ${p.for}\n   ${p.skills.join(', ')}`); return 0; }
      const p = packs.find((x) => x.id === args[1]);
      if (!p) { console.error(`No pack "${args[1] || ''}". List them: pm-claude-skills agents packs`); return 2; }
      const zh = flag('--zh') || Boolean(p.zh);
      const style = ['chat', 'glance', 'drive', 'weixin'].find((s) => flag('--' + s)) || null;
      console.log(p.skills.map((s) => (flag('--pocket') ? pocket(s, { zh }) : card(s, { full: flag('--full'), style, zh }))).join('\n\n==========\n\n'));
      console.error(`\n(${p.skills.length} cards for "${p.title}". Paste them one at a time and wait for each confirmation.)`);
      return 0;
    }
    if (sub === 'watch') {
      const items = load('data/agent-watch.json', { items: [] }).items;
      const list = flag('--due') ? items.filter((i) => i.recheck <= today) : items;
      if (!list.length) { console.log(flag('--due') ? `Nothing due on ${today}.` : 'The watch list is empty.'); return 0; }
      for (const i of list) console.log(`${i.recheck}  ${i.what}\n            ${i.why}\n            ${i.source}`);
      const stale = reg.agents.flatMap((a) => a.facts.filter((f) => days(f.checked, today) > reg.reverify_days).map(() => a.id));
      if (flag('--due') && stale.length) console.log(`\nRegistry facts older than ${reg.reverify_days} days: ${[...new Set(stale)].join(', ')}`);
      return 0;
    }
  } catch (e) { console.error(`Error: ${e.message}`); return 2; }
  console.error(`Usage: pm-claude-skills agents [list] | agents show <id> | agents card <skill> [--for <id>] [--zh] [--${Object.keys(STYLE_RULES).join(' | --')} | --pocket | --full] | agents cards [<skill>] | agents packs | agents pack <id> [--pocket] | agents watch [--due]`);
  return sub === 'help' ? 0 : 2;
}
