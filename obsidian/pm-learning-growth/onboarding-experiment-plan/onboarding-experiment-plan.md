---
aliases: ["Onboarding Experiment Plan"]
tags: [pm-skills, skill]
skill: onboarding-experiment-plan
description: "Plan experiments on a product's first-run experience: find where new users drop, turn the biggest drop into a testable hypothesis, and define what success means beyond the first session. Use when asked to improve onboarding, plan onboarding experiments, where are new users dropping off, what should we test in signup, or our activation rate is low. Produces a first-session funnel with the drop at each step, a ranked list of hypotheses, a test plan for the top one with a primary measure and guardrails, and the later measure that shows whether early gains lasted."
---

# Onboarding Experiment Plan Skill

Onboarding tests are easy to win and easy to be fooled by. Remove a step and more people finish signup; whether those people come back next week is a different question, and the one that matters. Teams also test the step they find ugliest, not the step where most people leave. This skill starts from where users actually drop, writes hypotheses that could be wrong, and ties each test to a measure taken after the first session. For general test design and sample sizes, use `ab-test-planner`. For the words on the screens, use `onboarding-copy`.

## What This Skill Produces

- **A first-session funnel**: each step, the share who reach it, and the drop
- **Ranked hypotheses**: what to change, why it should work, and the expected effect
- **A test plan** for the top hypothesis: variants, primary measure, guardrails, sample
- **A lasting-effect measure**: what to check one and four weeks later
- **What not to test yet**, and why

## Required Inputs

Ask for these if not provided:
- **The steps** a new user goes through, from first screen to first real use
- **Numbers at each step**, or which steps have no tracking
- **The activation moment**: the first action that predicts a user will stay
- **New users per week**, to judge what can be tested
- **What has been tried**, and what happened

If the funnel has no numbers, the first deliverable is the tracking plan, not an experiment. Do not rank hypotheses on guessed drop-off rates.

## Framework: Biggest Drop, Honest Measure

1. **Draw the funnel as it is.** Every step, including permission prompts, verification and paywalls. Count people, not sessions.
2. **Find the largest loss of people**, in absolute numbers. A 50 percent drop at a step few reach matters less than a 20 percent drop at the first screen.
3. **Ask why before proposing a fix.** Watch recordings or talk to five people who left. A hypothesis without a reason is a guess.
4. **Write each hypothesis so it can fail.** "Because [reason], changing [thing] will raise [measure] from [x] to [y]."
5. **Rank by people affected, strength of evidence and cost.** Say which of the three is weakest for each.
6. **Choose a primary measure after the first session.** Completion of onboarding is a step, not the goal. Prefer activation or return in week one.
7. **Add guardrails.** Later retention, and anything the change might harm: data quality from a removed question, support contacts, refunds.
8. **Check the test is possible.** Use the sample size for the expected change. If traffic cannot support it, test a bigger change or use a different method.
9. **Plan the later check.** Look again at one and four weeks. An early win that disappears was a postponement of the drop.
10. **Write down what you will do in each outcome** before starting.

## Output Format

# Onboarding Experiment Plan: [product]

**Activation moment:** [action] · **New users per week:** [n or not known]

## First-Session Funnel
| Step | Reach it | Drop from previous | People lost per week | Tracked? |
|------|----------|--------------------|----------------------|----------|

## Hypotheses, Ranked
| # | Because | Change | Expected effect | People affected | Evidence | Cost |
|---|---------|--------|-----------------|-----------------|----------|------|

## Test Plan: [top hypothesis]
**Variants:** [control · change]
**Primary measure:** [after the first session] · **Guardrails:** [list]
**Sample and duration:** [from a calculator, with the inputs used]
**Decision rule:** [ship if · do not ship if]

## Later Check
| When | Measure | What would reverse the decision |
|------|---------|---------------------------------|

## Not Yet
[Tests to hold, and why]

## Quality Checks

- [ ] The funnel counts people and includes every step
- [ ] Hypotheses are ranked by people lost, not by percentage alone
- [ ] Each hypothesis has a reason and could be proved wrong
- [ ] The primary measure is taken after the first session
- [ ] Retention is a guardrail
- [ ] The sample size comes from a calculation with stated inputs
- [ ] Untracked steps are marked, not estimated

## Anti-Patterns

- [ ] Do not declare a win on signup completion alone
- [ ] Do not test the prettiest idea before the biggest drop
- [ ] Do not remove a question without asking what used the answer
- [ ] Do not run a test that traffic cannot power
- [ ] Do not invent drop-off rates for steps with no tracking

## Example Trigger Phrases

- "Plan onboarding experiments for our app."
- "Where are new users dropping off, and what should we test?"
- "Our activation rate is low. What do we try first?"
- "We removed a signup step and completion went up. Is that a win?"

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/onboarding-experiment-plan.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: onboarding-experiment-plan | source: skills/onboarding-experiment-plan/SKILL.md | sha256: 4492527055ef2acfde038bbc18dbafe7421c84c8b129d728259a5c40216f7949 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
