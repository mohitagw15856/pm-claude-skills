#!/usr/bin/env node
// Fit one listing kit to one agent store's form: trim the name, the introduction, the
// opening questions and the persona to that store's field limits, and say what was cut.
//
//   node integrations/cn-agent-stores/fit.mjs --skill cn-weekly-report --store coze
//   node integrations/cn-agent-stores/fit.mjs --skill cn-fupan --name-max 20 --intro-max 50 --persona-max 4000
//   node integrations/cn-agent-stores/fit.mjs --list
//   node integrations/cn-agent-stores/fit.mjs --selftest
//
// Limits come from data/cn-agent-stores.json, where each starts empty: no limit has been
// read off a live form by the maintainers. Read the numbers off the store's page and pass
// them with --name-max and the rest, or record them in that file. With no limit set the
// kit is printed whole, with its lengths, so you can compare them with the form.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const len = (s) => [...String(s)].length;

// The four parts of a generated kit page.
export function parseKit(md) {
  const part = (h) => { const m = md.match(new RegExp(`^## ${h}\\n+([\\s\\S]*?)(?=^## |\\Z)`, 'm')); return m ? m[1].trim() : ''; };
  const persona = (md.match(/````text\n([\s\S]*?)\n````/) || [, ''])[1];
  return { name: part('名称'), intro: part('一句话简介'), long: part('详细介绍'), openers: part('开场白推荐问题').split('\n').map((l) => l.replace(/^-\s*/, '').trim()).filter(Boolean), persona };
}

// Cut at a sentence end where one falls in the second half of the allowance.
export function clip(text, max) {
  const chars = [...String(text)];
  if (!Number.isInteger(max) || max <= 0 || chars.length <= max) return { text: String(text), cut: 0 };
  const head = chars.slice(0, max).join('');
  const end = Math.max(head.lastIndexOf('。'), head.lastIndexOf('；'), head.lastIndexOf('\n'));
  const kept = end > head.length * 0.5 ? head.slice(0, end + 1).trimEnd() : chars.slice(0, max - 1).join('') + '…';
  return { text: kept, cut: chars.length - len(kept) };
}

// The persona is cut at a section boundary, so no section is left half written.
export function clipPersona(text, max) {
  if (!Number.isInteger(max) || max <= 0 || len(text) <= max) return { text, cut: 0, dropped: [] };
  const sections = text.split(/\n(?=## )/);
  const kept = []; const dropped = [];
  let used = 0;
  for (const s of sections) {
    const add = len(s) + (kept.length ? 1 : 0);
    if (!dropped.length && used + add <= max) { kept.push(s); used += add; } else dropped.push((s.match(/^## (.+)$/m) || [, s.slice(0, 20)])[1]);
  }
  if (!kept.length) return { ...clip(text, max), dropped };
  const out = kept.join('\n').trimEnd();
  return { text: out, cut: len(text) - len(out), dropped };
}

export function fit(kit, limits = {}) {
  const n = (k) => (Number.isInteger(limits[k]) && limits[k] > 0 ? limits[k] : null);
  const name = clip(kit.name, n('name'));
  const intro = clip(kit.intro, n('intro'));
  const openers = (n('openers') ? kit.openers.slice(0, n('openers')) : kit.openers).map((o) => clip(o, n('opener')).text);
  const persona = clipPersona(kit.persona, n('persona'));
  const notes = [];
  if (name.cut) notes.push(`名称删去 ${name.cut} 个字`);
  if (intro.cut) notes.push(`简介删去 ${intro.cut} 个字`);
  if (openers.length < kit.openers.length) notes.push(`开场白保留 ${openers.length} 条，共 ${kit.openers.length} 条`);
  if (persona.cut) notes.push(`人设删去 ${persona.cut} 个字${persona.dropped.length ? `，去掉的部分：${persona.dropped.join('、')}` : ''}`);
  return { name: name.text, intro: intro.text, openers, persona: persona.text, notes };
}

function selftest() {
  let pass = 0, fail = 0;
  const check = (n, ok) => { if (ok) pass++; else { fail++; console.error('  ✗ ' + n); } };
  const md = '# x\n\n## 名称\n\n中文周报\n\n## 一句话简介\n\n写周报。写月报。还能写摘要。\n\n## 详细介绍\n\n长介绍。\n\n## 开场白推荐问题\n\n- 问题一\n- 问题二\n- 问题三\n\n## 人设与回复逻辑\n\n````text\n# 周报\n\n开头。\n\n## 第一部分\n\n内容一。\n\n## 第二部分\n\n内容二。\n````\n';
  const k = parseKit(md);
  check('name parsed', k.name === '中文周报');
  check('three openers parsed', k.openers.length === 3 && k.openers[0] === '问题一');
  check('persona parsed', k.persona.startsWith('# 周报') && k.persona.endsWith('内容二。'));
  check('no limits leaves the kit whole', fit(k).notes.length === 0 && fit(k).persona === k.persona);
  check('a short text is not clipped', clip('写周报。', 10).cut === 0);
  check('clip ends at a sentence', clip('写周报。写月报。还能写摘要。', 10).text === '写周报。写月报。');
  check('clip without a sentence end adds an ellipsis', clip('一二三四五六七八九十', 5).text === '一二三四…');
  check('clip counts characters, not bytes', len(clip('周报周报周报', 4).text) <= 4);
  const p = clipPersona(k.persona, 26);
  check('persona cut at a section boundary', p.text.endsWith('内容一。') && p.dropped.join() === '第二部分');
  const f = fit(k, { name: 2, intro: 8, openers: 2, opener: 2, persona: 26 });
  check('fit applies every limit', len(f.name) <= 2 && len(f.intro) <= 8 && f.openers.length === 2 && f.notes.length === 4);
  check('a zero or negative limit is ignored', fit(k, { name: 0, intro: -3 }).notes.length === 0);
  check('a non-numeric limit is ignored', fit(k, { name: '5' }).notes.length === 0);
  console.log(`cn agent store fit: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

function main() {
  const argv = process.argv.slice(2);
  const flag = (n) => argv.includes(`--${n}`);
  const opt = (n) => { const i = argv.indexOf(`--${n}`); return i !== -1 && argv[i + 1] !== undefined ? argv[i + 1] : ''; };
  if (flag('selftest')) return selftest();
  const stores = JSON.parse(readFileSync(join(root, 'data', 'cn-agent-stores.json'), 'utf8')).stores;
  if (flag('list')) { for (const s of stores) console.log(`${s.id}\t${s.name}\t${s.checked ? 'limits checked ' + s.checked : 'limits not recorded'}`); return; }
  const skill = opt('skill');
  if (!NAME.test(skill)) { console.error('Usage: fit.mjs --skill <name> [--store <id>] [--name-max N --intro-max N --opener-max N --openers-max N --persona-max N]'); process.exit(2); }
  const file = join(here, 'kits', `${skill}.md`);
  if (!existsSync(file)) { console.error(`No kit for ${skill}. Kits exist for skills with a Chinese translation: see integrations/cn-agent-stores/README.md`); process.exit(1); }
  const store = opt('store') ? stores.find((s) => s.id === opt('store')) : null;
  if (opt('store') && !store) { console.error(`Unknown store ${opt('store')}. Try --list.`); process.exit(1); }
  const limits = { ...(store ? store.limits : {}) };
  for (const k of ['name', 'intro', 'opener', 'openers', 'persona']) { const v = Number.parseInt(opt(`${k}-max`), 10); if (Number.isInteger(v) && v > 0) limits[k] = v; }
  const kit = parseKit(readFileSync(file, 'utf8'));
  const out = fit(kit, limits);
  const set = Object.values(limits).some((v) => Number.isInteger(v) && v > 0);
  console.log(`# ${out.name}${store ? ' · ' + store.name : ''}\n`);
  if (!set) console.log('> 没有设置字数限制，下面是完整内容和各项长度。请对照平台表单上显示的限制，用 --name-max 等参数再运行一次。\n');
  console.log(`## 名称（${len(out.name)} 字）\n\n${out.name}\n\n## 简介（${len(out.intro)} 字）\n\n${out.intro}\n\n## 开场白\n\n${out.openers.map((o) => `- ${o}`).join('\n')}\n\n## 人设（${len(out.persona)} 字）\n\n\`\`\`\`text\n${out.persona}\n\`\`\`\`\n`);
  if (out.notes.length) console.log(`## 删减说明\n\n${out.notes.map((n) => `- ${n}`).join('\n')}\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
