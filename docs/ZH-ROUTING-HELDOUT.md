# Chinese routing: the held-out test

The figures on the [main routing page](ZH-ROUTING.md) come from 418 requests that were also used to improve the Chinese descriptions and aliases, so they flatter the routers. This page scores [100 requests](../evals/zh-routing-heldout.json) that were never used for tuning.

Measured 2026-12-18.

| Router | Held-out top-1 | Held-out top-3 | Tuned set top-1 | Tuned set top-3 |
|---|---|---|---|---|
| `find` (the CLI) | 82% | 94% | 80% | 94% |
| keyword rank (MCP server, hooks) | 81% | 95% | 83% | 95% |
| router model | 79% | 91% | 71% | 84% |

## How the set was made, and its limits

- One hundred skills were drawn at random from the cn-* and law-* skills, so the set is not weighted towards the skills people ask for most.
- Each request was written from the skill's English description with every Chinese character masked. The writer did not see the skill's Chinese trigger phrases, the alias file or the routing code.
- The writer was an AI model, not a person, and one request was written per skill. A set written by Chinese-speaking practitioners would be a stronger test; this one is a floor on honesty, not the last word.
- Treat a gap between the two pairs of columns as the amount the tuned figures overstate.

**Do not tune against this file.** A phrasing found here belongs in [the main set](../evals/zh-routing.json) only after a new held-out set has been written to replace this one.

## Where `find` misses (18)

| Request | Expected | `find` chose | Router chose |
|---|---|---|---|
| 我们厂想在阿里批发平台上开店卖保温杯，商品页面该怎么写才能让采购商愿意来问价 | `cn-1688-wholesale-listing` | `crossborder-platform-playbook` | `cn-shop-opening-plan` |
| 客户投诉我们这批零件尺寸超差，要求一周内给出正式的问题分析和整改报告 | `cn-8d-report` | `cn-rectification-report` | `cn-rectification-report` |
| 智能助手现在能直接替我付钱了，我有点不放心，想先定好哪些能付、最多付多少 | `cn-agent-payment-limits` | `cn-genai-filing` | `cn-genai-filing` |
| 刚换了新手机，想把里面自带的智能助手配置好，让它了解我的习惯，从哪里开始 | `cn-ai-assistant-setup` | `cn-genai-filing` | `cn-screen-time-agreement` |
| 下周要去参加一家国有银行的秋招面试，听说有无领导小组讨论，能陪我练一下吗 | `cn-bank-interview-drill` | `cn-group-interview-drill` | `cn-group-interview-drill` |
| 我们做智能家居的，想把产品卖到欧洲去，第一个国家选哪里、怎么打开市场，帮我理一个方案 | `cn-chuhai-gtm-plan` | `cn-product-compliance-question-list` | `law-regional-counsel-question-pack` |
| 网店客服每天被问同样的问题，想整理一套标准回复，包括催付款和处理退货的 | `cn-customer-service-scripts` | `law-regional-counsel-question-pack` | `cn-customer-service-scripts` |
| 总部在新加坡，要把国内用户的数据传过去做分析，合规上需要走什么程序 | `cn-data-export-assessment` | `law-data-transfer-questions` | `cn-data-export-assessment` |
| 今年双十一店铺想冲三百万销售额，货品、优惠和节奏该怎么规划 | `cn-double11-promotion-plan` | `cn-zhongkao-planner` | `cn-kaoyan-planner` |
| 我爸中风后在家休养，我和我姐轮流照顾，想把每天谁负责什么安排清楚 | `cn-elder-care-plan` | `cn-extracurricular-plan` | `law-client-explainer-zh` |
| 自家果园的脐橙熟了，想在网上卖，商品介绍和朋友圈文案帮我写一下 | `cn-farm-produce-listing` | `cn-moments-copy` | `cn-moments-copy` |
| 大三了准备考研，想考上海的985金融专硕，从现在到十二月怎么安排复习 | `cn-kaoyan-planner` | `cn-finance-qualification-planner` | `cn-kaoyan-planner` |
| 我是初中语文老师，下周要上公开课《背影》，需要一份规范的教案 | `cn-lesson-plan` | `cn-open-class` | `cn-open-class` |
| 周六晚上有一场三小时的带货直播，主播助播场控各自干什么，流程表怎么排 | `cn-livestream-run-sheet` | `livestream-sales-script` | `livestream-sales-script` |
| 奶茶店有六个员工，周末特别忙，下周的班怎么排才不会有人连上七天 | `cn-shop-staff-rota` | `hoa-decoder` | `cn-weekly-report` |
| 这周做的事情很杂，周五要交给主管的工作汇报不知道怎么写才有重点 | `cn-weekly-report` | `career-inventory` | `xiaohongshu-note` |
| 客户要在中东投资建厂，需要列出向当地律师咨询的问题清单 | `law-regional-counsel-question-pack` | `law-outbound-approval-questions` | `law-regional-counsel-question-pack` |
| 这份英文合同的中文译本是外包翻译的，想检查有没有把意思译错的地方 | `law-translation-review` | `law-bilingual-clause-aligner` | `law-bilingual-clause-aligner` |
