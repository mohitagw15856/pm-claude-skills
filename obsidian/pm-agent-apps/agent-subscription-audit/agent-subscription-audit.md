---
aliases: ["Agent Subscription Audit"]
tags: [pm-skills, skill]
skill: agent-subscription-audit
description: "Audit the AI assistant and agent plans you pay for: list each with its price and what you used it for in the last month, find where two plans do the same job, and decide what to keep, downgrade or cancel. Use when asked which AI subscriptions should I keep, am I paying for too many assistants, audit my AI plans, or which agent plan can I cancel. Produces the plan table with cost per use, the overlap map, a keep, downgrade or cancel verdict for each and the cancel-safely steps. Distinct from subscription-audit, which covers every recurring payment, and from agent-usage-budgeter, which ranks the jobs inside one plan."
---

# Agent Subscription Audit Skill

People now pay for three or four AI plans, each bought for one feature. Most of what they do could be done by any of them. The cost is rarely looked at because each plan is small, and cancelling feels risky because an agent may be holding tasks or memory.

> **Not quite this?** Use `subscription-audit` for all recurring payments, not only AI plans.

Prices and plan contents change often; use the figures on your own statements and plan pages, not remembered ones. It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given the plans and a rough account of use, produce the audit. Where use is unknown, give a one-week tally to keep before deciding.

## Required Inputs

Ask for (if not already provided), else infer and label:
- Each AI plan you pay for, with the price from your statement
- What you used each one for in the last month
- Anything only one of them can do for you
- Tasks, memory or connected accounts held in each
- Whether any is paid by an employer

## Output Format

### Plans

| Plan | Price a month | A year | Used for | Times used last month | Cost per use | Only it can do |
|---|---|---|---|---|---|---|

### Overlap

| Job | Plans that can do it | The one you use | Could another do it well enough? |
|---|---|---|---|

### Verdicts

| Plan | Verdict | Reason | Saving a year |
|---|---|---|---|
| | keep / downgrade / cancel / test for a week | | |

"Test for a week" means: do that plan's jobs on another plan for seven days and note what was worse.

### Cancel safely

For each plan to cancel: move or drop scheduled tasks; export what you want; remove payment methods and connected accounts; note the renewal date; cancel; check the next statement.

### Total

What you pay now, what you would pay after, and the one capability you would lose, if any.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Prices come from statements or plan pages, with the date
- [ ] Every plan has a use count or a one-week tally to get one
- [ ] Each verdict has a reason tied to use
- [ ] Plans holding tasks or connections get a safe cancel sequence
- [ ] The total names what would be lost

## Anti-Patterns

- [ ] Do not quote a plan's price from memory
- [ ] Do not keep a plan for a feature used once
- [ ] Do not cancel a plan that still runs scheduled tasks
- [ ] Do not count an employer-paid plan as a saving
- [ ] Do not recommend a replacement without a week's test

## Example Trigger Phrases

- "Which AI subscriptions should I keep?"
- "Am I paying for too many assistants?"
- "Audit my AI plans and find the overlap"
- "Which agent plan can I cancel safely?"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-subscription-audit | source: skills/agent-subscription-audit/SKILL.md | sha256: 3e26fbf809da30cb73a5f7875295fc3ed4ec8a0cd930cc29b5256cba02da31a4 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
