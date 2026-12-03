---
aliases: ["Guardrail Metric Picker"]
tags: [pm-skills, skill]
skill: guardrail-metric-picker
description: "Choose the guardrail metrics for an experiment or a launch: the things that must not get worse while the main number improves, each with a threshold and an action. Use when asked what guardrails should this test have, pick guardrail metrics, what could this change break, define the stop conditions, or we improved the metric and something else got worse. Produces a short list of guardrails tied to specific ways the change could cause harm, a threshold and direction for each, who watches it, and what happens when one is breached."
---

# Guardrail Metric Picker Skill

Most product changes that go wrong do so while their main metric goes up. Notifications lift daily use and raise opt-outs. A shorter checkout lifts orders and raises refunds. A guardrail is the measure that would catch that, chosen before the test and paired with a decision. Teams tend to list a dozen familiar dashboards as guardrails, which protects against nothing because nobody acts on twelve. This skill picks a few, each tied to a specific way this change could hurt. For the full test design, use `ab-test-planner`. For the tree of metrics in a product, use `metric-tree-builder`.

## What This Skill Produces

- **Harm hypotheses**: the specific ways this change could make something worse
- **Guardrails**: one measure for each serious harm, with direction and threshold
- **Ownership**: who watches each one, and how often
- **Actions**: what happens on a breach, decided in advance
- **What is deliberately not a guardrail**, and why

## Required Inputs

Ask for these if not provided:
- **The change**, and the metric it is meant to improve
- **Who is affected**: all users or a segment, and whether any group is more exposed
- **How the change works**: what the user sees or does differently
- **Normal ranges** for candidate measures, or that they are unknown
- **Sample and duration**, to judge which guardrails can show a difference at all

If normal variation of a measure is not known, say that a threshold cannot be set yet and propose measuring it first. Do not invent a baseline.

## Framework: Name the Harm, Then the Measure

1. **Ask how this could backfire.** List the mechanisms: annoyance, confusion, lower quality, cost, load, unfairness to a group, moving a problem later in the journey.
2. **Keep the ones that are plausible and serious.** Usually three to five. More than that will not be watched.
3. **Choose one measure per harm**, as close to the harm as possible. Opt-out rate for annoyance, not daily actives.
4. **Include the long-term version of the goal.** If the target is a short-term number, the lasting outcome is a guardrail: retention, learning, repeat purchase.
5. **Include a quality or trust measure.** Complaints, refunds, support contacts, error rate.
6. **Always include the experiment's own health.** Sample-ratio mismatch and data completeness. A broken test protects nobody.
7. **Set direction and threshold from normal variation.** State the smallest worsening that matters, and check the test can detect it. A guardrail the sample cannot move is decoration.
8. **Separate stop from investigate.** Some breaches end the test at once; others trigger a look.
9. **Name the owner and the cadence.** A guardrail with no watcher is a wish.
10. **Decide the action before the data.** For each breach: stop, roll back, hold the launch, or accept with sign-off from a named person.

## Output Format

# Guardrails: [change]

**Goal metric:** [metric and intended direction]

## How This Could Backfire
| # | Mechanism | Who is affected | Plausible? | Serious? |
|---|-----------|-----------------|------------|----------|

## Guardrails
| Harm | Measure | Normal range | Breach threshold | Detectable with this sample? | Owner | Checked |
|------|---------|--------------|------------------|------------------------------|-------|---------|

## Test Health
| Check | Rule |
|-------|------|
| Sample-ratio mismatch | |
| Data completeness | |

## On a Breach
| Guardrail | Stop or investigate | Action | Who decides |
|-----------|---------------------|--------|-------------|

## Not Guardrails Here
[Measures considered and left out, with the reason]

## Baselines Needed
[Measures whose normal variation is not yet known]

## Quality Checks

- [ ] Each guardrail traces to a named way the change could cause harm
- [ ] There are no more than about five, plus test health
- [ ] The lasting version of the goal is included
- [ ] Thresholds come from normal variation, or are marked as not yet known
- [ ] Each guardrail can be detected with the planned sample, or says it cannot
- [ ] Every breach has an action and a person who decides

## Anti-Patterns

- [ ] Do not paste the standard dashboard as the guardrail list
- [ ] Do not set a threshold with no baseline behind it
- [ ] Do not choose guardrails after seeing the results
- [ ] Do not ignore a breach because the goal metric improved
- [ ] Do not leave out the group most exposed to the change

## Example Trigger Phrases

- "What guardrails should this notification test have?"
- "Pick guardrail metrics for our new checkout."
- "Define the stop conditions for this launch."
- "Daily use went up but something feels off. What should we have been watching?"

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/guardrail-metric-picker.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: guardrail-metric-picker | source: skills/guardrail-metric-picker/SKILL.md | sha256: 75428446f3bfd8bbcd74f7dff5b52c3afd89dca363db9fa15c40025668efeae1 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
