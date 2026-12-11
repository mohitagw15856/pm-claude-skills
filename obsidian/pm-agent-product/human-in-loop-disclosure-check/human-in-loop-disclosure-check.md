---
aliases: ["Human In Loop Disclosure Check"]
tags: [pm-skills, skill]
skill: human-in-loop-disclosure-check
description: "Check whether users are told when a person, not the AI, reads, reviews or completes part of their task: human reviewers, contractors finishing what the agent could not, support staff reading transcripts, people labelling data. Use when asked do we tell users humans see their data, check our human-in-the-loop disclosure, is it clear when a person takes over, review our AI feature for hidden human work, or audit what our agent product says about human review. Produces a map of every human touchpoint, what the user is told at each, the gaps, and the wording to add. Distinct from ai-disclosure-policy, which covers labelling AI output, and human-in-the-loop-design, which designs approvals."
---

# Human In Loop Disclosure Check Skill

Products described as automated often are not, entirely. A person reviews flagged cases, finishes a booking the agent could not, reads chats to improve the model, or makes the phone call. Users share differently with a machine than with a stranger, so the surprise matters when it comes out. This check finds every point where a human touches a user's task or data and compares it with what the user was told, where, and before or after the fact.

This is a product and trust review, not legal advice. Disclosure duties vary by country and sector; the skill flags where a legal review is needed and does not state the law.

## Working from a brief

Given a description of the product and its operations, produce the full check. Infer likely human touchpoints from the product type and label them as to confirm. Never refuse for missing context.

## Required Inputs

Ask for (if not already provided), else infer and label:
- What the product does and what users are told about how it works
- Every place a person can see or act on user tasks or data: review, escalation, completion, support, training, quality checks
- Who those people are: staff, contractors, a vendor, and where
- The current wording in the interface, onboarding, privacy notice and marketing

## Output Format

### Human touchpoints

| # | Where a person is involved | Who | What they see or do | When the user is told | Where it says so | Gap |
|---|---|---|---|---|---|---|
| 1 | [agent hands off a failed booking] | [contractor] | [full request, name, phone] | [not told] | [privacy notice only] | high |

### Gaps, ranked

High: a person acts for or contacts the user, or sees sensitive content, and the user is not told at the time. Medium: told only in a policy document. Low: told in the interface but vaguely.

### What marketing says against what happens

Any claim (fully automated, private, no humans) that a row above contradicts.

### Wording to add

For each gap: the sentence, where it goes, and when it shows. Written plainly: "A member of our team may complete this for you. They will see [what]."

### Choices to offer

Whether users can opt out of human review for improvement, and what they lose if they do.

### For legal review

The rows that need a lawyer's eye and why.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Every human touchpoint has who, what they see and when the user is told
- [ ] Timing is separated from location: told in the moment or only in a policy
- [ ] Marketing claims are checked against the map
- [ ] Each gap has wording and a placement
- [ ] Legal questions are flagged, not answered

## Anti-Patterns

- [ ] Do not treat a line in the privacy notice as telling the user
- [ ] Do not leave out vendors and contractors because they are not staff
- [ ] Do not describe human work as AI assistance
- [ ] Do not recommend hiding the human step to keep the product feeling automated
- [ ] Do not state what the law requires

## Example Trigger Phrases

- "Do we tell users when a human sees their data?"
- "Check our agent product for hidden human work"
- "Is it clear to users when a person takes over the task?"
- "Audit our human review disclosure"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: human-in-loop-disclosure-check | source: skills/human-in-loop-disclosure-check/SKILL.md | sha256: 3930f4e66757c2c991bff4599844ed829152f0bdb02421831536246f00e5d37f | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
