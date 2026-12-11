---
aliases: ["Agent Usage Budgeter"]
tags: [pm-skills, skill]
skill: agent-usage-budgeter
description: "Rank the recurring jobs you have given an AI agent by how much of your plan each one uses and what it gives back, then say what to cut, slow down or merge first. Use when asked why do I keep hitting my agent's usage limit, which scheduled tasks should I cut, budget my agent usage, or make my free tier last the month. Produces a job table with runs per month and a cost class, a value score, a cut list in order, and a monthly budget with headroom. Distinct from agent-scheduled-task-spec, which designs one task, and llm-cost-latency-budget, which budgets tokens for a product you build."
---

# Agent Usage Budgeter Skill

Usage limits are hit by habits, not by one big request: a price check every morning, a digest nobody reads, three watches for trips already taken. The fix is a list. This skill puts every recurring job in one table, estimates what each draws relative to the others, sets that against what it has given you lately, and orders the cuts. It works in relative units because plans meter differently and change.

It does not state any product's limits or prices. Where the real figure matters, it tells the reader where to find their own usage page.

## Working from a brief

Given any list of recurring jobs, even from memory, produce the full budget. Infer run frequency and weight where not given and label them. Never refuse for missing context.

## Required Inputs

Ask for (if not already provided), else infer and label:
- Every recurring or scheduled job the agent runs, with how often
- For each: what it reads (pages, inbox, files) and roughly how long it works
- When each last told you something you acted on
- Your plan and how you usually hit the limit (mid-month, end of month)

## Output Format

### Jobs

| Job | Runs a month | Weight per run | Monthly draw (runs x weight) | Last useful result | Value | Verdict |
|---|---|---|---|---|---|---|
| [daily price watch] | 30 | light / medium / heavy (1 / 3 / 9) | [n] | [date or never] | high / some / none | keep / slow / merge / cut |

Weight: light reads one source; medium reads several or browses; heavy works for minutes, uses a browser session or produces a document.

### Cut list, in order

1. Jobs with no useful result in 30 days: cut.
2. Jobs past their purpose (the trip is over, the item is bought): cut.
3. Daily jobs acted on weekly or less: slow to match.
4. Jobs reading the same sources: merge.

Each with the draw it frees.

### Budget

Total draw before and after, as a share of where you usually hit the limit, and the headroom left for unplanned requests (aim for a third).

### Keep it that way

Every job gets an end date (see agent-scheduled-task-spec), and this table is redone when a new job is added.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Every job has a draw, a value and a verdict
- [ ] The cut list is ordered and states what each cut frees
- [ ] Weights are relative and explained
- [ ] The budget leaves stated headroom
- [ ] No plan limit or price is asserted

## Anti-Patterns

- [ ] Do not recommend upgrading the plan before cutting dead jobs
- [ ] Do not treat all jobs as costing the same
- [ ] Do not keep a job because it might be useful one day
- [ ] Do not quote a product's limits from memory

## Example Trigger Phrases

- "Why do I keep hitting my agent's usage limit?"
- "Which of my scheduled tasks should I cut first?"
- "Make my free tier last the month"
- "Budget my agent's recurring jobs"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-usage-budgeter | source: skills/agent-usage-budgeter/SKILL.md | sha256: d0838542962695bb41a1af7140514de304d42674f6ecc6555949411de9ce384e | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
