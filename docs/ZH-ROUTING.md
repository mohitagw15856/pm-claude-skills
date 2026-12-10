# Chinese routing: how often a Chinese request finds the right skill

Measured 2026-12-10 on [368 real-world Chinese requests](../evals/zh-routing.json), phrased the way people ask rather than copied from the skills' own trigger lines, across 165 skills. Regenerate with `node scripts/zh-routing-eval.mjs`.

| Router | Used by | Top-1 | Top-3 |
|---|---|---|---|
| `find` | `npx pm-claude-skills find` | 72% | 88% |
| keyword rank | MCP server, hooks, decision layer fallback | 75% | 89% |
| router model | [ModelScope pm-skills-router](https://www.modelscope.ai/models/mohitagw15856/pm-skills-router), Dify plugin | 73% | 87% |

Top-1 is the right skill first; top-3 is the right skill among the first three, which is what a person choosing from a short list sees.

**History.** The first measurement (2026-10-04, before Traditional Chinese descriptions and the short Chinese descriptions in [`data/zh-aliases.json`](../data/zh-aliases.json) were added for common untranslated skills) was: `find` 84% / 91%, keyword rank 83% / 91%, router model 83% / 89%. Those descriptions were written as plain descriptions of each skill, not from these test prompts, but they were added after seeing the misses, so treat the gain as optimistic until a fresh set of prompts confirms it.

## Where `find` misses (105)

| Request | Expected | `find` chose | Router chose |
|---|---|---|---|
| 月底了要交月报，数据和问题都在这，帮我组织一下 | `cn-weekly-report` | `cn-chuhai-compliance-questions` | `cn-weekly-report` |
| 每周五都要写工作汇报，怎么写才不像流水账 | `cn-weekly-report` | `dingtalk-work-log` | `xiaohongshu-note` |
| 用飞书写一份方案对比，最后要领导拍板 | `feishu-doc-writer` | `cn-cross-border-logistics-compare` | `feishu-doc-writer` |
| 下周六机房停电，要在企微群里通知全员 | `wecom-announcement` | `cn-village-notice` | `wecom-announcement` |
| 拿到美团 L7 的 offer，我现在是字节 2-1，这算平跳吗 | `cn-level-mapper` | `offer-letter` | `offer-letter` |
| 帮我把这次双十一活动的复盘写出来 | `cn-fupan` | `incident-postmortem` | `cn-fupan` |
| 在职准备考研，每天只有晚上三小时，怎么安排 | `cn-kaoyan-planner` | `cn-cpa-study-planner` | `cn-kaoyan-planner` |
| 马上秋招了，我研二计算机，该先投哪些公司 | `cn-campus-recruitment` | `cn-company-registration` | `cn-campus-recruitment` |
| 三方协议签了还能毁约吗，违约金怎么算 | `cn-campus-recruitment` | `cn-tripartite-agreement-questions` | `cn-tripartite-agreement-questions` |
| 春招还有机会进大厂吗，简历怎么改 | `cn-campus-recruitment` | `cn-finance-cv` | `cn-finance-cv` |
| 拿到国网和一家互联网公司的 offer 不知道选哪个 | `cn-soe-interview` | `offer-comparison` | `cn-jargon-translator` |
| 公司裁员说给 N+1，我干了五年八个月，算算对不对 | `cn-severance-calculator` | `cn-company-registration` | `cn-severance-calculator` |
| 灵活就业怎么交社保，断缴有什么影响 | `cn-social-insurance-explainer` | `cn-gig-earnings-review` | `cn-gig-earnings-review` |
| 儿童玩具卖到欧洲要哪些认证和合规 | `crossborder-platform-playbook` | `cn-chuhai-compliance-questions` | `cn-chuhai-compliance-questions` |
| 跨境店铺的商品详情页文案要地道一点 | `cross-border-listing` | `cn-ecommerce-listing` | `cn-ecommerce-listing` |
| 抖音短视频脚本，三十秒介绍我们的产品 | `douyin-script` | `bilibili-video-script` | `douyin-script` |
| 直播间卖货的逼单话术怎么说才不违规 | `livestream-sales-script` | `cn-livestream-claims-check` | `livestream-sales-script` |
| 简历怎么写才能过机器筛选 | `resume` | `cn-finance-cv` | `cn-finance-cv` |
| 先帮我把这几年的工作经历梳理清楚，再写简历 | `career-inventory` | `resume` | `career-inventory` |
| 求职信怎么写 | `cover-letter` | `cn-finance-cv` | `cover-letter` |
| 面试前怎么准备常见问题 | `interview-prep` | `cn-civil-exam-interview` | `cn-soe-interview` |
| 谈薪的时候 HR 压价怎么办，陪我练一下 | `salary-negotiation` | `cn-returnee-job-search` | `cn-year-end-bonus` |
| 员工福利手册看不懂，补充医疗和年金是什么 | `benefits-decoder` | `cn-social-insurance-explainer` | `cn-social-insurance-explainer` |
| 技术方案文档要写哪些部分 | `technical-spec-template` | `feishu-doc-writer` | `feishu-doc-writer` |
| 下季度的 OKR 帮我定一下 | `okr-builder` | `cn-next-year-plan` | `cn-next-year-plan` |
| 竞品分析报告怎么写，对比三家 | `competitive-analysis` | `cn-8d-report` | `competitive-analysis` |
| 访谈了十个用户，帮我总结发现 | `user-research-synthesis` | `user-interview-synthesis` | `cn-year-end-review` |
| 新产品上市的推广策略怎么做 | `go-to-market` | `cn-farm-produce-listing` | `prd-template` |
| 给各部门同步项目进展的邮件 | `stakeholder-update` | `cn-village-project-application` | `cn-village-project-application` |
| 线上事故复盘报告，不追责 | `incident-postmortem` | `cn-fupan` | `cn-fupan` |
| 给自己写一份绩效自评 | `self-review` | `cn-year-end-review` | `cn-year-end-review` |
| 房东不退押金，扣了一半说是清洁费 | `security-deposit-recovery` | `cn-deposit-dispute-letter` | `cn-deposit-dispute-letter` |
| 租房合同里有些条款看不懂，帮我看看有没有坑 | `lease-decoder` | `cn-rental-contract-decoder` | `cn-rental-contract-decoder` |
| 贷款合同里的提前还款违约金合理吗 | `loan-decoder` | `cn-mortgage-question-list` | `cn-mortgage-question-list` |
| 离职补偿协议签之前要注意什么 | `severance-agreement-decoder` | `cn-tripartite-agreement-questions` | `severance-agreement-decoder` |
| App 的用户协议里有没有霸王条款 | `tos-decoder` | `cn-tripartite-agreement-questions` | `cn-tripartite-agreement-questions` |
| 台灣特休沒休完，公司要給錢嗎 | `tw-labour-standards` | `cn-company-registration` | `cn-company-registration` |
| 年度述职 PPT 的结构 | `cn-year-end-review` | `cn-shuzhi-deck` | `cn-shuzhi-deck` |
| 字节一面会考哪些八股 | `cn-tech-interview-drill` | `cn-level-mapper` | `cn-tech-interview-drill` |
| 异地就医备案怎么办 | `cn-medical-insurance-claim` | `cn-help-parents-admin` | `cn-medical-insurance-claim` |

…and 65 more in `evals/zh-routing-results.json`.

These misses are the to-do list: each points at a skill whose Chinese description or translation should carry that phrasing.
