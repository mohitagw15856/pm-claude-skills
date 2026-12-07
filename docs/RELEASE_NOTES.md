# v86.0.0: Every agent app

**1,470 skills across 179 bundles** (from 1,427 across 176 in v85.0.0).

v85 set the library up for Meta Muse. This release does the same for the other agent apps people are using: Tasks in Gemini, ChatGPT Dots, Perplexity Computer, agents you text, and four assistants in China. One command covers them all, every skill can now be pasted into an agent that has no skill upload, and forty-three new skills since v85.0.0 deal mostly with what goes wrong when an agent can act and pay.

**Honest status:** nothing here has been run on a named agent by the maintainer. Product facts are in `data/agents.json`, each with a source and the date it was read; most rest on one third-party source.

## One command

```bash
npx pm-claude-skills agents                               # seventeen agents, and how a skill reaches each
npx pm-claude-skills agents card prd-template --for dots  # a paste card for that agent
npx pm-claude-skills agents card action-receipt --pocket  # under 1,500 characters
npx pm-claude-skills agents pack first-week --pocket      # a starter pack
npx pm-claude-skills agents watch --due                   # launches due for another look
```

Card options: `--pocket`, `--chat`, `--glance` (glasses, a watch), `--drive` (heard in a car; no approvals until parked), `--zh` (a Chinese opening and the 微信长度 rules) and `--full`.

## A paste card for every skill

- Every skill page has a **Copy as paste card** button.
- Every skill has a card at an address: `https://mohitagw15856.github.io/pm-claude-skills/card/<skill>.txt`.
- 25 prebuilt cards, each with a QR code and a save-as-image button: [pocket cards](https://mohitagw15856.github.io/pm-claude-skills/cards.html). Twelve in Chinese: [中文技能卡](https://mohitagw15856.github.io/pm-claude-skills/cards-zh.html).
- The hosted MCP server has a read-only `get_card` tool.

## New bundles

| Bundle | Skills |
|---|---|
| **pm-agent-apps** | agent-chooser, text-agent-setup, agent-wallet-setup, agent-switch-plan, agent-subscription-audit, long-task-handoff, parallel-agent-brief, agent-metrics-verifier, agent-to-agent-brief, live-translate-brief, shared-household-agent-rules, family-agent-rules, agent-impersonation-check, agent-mistake-recovery, vibe-app-prd, vibe-app-launch-audit |
| **pm-china-agents** | cn-ai-assistant-setup, cn-agent-errand-brief, cn-agent-payment-limits, cn-parents-ai-assistant-guide, cn-anthropomorphic-ai-selfcheck |
| **pm-agent-product** (new since v85.0.0; twelve skills) | agent-access-policy-writer, approval-ux-teardown, human-in-loop-disclosure-check, agent-traffic-metrics, usage-meter-design, action-feature-launch-gate, market-rollout-gate, agent-fleet-cost-review, agent-store-listing, agent-ads-guardrails, byo-agent-policy, agent-ready-business-page |

Also since v85.0.0: six more skills in `pm-muse` (an agent inbox, phone calls, consent before sharing other people's details, desktop access, a usage budget, a live page teardown), four in `pm-creator`, Space templates and chat-sized cards.

## What the new skills are for

- **Before it pays:** `agent-wallet-setup` puts the limits on the payment method and at the bank, where instructions cannot be misread.
- **Before it works alone:** `long-task-handoff` sets what done means, a budget, checkpoints and stop rules. `parallel-agent-brief` splits a job across several agents and shows where they disagree.
- **When something looks wrong:** `agent-impersonation-check` tells a real approval request from a fake one. `agent-mistake-recovery` covers the first hour after an agent books or sends the wrong thing.
- **At home:** `shared-household-agent-rules` and `family-agent-rules`.
- **Choosing and leaving:** `agent-chooser`, `agent-switch-plan`, `agent-subscription-audit`.
- **For businesses:** `agent-ready-business-page` (the facts page that stops assistants quoting wrong hours), `agent-ads-guardrails`, `byo-agent-policy`, `agent-fleet-cost-review`, `agent-store-listing`.
- **Prompt-built apps:** `vibe-app-prd` and `vibe-app-launch-audit`.

## China

Doubao and Yuanbao opened personal assistants in late November 2026 (reported; see the registry). `pm-china-agents` covers setup and the order to grant access, a brief for errands in which verification codes, real-name checks and payment stay with the person, payment limits set in the payment app, a guide for ageing parents with a family code word against voice and face imitation, and a self-check against the rules on human-like AI interaction that works only from the official text you supply. Guide: [docs/zh/agent-apps.md](zh/agent-apps.md).

## README and site

The README has a sharper opening, install near the top, one section for all agent apps and a questions section. New pages: [agents compared](https://mohitagw15856.github.io/pm-claude-skills/agents.html), a landing page per agent, and the card pages.

## Removed

The Vercel deployment: `vercel.json`, the serverless function and the duplicate site. GitHub Pages serves everything. If a Vercel project is still connected, disconnect it in the Vercel dashboard.

## Not included

- No export for Microsoft Agent 365; no documented format was found.
- The human-like interaction self-check contains no provisions and is not legal advice.
- Chinese cards carry English instructions with Chinese output structure, as the `cn-` skills do.

## Upgrade

```bash
npx pm-claude-skills@latest add
```

Full detail: [CHANGELOG.md](../CHANGELOG.md).
