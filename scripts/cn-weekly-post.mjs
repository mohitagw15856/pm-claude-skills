#!/usr/bin/env node
// One draft post a week for Xiaohongshu and Bilibili: "one skill, one real example".
// It picks a skill that fits the time of year (web/cn-seasons.json), or the one you name,
// and lays out a note and a video outline from the skill's own Chinese text: its
// description, its trigger phrases and its output headings. No model is called, so the
// draft cannot claim something the skill does not do. It is a draft: add your own example
// and screenshots, and publish it yourself.
//
//   node scripts/cn-weekly-post.mjs                       this week's pick, printed
//   node scripts/cn-weekly-post.mjs --skill cn-fupan      a named skill
//   node scripts/cn-weekly-post.mjs --date 2027-03-10     the pick for another week
//   node scripts/cn-weekly-post.mjs --out drafts/         write <date>-<skill>.md there
//   node scripts/cn-weekly-post.mjs --selftest
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SITE = 'https://mohitagw15856.github.io/pm-claude-skills/';
const GITEE = 'https://gitee.com/mohitagw/pm-claude-skills';

// ISO week number, so the pick changes on Mondays.
export function isoWeek(d) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
}

// The skills in season for a month, in file order, without repeats.
export function inSeason(windows, month) {
  const out = [];
  for (const w of windows) if (Array.isArray(w.months) && w.months.includes(month)) for (const s of w.skills || []) if (NAME.test(s) && !out.includes(s)) out.push(s);
  return out;
}

export function pick(windows, date) {
  const pool = inSeason(windows, date.getUTCMonth() + 1);
  return pool.length ? pool[isoWeek(date) % pool.length] : null;
}

const strip = (s) => String(s).replace(/[`*_>#]/g, '').replace(/\s+/g, ' ').trim();

// What the draft needs from a skill: a Chinese title, one sentence, things people say,
// and the parts of the output.
export function facts(name, md, alias = '') {
  const fm = (md.match(/^---\n([\s\S]*?)\n---/) || [, ''])[1];
  const desc = strip((fm.match(/^description:\s*"?([\s\S]*?)"?\s*$/m) || [, ''])[1]) || alias;
  const body = md.replace(/^---\n[\s\S]*?\n---\n/, '');
  const h1 = strip((body.match(/^#\s+(.+)$/m) || [, name])[1]).replace(/\s*Skill$/i, '');
  const zhTitle = (h1.match(/[一-鿿][一-鿿、，· ]*[一-鿿]/) || [h1])[0];
  const trig = (body.split(/^##\s*(?:示例触发语|Example Trigger Phrases)\s*$/m)[1] || '').split(/^## /m)[0];
  const says = trig.split('\n').map((l) => strip(l.replace(/^-\s*/, '')).replace(/^["“”「]|["“”」]$/g, '')).filter((l) => /[一-鿿]/.test(l)).slice(0, 3);
  const outSec = (body.split(/^##\s*(?:输出结构|输出格式|Output Structure|Output)\s*$/m)[1] || '').split(/^## /m)[0];
  const parts = [...outSec.matchAll(/^###\s+(?:\d+[.、]\s*)?(.+)$/gm)].map((m) => strip(m[1]).replace(/\s*[（(][^）)]*[A-Za-z][^）)]*[）)]\s*$/, '')).slice(0, 6);
  const first = (desc.split(/[。.]/)[0] || desc).slice(0, 80);
  return { name, title: zhTitle, first, says, parts };
}

export function draft(f, dateText) {
  const tags = ['#AI工具', '#效率', '#职场', `#${f.title.replace(/\s+/g, '')}`];
  const say = f.says[0] || `帮我做一份${f.title}`;
  const L = [];
  L.push(`# 本周一个技能：${f.title}`, '', `> 草稿，${dateText} 生成。请换成你自己的真实例子和截图再发布。内容全部来自技能 \`${f.name}\` 本身的说明。`, '');
  L.push('## 小红书笔记', '', '**标题（选一个，自己再改）**', '', `- ${f.title}，我是这样让 AI 帮我做的`, `- 一句话就能用：${f.title}`, `- ${f.title}不会写？试试这个免费技能`, '');
  L.push('**封面文字**', '', `${f.title}｜一句话搞定初稿`, '');
  L.push('**正文**', '', `${f.first}。`, '', '我是这样用的：', '', `1. 打开任意一个能用技能的 AI 工具（Claude、扣子、通义都行），装上 \`${f.name}\``, `2. 直接说：「${say}」`, `3. 把自己的情况贴进去，它会按固定结构出初稿`, '');
  if (f.parts.length) L.push('它给我的内容分成这几块：', '', ...f.parts.map((p) => `- ${p}`), '');
  L.push('【这里放你自己的例子：输入了什么、得到了什么、改了哪里】', '', '提醒：涉及金额、政策、期限的内容它不会替你下结论，会告诉你去哪里核对。', '', `免费开源，在线试用：${SITE}skill/${f.name}.html`, `国内镜像：${GITEE}`, '', tags.join(' '), '');
  L.push('## B 站视频提纲', '', `**标题**：${f.title}：一句话让 AI 出初稿（开源技能演示）`, '', '**简介**', '', `${f.first}。本期演示开源技能 ${f.name}，全程真实操作。项目地址见评论区置顶。`, '', '**分段**', '');
  L.push('| 时间 | 内容 |', '|---|---|', `| 0:00 | 痛点：${f.title}为什么总是写不好 |`, `| 0:20 | 一句话调用：「${say}」 |`, '| 0:40 | 真实演示：贴入自己的材料（打码） |');
  f.parts.slice(0, 3).forEach((p, i) => L.push(`| ${1 + Math.floor((i * 30) / 60)}:${String((i * 30) % 60).padStart(2, '0')} | 输出讲解：${p} |`));
  L.push('| 结尾 | 它不做什么、哪些内容要自己核对；怎么安装 |', '');
  if (f.says.length > 1) L.push('**评论区可以回复的其他说法**', '', ...f.says.slice(1).map((s) => `- ${s}`), '');
  return L.join('\n');
}

function load(name) {
  const zh = join(root, 'skills-i18n', 'zh', name, 'SKILL.md');
  const en = join(root, 'skills', name, 'SKILL.md');
  if (!NAME.test(name) || !existsSync(en)) return null;
  let alias = '';
  try { alias = JSON.parse(readFileSync(join(root, 'data', 'zh-aliases.json'), 'utf8')).aliases[name] || ''; } catch { /* no alias file */ }
  const f = facts(name, readFileSync(existsSync(zh) ? zh : en, 'utf8'), alias);
  if (!existsSync(zh) && alias) f.first = alias.split(/[。]/)[0].slice(0, 80);
  return f;
}

function selftest() {
  let pass = 0, fail = 0;
  const check = (n, ok) => { if (ok) pass++; else { fail++; console.error('  ✗ ' + n); } };
  check('ISO week of 4 January is 1', isoWeek(new Date(Date.UTC(2027, 0, 4))) === 1);
  check('ISO week of 31 December 2026 is 53', isoWeek(new Date(Date.UTC(2026, 11, 31))) === 53);
  const w = [{ months: [12, 1], skills: ['a-b', 'c-d'] }, { months: [1], skills: ['c-d', 'e-f', 'Bad Name'] }];
  check('in season lists each skill once and drops bad names', inSeason(w, 1).join() === 'a-b,c-d,e-f');
  check('a month with nothing gives no pick', pick(w, new Date(Date.UTC(2027, 5, 1))) === null);
  check('the pick is stable within a week', pick(w, new Date(Date.UTC(2027, 0, 4))) === pick(w, new Date(Date.UTC(2027, 0, 8))));
  check('the pick moves the next week', pick(w, new Date(Date.UTC(2027, 0, 4))) !== pick(w, new Date(Date.UTC(2027, 0, 11))));
  const md = '---\nname: x-y\ndescription: "写周报。当被要求写周报时使用。"\n---\n\n# 中文周报 (Weekly Report)\n\n## 输出结构\n\n### 1. 本周完成 (done)\n### 2. 下周计划\n\n## 示例触发语\n\n- “帮我写周报。”\n- "English only"\n';
  const f = facts('x-y', md);
  check('Chinese title taken from the heading', f.title === '中文周报');
  check('first sentence taken from the description', f.first === '写周报');
  check('only Chinese trigger phrases are kept', f.says.length === 1 && f.says[0] === '帮我写周报。');
  check('output parts lose numbering and English glosses', f.parts.join() === '本周完成,下周计划');
  const d = draft(f, '2027-01-04');
  check('the draft names the skill and both platforms', d.includes('`x-y`') && d.includes('小红书笔记') && d.includes('B 站视频提纲'));
  check('the draft is marked as a draft', d.includes('草稿'));
  check('the draft makes no absolute claim', !/最好|第一|100%|保证/.test(d));
  console.log(`cn weekly post: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(`--${n}`); return i !== -1 && argv[i + 1] !== undefined ? argv[i + 1] : ''; };
  if (argv.includes('--selftest')) return selftest();
  const date = opt('date') ? new Date(`${opt('date')}T00:00:00Z`) : new Date();
  if (Number.isNaN(date.getTime())) { console.error('--date must look like 2027-03-10'); process.exit(2); }
  const windows = JSON.parse(readFileSync(join(root, 'web', 'cn-seasons.json'), 'utf8')).windows;
  const name = opt('skill') || pick(windows, date);
  const f = name && load(name);
  if (!f) { console.error(`No skill named ${name}.`); process.exit(1); }
  const dateText = date.toISOString().slice(0, 10);
  const text = draft(f, dateText);
  if (opt('out')) {
    const dir = resolve(opt('out'));
    mkdirSync(dir, { recursive: true });
    const file = join(dir, `${dateText}-${f.name}.md`);
    writeFileSync(file, text);
    console.log(`Wrote ${file}`);
  } else console.log(text);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
