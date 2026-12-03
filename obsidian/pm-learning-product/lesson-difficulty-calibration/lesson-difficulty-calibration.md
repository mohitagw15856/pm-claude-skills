---
aliases: ["Lesson Difficulty Calibration"]
tags: [pm-skills, skill]
skill: lesson-difficulty-calibration
description: "Diagnose whether a lesson, level or exercise set is too hard, too easy or uneven, from the performance data supplied, and propose specific changes. Use when asked why learners fail this lesson, is this level too hard, calibrate exercise difficulty, find the difficulty spike, or learners say it is too easy. Produces a difficulty profile by item, the spikes and flat stretches with their likely cause, the changes proposed for each, and an experiment plan to confirm them."
---

# Lesson Difficulty Calibration Skill

Learners stay where the work is hard enough to feel like progress and easy enough to succeed at. Lessons drift out of that band in three ways: a spike where one item needs something that was never taught, a flat stretch where nothing asks for effort, and a mix so uneven that success feels like luck. Averages hide all three. This skill reads item-level data to find them and says what to change. It works from the numbers supplied and does not guess at a product's metrics.

## What This Skill Produces

- **A difficulty profile**: each item or step with its success measure, in sequence
- **Spikes and flat stretches**, with the most likely cause of each
- **Proposed changes**, one per problem, with what each should move
- **An experiment plan** to confirm the change helped learning and not only completion
- **Data gaps**: what the supplied data cannot tell

## Required Inputs

Ask for these if not provided:
- **Item-level data** for the lesson or level: first-attempt accuracy, retries, time, hints used, and abandonment by item
- **The sequence**: the order of items and what each is meant to teach
- **Who the learners are**: new or returning, and how they were placed
- **What was taught before** each item
- **The target**, if the team has one, for how hard a lesson should feel

Use only the data supplied. Do not quote a general "ideal success rate" as fact: say that a target band is a product choice, propose one if asked, and label it as a proposal to be tested.

## Framework: Read the Sequence, Not the Average

1. **Plot success by position.** First-attempt accuracy item by item, in order. The shape matters more than the mean.
2. **Find spikes.** A sharp drop at one item. Check, in order: does it need a prerequisite that was not taught, is the instruction or the answer ambiguous, is the format new, is the item simply wrong?
3. **Find flat stretches.** Many items in a row that almost everyone passes at once. Learners are practising what they already know.
4. **Separate hard from broken.** A hard item has low first-attempt accuracy but learners improve on retry. A broken item stays low on retry, or accuracy is low even among strong learners.
5. **Look at who fails.** If learners who did well on the previous lesson fail here, the sequence has a gap. If only weaker learners fail, the item may be doing its job.
6. **Check abandonment against difficulty.** Leaving right after a spike is a difficulty problem. Leaving during a flat stretch is a boredom problem.
7. **Propose the smallest change.** Add the missing step before a spike, reword an ambiguous item, replace a broken one, remove or raise items in a flat stretch.
8. **Guard against making it easy.** A change that raises completion by removing effort can lower learning. Pair every completion measure with a learning measure, such as performance on a later review.
9. **Test one change at a time**, with the comparison and the stopping rule written before the test starts.

## Output Format

# Difficulty Calibration: [lesson or level]

**Shape in one line:** [for example: steady, then a spike at item 7, then flat]

## Profile
| # | Item (what it teaches) | First-attempt accuracy | Retry accuracy | Abandon here | Note |
|---|------------------------|-----------------------:|---------------:|-------------:|------|

## Problems Found
| Where | Type (spike / flat / broken / uneven) | Evidence | Most likely cause |
|-------|---------------------------------------|----------|-------------------|

## Proposed Changes
| Problem | Change | Should move | Risk |
|---------|--------|-------------|------|

## Experiment Plan
| Change | Compare | Completion measure | Learning measure | Decide when |
|--------|---------|--------------------|------------------|-------------|

## What the Data Cannot Tell
[Missing fields, small samples, things that need a learner interview]

## Quality Checks

- [ ] The analysis is by item in sequence, not only averages
- [ ] Each problem cites the figures that show it
- [ ] Hard items are distinguished from broken ones using retry data where supplied
- [ ] Every proposed change names what it should move and its risk
- [ ] Each experiment pairs a completion measure with a learning measure
- [ ] No target band or benchmark is presented as established fact

## Anti-Patterns

- [ ] Do not fix a spike by deleting the hard thing learners need
- [ ] Do not declare a lesson fine because its average looks fine
- [ ] Do not optimise completion alone
- [ ] Do not change several items at once and then guess which helped
- [ ] Do not draw conclusions from a handful of learners without saying so

## Example Trigger Phrases

- "Why do learners fail this lesson?"
- "Find the difficulty spike in this level."
- "Is this unit too easy?"
- "Calibrate the difficulty of these exercises from this data."

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/lesson-difficulty-calibration.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: lesson-difficulty-calibration | source: skills/lesson-difficulty-calibration/SKILL.md | sha256: 5e7d74f24d5227bb492e5a5920bb9b72d8e91bfaefb954ae9e99c9e8ca2323c5 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
