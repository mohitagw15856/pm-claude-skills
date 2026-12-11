---
aliases: ["Agent Checkout Readiness"]
tags: [pm-skills, skill]
skill: agent-checkout-readiness
description: "Review whether an AI agent buying for a customer can complete a purchase in your shop and report it truthfully: total and fees readable before payment, stock and delivery in text, refund terms findable, no pre-ticked extras, and a confirmation it can quote. Use when asked can AI agents buy from our store, why do agent orders fail at checkout, make our checkout work for Muse, or prepare our shop for agentic commerce. Produces a step-by-step walk of the purchase, a findings table with severity, and a fix list ordered by lost orders. Distinct from agent-readiness-audit, which covers docs, APIs and onboarding; this covers product page to paid order."
---

# Agent Checkout Readiness Skill

Some of your buyers are now software acting for a person. That buyer reads text, not layout; it must tell its user the total before it pays; and it will stop, correctly, when it cannot establish a fact. A shop that hides the delivery fee until the last screen, puts stock status in an image, or pre-ticks an add-on loses the order or gets it with a complaint attached. This review walks the purchase as an agent meets it and lists what blocks an honest sale.

It does not advise on getting round an agent's safeguards. Where a finding is "the agent refused because our page pressured it", the fix is to remove the pressure.

## Working from a brief

Given a shop URL, screenshots, page text or only a description of the flow, produce the full review. Infer and label anything not shown, and mark each finding as observed or assumed. Never refuse for missing context.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The product page and checkout flow (text, screenshots or a description of each step)
- Whether guest checkout exists, and what bot protection is in place
- Returns and cancellation policy, and where it is linked
- Any agent or API route to purchase that already exists

## Output Format

### The purchase, step by step

| Step | What an agent needs here | What it finds | Result |
|---|---|---|---|
| Find the product | name, variant and price in page text | [observed or assumed] | pass / friction / block |
| Choose a variant | options as labelled controls | | |
| See the total | item, delivery, tax and fees before payment details | | |
| Check stock and delivery | availability and a date or range in text | | |
| Read the terms | refund window and who pays returns, one click away | | |
| Pay | a flow without pre-ticked extras or forced account creation | | |
| Confirm | order number, total charged and a cancellation route | | |

### Findings

| # | Finding | Step | Severity | Evidence | Fix |
|---|---|---|---|---|---|
| 1 | [delivery fee appears only after card details] | See the total | high | observed | [show it on the basket page] |

Severity: high stops an honest agent or causes a wrong charge; medium makes it ask its user a question the page could have answered; low is polish.

### Machine-readable basics

Structured product data present and matching the visible price; a stable product URL per variant; plain-text policies; whether a documented API or connector would serve this better than the web flow (see muse-connector-brief).

### Fix list

Ordered by orders lost, each with owner, effort (small, medium, large) and how to verify it. Then the one measure to watch: agent-originated orders completed over started, if you can identify them, and how.

**Assumptions and gaps:** two to four bullets naming what was not observed (or one line saying none).

## Quality Checks

- [ ] Every step of the purchase has a result
- [ ] Each finding is marked observed or assumed
- [ ] The total is checkable before payment details are entered, or that is finding number one
- [ ] No fix works by hiding information from the agent or its user
- [ ] The fix list is ordered by impact, not by ease

## Anti-Patterns

- [ ] Do not recommend wording aimed at instructing a visiting agent; pages inform, they do not command
- [ ] Do not treat bot blocking as a pure win; say which legitimate buyers it stops
- [ ] Do not invent a conversion number; if agent traffic cannot be measured yet, say how to start
- [ ] Do not recommend urgency devices; an honest agent reports them as risk flags

## Example Trigger Phrases

- "Can AI agents actually buy from our store?"
- "Why do agent orders fail at our checkout?"
- "Audit our product page and checkout for buying agents"
- "Prepare our shop for agentic commerce"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-checkout-readiness | source: skills/agent-checkout-readiness/SKILL.md | sha256: 60332b68136c6e7d424c6ba02a9526bdaebd1908f55a91e6c80604dbc158899e | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
