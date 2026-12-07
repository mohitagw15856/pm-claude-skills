# Agent apps: one guide for all of them

Meta Muse was the first agent app this library was set up for. It is no longer the only one in the limelight: Google has Tasks in Gemini, OpenAI has Dots, Perplexity has Computer, and several startups run agents you simply text. In China, Doubao and Yuanbao opened personal assistants in late November 2026. This page is the single entry point; the per-agent pages hang off it.

**Honest status.** The maintainer has not run anything here on these agents. Product facts live in [`data/agents.json`](../data/agents.json), each with a source, the date it was read and how sure it is; most rest on one third-party source and say so. The vendor's own page is always the authority.

## The command

```bash
npx pm-claude-skills agents                               # the agents, and how a skill reaches each
npx pm-claude-skills agents show gemini-tasks             # what is known about one, with sources and dates
npx pm-claude-skills agents card prd-template --for dots  # a paste card for that agent
npx pm-claude-skills agents card action-receipt --pocket  # under 1,500 characters
npx pm-claude-skills agents card cn-weekly-report --zh    # a Chinese card with the 微信长度 rules
npx pm-claude-skills agents cards                         # the 25 prebuilt pocket cards
npx pm-claude-skills agents watch --due                   # launches and rumours due for another look
```

Nothing here calls a model or a vendor's service. It prints text for you to paste.

## Three routes into an agent

| Route | What it is | Works with |
|---|---|---|
| Paste card | The skill as text, opening with "remember this" and a rule that it never authorises sending, paying or booking | Any agent with a chat box |
| Folder | `npx pm-claude-skills add --agent <name>` installs `SKILL.md` folders where a vendor's coding tool reads them | Claude Code, Muse Code, Gemini CLI, Qwen Code, Kimi CLI and others |
| Connector | The hosted MCP server, `https://pm-skills-mcp.pm-claude-skills.workers.dev/`, read-only | Agents that accept custom connectors; its `get_card` tool returns a paste card |

## Card sizes and styles

| Option | For | Rule it adds |
|---|---|---|
| (none) | A chat window on a computer | The condensed skill |
| `--full` | When the agent keeps long instructions | The whole skill |
| `--pocket` | A single short message | Under 1,500 characters: purpose, what to ask, sections, three checks |
| `--chat` | WhatsApp and other messaging apps | 120 words a message, no tables ([chat-sized](../output-styles/chat-sized.md)) |
| `--glance` | Glasses, a watch, a lock screen | One line of 12 words; approvals never given at a glance ([glance-sized](../output-styles/glance-sized.md)) |
| `--drive` | Heard in a car | 50 spoken words; no approvals while driving ([drive-safe](../output-styles/drive-safe.md)) |
| `--zh` | Assistants used in Chinese | A Chinese opening and the 微信长度 rules ([weixin-sized](../output-styles/weixin-sized.md)) |

Prebuilt cards with a QR code each: [pocket cards](https://mohitagw15856.github.io/pm-claude-skills/cards.html) and [中文技能卡](https://mohitagw15856.github.io/pm-claude-skills/cards-zh.html).

## Per-agent pages

| Agent | Page |
|---|---|
| Meta Muse | [MUSE.md](MUSE.md) |
| Claude Duet, and how the proactive agents compare | [duet/README.md](duet/README.md), [duet/proactive-agents.md](duet/proactive-agents.md) |
| ChatGPT Dots | [DOTS.md](DOTS.md) |
| Tasks in Gemini | [GEMINI-TASKS.md](GEMINI-TASKS.md) |
| Agents you text (Poke, Instinct and others) | [TEXT-AGENTS.md](TEXT-AGENTS.md) |
| Perplexity Computer, and any agent that runs many at once | [cookbooks/parallel-agents-and-scripts.md](cookbooks/parallel-agents-and-scripts.md) |
| 豆包小豆, 元宝小元, 千问, Kimi Work | [zh/agent-apps.md](zh/agent-apps.md) |

The same table as a web page, built from the registry: [agents.html](https://mohitagw15856.github.io/pm-claude-skills/agents.html) ([中文](https://mohitagw15856.github.io/pm-claude-skills/agents-zh.html)).

## Skills written for agents that act

In [pm-agent-apps](../plugins/pm-agent-apps/), for whichever agent you picked:

| Skill | What it gives you |
|---|---|
| [agent-chooser](../skills/agent-chooser/SKILL.md) | Which agent for your jobs, with a source and date on every product fact |
| [text-agent-setup](../skills/text-agent-setup/SKILL.md) | The first messages to send an agent you text, before connecting anything |
| [agent-wallet-setup](../skills/agent-wallet-setup/SKILL.md) | A payment method with limits set at the bank, not in the instructions |
| [agent-switch-plan](../skills/agent-switch-plan/SKILL.md) | Moving from one agent to another without two of them running your tasks |
| [agent-subscription-audit](../skills/agent-subscription-audit/SKILL.md) | Which AI plans to keep, downgrade or cancel |
| [long-task-handoff](../skills/long-task-handoff/SKILL.md) | A brief for hours of unattended work: done, budget, checkpoints, stop rules |
| [parallel-agent-brief](../skills/parallel-agent-brief/SKILL.md) | Splitting a job across many agents, with a disagreement table |
| [agent-metrics-verifier](../skills/agent-metrics-verifier/SKILL.md) | Checking an agent's dashboard numbers against the source |
| [agent-to-agent-brief](../skills/agent-to-agent-brief/SKILL.md) | What your agent may share and agree when it deals with a business's agent |
| [live-translate-brief](../skills/live-translate-brief/SKILL.md) | Preparing a call that runs through live translation |
| [shared-household-agent-rules](../skills/shared-household-agent-rules/SKILL.md) | Two people's agents on one calendar and one card |
| [family-agent-rules](../skills/family-agent-rules/SKILL.md) | Rules for a child's or teenager's agent |
| [vibe-app-prd](../skills/vibe-app-prd/SKILL.md) | The first prompt for a prompt-to-app builder |
| [vibe-app-launch-audit](../skills/vibe-app-launch-audit/SKILL.md) | Ten hand tests before sharing a prompt-built app |

For teams, in [pm-agent-product](../plugins/pm-agent-product/): [agent-fleet-cost-review](../skills/agent-fleet-cost-review/SKILL.md), [agent-store-listing](../skills/agent-store-listing/SKILL.md), [agent-ads-guardrails](../skills/agent-ads-guardrails/SKILL.md) and [byo-agent-policy](../skills/byo-agent-policy/SKILL.md).

## What is not here

- **No export for Microsoft Agent 365.** No documented file format was found, so only the cost review skill covers it. It is on the watch list.
- **No test results.** The [tested-on board](https://mohitagw15856.github.io/pm-claude-skills/agents.html) is empty until someone files a [Tested on an agent](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=tested-on-agent.yml) report.
- **No claims about what a product can do.** The skills are written for any agent; the registry holds the dated facts.

## Keeping it current

`npx pm-claude-skills agents watch --due` lists what is due for another look, from [`data/agent-watch.json`](../data/agent-watch.json), and names registry facts older than 30 days. It is run by a person; there is no scheduled workflow behind it.
