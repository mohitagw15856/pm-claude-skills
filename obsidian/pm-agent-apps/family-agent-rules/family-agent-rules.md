---
aliases: ["Family Agent Rules"]
tags: [pm-skills, skill]
skill: family-agent-rules
description: "Set the rules for a child's or teenager's use of an AI agent that can act, not only chat: what it may do for them by age, what it may never do (buy, share location, message strangers, give advice on health without an adult), what a parent can see, and how the rules loosen with trust. Use when asked to set rules for my child's AI assistant, should my teenager have an agent, write a family agreement for AI agents, or what should a kid's agent be allowed to do. Produces the by-age permission table, the never list, the visibility agreement, the conversation guide and a signed one-page agreement. Distinct from kids-online-safety-plan, which covers devices and the internet in general."
---

# Family Agent Rules Skill

An agent that can message, book and buy changes what giving a child an assistant means. The question is no longer only what it might say to them; it is what it might do for them, and what they might ask it to do for a friend. Rules a child helped write, with reasons, hold better than settings they find their way round.

> **Not quite this?** Use `kids-online-safety-plan` for devices, apps and the internet in general.

This is general guidance, not professional advice; follow the product's own age rules and the law where you live, and speak to a professional if you are worried about a child's safety. It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given the child's age and what the family wants the agent for, produce the whole set. Default to the more protective option and mark what to revisit as the child gets older.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The child's age, and what they want an agent for
- Which agent, and whether it is the child's own account or a parent's
- What it could reach: messages, calendar, school accounts, payment, location
- What the parent wants to be able to see, and what the child wants kept private
- Existing family rules about phones and money

## Output Format

### By age

| The agent may | Under 13 | 13 to 15 | 16 to 17 |
|---|---|---|---|
| Help with schoolwork by explaining, not doing | with an adult | yes | yes |
| Manage their calendar and reminders | parent sets up | yes | yes |
| Send messages for them | no | to family only, shown first | shown first |
| Buy anything | no | no | within a set amount, parent approves |
| Share location | no | to parents only | to parents only |

Adjust the bands to the child, and to the age rules of the product, which come first.

### Never, at any age

Message people they have not met; share photos, address, school or location with anyone outside the family; buy, subscribe or enter card details alone; act on health, diet or medication without an adult; do schoolwork to hand in as their own; keep a secret from parents because the agent or anyone else asked.

### What parents can see

What is visible (actions taken, purchases, who was messaged) and what is private (the wording of ordinary conversations), agreed and written down, so checking is not a surprise.

### The conversation

Five things to talk through: an agent can be wrong and sound sure; text in a message can be a trick; "ask first" applies to the agent as well as to them; what to do if something feels off; that telling a parent never leads to losing the device.

### How the rules loosen

What the child does to earn the next step, and the date you look again.

### Family agreement

One page, in the child's words where possible, signed by everyone.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] The product's own age rules are put first
- [ ] Buying, location and messaging strangers are covered explicitly
- [ ] What parents can see is agreed in advance
- [ ] The child has a route to tell an adult without penalty
- [ ] The rules state how they loosen

## Anti-Patterns

- [ ] Do not hand over an agent with a card attached
- [ ] Do not monitor secretly
- [ ] Do not write the rules without the child
- [ ] Do not treat a chat assistant and an acting agent as the same risk
- [ ] Do not state what the law or a product's terms allow

## Example Trigger Phrases

- "Set rules for my child's AI assistant"
- "Should my teenager have an agent that can act?"
- "Write a family agreement for AI agents"
- "What should a kid's agent be allowed to do?"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: family-agent-rules | source: skills/family-agent-rules/SKILL.md | sha256: 68c77d11508f8bface27a1275a989e471d44258db71e91ded0bd05d76aa69d39 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
