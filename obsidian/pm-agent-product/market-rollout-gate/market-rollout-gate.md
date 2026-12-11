---
aliases: ["Market Rollout Gate"]
tags: [pm-skills, skill]
skill: market-rollout-gate
description: "A per-country readiness check before expanding an AI agent product to a new market: regulation and who must be asked, partners, language, payments, support, and what to switch off at launch. Use when asked are we ready to launch in Japan, country readiness check for our agent, what do we need before expanding to the EU, or which features should we hold back in a new market. Produces a readiness table with pass, gap or unknown per area, a feature-by-feature on or off list for that country, the questions for local counsel, and a go, limited launch or wait verdict. Distinct from go-to-market, which plans demand, and chuhai-market-entry, which is for Chinese companies going abroad."
---

# Market Rollout Gate Skill

Agent products roll out country by country because an agent that acts depends on things that differ everywhere: what the law says about automated decisions and calls, which local services it can connect to, how people pay, and whether it speaks the language well enough to be trusted with a booking. A gate per country makes the gaps visible and often leads to a limited launch: reading features first, acting features when the partners and reviews are in.

It does not state the law of any country. It lists the questions to put to local counsel and regulators and marks every regulatory row unknown until someone qualified has answered.

## Working from a brief

Given the product and the target country, produce the full gate. Unknowns stay unknown; never fill a regulatory or partner row from general knowledge. Infer and label the rest. Never refuse for missing context.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The product and each feature that acts (send, pay, book, call)
- The target country and why now
- What you have there today: users, partners, entity, language support
- Who can answer legal, tax and payments questions for that country

## Output Format

### Readiness

| Area | Question | Status | Evidence or owner |
|---|---|---|---|
| Regulation | automated actions, AI disclosure, data location, calls and messages, consumer rights | pass / gap / unknown | |
| Partners | which connectors and local services work there; which top local apps are missing | | |
| Language | quality in the local language for the tasks that act; tone and formality; names and addresses | | |
| Payments and tax | local payment methods, currency, invoices, tax on subscriptions | | |
| Support | hours, language, how a wrong action gets reversed locally | | |
| Safety | local scam patterns, emergency and crisis handling | | |

### Feature list for this country

| Feature | At launch | Condition to switch on |
|---|---|---|
| [read and summarise] | on | |
| [purchases] | off | [payments partner live; consumer law review done] |

### Questions for local counsel

Specific, answerable questions, each tied to a feature.

### Verdict

Go, limited launch (with the feature list above), or wait, with the three things that would change it.

### After launch

The numbers to watch in the first 30 days and the date this table is re-verified.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Every regulatory row is unknown unless a named person answered it
- [ ] Each acting feature is on or off with a condition
- [ ] Language is judged on the tasks that act, not on chat
- [ ] Local reversal of a wrong action is covered
- [ ] The verdict names what would change it

## Anti-Patterns

- [ ] Do not state what a country's law permits
- [ ] Do not assume a neighbouring market's answers carry over
- [ ] Do not launch acting features because reading features tested well
- [ ] Do not treat translation of the interface as language readiness
- [ ] Do not leave support as an email address in another time zone

## Example Trigger Phrases

- "Are we ready to launch our agent in Japan?"
- "Country readiness check before we expand to the EU"
- "Which features should we hold back in a new market?"
- "Plan a staged country rollout for our agent product"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: market-rollout-gate | source: skills/market-rollout-gate/SKILL.md | sha256: 4357291a5ff66d4a3d39b54092af2a801f592e68ad8ca35d19ec7cd033687c27 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
