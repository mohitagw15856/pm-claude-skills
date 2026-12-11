---
aliases: ["Vibe App Prd"]
tags: [pm-skills, skill]
skill: vibe-app-prd
description: "Write the brief you give a prompt-to-app builder, such as a tool that turns a description into a working web app, so the first prompt carries what the app is for, who uses it, the data it holds, the three screens that matter, and what it must not do. Use when asked to write a prompt for an app builder, spec my app for a vibe coding tool, turn this idea into a first prompt, or stop my generated app drifting. Produces the one-paragraph purpose, the data model in plain words, screens and flows, non-goals, acceptance checks and the prompt sequence. Distinct from prd-template, which is a full requirements document for a team."
---

# Vibe App Prd Skill

A prompt-to-app builder will build whatever the first prompt implies, including the parts nobody decided. The usual result is an impressive first screen on top of a data model that has to be thrown away. A page of decisions before the first prompt is cheaper than twenty correcting prompts after it.

> **Not quite this?** Use `prd-template` when a team will build the product and needs a full requirements document.

It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given the idea in a few sentences, produce the complete brief and the prompts in order. Make the smallest reasonable choice where the idea is silent and label it as a choice to confirm.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The idea, and the one job a user does with it
- Who uses it and whether they sign in
- What data it keeps, and whether any of it is personal or paid for
- Which builder you plan to use, if known
- What it must not do in the first version

## Output Format

### Purpose

One paragraph: who it is for, the one job, and what success looks like after one use.

### Data, in plain words

| Thing | Fields | Who can see it | Who can change it | Personal data? |
|---|---|---|---|---|
| [Booking] | [date, name, note] | [owner only] | [owner only] | [yes: name] |

### Screens and flows

At most three screens for the first version, each with what the user sees, the one main action, and the empty, loading and error states.

### Non-goals

What the first version does not do, written so the builder does not add it: no payments, no admin area, no social sign-in, and so on.

### Rules the builder must keep

Sign-in before any personal data; every list filtered to the signed-in user; no keys or secrets in the page; inputs checked on the server; one place where prices or limits live.

### Acceptance checks

Five to eight checks a person can do by hand: "sign in as A, create a booking, sign in as B, B cannot see it".

### Prompt sequence

1. Data and rules only, no screens.
2. One screen at a time.
3. The acceptance checks, asking the builder to show how each passes.

Each prompt ends with "change nothing else".

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] The purpose names one job, not a list of features
- [ ] Every data item says who can see and change it
- [ ] The first version has three screens or fewer
- [ ] Non-goals are written as instructions to the builder
- [ ] Acceptance checks include one that tests another user's access
- [ ] The first prompt builds data and rules before screens

## Anti-Patterns

- [ ] Do not start with the look of the home page
- [ ] Do not ask for sign-in, payments and an admin area in one prompt
- [ ] Do not leave who can see what for later
- [ ] Do not accept a demo with made-up data as a working app
- [ ] Do not paste a secret key into a prompt

## Example Trigger Phrases

- "Write the first prompt for my app idea"
- "Spec this for a prompt-to-app builder"
- "My generated app keeps drifting; give me a brief"
- "Turn this idea into a build plan for a vibe coding tool"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: vibe-app-prd | source: skills/vibe-app-prd/SKILL.md | sha256: 7a6be5729521461254363d88580b8f92e5d581c74392a898c482f5cfb6bca598 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
