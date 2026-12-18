#!/usr/bin/env node
// Push a skill card into a Feishu, DingTalk or WeCom group through the group's own
// robot webhook. No server and no app registration: a group owner adds a "custom robot"
// (自定义机器人), copies its webhook address, and this script posts one message.
//
//   node integrations/cn-group-webhooks/push.mjs --to feishu --skill cn-weekly-report
//   node integrations/cn-group-webhooks/push.mjs --to dingtalk --find "帮我写周报"
//   node integrations/cn-group-webhooks/push.mjs --to wecom --season
//   node integrations/cn-group-webhooks/push.mjs --to feishu --skill cn-fupan --dry-run   # print, send nothing
//   node integrations/cn-group-webhooks/push.mjs --selftest
//
// The webhook address and signing secret come from the environment, never from flags,
// so they stay out of shell history:
//   FEISHU_WEBHOOK   FEISHU_SECRET   (secret only if the robot has 签名校验 switched on)
//   DINGTALK_WEBHOOK DINGTALK_SECRET (secret only if the robot uses 加签)
//   WECOM_WEBHOOK
//
// It complements integrations/chat-bots, which answers messages in a chat and needs a
// server. This one only pushes. It has not been run against a live group by the
// maintainers: use --dry-run first and read the JSON it would send.
import { createHmac } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const require = createRequire(import.meta.url);

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SKILL_URL = (n) => `https://gitee.com/mohitagw/pm-claude-skills/blob/main/skills/${n}/SKILL.md`;

// Only the platforms' own robot endpoints are accepted, over https, so a mistyped or
// hostile address in the environment cannot turn this into a general POST tool.
const HOSTS = {
  feishu: { hosts: ['open.feishu.cn', 'open.larksuite.com'], path: /^\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9-]+$/ },
  dingtalk: { hosts: ['oapi.dingtalk.com'], path: /^\/robot\/send$/ },
  wecom: { hosts: ['qyapi.weixin.qq.com'], path: /^\/cgi-bin\/webhook\/send$/ },
};

export function webhookOk(platform, url) {
  const rule = HOSTS[platform];
  if (!rule) return false;
  let u;
  try { u = new URL(String(url || '')); } catch { return false; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
  if (!rule.hosts.includes(u.hostname) || !rule.path.test(u.pathname)) return false;
  if (platform === 'dingtalk' && !u.searchParams.get('access_token')) return false;
  if (platform === 'wecom' && !u.searchParams.get('key')) return false;
  return true;
}

// Feishu: the key is "<timestamp>\n<secret>" and the signed message is empty.
export function feishuSign(timestampSeconds, secret) {
  return createHmac('sha256', `${timestampSeconds}\n${secret}`).update('').digest('base64');
}
// DingTalk: the key is the secret and the signed message is "<timestamp ms>\n<secret>".
export function dingtalkSign(timestampMs, secret) {
  return createHmac('sha256', secret).update(`${timestampMs}\n${secret}`).digest('base64');
}

// Cut text to a byte budget without splitting a character.
export function cutBytes(text, limit) {
  const s = String(text || '');
  if (Buffer.byteLength(s) <= limit) return s;
  let out = '';
  for (const ch of s) {
    if (Buffer.byteLength(out + ch) > limit - 3) break;
    out += ch;
  }
  return out + '…';
}

// Group robots render markdown, so text taken from the catalogue is flattened first:
// no links, images, mentions or headings can be smuggled in through a description.
export function plain(text) {
  return String(text || '').replace(/[\r\n]+/g, ' ').replace(/[<>\[\]()`*_#@!|~]/g, '').replace(/\s+/g, ' ').trim();
}

export function card(skill, note = '') {
  const title = plain(skill.title || skill.name);
  const summary = cutBytes(plain(skill.descriptionZh || skill.description), 600);
  return { title, summary, note: plain(note), name: skill.name, url: SKILL_URL(skill.name) };
}

export function buildMessage(platform, c, { secret = '', now = Date.now() } = {}) {
  const lead = c.note ? `${c.note}\n\n` : '';
  if (platform === 'feishu') {
    const body = {
      msg_type: 'interactive',
      card: {
        header: { title: { tag: 'plain_text', content: c.title }, template: 'blue' },
        elements: [
          { tag: 'div', text: { tag: 'lark_md', content: `${lead}${c.summary}\n\n技能名：${c.name}` } },
          { tag: 'action', actions: [{ tag: 'button', text: { tag: 'plain_text', content: '打开技能说明' }, url: c.url, type: 'primary' }] },
        ],
      },
    };
    if (secret) {
      const ts = Math.floor(now / 1000);
      body.timestamp = String(ts);
      body.sign = feishuSign(ts, secret);
    }
    return { body, query: '' };
  }
  if (platform === 'dingtalk') {
    const body = {
      msgtype: 'actionCard',
      actionCard: {
        title: c.title,
        text: cutBytes(`### ${c.title}\n\n${lead}${c.summary}\n\n技能名：${c.name}`, 4000),
        btnOrientation: '0',
        singleTitle: '打开技能说明',
        singleURL: c.url,
      },
    };
    const query = secret ? `&timestamp=${now}&sign=${encodeURIComponent(dingtalkSign(now, secret))}` : '';
    return { body, query };
  }
  if (platform === 'wecom') {
    const content = cutBytes(`**${c.title}**\n${lead}${c.summary}\n技能名：${c.name}\n[打开技能说明](${c.url})`, 4000);
    return { body: { msgtype: 'markdown', markdown: { content } }, query: '' };
  }
  throw new Error(`unknown platform ${platform}`);
}

function loadSkills() {
  const p = join(root, 'web', 'skills-index.json');
  if (!existsSync(p)) throw new Error('web/skills-index.json is missing. Run: node web/build-skills.mjs');
  return JSON.parse(readFileSync(p, 'utf8')).skills.filter((s) => !s.deprecated);
}

export function pickSkill(skills, { skill, find, season, month = new Date().getMonth() + 1 }) {
  if (skill) {
    if (!NAME.test(skill)) throw new Error('--skill must be a skill name such as cn-weekly-report');
    const s = skills.find((x) => x.name === skill);
    if (!s) throw new Error(`no skill named ${skill}`);
    return { skill: s, note: '' };
  }
  if (find) {
    const router = require(join(root, 'integrations', 'wechat-miniprogram', 'miniprogram', 'utils', 'router.js'));
    const index = skills.map((s) => ({ n: s.name, t: s.title || '', d: s.description || '', z: s.descriptionZh || '' }));
    const hit = router.find(router.prepare(index), find, 1)[0];
    if (!hit) throw new Error('no skill matched that request');
    return { skill: skills.find((s) => s.name === hit.n), note: `有人问：${find}` };
  }
  if (season) {
    const p = join(root, 'web', 'cn-seasons.json');
    if (!existsSync(p)) throw new Error('web/cn-seasons.json is missing');
    const windows = JSON.parse(readFileSync(p, 'utf8')).windows.filter((w) => w.months.includes(month));
    const names = windows.flatMap((w) => w.skills.map((n) => ({ n, w })));
    if (!names.length) throw new Error(`no seasonal window lists month ${month}`);
    // The day of the year picks one, so a daily push rotates through the season's skills.
    const day = Math.floor((Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 0)) / 86400000);
    const chosen = names[day % names.length];
    const s = skills.find((x) => x.name === chosen.n);
    if (!s) throw new Error(`seasonal skill ${chosen.n} is not in the catalogue`);
    return { skill: s, note: `这个时节用得上：${chosen.w.name}` };
  }
  throw new Error('give one of --skill <name>, --find "<request>" or --season');
}

function selftest() {
  let pass = 0, fail = 0;
  const check = (name, ok) => { if (ok) pass++; else { fail++; console.error('  ✗ ' + name); } };
  const hmac = (key, msg) => createHmac('sha256', key).update(msg).digest('base64');

  check('feishu hook accepted', webhookOk('feishu', 'https://open.feishu.cn/open-apis/bot/v2/hook/abc-123'));
  check('lark hook accepted', webhookOk('feishu', 'https://open.larksuite.com/open-apis/bot/v2/hook/abc'));
  check('feishu look-alike host refused', !webhookOk('feishu', 'https://open.feishu.cn.evil.example/open-apis/bot/v2/hook/abc'));
  check('http refused', !webhookOk('feishu', 'http://open.feishu.cn/open-apis/bot/v2/hook/abc'));
  check('credentials in the address refused', !webhookOk('feishu', 'https://u:p@open.feishu.cn/open-apis/bot/v2/hook/abc'));
  check('dingtalk hook accepted', webhookOk('dingtalk', 'https://oapi.dingtalk.com/robot/send?access_token=x'));
  check('dingtalk without a token refused', !webhookOk('dingtalk', 'https://oapi.dingtalk.com/robot/send'));
  check('dingtalk other path refused', !webhookOk('dingtalk', 'https://oapi.dingtalk.com/topapi/x?access_token=x'));
  check('wecom hook accepted', webhookOk('wecom', 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=x'));
  check('wecom without a key refused', !webhookOk('wecom', 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send'));
  check('unknown platform refused', !webhookOk('slack', 'https://hooks.slack.com/x'));
  check('not an address refused', !webhookOk('wecom', 'not a url'));

  check('feishu signature uses the timestamp and secret as the key', feishuSign(1700000000, 's3') === hmac('1700000000\ns3', ''));
  check('dingtalk signature signs timestamp and secret with the secret', dingtalkSign(1700000000000, 's3') === hmac('s3', '1700000000000\ns3'));

  check('cutBytes keeps short text', cutBytes('周报', 100) === '周报');
  const cut = cutBytes('周'.repeat(100), 30);
  check('cutBytes respects the byte budget', Buffer.byteLength(cut) <= 30 && cut.endsWith('…'));
  check('plain strips markdown and mentions', plain('[x](http://a) @all **b**\n# c') === 'xhttp://a all b c');

  const c = card({ name: 'cn-weekly-report', title: '周报', description: 'Write a weekly report', descriptionZh: '写周报 [点我](http://evil)' }, '提示');
  check('card links to the skill on Gitee', c.url === SKILL_URL('cn-weekly-report'));
  check('card summary cannot carry a link', !/[\[\]()]/.test(c.summary));

  const f = buildMessage('feishu', c, { secret: 'k', now: 1700000000000 });
  check('feishu message is an interactive card with a button', f.body.msg_type === 'interactive' && f.body.card.elements[1].actions[0].url === c.url);
  check('feishu message carries timestamp and sign when a secret is set', f.body.timestamp === '1700000000' && f.body.sign === feishuSign(1700000000, 'k'));
  check('feishu message is unsigned without a secret', buildMessage('feishu', c).body.sign === undefined);
  const d = buildMessage('dingtalk', c, { secret: 'k', now: 1700000000000 });
  check('dingtalk message is an action card', d.body.msgtype === 'actionCard' && d.body.actionCard.singleURL === c.url);
  check('dingtalk signature goes in the query, encoded', d.query === `&timestamp=1700000000000&sign=${encodeURIComponent(dingtalkSign(1700000000000, 'k'))}`);
  const w = buildMessage('wecom', c);
  check('wecom message is markdown within the size limit', w.body.msgtype === 'markdown' && Buffer.byteLength(w.body.markdown.content) <= 4000);

  const skills = [{ name: 'cn-weekly-report', title: '周报', description: 'weekly report 周报' }];
  check('pickSkill finds by name', pickSkill(skills, { skill: 'cn-weekly-report' }).skill.name === 'cn-weekly-report');
  let threw = false;
  try { pickSkill(skills, { skill: '../etc' }); } catch { threw = true; }
  check('pickSkill refuses a name that is not a skill name', threw);
  check('pickSkill finds by request', pickSkill(skills, { find: '帮我写周报' }).skill.name === 'cn-weekly-report');

  console.log(`cn-group-webhooks: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

async function main() {
  const argv = process.argv.slice(2);
  const flag = (n) => argv.includes(`--${n}`);
  const opt = (n) => { const i = argv.indexOf(`--${n}`); return i !== -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : ''; };
  if (flag('selftest')) return selftest();

  const platform = opt('to');
  if (!HOSTS[platform]) { console.error('Usage: push.mjs --to feishu|dingtalk|wecom (--skill <name> | --find "<request>" | --season) [--dry-run]'); process.exit(2); }
  const picked = pickSkill(loadSkills(), { skill: opt('skill'), find: opt('find'), season: flag('season') });
  const KEY = platform.toUpperCase();
  const secret = process.env[`${KEY}_SECRET`] || '';
  const { body, query } = buildMessage(platform, card(picked.skill, picked.note), { secret });

  if (flag('dry-run')) {
    // The signature is derived from the secret, so it is masked in the printed copy.
    const shown = JSON.parse(JSON.stringify(body));
    if (shown.sign) shown.sign = '<masked>';
    console.log(JSON.stringify(shown, null, 2));
    console.log(`\nDry run: nothing was sent. Skill: ${picked.skill.name}`);
    return;
  }
  const hook = process.env[`${KEY}_WEBHOOK`] || '';
  if (!webhookOk(platform, hook)) { console.error(`${KEY}_WEBHOOK is not set or is not a ${platform} group robot address.`); process.exit(2); }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(hook + query, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
    const text = (await r.text()).slice(0, 300);
    // All three platforms answer 200 with an error code in the body when a message is refused.
    let code = null;
    try { const j = JSON.parse(text); code = j.code ?? j.errcode ?? j.StatusCode ?? null; } catch { /* not JSON */ }
    if (!r.ok || (code !== null && code !== 0)) { console.error(`${platform} refused the message (HTTP ${r.status}): ${text}`); process.exit(1); }
    console.log(`Sent ${picked.skill.name} to the ${platform} group.`);
  } finally { clearTimeout(timer); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
