# 在中国使用 PM Skills · Using PM Skills from China

[English section for maintainers](#for-maintainers-english) · [项目主页](https://github.com/mohitagw15856/pm-claude-skills) · [中文说明](../README.zh-CN.md)

PM Skills 是一个开源的 Agent Skills 库：每个技能是一份 Markdown 文件，教 AI 助手把一件专业工作做到资深水平。本页说明在中国大陆如何安装、使用和更新。

**全部走国内网络的安装方式（不需要访问 GitHub）：**

| 你要做什么 | 国内地址 | 命令 |
|---|---|---|
| 安装技能（Claude Code、Trae、Qoder 等） | npmmirror | `npx --registry=https://registry.npmmirror.com pm-claude-skills add --agent trae` |
| 在 Python 智能体里使用 | 清华 PyPI 镜像 | `pip install -i https://pypi.tuna.tsinghua.edu.cn/simple pm-skills` |
| 下载完整源码 | Gitee | `git clone https://gitee.com/mohitagw/pm-claude-skills.git` |
| 训练数据 | 魔搭 ModelScope | [mohitagw15856/pm-skills-instruct](https://www.modelscope.ai/datasets/mohitagw15856/pm-skills-instruct) |
| MCP 服务 | npmmirror | 见下文第五节 |

## 一、安装

### 用 npm 国内镜像

`npx` 默认从 npmjs.org 下载，在国内可能很慢。加上国内镜像即可：

```bash
npx --registry=https://registry.npmmirror.com pm-claude-skills add --agent claude
```

或者一次性设置：

```bash
npm config set registry https://registry.npmmirror.com
npx pm-claude-skills add --agent claude
```

### 用 Gitee 镜像克隆

```bash
git clone https://gitee.com/mohitagw/pm-claude-skills.git
```

Gitee 镜像每次 GitHub 更新后自动同步：<https://gitee.com/mohitagw/pm-claude-skills>。之后用 `git pull` 更新即可。

### 内网离线包（不能上网的电脑）

一个约 21 MB 的 zip，包含全部技能、中文译文、免安装的命令行工具和本地 MCP 服务器，以及能直接双击打开的离线目录。在 [Gitee 发行版](https://gitee.com/mohitagw/pm-claude-skills/releases)或 [GitHub Pages](https://mohitagw15856.github.io/pm-claude-skills/offline/pm-skills-offline.zip) 下载。校验、Windows / macOS / Linux / 统信 UOS / 银河麒麟上的安装、只装部分技能包，见 [内网离线包说明](zh/offline.md)。

### 用 jsDelivr 下载单个技能

GitHub 打不开时，单个技能可以从 jsDelivr 的 npm 镜像下载：`https://cdn.jsdelivr.net/npm/pm-claude-skills@<版本>/skills/<技能名>/SKILL.md`。从别人的仓库安装技能时加 `--cdn`，就不访问 GitHub。详见 [CDN 说明](CDN.md)。

### 在 WPS 文字和 Word 里用

[WPS 与 Word 加载项](../integrations/office-addin/README.md)：在文档里插入技能的输出模板，或者用你自己的模型接口对选中的文字运行技能。统信 UOS、银河麒麟上的 WPS 也可以装。

### 导入飞书多维表格

周报、OKR、求职进度三张表可以直接导入飞书多维表格、Notion 和 Obsidian，见 [可导入的表格](../templates/import/README.md)。

## 二、在国内常用的 AI 编程工具里使用

| 工具 | 命令 | 规则写入位置 |
|---|---|---|
| Trae | `npx pm-claude-skills add --agent trae` | `.trae/rules/` |
| Qoder | `npx pm-claude-skills add --agent qoder` | `.qoder/rules/` |
| 通义灵码 Lingma | `npx pm-claude-skills add --agent lingma` | `.lingma/rules/` |
| CodeBuddy | `npx pm-claude-skills add --agent codebuddy` | `.codebuddy/rules/` |
| 通义 Qwen Code | `npx pm-claude-skills add --agent qwen` | `~/.qwen/skills/`（原生 SKILL.md） |
| 心流 iFlow CLI | `npx pm-claude-skills add --agent iflow` | `~/.iflow/skills/`（原生 SKILL.md） |
| Kimi Code CLI | `npx pm-claude-skills add --agent kimi` | `~/.kimi-code/skills/`（设置了 `KIMI_CODE_HOME` 则用它；旧版在 `~/.kimi/skills/`） |
| Claude Code | `npx pm-claude-skills add --agent claude` | `~/.claude/skills/` |
| Cursor | `npx pm-claude-skills add --agent cursor` | `.cursor/rules/` |

只安装部分技能包，加 `--bundle`：

```bash
npx pm-claude-skills add --agent trae --bundle pm-china-work,pm-cv
```

说明：
- 规则按描述"智能生效"，不会每次对话都全部加载。
- 通义灵码单个规则文件上限 10,000 字符，超长的技能会被截断，安装时会列出。
- Qwen Code、iFlow、Kimi 这三个命令行工具直接读取 SKILL.md，装进去的是完整技能，不转换、不截断。

## 三、适合中国用户的技能包

| 技能包 | 内容 |
|---|---|
| **pm-china-agents** AI 助理 | 豆包小豆、元宝小元、千问、Kimi 等个人助理：上手与授权顺序、办事交代清单、支付限额、帮爸妈安全使用、拟人化互动规定自查；说明见 [zh/agent-apps.md](zh/agent-apps.md) |
| **pm-china-work** 职场 | 周报 / 月报、述职报告 / 年终总结、晋升答辩、复盘、需求评审、职级对标、飞书文档、钉钉日志、企业微信公告、语体转换（口语、书面、公文） |
| **pm-china-factory-floor** 车间一线 | 交接班记录、催供应商交货、生产日报、设备点检与维修记录、班前安全会、首件检验 |
| **pm-china-small-shop** 小店老板 | 回复评价、团购套餐、排班、每日流水、开店筹备、会员群消息 |
| **pm-china-public-sector** 机关与事业单位 | 会议纪要、单位工作总结、整改报告、领导讲话稿、工作简报、调研报告 |
| **pm-china-family-learning** 家长 | 中考规划、屏幕时间约定、假期学习计划、成绩出来后怎么谈、家长群礼仪、学习习惯 |
| **pm-china-exams** 考试与求职 | 申论、公务员结构化面试、考研规划、校招（秋招、春招、三方协议）、国企面试 |
| **pm-china-life** 生活事务 | 劳动合同解读、经济补偿金（N、N+1、2N）估算、个税年度汇算、五险一金、高考志愿、帮爸妈办事（医保、社保、养老金、防诈骗，附长辈版） |
| **pm-china-teachers** 教师 | 新课标教案、主题班会、家长会发言稿与材料、期末评语、公开课与说课稿 |
| **pm-china-parents** 家长 | 幼升小与小升初规划、家校沟通、兴趣班与双减、辅导作业不代写 |
| **pm-china-trade** 外贸 | 询盘回复（中英文）、信用证审单（UCP 600）、报价单与 Incoterms 2020、报关单证 |
| **pm-china-manufacturing** 制造业 | 8D 报告、5S / 6S 检查表、质量追溯、作业指导书（SOP） |
| **pm-zh-content** 内容平台 | 小红书笔记、公众号文章、抖音脚本、直播带货脚本、B 站视频脚本、知乎回答、视频号口播、小宇宙播客大纲 |
| **pm-china-ecommerce** 电商运营 | 淘宝 / 拼多多商品详情、1688 批发详情、双 11 活动方案、客服话术 |
| **pm-china-startup** 创业 | 公司注册、股权分配、高新技术企业认定、专精特新申报、补贴申报、融资商业计划书 |
| **pm-china-study-abroad** 留学与海归 | 留学文书、签证材料与面签准备、海归求职与落户 |
| **pm-chuhai** 出海 | 出海市场进入计划、跨境电商 listing、PIPL 与 GDPR 对照 |
| **pm-cv** 简历 | 按目标公司定制简历、中英文简历、ATS 检查、导出 Word |

用中文提问即可，例如：

- "帮我把这些笔记整理成周报。"
- "公司要裁我，工作 6 年半，月薪 3 万，能拿多少补偿？"
- "帮我做一份中英文简历，要投外企。"

## 四、在线试用（Playground）

Playground 支持用你自己的 API Key 调用国内模型，Key 只保存在你的浏览器里，请求直接发给模型服务商：

| 模型 | 获取 API Key |
|---|---|
| 魔搭 ModelScope（免费，每天有免费额度，首次使用需绑定阿里云账号；DeepSeek、通义千问、GLM、文心、MiniMax） | <https://modelscope.cn/my/myaccesstoken> |
| Hugging Face（每月少量免费额度，够试几次；Kimi、DeepSeek、GLM、通义千问） | <https://huggingface.co/settings/tokens> |
| GLM 智谱（有免费模型） | <https://bigmodel.cn/usercenter/proj-mgmt/apikeys> |
| DeepSeek 深度求索 | <https://platform.deepseek.com/api_keys> |
| Qwen 通义千问 | <https://bailian.console.aliyun.com/?apiKey=1> |
| Kimi 月之暗面 | <https://platform.moonshot.cn/console/api-keys> |
| Doubao 豆包 | <https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey> |

浏览器语言为简体中文时，默认选中 GLM 免费模型。模型名称更新很快；如果列表里没有你要的模型，选"其他模型"并输入模型名称。

注意：Playground 目前托管在 GitHub Pages，在国内可能访问较慢。离线也能用：安装后技能就在你本地。

## 五、MCP 服务

本地 MCP 服务不依赖任何海外网络：

```bash
claude mcp add pm-skills -- npx -y --registry=https://registry.npmmirror.com -p pm-claude-skills pm-claude-skills-mcp
```

托管的远程 MCP 地址（`workers.dev`）在国内大陆无法访问，请使用上面的本地方式。

**在其他国内常用的 AI 应用里使用：**

| 应用 | 方式 | 配置 |
|---|---|---|
| Cherry Studio | 本地 stdio | 设置 → MCP 服务器 → 添加，类型选 stdio，命令 `npx`，参数 `-y --registry=https://registry.npmmirror.com -p pm-claude-skills pm-claude-skills-mcp` |
| Dify | 插件或应用模板 | [Dify 插件](../integrations/dify-plugin/)（离线找技能，从 Gitee 读取技能，国内可用）；或直接导入 [12 个应用模板](../integrations/dify-templates/) |
| MaxKB、FastGPT | 函数 / 代码运行 | [只依赖 Gitee 的 Python 工具](../integrations/china-agent-tools/) |
| Dify、FastGPT、MaxKB | 远程 HTTP | 添加 MCP 工具，地址 `https://pm-skills-mcp.pm-claude-skills.workers.dev/mcp`（Streamable HTTP）。只适用于部署在海外、能访问 `workers.dev` 的实例；部署在国内的实例请等我们接入自定义域名 |

接入后，在对话或工作流里调用 `search_skills` 找到技能，再用 `get_skill` 取回完整说明交给模型执行。

## 六、魔搭 ModelScope：数据集、路由模型和在线试用

**数据集**：技能库的训练数据集同步发布在魔搭社区，每次发版自动更新：

```python
from modelscope.msdatasets import MsDataset
ds = MsDataset.load('mohitagw15856/pm-skills-instruct')
```

地址：<https://www.modelscope.ai/datasets/mohitagw15856/pm-skills-instruct>

**路由模型**：[pm-skills-router](https://www.modelscope.ai/models/mohitagw15856/pm-skills-router) 输入中文或英文的请求，返回最匹配的技能。不需要 GPU，只用 Python 标准库，适合接入自己的智能体：

```python
from modelscope import snapshot_download
import sys
path = snapshot_download('mohitagw15856/pm-skills-router'); sys.path.insert(0, path)
from pm_router import Router
Router.load(f"{path}/router.json").route("帮我写周报", k=3)
```

**在线试用**：Playground 的魔搭镜像 [PM Skills 技能试用](https://www.modelscope.ai/studios/mohitagw15856/pm-skills-playground)，用你自己的 DeepSeek、通义千问、Kimi、智谱或豆包 API Key 运行技能。

## 七、数据不出域和分享

- **本地模型**：用 Ollama、vLLM 或 LM Studio 在自己的机器上运行通义千问和 DeepSeek，从魔搭下载模型，完全离线使用技能，见 [本地模型部署指南](zh/local-models.md)。
- **小红书分享卡**：选一个技能，生成 3:4 的封面图（1080×1440），有大字标题、清单、便利贴三种模板，带二维码，见 [分享卡生成器](https://mohitagw15856.github.io/pm-claude-skills/card.html)。
- **群聊机器人**：在飞书、钉钉群里 @ 机器人，或在企业微信里给应用发消息，它会挑一个技能，用你配置的模型（DeepSeek、通义千问、智谱、魔搭免费推理或本地 Ollama）回答。Python 标准库实现，签名校验和消息解密齐全，见 [群聊机器人](../integrations/chat-bots/README.md)。

## 八、不开终端也能用：小程序、启动器、写回文档

- **微信小程序技能查找**：离线小程序，输入一句话找到技能，点一下复制提示词，粘贴到通义、Kimi、豆包、DeepSeek。源码和上线步骤见 [integrations/wechat-miniprogram](../integrations/wechat-miniprogram/README.md)。需要你自己注册小程序账号并提交审核，本项目没有代为上线。
- **uTools 插件**：在 uTools 里输入 `pm` 或"找技能"，离线查找，回车复制提示词，见 [integrations/utools](../integrations/utools/README.md)。
- **Quicker 动作**（Windows）：选中文字，一键找技能并复制提示词，见 [integrations/quicker](../integrations/quicker/README.md)。脚本没有在 Windows 上实测过，欢迎反馈。
- **写回文档**：把技能的输出写成一篇飞书文档、语雀文档或钉钉文档，见 [integrations/writeback-cn](../integrations/writeback-cn/README.md)。只用 Python 标准库；没有对真实平台调用过，第一次请先 `--dry-run`。腾讯文档暂不支持，原因写在该说明里。
- **国内使用情况**：npmmirror 下载量、Gitee 星标和魔搭下载量每周更新一次，见[国内使用情况](https://mohitagw15856.github.io/pm-claude-skills/china-usage.html)。数字都来自公开接口，不含任何用户数据。

## 八之二、更多中文入口

- **按技能包浏览（小程序）**：小程序新增“按技能包浏览”页，中国本地化技能包排在前面；技能页可以收藏，首页显示收藏和最近看过。数据只存在手机本地。
- **群机器人推送**：把技能卡片推到飞书、钉钉、企业微信群，不需要服务器，见 [integrations/cn-group-webhooks](../integrations/cn-group-webhooks/README.md)。没有在真实群里实测过，请先 `--dry-run`。
- **国产大模型适配表**：各家的接口地址、模型 ID 和我们的验证情况，以及一个命令行脚本，见 [zh/models.md](zh/models.md)。
- **智能体商店上架资料包**：每个有中文版的技能一页，名称、简介、开场白、人设都整理好了，见 [integrations/cn-agent-stores](../integrations/cn-agent-stores/README.md)。没有实际提交过任何平台。
- **这个时节用什么**：按月份列出用得上的技能，见[这个时节用什么](https://mohitagw15856.github.io/pm-claude-skills/cn-now.html)。
- **中文学习路径**：按角色排好的技能使用顺序，见[中文学习路径](https://mohitagw15856.github.io/pm-claude-skills/cn-paths.html)。
- **国内访问入口**：各个镜像入口和一键检测，见[国内访问入口](https://mohitagw15856.github.io/pm-claude-skills/china-mirrors.html)。
- **审阅者计划**：邀请国内的从业者审阅技能，见 [zh/reviewers.md](zh/reviewers.md) 和[认领板](zh/review-board.md)。目前没有任何一个面向中文用户的技能经过从业者审阅。
- **官方信息来源对照**：受政策影响的技能各自指向哪个主管部门，见 [zh/official-sources.md](zh/official-sources.md)。
- **中文触发词体检**：中文说法能不能找到对应的技能，见 [zh/trigger-audit.md](zh/trigger-audit.md)。
- **长辈语音版**：大字、能朗读、能说话输入的十二件常办的事，见[长辈语音版](https://mohitagw15856.github.io/pm-claude-skills/cn-voice.html)。朗读和语音输入靠浏览器自带的功能，部分浏览器不支持语音输入。
- **技能长图**：把一个技能做成可以发朋友圈、发群的长图，带二维码，见[技能长图](https://mohitagw15856.github.io/pm-claude-skills/cn-long-image.html)。图片在浏览器里生成，不上传。
- **企业微信侧边栏找技能**：一个可以放进企业微信侧边栏的搜索页，配置方法见 [zh/wecom-sidebar.md](zh/wecom-sidebar.md)。没有在真实的企业微信里实测过。
- **每周一篇小红书、B 站草稿**：`node scripts/cn-weekly-post.mjs` 按时节挑一个技能，写出两份草稿，不调用模型，发布由你自己决定。
- **上架资料按平台裁剪**：`node integrations/cn-agent-stores/fit.mjs --skill <名称> --store <平台>`，按你在平台表单上看到的字数上限裁剪。各平台的上限我们没有核实过，需要自己填。
- **学习路径一键串起来**：`npx pm-claude-skills chain path-graduate --prompt --text "…"` 把一条学习路径变成一段可以贴进任何助手的提示词，不需要密钥。
- **待翻译清单**：还没有中文版的技能按使用量排了前二百，见 [zh/translation-queue.md](zh/translation-queue.md)。
- **区域维护者**：中国大陆和港澳台各一个席位，目前都空缺，见 [REGIONAL-MAINTAINERS.md](REGIONAL-MAINTAINERS.md)。
- **中国版年度报告**：中文这一侧有什么、查过什么、没查过什么，见 [reports/china-2026.md](reports/china-2026.md)。

## 九、反馈

欢迎用中文提 Issue，GitHub 和 [Gitee](https://gitee.com/mohitagw/pm-claude-skills/issues) 都可以。想学习怎么写自己的技能并贡献回来，见[开源小课](learn-zh/README.md)。如果某个技能在中国的场景下不准确，或者你希望增加哪些技能，请告诉我们。

- **翻译认领**：[翻译认领板](zh/translation-board.md) 按对中文用户的用处排好了待翻译的技能，附译者榜。
- **在学校推广**：[校园资料包](campus/README.md) 有 45 分钟分享会幻灯片、两小时社团工作坊、学生使用场景和[校园大使计划](campus/ambassadors.md)。

---

## For maintainers (English)

What is in place, and what still needs an account or a decision.

| Item | Status | To finish |
|---|---|---|
| npm mirror install line | Done | Nothing. npmmirror syncs from npmjs automatically |
| Gitee mirror | Live: gitee.com/mohitagw/pm-claude-skills, synced on every push to main by `.github/workflows/mirror-china.yml` | Nothing. The push key is an account SSH key (Gitee deploy keys are read-only) |
| ModelScope dataset mirror | Live: modelscope.ai mohitagw15856/pm-skills-instruct, published on every release by `.github/workflows/publish-modelscope.yml` | Nothing. Uses secret `MODELSCOPE_TOKEN` and variables `MODELSCOPE_DATASET` and `MODELSCOPE_HOST` |
| Chinese model providers in the playground | Done in `web/providers.js` | Doubao is untested with a real key: its error responses carry no CORS headers, so only a valid key and activated model will work |
| Trae, Qoder, Lingma, CodeBuddy | Done in `bin/cli.mjs` (`--agent`) | Rule files are generated at install time, not committed |
| Router understands Chinese | Done (`integrations/jev/catalog.mjs`, `find`) | Coverage grows with every translated description in `skills-i18n/zh/` |
| Hosted MCP and usage counter reachable from China | **Needs a custom domain** | `workers.dev` is blocked in mainland China. Add a domain to Cloudflare, attach it to the `pm-skills-mcp` worker (Workers, Settings, Domains and Routes, Add custom domain), then point `web/providers.js`, `web/nav.js`, `web/app.js` and `web/live.js` at it. Even then, reachability from China is not guaranteed |
| Playground reachable from China | Partly | GitHub Pages is slow or blocked at times. A copy is published to the ModelScope Studio mohitagw15856/pm-skills-playground by the studio job of `.github/workflows/publish-modelscope.yml` (variable `MODELSCOPE_STUDIO`); its deployment framework is Static, saved in the Studio's `ms_deploy.json`, which the sync keeps. A mainland host of our own would need an ICP filing |
| GitCode mirror | Workflow ready: `.github/workflows/mirror-china.yml` | Create the GitCode repository, add an SSH key to the GitCode account, set secret `GITCODE_SSH_KEY` and variable `GITCODE_REPO` |
| Chinese release notes on Gitee | Workflow ready: `.github/workflows/publish-gitee-release.yml`, notes in `docs/releases-zh/<tag>.md` | Create a Gitee personal access token (projects scope) and set secret `GITEE_TOKEN` |
| Dify plugin | `.github/workflows/deploy-playground.yml` publishes [`pm_skills.difypkg`](https://mohitagw15856.github.io/pm-claude-skills/dify/pm_skills.difypkg) with the site | Nothing. Marketplace listing would need Dify's review and signing |
| Group robot push (Feishu, DingTalk, WeCom) | `integrations/cn-group-webhooks/push.mjs`, self-test only | Not sent to a live group. Add a custom robot to a test group and run it once |
| Mainland model table and runner | `scripts/build-cn-model-table.mjs`, `docs/zh/models.md`, `integrations/cn-models/run-skill.mjs` | Not run with a live key. `web/modelbench-zh.json` is still empty |
| Agent store listing kits | `scripts/build-cn-agent-listings.mjs`, `integrations/cn-agent-stores/` | Nothing submitted to a store; that needs an account on each platform |
| Extra mirrors (AtomGit and others) | `scripts/mirror-extra.mjs`, run locally with your own SSH key | Create the repository on the host first. Host names not confirmed by a real push |
| Reviewer programme in Chinese | `docs/zh/reviewers.md`, `docs/zh/review-board.md`, Gitee issue template | No review recorded yet. Needs outreach to practitioners |
| Official sources | `data/cn-official-sources.json`, `scripts/check-cn-sources.mjs` | Hotlines and sites not yet opened and confirmed one by one; set `verified` when done |
| Seasonal page and paths | `web/cn-seasons.json`, `web/cn-paths.json`, `scripts/check-cn-pages.mjs` | Review the month windows each year |
| Chinese routing quality | `docs/ZH-ROUTING.md`, 418 requests, `npm run eval:zh-routing` | Nothing |
| Router model on ModelScope | The model job of `.github/workflows/publish-modelscope.yml` trains `integrations/router-model/pm_router.py` and publishes mohitagw15856/pm-skills-router (variable `MODELSCOPE_MODEL`) on every release | Nothing |
| Intranet offline pack | `scripts/build-offline-pack.mjs`; `deploy-playground.yml` serves it at [/offline/pm-skills-offline.zip](https://mohitagw15856.github.io/pm-claude-skills/offline/pm-skills-offline.zip) and the `offline-pack` job in `publish-gitee-release.yml` attaches it to each Gitee release | Nothing beyond `GITEE_TOKEN`. Guides: `docs/zh/offline.md`, `docs/zh/local-models.md` |
| Xiaohongshu share cards | `web/card.html`; Chinese text from `scripts/build-share-cards.mjs` (`web/card-zh.json`, built on deploy) | Nothing |
| Measuring Chinese usage | Partly | npmmirror publishes download counts per package; the Gitee mirror shows stars and forks. The country counter only sees visitors who can reach `workers.dev` |
