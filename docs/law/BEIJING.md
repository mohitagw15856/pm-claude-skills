# For a legal team in Beijing 北京的法律团队从这里开始

<table><tr><td width="76"><img src="../brand/simo-point.svg" width="64" alt="吉祥物思墨指向开始的地方"></td><td><b>先试一试：</b>把一份合同拖进<a href="https://mohitagw15856.github.io/pm-claude-skills/law-checker.html">思墨的检查页面</a>，五项检查在本机完成，不用模型，不上传。<br><b>Start here:</b> drop a contract on <a href="https://mohitagw15856.github.io/pm-claude-skills/law-checker.html">Ask Simo</a>.</td></tr></table>

This page is for a lawyer in Beijing, in a firm or in a company's legal department, who has ten minutes. It lists what works today without sending a document anywhere, what works on the models built in Beijing, and what has not been tried.

本页面向北京的律师和企业法务：哪些功能今天就能用且文件不出本机，哪些可以在北京本地的大模型上运行，哪些尚未验证。中文部分由 AI 起草，未经人工审校。

## Ten minutes, no account, no key 十分钟上手

1. Open the [contract checker](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html) and drop a bilingual contract on it. It checks capital-form amounts against digits, the two language versions against each other, defined terms, credit codes and personal information. No model is involved and the page cannot make a network request. 打开合同检查页面，把中英文合同拖进去。
2. Count a deadline across a holiday on the mainland calendar, on the same page. 在同一页面按内地节假日和调休计算工作日。
3. Read what each legal skill has and has not been tested on: [warranty cards](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html). 查看每个法律技能的“质保卡”。

Details of all ten checks: [CHECKS.md](CHECKS.md).

## On models built in Beijing 在北京研发的模型上运行

Kimi (Moonshot AI), GLM (Zhipu) and Doubao (ByteDance) are reached through the matter runner's OpenAI-compatible route:

```bash
node scripts/beijing-models.mjs            # prints the exact command for each model
```

Each command sends the papers of an invented matter to that provider and bills your own key. The maintainers have not run any of them with a real key. When the runner is pointed at a hosted endpoint it first holds any paper that appears to carry personal information; `--ack-personal` releases it once someone has decided it may go. ERNIE is not included: the library reaches it only through ModelScope.

To compare what the models say about the same paper: `node scripts/disagree.mjs <the same skill's output from each model>`.

## Two matters written for a Beijing desk 两个示例案件

| Matter | What it is |
|---|---|
| [Selwa Corridor](../../examples/matters/selwa-corridor/README.md) | An overseas EPC project run by a state-owned contractor from its Beijing head office: a late notice of claim, a threatened bond call, a subcontract that differs between its two languages, and a head office that must approve anything about a bond |
| [Lantern Quay](../../examples/matters/lantern-quay/README.md) | A Beijing manufacturer's export contract whose English version names one Beijing arbitration institution and whose Chinese version names another |

Both are invented. Neither has been run on a model.

## For the tools the office already uses 接入日常办公工具

- **Feishu, DingTalk, WeCom.** `node scripts/approval-cards.mjs --to feishu` turns a draft waiting for approval into a card for a group robot. The draft itself stays on your machine unless you ask for an excerpt. Not yet posted to a real group.
- **A phone.** `node scripts/inbox-serve.mjs --lan` shows the approval inbox on a phone on the same network. Not yet opened on a phone.
- **No access to GitHub.** `node scripts/offline-kit.mjs --out <folder>` builds a folder for a USB stick: the legal skills, the checks, the pages that need no network, and a checksum for every file. The repository is mirrored at https://gitee.com/mohitagw/pm-claude-skills.

## For particular readers

- A company's legal department: [IN-HOUSE-START.md](IN-HOUSE-START.md).
- A law school teacher: [TEACHING-KIT.md](TEACHING-KIT.md).
- A lawyer willing to review a skill and be named: [REVIEWERS.md](REVIEWERS.md).
- A firm's risk committee: [RISK-COMMITTEE-PACK.md](RISK-COMMITTEE-PACK.md).

## What to know before relying on any of it 使用前须知

- No skill states what the law is. Points of PRC law go to PRC counsel.
- No skill has been reviewed by a qualified lawyer, and the Chinese text has not been reviewed by a legal translator.
- Nothing here has been measured against asking a model directly. The comparison is built and has not been run.
- 各技能均不陈述法律规定；涉及中国法的问题请交由中国执业律师判断。
