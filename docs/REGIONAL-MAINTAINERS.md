# Regional maintainers

One person cannot judge a library in every language. The Chinese side is now about a seventh of the catalogue, and its quality depends on things the maintainer cannot check alone: whether a 周报 reads like one a manager would accept, whether a rule changed this year, whether a search phrase is what people actually type.

A regional maintainer owns that judgement for one region. The seats are in [`data/regional-maintainers.json`](../data/regional-maintainers.json). **Both seats are open.** No one is named until a real person agrees to hold a seat.

| Region | Language | Holder | Owns |
|---|---|---|---|
| Mainland China 中国大陆 | Simplified Chinese | open | the `pm-china-*` bundles, `skills-i18n/zh`, `docs/zh`, the Chinese routing data and eval, the `cn-*` pages |
| Hong Kong, Macau and Taiwan 港澳台 | Traditional Chinese | open | `pm-hk-tw`, `pm-greater-china` |

## What the role is

- **Review**: pull requests that touch the region's files are yours to approve, through `.github/CODEOWNERS`. A review within about a week, and a plain "I cannot this month" when that is true.
- **Language**: the final word on wording, register and typography in the region's language.
- **Currency**: when a rule, a form or a platform changes, you open the issue or the fix. Every figure in a skill carries its source and date; you decide when one is stale.
- **Routing**: you add the phrases people really use to the routing eval, and read its misses. The eval is only as honest as the phrases in it.
- **Reviewers**: you find practitioners (a labour lawyer, a teacher, an HR lead) for the [reviewer programme](zh/reviewers.md). You do not review outside your own field.

## What it is not

- Not a commit right to releases, tooling or sponsorship. Those stay with the maintainer.
- Not a sales role. No revenue share, no vendor ties: see [vendor-requests.md](vendor-requests.md).
- Not a claim of professional sign-off. A maintainer keeps a bundle in order; a practitioner review is a separate thing, recorded in `config/human-review.json`.

## What you get

Your name here and in the README, review authority over your region, a say in what gets built for it, and first call on any funded work for the region if sponsorship ever pays for some. Nothing is promised beyond that, because nothing is funded today.

## How to take a seat

Contribute first: two or three merged pull requests or careful reviews in the region's files. Then open a Discussion titled "Regional maintainer: <region>" saying what you would own. Mainland contributors can use the Gitee mirror for issues; pull requests are merged on GitHub.

The general co-maintainer role, which is per bundle and not per region, is in [MAINTAINERS.md](MAINTAINERS.md).

## 中文说明

**区域维护者**负责一个地区、一种语言的内容质量。目前两个席位（中国大陆、港澳台）都空缺，没有真实的人同意之前不会写上任何名字。

- **做什么**：审阅本地区文件的合并请求（大约一周内回复，做不到就直说）；对中文措辞、语体、排版有最终决定权；规则、表格、平台有变化时提出问题或修正；把人们真正会说的话补进路由评测；为[审阅者计划](zh/reviewers.md)寻找各行业的从业者。
- **不做什么**：不负责发版、工具和赞助；不是销售，没有分成；不代表专业背书，从业者审阅另行记录。
- **得到什么**：在本页和 README 署名，对本地区内容的审阅权和发言权。目前没有任何报酬，因为项目没有这笔经费。
- **怎么参与**：先贡献两三个合并请求或认真的审阅，再在 Discussions 发帖“Regional maintainer: 地区”。大陆用户可以在 Gitee 镜像提 issue，合并在 GitHub 进行。
