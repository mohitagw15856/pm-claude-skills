---
aliases: ["Agent Ready Business Page"]
tags: [pm-skills, skill]
skill: agent-ready-business-page
description: "Write the facts page a small business publishes so AI agents and assistants give customers the right answers about it: opening hours with exceptions, prices, what is and is not offered, booking and cancellation terms, contact routes, and the date each fact was checked. Use when asked to make our business easy for AI assistants to understand, write a facts page for agents, why does the AI give wrong hours for my shop, or prepare our site for agents. Produces the page in plain sentences, a matching structured block, the list of facts that go stale, and where to keep the same facts consistent. Distinct from agent-readiness-audit, which audits a software product, and aeo-optimizer."
---

# Agent Ready Business Page Skill

When a customer asks an assistant whether your shop is open on Sunday, the assistant answers from whatever it can find: an old listing, a review, last year's holiday notice. Small businesses lose bookings to wrong answers they never see. The fix is dull and effective: one page of plain, dated facts, written as full sentences, that says the same thing as every other place your details appear.

> **Not quite this?** Use `agent-readiness-audit` if your product is software with docs and an API.

No assistant is guaranteed to read or use the page; it raises the odds of a right answer and gives you one source to correct others from. It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given what the business is and its details, produce the full page. Leave a clearly marked blank for any fact you were not given; never fill one in.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The business: what it is, where, and who it serves
- Opening hours, including holidays and seasonal changes
- Services or products with prices, and what you do not offer
- How to book, pay, change and cancel, with any fees
- Contact routes and the response time for each
- Where your details already appear: map listings, directories, social profiles

## Output Format

### The page

Plain sentences, one fact each, no marketing: "Greenway Dental is a dental practice at 12 Mill Road, Leeds. It is open Monday to Friday, 8:30 to 17:30. It is closed on Saturdays, Sundays and public holidays." Sections: who we are; where and when; what we offer and what we do not; prices; booking, changes and cancellation; payment; accessibility; contact; last checked.

Every time-bound fact carries its date: "Prices checked on [date]".

### What we do not do

A short list. Assistants guess when a page is silent: "We do not offer emergency appointments. We do not take walk-ins."

### For an agent acting for a customer

What an automated assistant may do (check availability, request a booking), what needs a person (deposits, changes within 24 hours), and how you confirm.

### Structured block

The same facts as a structured data block of the kind search engines read (business type, address, hours, price range, contact), with every value matching the sentences above. Marked for a developer to validate.

### Facts that go stale

| Fact | Changes when | Who updates it | Next check |
|---|---|---|---|
| Holiday hours | each holiday | [name] | [date] |

### Keep it consistent

The other places the same facts live, with a note of any that currently disagree, since assistants pick up the disagreement.

### How to test it

Three questions to ask two different assistants a few weeks after publishing, and what to do if the answer is still wrong.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Each sentence states one fact and can stand alone
- [ ] Hours include exceptions and closures
- [ ] There is a section on what the business does not do
- [ ] Time-bound facts carry a date
- [ ] The structured block matches the sentences exactly
- [ ] Missing facts are left blank, not invented

## Anti-Patterns

- [ ] Do not write it as marketing copy
- [ ] Do not put hours only in an image
- [ ] Do not leave prices as contact us when they are fixed
- [ ] Do not let the page disagree with the map listing
- [ ] Do not promise that assistants will use it

## Example Trigger Phrases

- "Why does the AI give the wrong hours for my shop?"
- "Write a facts page so assistants describe our business correctly"
- "Make our small business ready for customers who use agents"
- "What should our site say so AI answers are right?"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-ready-business-page | source: skills/agent-ready-business-page/SKILL.md | sha256: 66e7fe42fb09cfa25f16f38b2b05ff7a80a9a2aad60b88c149e204905c55de3c | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
