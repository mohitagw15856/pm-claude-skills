---
aliases: ["Approval Ux Teardown"]
tags: [pm-skills, skill]
skill: approval-ux-teardown
description: "Analyse how an AI agent product asks its user for approval before acting: when the prompt appears, what it shows, what the default is, how easy it is to say no, and what happens after. Use when asked to tear down this agent's approval flow, review our confirm dialog for agent actions, why do users approve without reading, compare approval prompts across agents, or audit our consent step. Produces a prompt-by-prompt table, a rubber-stamp risk rating, the missing facts per prompt, and a redesigned prompt. Distinct from human-in-the-loop-design, which decides which actions gate, and approval-policy-designer, which sets a user's own rules."
---

# Approval Ux Teardown Skill

An approval prompt is the last control between an agent and the world, and most are designed like cookie banners. They appear at the end of a long task when the user wants it done, show the action without its consequences, and make yes the big button. Then the audit log says the user approved. This teardown looks at each prompt as an interface: timing, context, default, effort to refuse, and what the user can do afterwards.

Observations come from prompts the reader supplies or describes; the skill does not assert how a named product behaves.

## Working from a brief

Given screenshots, transcripts or descriptions of approval prompts, produce the full teardown. Infer and label anything not shown, and mark each row seen or described. Never refuse for missing context.

## Required Inputs

Ask for (if not already provided), else infer and label:
- Each approval prompt: its exact wording, buttons and what triggered it
- What the action does and whether it can be undone
- Any data on approval rates or time to approve
- The product's own approval settings (always ask, ask once, never ask)

## Output Format

### Prompts

| # | Action | When it appears | Shows | Missing | Default | Effort to refuse | After approval |
|---|---|---|---|---|---|---|---|
| 1 | [send email] | [end of task] | [recipient, subject] | [attachments, sending account] | [approve highlighted] | [one tap / must type] | [undo for 10 s / none] |

### Rubber-stamp risk

Low, medium or high per prompt, from five signs: appears after long effort; many prompts in a row; consequences not shown; yes is the default; "do not ask again" offered at the first prompt.

### What each prompt must show

For this action type, the facts that change the decision (for a payment: merchant, total, renewal; for a send: every recipient and the account; for a deletion: what and whether it can be restored).

### Redesign

The worst prompt rewritten: wording, order of facts, button labels as verbs ("Send to 3 people"), default, and the undo.

### Measure

Two numbers to watch: time from prompt to approval, and the share of approvals later reversed or regretted.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Every prompt has timing, content, default and refusal effort
- [ ] Missing facts are specific to the action type
- [ ] The risk rating cites the signs it matched
- [ ] The redesign uses verb labels and no pre-selected yes
- [ ] Rows are marked seen or described

## Anti-Patterns

- [ ] Do not count the existence of a prompt as oversight
- [ ] Do not recommend more prompts as the fix for rubber-stamping
- [ ] Do not accept an approve-all setting offered before the user has seen one action
- [ ] Do not judge a prompt without knowing whether the action can be undone
- [ ] Do not assert how a named product behaves from memory

## Example Trigger Phrases

- "Tear down this agent's approval flow"
- "Why do our users approve without reading?"
- "Review the confirm dialog for our agent's actions"
- "Compare these approval prompts and redesign the worst"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: approval-ux-teardown | source: skills/approval-ux-teardown/SKILL.md | sha256: f6c3439d03a3632eb090392767d1307bb5218810a5e959b5a89d1e1f49b8f011 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
