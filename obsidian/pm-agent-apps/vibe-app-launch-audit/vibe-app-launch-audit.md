---
aliases: ["Vibe App Launch Audit"]
tags: [pm-skills, skill]
skill: vibe-app-launch-audit
description: "Audit an app built with a prompt-to-app tool before you share the link: who can read whose data, whether secret keys are in the page, sign-in and password reset, what an anonymous visitor can do, cost limits on paid services, and backups. Use when asked to check my generated app before launch, is my vibe-coded app safe to share, review this app's security basics, or what should I test before posting the link. Produces a pass or fail checklist with the exact test for each item, the three fixes to make first, and a go, go with limits or no-go verdict. Distinct from security-threat-model, which models a designed system, and from app-store-submission-guard."
---

# Vibe App Launch Audit Skill

Apps built from prompts fail in the same few places: every signed-in user can read every row, a secret key sits in the page source, and a paid service has no spending cap. None of these shows on the screen. Each can be tested by hand in a few minutes, by someone who cannot read the code.

> **Not quite this?** Use `security-threat-model` for a system your team designed and wants to model properly.

This is a first check, not a security assessment; an app that holds payments, health data or children's data needs a professional review. It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given a description of the app, and the link or screenshots if available, produce the full audit. Mark anything you could not test as untested and give the test for the owner to run.

## Required Inputs

Ask for (if not already provided), else infer and label:
- What the app does and who signs in
- What data it holds, and whether any is personal, paid for or about children
- Which services it uses that cost money per use
- The builder and the database or backend it chose, if known
- Who will get the link: friends, customers or the public

## Output Format

### Checklist

| # | Check | How to test it by hand | Result | Fix |
|---|---|---|---|---|
| 1 | One user cannot read another's data | Sign in as A, copy a record's address, sign in as B, open it | pass / fail / untested | [what to ask the builder for] |
| 2 | One user cannot change another's data | Same, with an edit | | |
| 3 | No secret keys in the page | View source and the network tab; search for "key", "secret", "token" | | |
| 4 | An anonymous visitor is limited | Open every address signed out | | |
| 5 | Sign-up cannot be flooded | Is there email confirmation or a rate limit? | | |
| 6 | Password reset works and expires | Request, use, reuse the link | | |
| 7 | Paid services have a cap | A spending limit set at the provider, not in the app | | |
| 8 | Inputs are checked on the server | Submit over-long and wrong-type values | | |
| 9 | There is a backup and a way to delete a user's data | Ask the builder where; try one restore | | |
| 10 | The page says who runs it and how to reach them | Contact and privacy note present | | |

### Fix first

The three failures that expose other people's data or your money, with the exact request to give the builder for each.

### Verdict

**Go**, **go with limits** (named people only, no real data, or a cap on users) or **no-go**, with the one condition that would change it.

### Not covered here

What this audit cannot tell you, and when to get a professional review.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Every check has a test a non-coder can run
- [ ] Cross-user access is tested with two accounts
- [ ] Untested items are marked untested, not passed
- [ ] The spending cap is set at the provider
- [ ] The verdict names the condition that would change it

## Anti-Patterns

- [ ] Do not trust the builder's statement that the app is secure
- [ ] Do not test with one account only
- [ ] Do not share the link to see what happens
- [ ] Do not store a key in the page because it is only a prototype
- [ ] Do not call this a penetration test

## Example Trigger Phrases

- "Is my generated app safe to share?"
- "Audit this prompt-built app before I post the link"
- "What should I test before launching a vibe-coded app?"
- "Check my app for the usual mistakes"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: vibe-app-launch-audit | source: skills/vibe-app-launch-audit/SKILL.md | sha256: 95b65aadf1c68d0209674b14e08df3605acdd57ce195d1b26cda853824d08e6b | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
