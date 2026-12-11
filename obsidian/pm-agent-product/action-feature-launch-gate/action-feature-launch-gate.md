---
aliases: ["Action Feature Launch Gate"]
tags: [pm-skills, skill]
skill: action-feature-launch-gate
description: "The pre-ship gate for any feature where software takes a real-world action for a user: sends, pays, books, deletes, posts or calls. A checklist of evidence, not intentions, covering approval, limits, undo, logging, abuse, and a tested rollback. Use when asked are we ready to ship this agent feature, launch checklist for a feature that takes actions, go or no-go for auto-send, or what must be true before the agent can act. Produces a gate table with pass, fail or waived per item and the evidence, the blockers, a staged rollout with stop conditions, and the rollback steps. Distinct from product-launch-checklist and launch-readiness, which cover any launch."
---

# Action Feature Launch Gate Skill

A feature that drafts can be wrong quietly. A feature that acts is wrong in someone's bank account, inbox or calendar. The launch bar is different: every action needs a limit, a way back, a record, and a switch, and each of those needs to have been tested, not planned. This gate asks for the evidence item by item and returns go, go with conditions, or no-go.

It is an engineering and product gate, not a legal or compliance sign-off; regulated actions (payments, health, legal filings) need those reviews as well, and the gate lists them as items.

## Working from a brief

Given a description of the feature and its state, produce the full gate. Anything without evidence is a fail, not an assumed pass. Infer and label; never refuse for missing context.

## Required Inputs

Ask for (if not already provided), else infer and label:
- What the feature does: each action it can take and on what trigger
- What exists today: approvals, limits, undo, logs, flags
- Test results, including any dry runs or internal use
- The rollout plan and who is on call

## Output Format

### Actions in scope

| Action | Reversible? | Worst credible outcome | Who is affected besides the user |
|---|---|---|---|

### Gate

| # | Item | Pass / fail / waived | Evidence |
|---|---|---|---|
| 1 | User approval shows the facts that change the decision, per action type | | |
| 2 | Limits: per action, per day, per user, enforced server side | | |
| 3 | Undo or compensating action exists and was exercised | | |
| 4 | Irreversible actions have a delay or a second confirmation | | |
| 5 | Every action is logged with who approved and what was shown | | |
| 6 | The user gets a receipt with how to undo | | |
| 7 | Injected instructions in content cannot trigger an action (tested with planted cases) | | |
| 8 | Duplicate and retry safety: the same action cannot fire twice | | |
| 9 | Kill switch: off for all users in minutes, tested | | |
| 10 | Support can see what happened and reverse it | | |
| 11 | Third parties affected (recipients, merchants) have a contact route | | |
| 12 | Legal, privacy and, where relevant, payments review done | | |

A waiver names who accepted the risk and until when.

### Verdict

Go, go with conditions, or no-go, with the blockers in order.

### Staged rollout

Stages by share of users or by action value, each with the number that stops it (for example any unapproved action, or reversal rate above a stated level).

### Rollback

Numbered steps, who can run them, how long they take, and what happens to actions already in flight.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Every gate item has evidence or is a fail
- [ ] Each waiver has a name and an end date
- [ ] The kill switch and the undo were tested, with dates
- [ ] Each rollout stage has a stop number
- [ ] Rollback covers actions in flight

## Anti-Patterns

- [ ] Do not pass an item on a plan to build it
- [ ] Do not ship irreversible actions in the first stage
- [ ] Do not rely on the model to refuse injected instructions without a test
- [ ] Do not treat the approval prompt as the only control
- [ ] Do not launch without someone who can run the rollback

## Example Trigger Phrases

- "Are we ready to ship this agent feature?"
- "Go or no-go for letting the agent send on its own"
- "Launch checklist for a feature that takes real-world actions"
- "Review our rollout plan for agent payments"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: action-feature-launch-gate | source: skills/action-feature-launch-gate/SKILL.md | sha256: d6a3776c39cebba7d4cee30b232710a3d36e69a2e84fe4983d13e0ddc9f38c8a | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
