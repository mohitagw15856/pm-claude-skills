---
aliases: ["Placement Test Design"]
tags: [pm-skills, skill]
skill: placement-test-design
description: "Design a short placement test that puts a new learner at the right starting level without boring the advanced or discouraging the beginner. Use when asked to design a placement test, build an onboarding assessment, decide where a new learner should start, shorten our placement quiz, or why do learners drop out during placement. Produces the decision the test must make, an item plan by level with the skill each item tests, the branching and stopping rules, the scoring and placement rule, a plan to check placement accuracy, and the experience design for the first minute."
---

# Placement Test Design Skill

A placement test has one job: decide where this person starts. It is also the first thing a new learner does, which makes it the easiest place to lose them. Too long, and they leave before the first lesson. Too hard too early, and a beginner concludes the product is not for them. Too easy, and someone who already knows the material is put through weeks they do not need. This skill designs a test around the decision it has to make, as short as that decision allows. For the outcomes each level stands for, use `learning-outcome-spec` first.

## What This Skill Produces

- **The decision**: the levels a learner can be placed into, and what each one means
- **An item plan**: items per level, the skill each tests and the format
- **Branching and stopping rules**: how the test adapts and when it ends
- **A placement rule**: how responses map to a starting point
- **An accuracy check**: how to tell, from later behaviour, whether placement was right
- **The first-minute experience**: framing, an exit, and what a beginner sees

## Required Inputs

Ask for these if not provided:
- **The levels or entry points** that exist in the product
- **What a learner at each level can do**, ideally as outcomes
- **Who arrives**: the mix of true beginners and people with prior knowledge, if known
- **Limits**: the longest acceptable test, device, whether audio or typing is possible
- **What happens today**, including where people drop out if that is known

Do not invent drop-off rates, reliability figures or a required number of items. Give the reasoning and name what to measure.

## Framework: The Shortest Test That Makes the Decision

1. **Name the decision.** If there are four entry points, the test only needs to separate four groups. It is not a grade.
2. **Offer an exit first.** "I am new to this" skips the test. Most true beginners should never see a question they cannot answer.
3. **Choose items that discriminate.** A good item is one that learners at the level above mostly get right and learners below mostly get wrong. Items everybody gets right or wrong tell you nothing.
4. **Test the skill that defines the level.** If a level means "can produce a sentence", a multiple-choice recognition item will over-place people.
5. **Adapt.** Start in the middle. Move up after correct answers and down after errors. Each answer should halve the uncertainty.
6. **Stop early.** End when the level is clear: for example, two consecutive failures at a level after success at the one below. Set a hard maximum.
7. **Prefer under-placing slightly, with a fast way up.** A learner placed a little low who can test out quickly is safer than one placed too high who meets failure on day one. State this choice so it can be challenged.
8. **Make it feel like the product.** Use the same exercise types as the lessons, give no red crosses during the test, and show the result as a starting point, not a score.
9. **Plan to check it.** Placement was right if learners neither fail early lessons nor finish them without effort. Define both signals before launch.

## Output Format

# Placement Test: [product or course]

**Decision:** place a learner into one of [N] starting points. **Maximum length:** [items or minutes]

## Starting Points
| Level | A learner here can… | Starts at |
|-------|---------------------|-----------|

## Item Plan
| Level | Items in pool | Skill tested | Format | Why it discriminates |
|-------|--------------:|--------------|--------|----------------------|

## Flow
[Opening screen with the beginner exit · starting item · move-up and move-down rule · stopping rule · maximum]

## Placement Rule
[How the pattern of answers maps to a starting point, including ties]

## First-Minute Experience
[What the learner is told, what feedback they see, how the result is shown]

## Checking Placement Accuracy
| Signal after placement | Would mean | Action |
|------------------------|------------|--------|

## Assumptions to Test
[Item difficulty guesses, the under-placing choice, the maximum length]

## Quality Checks

- [ ] The test separates only as many groups as there are starting points
- [ ] True beginners can skip it
- [ ] Each item tests the skill that defines its level, in the right format
- [ ] There is a stopping rule and a hard maximum
- [ ] The direction of error (placing low or high) is chosen and stated
- [ ] Accuracy signals are defined before launch, with no invented figures

## Anti-Patterns

- [ ] Do not make every new learner answer every question
- [ ] Do not place on recognition when the level requires production
- [ ] Do not show a failing score to someone on their first day
- [ ] Do not treat completion of the test as proof it works
- [ ] Do not launch without a way to move up or down afterwards

## Example Trigger Phrases

- "Design a placement test for our course."
- "Learners drop out during the placement quiz. Fix it."
- "How should we decide where a new learner starts?"
- "Shorten our onboarding assessment."

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/placement-test-design.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: placement-test-design | source: skills/placement-test-design/SKILL.md | sha256: a6118293a598f5e76db3d70851cd110c0c8cf3d28fb6fb2a88ad88e5de67b9f2 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
