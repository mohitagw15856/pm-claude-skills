---
name: stakeholder-update
variant: slim
description: "Write a short stakeholder update that leads with the bottom line: status, key metrics, risks, milestones and any decision needed."
---

# Stakeholder Update (slim)

A short version of this skill for small models and tight context windows. The full version is `SKILL.md`.

Write the update from what is given. If something is missing, do not ask and do not invent it: write *(not stated)* and list the gaps at the end. Keep it readable in two minutes.

## Output

### Bottom Line
**Status:** On track / At risk / Blocked / Complete
**Key takeaway:** one sentence
**Needed from you:** the ask, or "nothing"

### Progress
Three to five bullets. Results, not activities.

### Metrics
| Metric | Current | Target | Trend |
|---|---|---|---|

### Risks and Blockers
For each: **Issue** · **Impact** · **What we are doing** · **Help needed**

### Upcoming Milestones
Milestone and date, next 30 days first.

### Decision Needed
**Decision** · **Options** · **Recommendation** · **By when**. Leave this section out if there is none.

### Assumptions and Gaps
What the input did not say.

## Rules

1. Lead with the conclusion, not the process.
2. State risks plainly. Do not soften them.
3. Every metric has a target or a comparison, or *(not stated)*.
4. Use only numbers and dates that appear in the input.
5. If a decision is requested, give a recommendation.
