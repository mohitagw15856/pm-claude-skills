---
aliases: ["Agent Access Policy Writer"]
tags: [pm-skills, skill]
skill: agent-access-policy-writer
description: "Draft the policy a business publishes for AI agents that visit its site or API on behalf of customers: what agents may read, what they may do, the checkout and account rules, rate limits, how an agent should identify itself, and where to ask. Use when asked to write our policy for AI agents, what should we tell agents visiting our site, draft an agents page, set rules for automated buyers, or publish agent access terms. Produces a plain-language policy page, a short machine-readable summary, the internal decisions behind each rule, and a review date. Distinct from agent-readiness-audit, which checks whether agents can use your product, and muse-connector-brief, which plans a connector."
---

# Agent Access Policy Writer Skill

Agents acting for real customers are arriving at shops and services that have only ever written rules for people and for crawlers. Blocking them all turns customers away; saying nothing leaves each agent to guess. A short published policy tells an agent, and the person behind it, what is welcome. It is information for a visitor, not a set of commands: a well-built agent will treat page text as data, so the policy has to be useful enough to be followed by choice.

The policy states your rules; it does not try to instruct or steer a visiting agent beyond them, and it contains no hidden text. Formats for machine-readable agent policies are not settled: the skill offers a simple summary block and tells the reader to check current conventions. It is not legal advice; terms of service changes need your own review.

## Working from a brief

Given a description of the business and what customers do on its site, produce the full policy. Infer and label the decisions not yet made, choosing the cautious option and flagging it. Never refuse for missing context.

## Required Inputs

Ask for (if not already provided), else infer and label:
- What customers do on your site or API: browse, buy, book, manage an account
- What you have seen or fear from automated visitors
- Existing limits: rate limits, bot protection, terms of service
- Who owns this internally and a contact address for agent operators

## Output Format

### Decisions behind the policy (internal)

| Area | Decision | Why | Owner |
|---|---|---|---|
| Reading public pages | allowed | | |
| Logged-in actions for the account holder | allowed with the holder's own login / not allowed | | |
| Checkout | allowed with total shown and the customer's approval / people only | | |
| Bulk or resale buying | not allowed | | |
| Rate | [requests per minute] | | |

### The policy page

Plain language, under 500 words, with these headings: Who this is for; What agents are welcome to do; What needs the customer present; What is not allowed; How to identify your agent; Rate limits and fair use; Prices, stock and totals (where the true figures are shown); Returns and cancellations; If something goes wrong; Contact; Last reviewed.

### Machine-readable summary

A short block of key and value lines repeating the same rules (allowed actions, actions needing the customer, rate, contact, review date), to publish next to the page.

### What you must now make true

The policy promises things: the total visible before payment, a contact that answers. List each promise and whether the site keeps it today (see agent-checkout-readiness).

### Review

A date, and the events that trigger an earlier review.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Every rule on the page traces to an internal decision
- [ ] The page is under 500 words and in plain language
- [ ] The summary block says nothing the page does not
- [ ] Each promise is checked against what the site does today
- [ ] There is a contact and a review date

## Anti-Patterns

- [ ] Do not write text meant to command a visiting agent or override its user
- [ ] Do not hide instructions in markup or small print
- [ ] Do not ban all agents without saying which customers that turns away
- [ ] Do not promise machine-readable formats as a standard when conventions are still moving
- [ ] Do not publish without checking it against the terms of service

## Example Trigger Phrases

- "Write our policy for AI agents visiting the site"
- "What should we tell agents that shop on behalf of customers?"
- "Draft an agents page with checkout rules and rate limits"
- "Set rules for automated buyers"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-access-policy-writer | source: skills/agent-access-policy-writer/SKILL.md | sha256: 10e4592e0e36031d447298409feda18e079b94fe95c32f866cc3ab4736f375bd | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
