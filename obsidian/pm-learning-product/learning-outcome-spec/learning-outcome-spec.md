---
aliases: ["Learning Outcome Spec"]
tags: [pm-skills, skill]
skill: learning-outcome-spec
description: "Write the learning outcomes for a lesson, unit or product feature as things a learner can observably do, each with the evidence that would show it and the way it will be assessed. Use when asked to write learning outcomes, define what learners should be able to do, spec a learning feature, turn this topic into objectives, or check whether our lesson teaches what we think. Produces outcome statements with a verb, a condition and a standard, the evidence for each, an assessment matched to it, the prerequisite outcomes, and a list of what is deliberately not taught."
---

# Learning Outcome Spec Skill

A learning product can ship every feature on its roadmap and teach nothing, because nobody wrote down what a learner should be able to do afterwards. "Understands the past tense" cannot be built, tested or measured. "Given a sentence in the present, rewrites it in the past with regular verbs, eight times out of ten" can. This skill writes outcomes in that second form, so product, content and data people are arguing about the same thing. For a teacher's single lesson, use `lesson-plan`; for an individual's own study, use `learn-anything-roadmap`.

## What This Skill Produces

- **Outcome statements**: an observable verb, the condition, and the standard of success
- **Evidence for each**: what a learner would do that shows the outcome
- **An assessment per outcome**, matched to the kind of knowledge
- **A prerequisite map**: which outcomes depend on which
- **Non-goals**: what this lesson or feature does not teach
- **Measurement notes**: which product events could show the outcome, and what they cannot show

## Required Inputs

Ask for these if not provided:
- **The topic or feature** and the level of the learner
- **Who the learner is**: prior knowledge, age group, reason for learning
- **The time available**: one session, a unit, a course
- **How success is currently judged**, if at all
- **Constraints**: format (app, classroom, self-paced), device, accessibility needs

Do not invent a pass threshold, a completion rate or an efficacy claim. Where a standard has to be set, propose one, label it as a proposal and say how to check it against real learner data.

## Framework: Observable, Assessable, Ordered

1. **Start from what the learner will do afterwards**, in the world, not in the lesson. Work back to what must be true for that.
2. **Use a verb that can be seen.** Translate, order, choose, produce, explain why, correct. Not understand, know, appreciate or be familiar with.
3. **State the condition.** With or without support, from memory or from options, in speech or in writing, under time pressure or not.
4. **State the standard.** Accuracy, speed, or a described quality. One standard per outcome.
5. **Match the level.** Recognising a word, recalling it, using it in a sentence and using it in conversation are four outcomes. Do not assess recognition and claim use.
6. **Keep outcomes small.** One outcome, one thing. If it needs "and", split it.
7. **Order by dependency.** Mark which outcomes must come first, and which can be learned in any order.
8. **Pair each with its assessment.** A recall outcome needs a task without options; a production outcome needs the learner to produce.
9. **Say what the product can and cannot observe.** An event such as "completed lesson" shows exposure, not learning. Name the event that comes closest and what a real test would need.

## Output Format

# Learning Outcomes: [topic or feature] · [level]

**After this, a learner can:** [the real-world capability, one sentence]

## Outcomes
| # | The learner can… (verb) | Under what condition | To what standard | Level |
|---|-------------------------|----------------------|------------------|-------|

## Evidence and Assessment
| Outcome | What shows it | Assessment task | What would be a false positive |
|---------|---------------|-----------------|--------------------------------|

## Order
[Prerequisites, and which outcomes are independent]

## Not Taught Here
[Related things deliberately left out, and where they belong]

## Measuring It in the Product
| Outcome | Closest observable event | What it does not prove |
|---------|--------------------------|------------------------|

## Proposed Standards to Validate
[Any threshold proposed above, and how to check it with learner data]

## Quality Checks

- [ ] Every outcome uses an observable verb
- [ ] Every outcome has a condition and one standard
- [ ] Each assessment tests the same level as its outcome
- [ ] Prerequisites are stated
- [ ] No threshold or result is presented as established when it is a proposal
- [ ] The measurement notes say what product events cannot prove

## Anti-Patterns

- [ ] Do not write "understand" or "know" as an outcome
- [ ] Do not assess recognition and report it as production
- [ ] Do not treat lesson completion as learning
- [ ] Do not bundle several skills into one outcome
- [ ] Do not invent efficacy figures

## Example Trigger Phrases

- "Write learning outcomes for this unit."
- "What should a learner be able to do after this lesson?"
- "Spec the learning goals for this feature."
- "Does our lesson teach what we think it teaches?"

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/learning-outcome-spec.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: learning-outcome-spec | source: skills/learning-outcome-spec/SKILL.md | sha256: 180b5c4f90153e37f80d22960543d4d373d2b012688e4d1d3d3b9eb320d0ddaf | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
