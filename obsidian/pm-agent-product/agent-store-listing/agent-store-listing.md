---
aliases: ["Agent Store Listing"]
tags: [pm-skills, skill]
skill: agent-store-listing
description: "Write the listing for an AI agent, connector or skill in an agent directory or app store: the one-line promise, what it does and does not do, every permission it asks for with the reason, what it costs, screenshots to take and the review notes. Use when asked to write a store listing for our agent, list our connector in a directory, describe permissions honestly, or prepare an agent marketplace submission. Produces the listing copy at three lengths, the permission table, the data and action disclosure, the screenshot list and the reviewer notes. Distinct from muse-connector-brief, a submission to one programme, and marketplace-listing-optimizer, for products sold to people."
---

# Agent Store Listing Skill

A listing for an agent has a job a normal app listing does not: it must say what the agent will do on the user's behalf and what it will touch. Directories differ and some are still only reported, so this skill writes the parts every one of them needs, and marks the fields to adapt when a store's own form is in front of you.

> **Not quite this?** Use `muse-connector-brief` for a connector submission to Meta's programme.

No store's review rules are asserted here; read the directory's current form and guidelines and adapt the fields. It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given what the agent or connector does, produce the full listing. Write only what the product does today, and list anything you were not told as a question for the team.

## Required Inputs

Ask for (if not already provided), else infer and label:
- What the agent, connector or skill does, in one sentence
- Every permission or scope it requests, and what each is used for
- Which actions it can take and which need the user's approval
- What data it stores, for how long, and who can see it
- Price, limits, and the support contact
- The directory you are submitting to, if known

## Output Format

### One line

Up to 80 characters: the outcome for the user, no adjectives.

### Short and full description

50 words, then 150: what it does, for whom, one concrete example, and one line on what it does not do.

### Permissions

| Permission or scope | Why it is needed | What it is never used for | Can the user decline it? |
|---|---|---|---|
| [read calendar] | [to find free time] | [never shared, never used for ads] | [yes: scheduling is then manual] |

A permission with no reason is removed from the product or the listing is not ready.

### What it does on your behalf

Reads, drafts and acts, in three lists. Every action says whether it asks first, and what the approval shows.

### Data

What is stored, where, for how long, how to delete it, and whether a person at the company can see it.

### Price and limits

What is free, what is paid, the unit, and what happens at the limit.

### Screenshots to take

Five frames: the outcome, the approval prompt, the permission screen, the receipt after an action, and the settings where access is removed.

### Reviewer notes

A test account, the steps to see each action, and known limits stated plainly.

### Fields to adapt

The parts that depend on the store's own form.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] The one line states an outcome, not a category
- [ ] Every permission has a reason and a never-used-for
- [ ] Actions say whether they ask first
- [ ] Data retention and deletion are stated
- [ ] A screenshot shows the approval prompt
- [ ] Nothing claims a store's rules

## Anti-Patterns

- [ ] Do not describe the agent as able to do anything
- [ ] Do not list a permission as needed for the best experience
- [ ] Do not hide that a person may review conversations
- [ ] Do not show only the happy path in screenshots
- [ ] Do not promise approvals the product does not ask for

## Example Trigger Phrases

- "Write a store listing for our agent"
- "List our connector in an agent directory"
- "Describe our agent's permissions honestly"
- "Prepare our agent marketplace submission"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-store-listing | source: skills/agent-store-listing/SKILL.md | sha256: 6f6081f9a96ec9e9e712de5372a1f3b6aec04aa207d0ecc7295335d27d0ef621 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
