#!/usr/bin/env node
// Approval cards for the tools an office already has open: a waiting item from the
// approval inbox (scripts/approval-inbox.mjs) as a Feishu card, a DingTalk action
// card or a WeCom message, for a group robot to post.
//
//   node scripts/approval-cards.mjs --to feishu|dingtalk|wecom [--inbox <folder>] [--url <link to the inbox page>] [--with-excerpt]
//   node scripts/approval-cards.mjs --to feishu --post --webhook-env FEISHU_WEBHOOK      send them
//   node scripts/approval-cards.mjs --selftest
//
// By default a card carries the title, what a yes would do, and the item's id: not
// the draft. A group robot's message is stored by the chat provider, so the draft
// stays on your machine unless you add --with-excerpt (the first 300 characters).
// The card is a notice. The decision is still made in the inbox, with a name.
// The message formats follow each platform's published robot format as the
// maintainers understand it; none has been posted to a real group from here.
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { add, list } from './approval-inbox.mjs';

export function card(to, item, { url = '', excerpt = '' } = {}) {
  const lines = [`**待审批 Waiting for approval**`, `**${item.title}**`, `同意后将执行 On a yes: ${item.action}`, `编号 Id: ${item.id}`, ...(excerpt ? ['', `> ${excerpt.replace(/\n+/g, ' ')}`] : []), '', '请在审批收件箱中阅读全文后决定。Read the whole draft in the inbox before you decide.'];
  if (to === 'feishu') return { msg_type: 'interactive', card: { config: { wide_screen_mode: true }, header: { template: 'orange', title: { tag: 'plain_text', content: `待审批：${item.title}`.slice(0, 80) } }, elements: [{ tag: 'div', text: { tag: 'lark_md', content: lines.slice(2).join('\n') } }, ...(url ? [{ tag: 'action', actions: [{ tag: 'button', type: 'primary', text: { tag: 'plain_text', content: '打开收件箱 Open the inbox' }, url }] }] : [])] } };
  if (to === 'dingtalk') return { msgtype: 'actionCard', actionCard: { title: `待审批：${item.title}`.slice(0, 80), text: lines.join('  \n'), btnOrientation: '0', ...(url ? { singleTitle: '打开收件箱 Open the inbox', singleURL: url } : {}) } };
  if (to === 'wecom') return { msgtype: 'markdown', markdown: { content: lines.join('\n') + (url ? `\n[打开收件箱 Open the inbox](${url})` : '') } };
  throw new Error('--to must be feishu, dingtalk or wecom');
}

function selftest() {
  const tmp = mkdtempSync(join(tmpdir(), 'cards-'));
  try {
    const id = add(tmp, { title: 'Weekly update', action: 'send email to board@firm.example', content: 'SECRET DRAFT TEXT' });
    const item = list(tmp)[0];
    const f = card('feishu', item, { url: 'http://192.168.1.5:8477/t/x/' }), d = card('dingtalk', item), w = card('wecom', item, { excerpt: 'SECRET DRAFT' });
    let threw = false; try { card('slack', item); } catch { threw = true; }
    const ok = [
      f.msg_type === 'interactive' && f.card.elements[1].actions[0].url.startsWith('http://192.168') && JSON.stringify(f).includes(id),
      d.msgtype === 'actionCard' && !('singleURL' in d.actionCard) && d.actionCard.text.includes('send email to board@firm.example'),
      !JSON.stringify(f).includes('SECRET') && !JSON.stringify(d).includes('SECRET') && w.markdown.content.includes('SECRET DRAFT'),
      threw,
    ];
    const bad = ok.findIndex((x) => !x);
    if (bad > -1) { console.error(`approval-cards selftest failed at check ${bad + 1}`); process.exit(1); }
    console.log(`approval-cards selftest: ${ok.length} checks passed`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && process.argv[1].endsWith('approval-cards.mjs')) {
  const argv = process.argv.slice(2);
  const arg = (n, d = '') => { const i = argv.indexOf('--' + n); return i > -1 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
  try {
    if (argv.includes('--selftest')) selftest();
    else {
      const inbox = resolve(arg('inbox', join('.pm-skills', 'inbox')));
      const items = list(inbox);
      const cards = items.map((i) => card(arg('to'), i, { url: arg('url'), excerpt: argv.includes('--with-excerpt') ? JSON.parse(readFileSync(join(inbox, 'pending', i.id + '.json'), 'utf8')).content.slice(0, 300) : '' }));
      if (!argv.includes('--post')) console.log(JSON.stringify(cards, null, 2));
      else {
        const hook = process.env[arg('webhook-env')];
        if (!hook) throw new Error('Set the robot webhook address in an environment variable and name it with --webhook-env. It is a secret: do not put it on the command line or in a file in the repository.');
        for (const c of cards) { const res = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) }); console.log(`${res.status} ${(await res.text()).slice(0, 120)}`); }
        if (!cards.length) console.log('Nothing is waiting.');
      }
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}
