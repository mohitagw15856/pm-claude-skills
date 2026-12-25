# For international law firms in China

<table><tr><td width="76"><img src="brand/simo-point.svg" width="64" alt="Simo, the PM Skills mascot, pointing to where to start"></td><td><b>In a hurry?</b> <a href="https://mohitagw15856.github.io/pm-claude-skills/law-checker.html">Ask Simo to check a contract</a>: five checks, no model, nothing uploaded. Then come back here for the skills.</td></tr></table>

Forty-nine skills for the work a cross-border legal team does every day in two languages: reading an English and a Chinese version of the same contract against each other, tracking notice obligations on a project, building a chronology from emails and site diaries, instructing local counsel in five countries and getting comparable answers back.

Each skill is one plain text file of instructions. It runs in the assistant your firm has already approved, or on a model on your own machine. It is free and MIT licensed.

中文说明见[页面下方](#中文说明)。

## What these skills will and will not do

They organise, compare, draft and ask. They do not state the law.

- **No rule, time limit, fee or threshold is stated as fact.** Each is marked for the responsible lawyer to verify, with the source to check. The institution comparison sheet, for example, fills a cell only from rules you supply.
- **PRC law points are always questions for PRC counsel.** A foreign firm's mainland office cannot advise on PRC law, and neither do these skills.
- **Wording is quoted, not paraphrased**, wherever two texts are compared.
- **None of these skills has been reviewed by a practising lawyer yet.** They are listed as high-stakes and unreviewed on the [proof page](https://mohitagw15856.github.io/pm-claude-skills/proof.html). See "Review one" below.

## Confidential use

A law firm should not paste client material into a public chatbot, and nothing here asks you to.

1. **Inside your firm's approved assistant.** Copy the skill text in as the instructions. Your firm's existing terms then govern the data.
2. **On your own machine.** All forty-nine are short enough for a small local model (each is under 4,500 characters of instructions). Nothing leaves the laptop:
   ```bash
   ollama pull qwen2.5:7b
   npx pm-claude-skills run law-bilingual-clause-aligner --local qwen2.5:7b --input contract.txt
   ```
   The maintainers have not measured these skills on a local model. A small model will miss more than a large one; treat its output as a first read.
3. **Read before you run.** Every skill is a text file you can read in two minutes: [skills/](../skills/). There is no code in these forty-nine.

The library sends nothing anywhere by itself. Telemetry is off unless you switch it on. Details: [LOCAL-MODELS.md](LOCAL-MODELS.md) and [LOCAL-FIRST.md](LOCAL-FIRST.md).

## The skills

Install one bundle: `npx pm-claude-skills add --bundle pm-law-bilingual`

### Bilingual work: `pm-law-bilingual`

| Skill | What it does |
|---|---|
| [law-bilingual-clause-aligner](../skills/law-bilingual-clause-aligner/SKILL.md) | English and Chinese versions side by side, with every divergence quoted |
| [law-governing-language-check](../skills/law-governing-language-check/SKILL.md) | Which version prevails, and where the clause is silent |
| [law-matter-glossary](../skills/law-matter-glossary/SKILL.md) | One term list for the matter, with the source of each choice |
| [law-translation-review](../skills/law-translation-review/SKILL.md) | Shifts in meaning, not style |
| [law-client-explainer-zh](../skills/law-client-explainer-zh/SKILL.md) | English advice into plain Chinese a project team can act on |
| [law-chinese-document-summary](../skills/law-chinese-document-summary/SKILL.md) | What a Chinese document is and says, for a colleague who cannot read it |

### Construction, infrastructure and energy: `pm-law-construction`

| Skill | What it does |
|---|---|
| [law-contract-notice-tracker](../skills/law-contract-notice-tracker/SKILL.md) | Every notice obligation in one table, wording quoted |
| [law-claim-notice-drafter](../skills/law-claim-notice-drafter/SKILL.md) | A first notice of claim from the site's account |
| [law-delay-chronology](../skills/law-delay-chronology/SKILL.md) | A dated chronology with the source on every line |
| [law-variation-log](../skills/law-variation-log/SKILL.md) | What was instructed, by whom, priced or not |
| [law-overseas-bid-risk-questions](../skills/law-overseas-bid-risk-questions/SKILL.md) | Questions before a Chinese contractor bids abroad |
| [law-epc-red-flag-review](../skills/law-epc-red-flag-review/SKILL.md) | A first-pass risk read of an EPC contract |

### Arbitration: `pm-law-arbitration`

| Skill | What it does |
|---|---|
| [law-arbitration-clause-check](../skills/law-arbitration-clause-check/SKILL.md) | What the clause fixes and what it leaves open |
| [law-arbitral-institution-comparison](../skills/law-arbitral-institution-comparison/SKILL.md) | A comparison frame filled only from rules you supply |
| [law-witness-interview-guide](../skills/law-witness-interview-guide/SKILL.md) | Open questions in the witness's language |
| [law-document-review-protocol](../skills/law-document-review-protocol/SKILL.md) | A tagging protocol for a bilingual document set |
| [law-procedural-timetable-builder](../skills/law-procedural-timetable-builder/SKILL.md) | A procedural order into a work-back plan |
| [law-enforcement-question-list](../skills/law-enforcement-question-list/SKILL.md) | Enforcement questions for counsel where the assets are |

### Chinese clients going abroad: `pm-law-outbound`

| Skill | What it does |
|---|---|
| [law-local-counsel-instruction](../skills/law-local-counsel-instruction/SKILL.md) | An instruction letter with a question schedule |
| [law-multi-jurisdiction-matrix](../skills/law-multi-jurisdiction-matrix/SKILL.md) | Local counsel's answers in one comparable table |
| [law-outbound-approval-questions](../skills/law-outbound-approval-questions/SKILL.md) | Approval and filing questions for PRC counsel |
| [law-data-transfer-questions](../skills/law-data-transfer-questions/SKILL.md) | A data map and questions before documents leave the mainland |
| [law-sanctions-screening-questions](../skills/law-sanctions-screening-questions/SKILL.md) | Facts to gather and when to stop and escalate |

### Running the practice: `pm-law-practice`

| Skill | What it does |
|---|---|
| [law-matter-opening-checklist](../skills/law-matter-opening-checklist/SKILL.md) | Party schedule in both languages and a conflict result summary |
| [law-time-narrative-cleaner](../skills/law-time-narrative-cleaner/SKILL.md) | Clear narratives from rough notes, time unchanged |
| [law-client-alert-drafter](../skills/law-client-alert-drafter/SKILL.md) | A bilingual alert with every claim tied to the source |
| [law-pitch-tailoring](../skills/law-pitch-tailoring/SKILL.md) | A request for proposal matched to the firm's own matters |
| [law-research-memo](../skills/law-research-memo/SKILL.md) | A trainee's research structured, with its limits stated |

### Cross-border investment: `pm-law-investment`

| Skill | What it does |
|---|---|
| [law-dd-request-list](../skills/law-dd-request-list/SKILL.md) | A due diligence request list tailored to an energy or infrastructure target |
| [law-dd-red-flag-report](../skills/law-dd-red-flag-report/SKILL.md) | Findings turned into a ranked red-flag report |
| [law-spa-sha-issues-list](../skills/law-spa-sha-issues-list/SKILL.md) | An issues list on a share purchase or shareholders' agreement |
| [law-jv-consortium-review](../skills/law-jv-consortium-review/SKILL.md) | Outward and inward liability in a joint venture or consortium |
| [law-concession-offtake-review](../skills/law-concession-offtake-review/SKILL.md) | A first read of a concession or power purchase agreement |
| [law-financing-bankability-questions](../skills/law-financing-bankability-questions/SKILL.md) | The lenders' likely questions, run against the contracts |

### Construction advisory: `pm-law-construction-advisory`

| Skill | What it does |
|---|---|
| [law-particular-conditions-comparison](../skills/law-particular-conditions-comparison/SKILL.md) | Amendments set against the standard form you supply |
| [law-subcontract-back-to-back-check](../skills/law-subcontract-back-to-back-check/SKILL.md) | Gaps between the subcontract and the main contract |
| [law-bond-call-response](../skills/law-bond-call-response/SKILL.md) | The first forty-eight hours of a bond call |
| [law-force-majeure-notice-drafter](../skills/law-force-majeure-notice-drafter/SKILL.md) | A notice that tracks the contract's own definition |
| [law-interface-risk-matrix](../skills/law-interface-risk-matrix/SKILL.md) | Risks that fall between split contracts |
| [law-payment-certificate-tracker](../skills/law-payment-certificate-tracker/SKILL.md) | Applications, certificates, payments and retention in one table |

### Construction disputes: `pm-law-construction-disputes`

| Skill | What it does |
|---|---|
| [law-eot-claim-narrative](../skills/law-eot-claim-narrative/SKILL.md) | The narrative of an extension of time claim, event by event |
| [law-termination-notice-check](../skills/law-termination-notice-check/SKILL.md) | A termination notice held against the contract's procedure |
| [law-dispute-board-referral-outline](../skills/law-dispute-board-referral-outline/SKILL.md) | An outline for a dispute board referral or response |
| [law-quantum-claim-schedule](../skills/law-quantum-claim-schedule/SKILL.md) | Heads of claim with the proof beside each |
| [law-settlement-options-paper](../skills/law-settlement-options-paper/SKILL.md) | Settlement options side by side, in both languages |

### State-owned and listed clients: `pm-law-chinese-clients`

| Skill | What it does |
|---|---|
| [law-soe-approval-paper](../skills/law-soe-approval-paper/SKILL.md) | The legal section of an internal approval paper, in formal Chinese |
| [law-listed-disclosure-questions](../skills/law-listed-disclosure-questions/SKILL.md) | Facts and questions for securities counsel |
| [law-board-risk-memo-zh](../skills/law-board-risk-memo-zh/SKILL.md) | A one-page risk memo in Chinese for directors |
| [law-regional-counsel-question-pack](../skills/law-regional-counsel-question-pack/SKILL.md) | The same questions for counsel in each region, none answered |

## For the client's own teams

Two packs for the people a firm works with, not for the firm itself. They are not counted in the forty-nine.

### In-house counsel: `pm-inhouse-counsel`

| Skill | What it does |
|---|---|
| [counsel-contract-intake-triage](../skills/counsel-contract-intake-triage/SKILL.md) | Sorts an incoming contract request by risk and route before a lawyer reads it |
| [counsel-playbook-check](../skills/counsel-playbook-check/SKILL.md) | Checks a draft against your own playbook, clause by clause |
| [counsel-outside-invoice-review](../skills/counsel-outside-invoice-review/SKILL.md) | Reads a law firm invoice against the engagement terms you supply |
| [counsel-outside-instruction-letter](../skills/counsel-outside-instruction-letter/SKILL.md) | An instruction letter to outside counsel with scope, questions and fee basis |
| [counsel-obligations-register](../skills/counsel-obligations-register/SKILL.md) | A register of what a signed contract obliges the business to do, and when |
| [counsel-legal-workload-report](../skills/counsel-legal-workload-report/SKILL.md) | A plain report of the legal team's workload from its own matter list |

### Contract managers on site: `pm-contract-manager`

Most claims are won or lost on records made at the time. These six are for the contractor's or employer's site team, so that the papers a lawyer later asks for exist.

| Skill | What it does |
|---|---|
| [site-daily-record](../skills/site-daily-record/SKILL.md) | A daily site record that will stand up as evidence later |
| [site-notices-register](../skills/site-notices-register/SKILL.md) | A register of notices sent and received against what the contract requires |
| [site-early-warning-notice](../skills/site-early-warning-notice/SKILL.md) | An early warning notice from the site facts, in the contract's form |
| [site-instruction-confirmation](../skills/site-instruction-confirmation/SKILL.md) | Written confirmation of a verbal instruction, sent the same day |
| [site-monthly-record-pack](../skills/site-monthly-record-pack/SKILL.md) | The month's records gathered into one pack with an index |
| [site-payment-application-check](../skills/site-payment-application-check/SKILL.md) | A payment application checked against the contract before it goes in |

## See them work

- **A sample matter.** [Kestrel Ridge](../examples/matters/kestrel-ridge/README.md) is an invented wind farm dispute with nine short papers. Twenty-one of the forty-nine skills have been run against it on a laptop model so far, and each output is published unedited in [outputs](../examples/matters/kestrel-ridge/outputs/).
- **What was measured.** What was counted in those outputs, and what has not been measured yet, is in [LEGAL-MEASUREMENT.md](LEGAL-MEASUREMENT.md).
- **A demo in the browser.** [Paste two clauses](https://mohitagw15856.github.io/pm-claude-skills/law-demo.html), English and Chinese, and get the alignment table from a model running on your own machine. The page sends the text to your own computer and nowhere else.
- **Word output.** `npx pm-claude-skills docx output.md` turns a skill's output into a Word document with real tables. With `--compare earlier.md` the differences appear as tracked changes.
- **Everything in one file.** [The Kestrel Ridge papers and outputs](https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge.html), made to print. A second invented matter, [Maravel Port](../examples/matters/maravel-port/README.md), is a joint venture with a bilingual shareholders' agreement whose versions disagree; it has papers and requests but no outputs yet.
- **Ten checks with no model.** Capital-form amounts, the two language versions, defined terms, credit codes, working days on the mainland calendar and more: [CHECKS.md](law/CHECKS.md), or [drop a contract on the page](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html). Two more invented matters, [Selwa Corridor](../examples/matters/selwa-corridor/README.md) and [Lantern Quay](../examples/matters/lantern-quay/README.md), have mistakes planted for the checks to find.
- **For a team in Beijing, and for a legal department.** [BEIJING.md](law/BEIJING.md) and [IN-HOUSE-START.md](law/IN-HOUSE-START.md).
- **What each skill has been tested on.** [Warranty cards](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html), and [how a lawyer can review one and be named](law/REVIEWERS.md).
- **Working on a matter.** Memory, replay, a map, a read-only door for other agents, signatures and a supervisor board: [MATTER-TOOLS.md](MATTER-TOOLS.md).
- **No invented authority.** A script counts every case, statute and rule reference in the published outputs and whether the papers supplied it: [LEGAL-AUTHORITY.md](LEGAL-AUTHORITY.md).
- **For the risk committee.** [Ten questions and where to check each answer](law/RISK-COMMITTEE-PACK.md), a [white paper in English and Chinese](https://mohitagw15856.github.io/pm-claude-skills/law-whitepaper.html), and a [sealed page](https://mohitagw15856.github.io/pm-claude-skills/sealed.html) that runs five skills on the browser's own model with all network requests blocked.
- **Working files.** [Tracker templates for Feishu, WPS and Excel](../integrations/law-trackers/README.md), [a skill down a spreadsheet column](../integrations/sheets/README.md), [a bilingual glossary](law/GLOSSARY.md) (not yet reviewed by a legal translator), [a review clinic for law schools](law/REVIEW-CLINIC.md) and [a moot kit](law/MOOT-KIT.md).
- **In Chinese.** All forty-nine are translated in [skills-i18n/zh](../skills-i18n/zh/README.md). The English text remains the reference version.

## Review one

The [verified list](https://mohitagw15856.github.io/pm-claude-skills/verified.html) is empty: no skill in this library has yet been signed off by someone who does the job. These forty-nine are where that should start.

If you practise in this area, read one skill and tell us what is wrong with it. It takes about twenty minutes.

The quickest way is the [review form](https://mohitagw15856.github.io/pm-claude-skills/review.html): five questions, no account needed, and nothing is sent anywhere until you choose to send it.

- Open an [expert review issue](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=expert-review.yml), or follow the [expert review programme](EXPERT-REVIEW-PROGRAM.md).
- You are named as the reviewer only if you want to be, with your credential in your own words. Your firm is not named unless you ask.
- A review cannot be bought, and a critical review is published as written.

A request for a skill that is missing goes on the [requests board](https://mohitagw15856.github.io/pm-claude-skills/requests.html).

## 中文说明

**给在华国际律所的四十九个技能。** 每个技能是一份纯文本说明，放进贵所已经批准使用的 AI 助手，或者在自己电脑上的本地模型里运行，免费，MIT 许可。

- **新增：** 跨境投资（尽调清单、重大问题报告、联合体协议审查、购电协议初审）、工程合同咨询（专用条款对照、背靠背检查、保函索赔应对）、工程争议（工期索赔陈述、解约通知核查、索赔金额明细、和解方案）、国企与上市公司客户（上会材料法律风险部分、披露问题清单、董事会风险提示）。
- **做什么：** 中英文合同条款对照、语言效力条款检查、案件术语表、翻译审校；合同通知义务清单、索赔通知、延误时间线、变更台账；仲裁条款检查、证人访谈提纲、程序时间表；境外律师委托函、多法域对照表、数据出境和制裁筛查的问题清单；立案与利益冲突核查、工时记录、客户简报、投标材料、研究备忘录。
- **不做什么：** 不把任何规则、期限、费用、门槛当作事实写出，一律标注由经办律师核实并注明出处。涉及中国法的问题一律列为向中国律师提出的问题。
- **本期新增：** 四十九个技能的简体中文译本（见 [skills-i18n/zh](../skills-i18n/zh/README.md)）；一套虚构的风电项目争议案卷及每个技能的实际输出；浏览器内的中英文条款对照演示；Word 文档导出（含修订痕迹）；不需要 GitHub 账号的二十分钟审阅表；以及面向公司法务和现场合同管理人员的两个新技能包。
- **保密：** 请勿把客户资料贴进公开的聊天工具。这四十九个技能都足够短，可以在本机的小模型上运行，资料不出电脑；也可以把技能文本复制进贵所批准的助手里使用。
- **如实说明：** 目前没有任何一个技能经过执业律师审阅。如果您从事相关业务，欢迎[审阅一个技能](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=expert-review.yml)，大约二十分钟；是否署名、是否提及律所，由您决定。
