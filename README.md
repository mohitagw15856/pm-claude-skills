<sub>**English** · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Português (BR)](README.pt-BR.md)</sub>

# 🧠 PM Skills: 1879 Agent Skills for Claude, ChatGPT, Gemini, Cursor, Codex and AI agents

<p align="center"><sub>Sponsored by</sub></p>
<p align="center">
  <a href="https://pm-skills-mcp.pm-claude-skills.workers.dev/go/focusee">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/sponsors/focusee-dark.png">
      <img src="assets/sponsors/focusee-light.png" alt="FocuSee: Record Better Software Demos and Tutorials with Auto-Editing" width="830">
    </picture>
  </a>
</p>
<p align="center"><sub>Main sponsors: 1 of 3 places taken, 2 open · <a href="#-sponsor-this-project">Sponsor this project</a>: who you reach, what you can book and the terms</sub></p>

<!-- AEO Answer Capsule -->
**PM Skills is a free, open-source library of 1879 Agent Skills.** Each skill is one plain-markdown `SKILL.md` file that teaches an AI assistant to do one professional task to a senior standard: write a PRD, decode a lease, run a postmortem, or set limits before an AI agent pays for anything. A skill carries the framework, an output template, quality checks and anti-patterns. MIT-licensed. Works with Claude, ChatGPT, Gemini, Cursor and Codex, and as paste cards for agent apps such as Meta Muse, ChatGPT Dots and Tasks in Gemini.
<!-- End AEO Capsule -->

### 🔎 Meet Simo 思墨. She finds four mistakes in a bilingual contract in one second, with no AI in it

<a href="https://mohitagw15856.github.io/pm-claude-skills/law-checker.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-checker.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-checker-light.svg"><img src="docs/readme-assets/simo-checker.svg" width="100%" alt="Simo, the PM Skills mascot, a small cartoon lawyer in a black robe, reads a bilingual contract through a magnifying glass. Four mistakes appear one after another: the sum in words does not match the digits, the two languages give different periods, a credit code has a wrong check character, and one party is spelled two ways."></picture></a>

<p align="center"><b><a href="https://mohitagw15856.github.io/pm-claude-skills/law-checker.html">Ask Simo to check your contract</a></b> · <a href="https://mohitagw15856.github.io/pm-claude-skills/simo-museum.html">the mistake museum</a> · <a href="https://mohitagw15856.github.io/pm-claude-skills/simo.html">meet Simo</a> · <a href="docs/BRAND.md">stickers, comics and her rules</a></p>

<p align="center"><a href="https://mohitagw15856.github.io/pm-claude-skills/simo.html"><b>Her page</b></a> · <a href="https://mohitagw15856.github.io/pm-claude-skills/simo-world.html"><b>Her world</b></a> · <a href="https://mohitagw15856.github.io/pm-claude-skills/simo-office.html"><b>Her office</b></a> · <a href="https://mohitagw15856.github.io/pm-claude-skills/law-checker.html">Ask Simo</a> · <a href="https://mohitagw15856.github.io/pm-claude-skills/simo-museum.html">Mistake museum</a> · <a href="https://mohitagw15856.github.io/pm-claude-skills/simo-studio.html">Studio</a> · <a href="https://mohitagw15856.github.io/pm-claude-skills/hongbao.html">红包</a> · <a href="https://mohitagw15856.github.io/pm-claude-skills/simo-desk-card.html">Desk card</a> · <a href="docs/BRAND.md">Brand guide</a></p>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-what.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-what-light.svg"><img src="docs/readme-assets/simo-says-what.svg" width="100%" alt="Simo says: A skill is one page of notes. Your AI reads it, then works like someone who has done the job before."></picture></p>

## ⚡ Install in 30 seconds

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-install.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-install-light.svg"><img src="docs/readme-assets/simo-says-install.svg" width="100%" alt="Simo says: One line installs it. It only copies text files. Delete them and it is gone."></picture></p>

```bash
npx pm-claude-skills add                                            # any tool: Cursor, Codex, Windsurf, Cline, Zed…
# In Claude Code:  /plugin → search pm-skills   (official Anthropic directory)
npx --registry=https://registry.npmmirror.com pm-claude-skills add  # 中国大陆镜像
npx skills add mohitagw15856/pm-claude-skills                        # the skills CLI (skills.sh), 35+ agents
```

[![skills.sh installs](https://skills.sh/b/mohitagw15856/pm-claude-skills)](https://skills.sh/mohitagw15856/pm-claude-skills)

## ▶ Try it right now

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-try.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-try-light.svg"><img src="docs/readme-assets/simo-says-try.svg" width="100%" alt="Simo says: Paste this and watch three skills load. One request in plain words, three finished documents back."></picture></p>

Install, then paste this into your assistant:

```text
Here are my discovery notes from six customer calls: [paste your notes].
Turn them into a one-page PRD, a risk register with owners, and a
stakeholder update I can send to leadership today.
```

## ✅ What is proven

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-trust.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-trust-light.svg"><img src="docs/readme-assets/simo-says-trust.svg" width="100%" alt="Simo says: I count. I do not guess. Every number here comes from a script you can run yourself."></picture></p>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/trust.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/trust-light.svg"><img src="docs/readme-assets/trust.svg" width="100%" alt="Trust and quality in numbers: skills that pass SkillCheck on every change, skills with eval cases, measured skills and their average score, hostile documents in the injection suite, translations, and how many high-stakes skills have an expert review." /></picture></p>

**Measured, not claimed.** The size of this library is not evidence that it works, so here is what has evidence behind it. 1,522 of the 1,879 live ones have a written test case and 399 have had an output scored by a model judge. **1 has a rating from a person, and 0 have been rated blind against no skill**: [what is proven](docs/PROVEN.md).

On requests phrased the way people really type, the right skill comes first 43.3% of the time and is in the first five 72% of the time ([routing](docs/ROUTING.md)). Asked something no skill should answer, the router returns a skill anyway 100% of the time ([abstention](docs/ABSTAIN.md)), and a request that needs two skills finds both in the first five 10% of the time ([two-skill requests](docs/TWO-SKILL.md)). The next release line is about raising these, not the count: [v100 removes things](docs/V100.md).

<details><summary>The numbers in full, with links</summary>

<!-- TRUST-NUMBERS:START (generated by scripts/build-trust-numbers.mjs; do not edit by hand) -->
- **Checked on every change, in CI:** structure ([SkillCheck](SKILLSPEC.md), all 1,879 skills at the L3 gate), a security audit, a near-duplicate check, a count-drift check, translation parity (272 translations in 12 languages), and a prompt-injection suite of 15 hostile documents. A change that fails any of them does not merge.
- **Eval cases:** 1,522 of the 1,879 skills carry eval cases ([`evals/cases.json`](evals/cases.json)), and 163 have a worked example in [`examples/`](examples/).
- **Measured scores:** 399 skills have blind-judged scores on the [leaderboard](https://mohitagw15856.github.io/pm-claude-skills/leaderboard.html) (average 4.6/5 across the models tested); the [benchmark report](skillbench/REPORT.md) publishes the negative findings too. Everything unscored is unscored, not assumed good.
- **Human review:** of the 183 skills rated high-stakes in [risk tiers](docs/RISK-TIERS.md), **0 have a current review by a qualified professional**. The [expert-review programme](docs/EXPERT-REVIEW-PROGRAM.md) and its [ranked queue](docs/HUMAN-REVIEW-QUEUE.md) exist for exactly this; if you hold a relevant credential, reviewing one skill is the most valuable contribution available, and it earns [co-authorship, a signed certificate and the badge](docs/EXPERT-REVIEW-PROGRAM.md#what-reviewers-get).
- **Reported savings:** none recorded yet. [Tell us what a skill saved you](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=roi-story.yml): hours and money only, added up in public on the [Wall of Wins](https://mohitagw15856.github.io/pm-claude-skills/wins.html).
<!-- TRUST-NUMBERS:END -->

</details>

## 🧑‍🤝‍🧑 Pick your path

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-path.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-path-light.svg"><img src="docs/readme-assets/simo-says-path.svg" width="100%" alt="Simo says: Hi, I am Simo. Which one sounds like you? Each card opens three starter skills with a prompt you can copy."></picture></p>

<p align="center">
  <a href="docs/start/product-manager.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/path-product-manager.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/path-product-manager-light.svg"><img src="docs/readme-assets/path-product-manager.svg" width="32%" alt="Product manager: PRDs, updates, meeting notes. 3 starter skills." /></picture></a>
  <a href="docs/start/engineer.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/path-engineer.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/path-engineer-light.svg"><img src="docs/readme-assets/path-engineer.svg" width="32%" alt="Engineer: PRs, errors, code review. 3 starter skills." /></picture></a>
  <a href="docs/start/job-seeker.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/path-job-seeker.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/path-job-seeker-light.svg"><img src="docs/readme-assets/path-job-seeker.svg" width="32%" alt="Job seeker: applying and interviewing. 3 starter skills." /></picture></a>
  <a href="docs/start/student.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/path-student.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/path-student-light.svg"><img src="docs/readme-assets/path-student.svg" width="32%" alt="Student: exams, notes, applications. 3 starter skills." /></picture></a>
  <a href="docs/start/founder.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/path-founder.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/path-founder-light.svg"><img src="docs/readme-assets/path-founder.svg" width="32%" alt="Founder: ideas, runway, fundraising. 3 starter skills." /></picture></a>
  <a href="docs/start/chinese.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/path-chinese.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/path-chinese-light.svg"><img src="docs/readme-assets/path-chinese.svg" width="32%" alt="中文用户, for Chinese speakers: weekly reports, civil service exams. 3 starter skills." /></picture></a>
</p>

## 🗺 What you can do

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-can.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-can-light.svg"><img src="docs/readme-assets/simo-says-can.svg" width="100%" alt="Simo says: Tell me the job, not the tool. Open the table to see what each bundle gives you and what you bring."></picture></p>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/bundles.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/bundles-light.svg"><img src="docs/readme-assets/bundles.svg" width="100%" alt="Pick the job you have this week: thirteen bundles, from turning research into decisions and writing the PRD to reading before you sign and landing the next job, each with its number of skills." /></picture></p>

The table of bundles, every agent route, the demo, the questions people ask and each release in words are in **[the tour](docs/TOUR.md)**. Every skill: **[SKILLS.md](SKILLS.md)** · every bundle: **[the catalogue](docs/catalogue.md)** · try without installing: **[the playground](https://mohitagw15856.github.io/pm-claude-skills/)**.

## 🇨🇳 中文用户

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-zh.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-zh-light.svg"><img src="docs/readme-assets/simo-says-zh.svg" width="100%" alt="Simo says: 中文用户从这里开始。 三个入门技能，每个都附一句可以直接复制的提问。"></picture></p>

试着说："帮我写周报" · "公司要裁我，能拿多少补偿？" · "下个月公务员面试，帮我模拟一轮。"  
完整中文说明（技能包全表、常见问题、国内工具与本地模型、海报与分享卡）：**[简体中文 README](README.zh-CN.md)** · 港台用户：[繁體中文 README](README.zh-TW.md)

## 🆕 What's new

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-new.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-new-light.svg"><img src="docs/readme-assets/simo-says-new.svg" width="100%" alt="Simo says: New this release. The full list is one click away. I keep the old ones too."></picture></p>

**New in v97.0:** Simo's office. Core skills are easier to find when you ask in everyday words; [what each skill can touch](docs/PERMISSIONS.md) and [where the library fails](https://mohitagw15856.github.io/pm-claude-skills/failures.html) are written down; [her office](https://mohitagw15856.github.io/pm-claude-skills/simo-office.html) has twenty rooms, from [a trial of the hype](https://mohitagw15856.github.io/pm-claude-skills/simo-trial.html) to [a bar exam for agents](https://mohitagw15856.github.io/pm-claude-skills/simo-exam.html); and sponsors get [a room](https://mohitagw15856.github.io/pm-claude-skills/sponsor-house.html) and [a pledge](docs/SPONSOR-PLEDGE.md). What happened to each of the eighty ideas is in [the ledger](docs/EIGHTY.md).

Every release in words: [what's new](docs/WHATS-NEW.md) · [changelog](CHANGELOG.md).

## 💛 Sponsor this project

Put your product in front of the product managers, engineers, founders and operators who use this library. **Up to three main sponsors appear at the top of this page**, side by side at equal size: one place is taken and two are open. Other placements include a text row under the logos, topic pages, the newsletter and a sponsored skill; the full list and prices are in [SPONSORS.md](SPONSORS.md). Figures a sponsor can check for themselves, by month: [sponsor statistics](https://mohitagw15856.github.io/pm-claude-skills/sponsor-stats.html). Every tool the library plugs into: [works with](https://mohitagw15856.github.io/pm-claude-skills/works-with.html).

<details><summary>Who you reach, and how to ask</summary>

<!-- sponsor-reach:start (written by scripts/sponsor-report.mjs --update-docs) -->
Figures as of 28 December 2026:

| Measure | Figure | Source |
|---|---:|---|
| GitHub stars | 1,742 | GitHub |
| Forks | 321 | GitHub |
| Repository page views, last 14 days | 15,156 | GitHub traffic |
| Unique repository visitors, last 14 days | 7,711 | GitHub traffic |
| Views of the repository front page, where the README banner sits, last 14 days | 2,061 (1,487 unique) | GitHub traffic |
| npm downloads, last 7 days | 12,200 | npm |
| npm downloads, last 30 days | 48,583 | npm |

Top source of visitors in those 14 days: Google, 5,021 views.
<!-- sponsor-reach:end -->

**To book or ask for pricing:** email [mohit15856@gmail.com](mailto:mohit15856@gmail.com?subject=Sponsoring%20PM%20Skills). Terms, the monthly report you get back and the rules for sponsored skills are in **[SPONSORS.md](SPONSORS.md)**. A printable media kit is on the **[sponsor page](https://mohitagw15856.github.io/pm-claude-skills/sponsor.html)**. Individuals can sponsor through [GitHub Sponsors](https://github.com/sponsors/mohitagw15856).

Current sponsor: **[FocuSee](https://focusee.ai/?utm_source=github&utm_medium=display&utm_campaign=pm_claude_skills_2611&utm_content=readme_sponsor_section)**, since 25 November 2026.

</details>

## 🤝 Contributing

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme-assets/simo-says-help.svg"><source media="(prefers-color-scheme: light)" srcset="docs/readme-assets/simo-says-help-light.svg"><img src="docs/readme-assets/simo-says-help.svg" width="100%" alt="Simo says: Want to help? Fix a skill, add one, or draw me a new pose."></picture></p>

Add a skill by pull request: [the standard](SKILL-AUTHORING-STANDARD.md) · [CONTRIBUTING](CONTRIBUTING.md) · [everyone credited](docs/TOUR.md#contributors) · [roadmap](ROADMAP.md).

**MIT.** Use them, fork them, ship them at work. Skills are judgment, and judgment wants to be free.

*Built by [Mohit](https://github.com/mohitagw15856) with Claude. 1879 skills · 236 bundles · 35 professions · every commit gated. The long version: **[the tour](docs/TOUR.md)** and the **[Showcase](docs/SHOWCASE.md)**.*
