---
aliases: ["Spaced Review Schedule Spec"]
tags: [pm-skills, skill]
skill: spaced-review-schedule-spec
description: "Specify how a learning product decides what a learner should review and when: what counts as an item, what signals update its strength, how the next review is timed, and how the daily session is assembled. Use when asked to design a spaced repetition system, spec our review scheduler, decide when to resurface a word, why do learners forget what they learned, or how should practice sessions be built. Produces an item and signal model, the scheduling rule in plain words with its parameters marked as tunable, the session assembly rule, edge cases, and the metrics and experiments to tune it."
---

# Spaced Review Schedule Spec Skill

Learners forget, and a product that only moves forward teaches things that are gone a month later. Reviewing at growing intervals fixes that, but the idea hides product decisions that change what the learner experiences: what one "item" is, what counts as remembering, how a returning learner with three hundred overdue reviews is treated. This skill writes those decisions down as a spec an engineer can build and a data team can tune. It is for people building the system. A learner setting up their own flashcard routine should use `spaced-repetition-setup`.

> **Not quite this?** Use `spaced-repetition-setup` to set up your own review routine, and `flashcard-deck-builder` to make the cards.

## What This Skill Produces

- **The item model**: what unit is scheduled
- **The signal model**: what observations update an item, and how much each counts
- **The scheduling rule**, in words, with every parameter marked as a starting value to tune
- **The session rule**: how a practice session is filled and capped
- **Edge cases**: long absences, backlogs, new learners, items that never stick
- **Tuning plan**: metrics and experiments

## Required Inputs

Ask for these if not provided:
- **What is being learned**: vocabulary, grammar patterns, facts, procedures
- **The exercise types** and what each one demands (recognise, recall, produce)
- **How often learners come** and how long a session is
- **What data exists** per attempt: correct or not, time, hint use, exercise type
- **Product limits**: session length, offline use, how reviews are presented

Do not state that a particular interval or algorithm is proven best. Describe the mechanism, give starting values labelled as such, and say they must be tuned on the product's own data.

## Framework: Decide the Unit, the Signal and the Queue

1. **Choose the item.** One word, one word in one direction, one grammar pattern, one fact. Smaller items schedule more precisely; larger ones are simpler. Say which and why.
2. **Decide what counts as remembering.** A correct answer from four options is weak evidence. A correct typed answer after a week is strong. Weight signals by the exercise's demand and by the time since the last review.
3. **Keep a strength estimate per item.** It rises after a successful recall and falls, or resets partly, after a failure. State the starting value and how it changes.
4. **Time the next review.** Schedule it for when recall is predicted to be getting difficult but still likely to succeed. Intervals grow after each success. The growth factor and the first interval are parameters.
5. **Handle failure without punishment.** After a lapse, shorten the interval but do not send the item back to the start unless it is failed repeatedly.
6. **Assemble the session.** Fill from items that are due, most overdue or weakest first, up to a cap. Mix in new material by a stated ratio. Vary exercise types so review is not one format.
7. **Cap the backlog.** A learner returning after a long break must not face hundreds of reviews. Cap what is shown, prioritise, and let the rest decay into "learn again".
8. **Treat stubborn items differently.** An item failed many times needs a new explanation or a different exercise, not another repetition.
9. **Tune on outcomes.** Measure recall at review time and later retention, not only how many reviews were done.

## Output Format

# Review Scheduler Spec: [product]

## Item Model
[The unit scheduled, with examples, and what is not an item]

## Signals
| Observation | Evidence strength | Effect on the item |
|-------------|-------------------|--------------------|

## Scheduling Rule
[In plain words: first interval, growth after success, change after failure]

| Parameter | Starting value | Tunable? | Tuned against |
|-----------|----------------|----------|---------------|

## Session Assembly
[Order, cap, ratio of review to new, variety rule]

## Edge Cases
| Case | Behaviour |
|------|-----------|
| First week of a new learner | |
| Returning after a long absence | |
| Backlog above the cap | |
| Item failed repeatedly | |
| Learner tests out of a level | |

## Tuning Plan
| Metric | Definition | Experiment |
|--------|------------|------------|

## Open Decisions
[Product choices that need an owner]

## Quality Checks

- [ ] The item is defined with examples
- [ ] Signals are weighted by exercise demand and elapsed time
- [ ] Every numeric value is marked as a starting value to tune
- [ ] The backlog after an absence is capped and prioritised
- [ ] Repeatedly failed items get a different treatment
- [ ] Tuning uses recall and retention measures, not review counts

## Anti-Patterns

- [ ] Do not present fixed intervals as established best practice
- [ ] Do not count a multiple-choice success the same as free recall
- [ ] Do not reset an item to zero on one mistake
- [ ] Do not let a returning learner meet an unbounded backlog
- [ ] Do not optimise for reviews completed

## Example Trigger Phrases

- "Spec a spaced repetition system for our app."
- "When should we resurface a word?"
- "Learners forget what they learned last month. What do we build?"
- "How should a practice session be assembled?"

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/spaced-review-schedule-spec.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: spaced-review-schedule-spec | source: skills/spaced-review-schedule-spec/SKILL.md | sha256: 6b665115de739bb15e12bd6b94cea44a0088ee3b82200699ccbf1f43a1a56257 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
