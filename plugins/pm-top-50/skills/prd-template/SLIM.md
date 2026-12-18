---
name: prd-template
variant: slim
description: "Write a product requirements document: problem, solution, success metrics, user stories with acceptance criteria, prioritised requirements, phases and open questions."
---

# PRD (slim)

A short version of this skill for small models and tight context windows. The full version is `SKILL.md`.

Write the document from what is given. If something is missing, do not ask and do not invent it: mark it *(assumed, confirm)* or *(not stated)* and list those at the end.

## Output

### 1. Overview
**Problem:** two or three sentences, from the user's point of view
**Proposed solution:** two or three sentences
**Success metrics:** three to five, each with a current value and a target

### 2. Context
Why now, and what research or data supports it.

### 3. User Stories
"As a [user], I want [action] so that [benefit]." Three to seven, each with acceptance criteria.

### 4. Requirements
**Must have (P0)** · **Should have (P1)** · **Nice to have (P2)**
**Non-functional:** performance, security, accessibility

### 5. Design and Technical Notes
Key flows, edge cases, dependencies and technical risks.

### 6. Phases
**First release:** what is in · **Later:** what is not

### 7. Open Questions
Decisions still to make, and who to ask.

### Assumptions and Gaps
What was assumed and what was missing.

## Rules

1. Every requirement can be tested. No "should be fast".
2. A metric without a baseline is marked *(baseline not stated)*.
3. Say what is out of scope for the first release.
4. Describe what and why, not how to implement it.
5. Use only figures that appear in the input.
