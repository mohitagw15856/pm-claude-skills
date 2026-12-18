# ChatGPT Dots

OpenAI's always-on agents inside ChatGPT. This repository's comparison page describes Dots as proactive research with read-only tools, announced on 29 September 2026 ([proactive-agents.md](duet/proactive-agents.md)). One summary says it opened worldwide at the start of December 2026, and another reports a ChatGPT Wallet for agent purchases ([source](https://ashutoshai.com/ai-compass/2026/12/02/), [source](https://dev.to/byteforgehq/the-latest-ai-tools-of-late-2026-explained-what-just-launched-what-it-actually-does-and-which-10j5)). Both are single third-party sources, read on 7 December 2026, and neither was confirmed on an OpenAI page.

**Not run by the maintainer.**

## Getting a skill in

- **Paste a card:** `npx pm-claude-skills agents card <skill> --for dots`.
- **A custom GPT** with the library's instructions: see [integrations/custom-gpt](../integrations/custom-gpt/).
- **Starter packs** of three or four skills for a proactive agent: `npx pm-claude-skills muse packs`, or the [Duet hub](duet/README.md).

## Skills that fit a read-only, proactive agent

| Skill | Use |
|---|---|
| [morning-brief-designer](../skills/morning-brief-designer/SKILL.md) | What the morning brief contains and leaves out |
| [interrupt-rules](../skills/interrupt-rules/SKILL.md) | When it may interrupt you, and when it waits |
| [weekly-rollup](../skills/weekly-rollup/SKILL.md) | The week against the plan |
| [agent-metrics-verifier](../skills/agent-metrics-verifier/SKILL.md) | Checking the numbers it reports before you act |
| [long-task-handoff](../skills/long-task-handoff/SKILL.md) | A brief for hours of research: done, budget, checkpoints |
| [parallel-agent-brief](../skills/parallel-agent-brief/SKILL.md) | Running the same question on several agents and showing where they differ |
| [agent-memory-audit](../skills/agent-memory-audit/SKILL.md) | What it has remembered about you, and what to remove |

## If it gains the ability to pay

Should the wallet report prove right, set up the payment method before switching it on: [agent-wallet-setup](../skills/agent-wallet-setup/SKILL.md), then [purchase-approval-check](../skills/purchase-approval-check/SKILL.md) for each charge. Whether Dots can act, and how its approvals look, is on the [watch list](../data/agent-watch.json).
