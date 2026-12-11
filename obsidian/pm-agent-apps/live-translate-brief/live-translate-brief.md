---
aliases: ["Live Translate Brief"]
tags: [pm-skills, skill]
skill: live-translate-brief
description: "Prepare a call or meeting that will run through live AI translation: the names, numbers and terms that must come through exactly, what must be confirmed by repeating back, what should not be left to a machine at all, how to speak so it translates well, and the written follow-up. Use when asked to prepare for a translated call, brief a live interpreter AI, make a glossary for a meeting in two languages, or avoid mistakes in a translated negotiation. Produces the glossary, the confirm-back list, the speaking rules, the not-by-machine list and the follow-up template. Distinct from professional-translator, which translates a written text."
---

# Live Translate Brief Skill

Live translation is now good enough to hold a conversation and still wrong in the places that cost money: numbers, dates, names, negations and anything said politely to mean no. It also fails quietly; both sides hear fluent speech. Preparation is a short list of what must be exact and a habit of confirming it.

> **Not quite this?** Use `professional-translator` to translate a document, email or other written text.

For contracts, medical conversations, legal proceedings and anything where a mistranslation could cause harm, use a qualified human interpreter; this brief is for ordinary business and personal calls. It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given the meeting, the languages and the topics, produce the full brief. Draft the glossary from what you are told and mark every term you are unsure of for a speaker of the language to confirm.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The two languages, and who speaks which
- The purpose of the call and the decisions it should reach
- Names, companies, products, prices, dates and quantities that will come up
- Terms of art in your field
- Whether it is recorded and who gets the notes

## Output Format

### Glossary

| Term | Say it as | In the other language | Confirmed by a speaker? | Note |
|---|---|---|---|---|
| [product name] | [do not translate] | [same] | [yes / to confirm] | |
| [net 30] | [payment within thirty days of the invoice date] | [term] | | |

Names and product names are not translated. Abbreviations are spoken in full.

### Must be exact

Numbers, prices with currency, dates with the month named, quantities with units, and every yes or no on a decision.

### Confirm back

For each item on the exact list, the sentence to use: "To confirm: forty-two thousand euros, delivered by the tenth of March. Is that right?" and the same in writing in the chat.

### Speaking rules

Short sentences; one idea each; pause after each; no idioms, sport or jokes; say "not" clearly and avoid double negatives; say who you mean, not "they"; give numbers digit by digit when they matter.

### Not by machine

What to leave out of the live call or do in writing: contract wording, apologies with legal weight, medical or safety instructions, and anything that must be interpreted by a qualified person.

### If it goes wrong

Signs of a mistranslation (a reply that does not fit, sudden agreement, silence) and what to do: stop, restate in simpler words, write it in the chat.

### Follow-up

A written summary in both languages of every decision, number and date, sent the same day, with "reply to confirm or correct".

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Names and product names are marked do not translate
- [ ] Every number that matters has a confirm-back sentence
- [ ] Glossary terms not confirmed by a speaker are marked
- [ ] The not-by-machine list is filled in
- [ ] A written follow-up in both languages is planned

## Anti-Patterns

- [ ] Do not trust fluent output as correct output
- [ ] Do not say numbers once
- [ ] Do not use idioms or humour
- [ ] Do not agree terms on the call without a written confirmation
- [ ] Do not use machine translation where a qualified interpreter is needed

## Example Trigger Phrases

- "Prepare me for a call with live translation"
- "Make a glossary for a meeting in two languages"
- "How do I avoid mistakes in a translated negotiation?"
- "Brief for a supplier call through an AI interpreter"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: live-translate-brief | source: skills/live-translate-brief/SKILL.md | sha256: f61a5122e76d0317246cdd96049c131597e2dbb9eeb2a1838f0ff83a6afc52bf | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
