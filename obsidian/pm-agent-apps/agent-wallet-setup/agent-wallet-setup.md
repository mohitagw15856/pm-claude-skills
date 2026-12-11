---
aliases: ["Agent Wallet Setup"]
tags: [pm-skills, skill]
skill: agent-wallet-setup
description: "Set up the payment method an AI agent may use before it buys anything: which card or token to give it, a cap per purchase and per month, which merchants and categories it covers, when it expires, the alerts to switch on at the bank, and what to do if it is misused. Use when asked to set up a wallet for my agent, which card should my assistant use, limit an agent's card, or make agent payments safe. Produces the wallet plan, the limits table, the bank-side alert list and the lost or misused steps. Distinct from agent-spending-mandate, which writes the rules for what the agent may buy, and from purchase-approval-check, which gates one purchase."
---

# Agent Wallet Setup Skill

Rules about what an agent may buy are words; the card is what enforces them. A limit that lives only in the agent's instructions fails the day the instructions are misread. This skill sets the limits where they cannot be argued with: on the payment method and at the bank.

> **Not quite this?** Use `agent-spending-mandate` to write what the agent may buy; use this to set up what it pays with.

This is general guidance, not financial advice; card features and protections differ by bank and country, so confirm them with your provider. It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given what the agent will buy and what payment options exist, produce the full plan. Where a bank feature is unknown, give the question to ask the bank.

## Required Inputs

Ask for (if not already provided), else infer and label:
- What the agent will buy, and roughly how often and how much
- Payment methods you could give it: a virtual card, a card token, a prepaid balance
- What your bank or card offers: caps, merchant locks, alerts, freezing
- Whether purchases are personal or for a business
- Who else can see or use the account

## Output Format

### Which payment method

One choice with the reason, in this order of preference: a separate virtual or single-merchant card with its own limit; a prepaid balance topped up by hand; a token of your main card with caps. Never the main card with no limit, and never a debit card on your main account if another option exists.

### Limits, set on the payment method

| Limit | Value | Where it is set | Checked how |
|---|---|---|---|
| Per purchase | [amount] | [card settings] | [try a purchase above it] |
| Per month | [amount] | | |
| Merchants or categories | [list] | | |
| Expiry | [date] | | |
| Recurring charges | off, or named | | |

A limit that exists only in the agent's instructions is listed as not enforced.

### Alerts at the bank

Every transaction alert on, sent to you and not to the agent's inbox; a weekly statement check on a named day.

### What still needs a yes

Even inside the limits: first purchase at a new merchant, anything recurring, anything over [amount], gift cards, transfers and cash-like purchases.

### If it is misused or lost

Freeze the card; remove it from the agent; dispute the charge with the provider; check for recurring mandates created; write down what happened and when.

### Review

A date in one month to compare what was spent with what was expected, and to lower limits that were never approached.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] The payment method is separate from the main account where possible
- [ ] Every limit says where it is set and how it was tested
- [ ] Limits held only in instructions are marked not enforced
- [ ] Alerts go to the person, not the agent
- [ ] Recurring charges are off by default
- [ ] There is a freeze step and a review date

## Anti-Patterns

- [ ] Do not give the agent your main card
- [ ] Do not rely on the agent to respect a cap
- [ ] Do not send transaction alerts to an inbox the agent reads
- [ ] Do not allow gift cards or transfers
- [ ] Do not state what a bank's protection covers

## Example Trigger Phrases

- "Set up a wallet for my agent"
- "Which card should my assistant use to buy things?"
- "Limit what my agent's card can spend"
- "Make agent payments safe before I switch them on"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-wallet-setup | source: skills/agent-wallet-setup/SKILL.md | sha256: 7404aee9a1a94e8cd74391869cf49af2b13b98f0a980225673b8fb5055e809a6 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
