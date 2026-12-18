# Chinese routing: how often a Chinese request finds the right skill

Measured 2026-12-18 on [418 real-world Chinese requests](../evals/zh-routing.json), phrased the way people ask rather than copied from the skills' own trigger lines, across 190 skills. Regenerate with `node scripts/zh-routing-eval.mjs`.

| Router | Used by | Top-1 | Top-3 |
|---|---|---|---|
| `find` | `npx pm-claude-skills find` | 80% | 94% |
| keyword rank | MCP server, hooks, decision layer fallback | 83% | 95% |
| router model | [ModelScope pm-skills-router](https://www.modelscope.ai/models/mohitagw15856/pm-skills-router), Dify plugin | 71% | 84% |

Top-1 is the right skill first; top-3 is the right skill among the first three, which is what a person choosing from a short list sees.

**History.** The first measurement (2026-10-04, before Traditional Chinese descriptions and the short Chinese descriptions in [`data/zh-aliases.json`](../data/zh-aliases.json) were added for common untranslated skills) was: `find` 84% / 91%, keyword rank 83% / 91%, router model 83% / 89%. Those descriptions were written as plain descriptions of each skill, not from these test prompts, but they were added after seeing the misses, so treat the gain as optimistic until a fresh set of prompts confirms it.

## Where `find` misses (84)

| Request | Expected | `find` chose | Router chose |
|---|---|---|---|
| 月底了要交月报，数据和问题都在这，帮我组织一下 | `cn-weekly-report` | `law-data-transfer-questions` | `cn-weekly-report` |
| 用飞书写一份方案对比，最后要领导拍板 | `feishu-doc-writer` | `cn-cross-border-logistics-compare` | `feishu-doc-writer` |
| 晋升委员会一般会追问什么，我怕答不上来 | `cn-promotion-defence` | `law-dispute-board-referral-outline` | `law-dispute-board-referral-outline` |
| 帮我把这次双十一活动的复盘写出来 | `cn-fupan` | `incident-postmortem` | `cn-fupan` |
| 给兄弟单位发个函，商请借调两名同事 | `cn-official-document` | `cn-unit-work-summary` | `law-chinese-document-summary` |
| 在职准备考研，每天只有晚上三小时，怎么安排 | `cn-kaoyan-planner` | `cn-cpa-study-planner` | `cn-kaoyan-planner` |
| 马上秋招了，我研二计算机，该先投哪些公司 | `cn-campus-recruitment` | `cn-company-registration` | `cn-campus-recruitment` |
| 三方协议签了还能毁约吗，违约金怎么算 | `cn-campus-recruitment` | `cn-tripartite-agreement-questions` | `cn-tripartite-agreement-questions` |
| 春招还有机会进大厂吗，简历怎么改 | `cn-campus-recruitment` | `cn-finance-cv` | `cn-finance-cv` |
| 拿到国网和一家互联网公司的 offer 不知道选哪个 | `cn-soe-interview` | `cn-graduate-offer-comparison` | `cn-soe-interview` |
| 下周阿里 Java 后端二面，帮我过一遍八股和项目 | `cn-tech-interview-drill` | `law-overseas-bid-risk-questions` | `cn-tech-interview-drill` |
| 公司裁员说给 N+1，我干了五年八个月，算算对不对 | `cn-severance-calculator` | `cn-company-registration` | `cn-severance-calculator` |
| 灵活就业怎么交社保，断缴有什么影响 | `cn-social-insurance-explainer` | `cn-gig-earnings-review` | `cn-gig-earnings-review` |
| 儿童玩具卖到欧洲要哪些认证和合规 | `crossborder-platform-playbook` | `cn-chuhai-compliance-questions` | `cn-chuhai-compliance-questions` |
| 跨境店铺的商品详情页文案要地道一点 | `cross-border-listing` | `cn-ecommerce-listing` | `cn-ecommerce-listing` |
| 抖音短视频脚本，三十秒介绍我们的产品 | `douyin-script` | `bilibili-video-script` | `douyin-script` |
| 直播间卖货的逼单话术怎么说才不违规 | `livestream-sales-script` | `cn-livestream-claims-check` | `livestream-sales-script` |
| 帮我做一份中英文双语简历，要投外企 | `bilingual-cv-zh-en` | `law-client-alert-drafter` | `bilingual-cv-zh-en` |
| 简历怎么写才能过机器筛选 | `resume` | `cn-finance-cv` | `cn-finance-cv` |
| 求职信怎么写 | `cover-letter` | `cn-finance-cv` | `cover-letter` |
| 面试前怎么准备常见问题 | `interview-prep` | `cn-civil-exam-interview` | `cn-soe-interview` |
| 两个 offer 的薪资福利怎么比较 | `offer-comparison` | `cn-graduate-offer-comparison` | `salary-negotiation` |
| 谈薪的时候 HR 压价怎么办，陪我练一下 | `salary-negotiation` | `cn-returnee-job-search` | `cn-year-end-bonus` |
| 技术方案文档要写哪些部分 | `technical-spec-template` | `feishu-doc-writer` | `feishu-doc-writer` |
| 下季度的 OKR 帮我定一下 | `okr-builder` | `cn-next-year-plan` | `cn-next-year-plan` |
| 竞品分析报告怎么写，对比三家 | `competitive-analysis` | `cn-8d-report` | `competitive-analysis` |
| 访谈了十个用户，帮我总结发现 | `user-research-synthesis` | `user-interview-synthesis` | `cn-year-end-review` |
| 会议记录整理成纪要和待办 | `meeting-notes` | `cn-official-meeting-minutes` | `cn-official-meeting-minutes` |
| 给自己写一份绩效自评 | `self-review` | `cn-year-end-review` | `cn-year-end-review` |
| 租房合同里有些条款看不懂，帮我看看有没有坑 | `lease-decoder` | `cn-rental-contract-decoder` | `cn-rental-contract-decoder` |
| 保险条款里的免责部分帮我解释一下 | `insurance-policy-decoder` | `law-financing-bankability-questions` | `law-soe-approval-paper` |
| 离职补偿协议签之前要注意什么 | `severance-agreement-decoder` | `cn-tripartite-agreement-questions` | `severance-agreement-decoder` |
| 台灣特休沒休完，公司要給錢嗎 | `tw-labour-standards` | `cn-company-registration` | `cn-company-registration` |
| 钉钉周报的本周工作总结怎么写 | `dingtalk-work-log` | `cn-unit-work-summary` | `cn-unit-work-summary` |
| 年度述职 PPT 的结构 | `cn-year-end-review` | `cn-shuzhi-deck` | `cn-shuzhi-deck` |
| 帮我写个会议纪要，按公文格式 | `cn-official-document` | `cn-official-meeting-minutes` | `cn-official-document` |
| 字节一面会考哪些八股 | `cn-tech-interview-drill` | `cn-level-mapper` | `cn-tech-interview-drill` |
| 异地就医备案怎么办 | `cn-medical-insurance-claim` | `cn-help-parents-admin` | `cn-medical-insurance-claim` |
| SHEIN 和 Temu 的模式有什么区别 | `crossborder-platform-playbook` | `cn-year-end-bonus` | `crossborder-platform-playbook` |
| 外企中英文简历的格式 | `bilingual-cv-zh-en` | `law-bilingual-clause-aligner` | `bilingual-cv-zh-en` |

…and 44 more in `evals/zh-routing-results.json`.

These misses are the to-do list: each points at a skill whose Chinese description or translation should carry that phrasing.
