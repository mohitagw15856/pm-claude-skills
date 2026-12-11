---
aliases: ["Usage Meter Design"]
tags: [pm-skills, skill]
skill: usage-meter-design
description: "Design the usage meter and limits for a consumer AI agent product: what a unit is in words a user understands, the free allowance, what happens at the limit, whether a card is asked for up front, the wording of the meter, and the moments an upgrade is offered. Use when asked to design our usage limits, what should the free tier include, should we take a card on the free plan, or users are angry about hitting limits. Produces a unit definition, a tier table, limit behaviour, meter and warning copy, upgrade moments ranked by fairness, and the metrics to watch. Distinct from usage-based-pricing-model, which prices B2B usage, and agent-era-pricing, which rethinks seats."
---

# Usage Meter Design Skill

An agent product costs its maker a different amount for every task, and the user cannot see why one request used ten times more than another. That gap is where trust goes: a meter in units nobody understands, a limit that lands mid-task, an upgrade prompt at the worst moment. This skill designs the meter as part of the product: a unit you can explain in a sentence, limits that never strand a task half done, and upgrade offers made when the user has just got value.

It gives no market prices and does not state what any named product charges. Numbers in the output are placeholders the reader replaces with their own costs.

## Working from a brief

Given a description of the product and what it costs to run, produce the full design. Infer and label unknown costs as placeholders. Never refuse for missing context.

## Required Inputs

Ask for (if not already provided), else infer and label:
- What the agent does and which tasks are cheap or costly to run
- Who the users are and what a typical week of use looks like
- Current plans and limits, and complaints about them
- Whether you need a card on file for other reasons (purchases, fraud)

## Output Format

### The unit

One sentence a user could repeat, tied to something they see ("one task, however long it takes" or "minutes of agent work"). Why this unit, and the alternatives rejected. If tasks vary tenfold in cost, how the meter shows a costly task before it starts.

### Tiers

| Tier | Allowance | Resets | Price | Card required | For |
|---|---|---|---|---|---|

### Card on the free tier

The decision and its cost: asking for a card filters abuse and enables purchases, and loses sign-ups and trust. If taken, say exactly what will and will not be charged, at the moment of asking.

### At the limit

What happens to a task in progress (it finishes), to scheduled jobs (paused, with a list), and to new requests. Never a silent failure; never a charge the user did not choose.

### Meter and warnings

The meter's label and where it sits; warnings at 50, 80 and 100 per cent with the exact copy; a per-task estimate for heavy tasks.

### Upgrade moments

Ranked from fair to unfair: after a completed task with usage shown; when scheduling a job that will not fit; at the limit with a clear choice. Never mid-task, never as the only way to retrieve work already done.

### Watch

Share of users hitting the limit, upgrades within a day of a warning, refunds and complaints mentioning limits.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] The unit is one sentence a user could repeat
- [ ] A task in progress always finishes
- [ ] Warning copy is written out, not described
- [ ] The card decision states what is charged and when
- [ ] No upgrade moment holds finished work hostage

## Anti-Patterns

- [ ] Do not meter in an internal unit such as tokens without translation
- [ ] Do not let a limit cut a task off half way
- [ ] Do not ask for a card without saying what it is for
- [ ] Do not offer the upgrade as the only route to a result already produced
- [ ] Do not quote competitor prices from memory

## Example Trigger Phrases

- "Design the usage limits for our agent app"
- "How should we word the usage meter and warnings?"
- "Should the free tier ask for a card?"
- "Users are angry about hitting limits; redesign it"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: usage-meter-design | source: skills/usage-meter-design/SKILL.md | sha256: c3748f7351ec85ca90f1b4bad845a54e3193c7a40096c1e6df23ae6a339d8dc6 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
