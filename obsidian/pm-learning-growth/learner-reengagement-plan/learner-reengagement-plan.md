---
aliases: ["Learner Re-engagement Plan"]
tags: [pm-skills, skill]
skill: learner-reengagement-plan
description: "Plan how a learning product welcomes back someone who has been away: what they see first, how much they are assumed to have forgotten, and what is asked of them, so that returning is easy and not embarrassing. Use when asked to design a comeback flow, how do we bring back lapsed learners, what should a returning user see, plan re-engagement for our course app, or people return once and leave again. Produces lapse segments by time away, a return experience for each, the review step that rebuilds confidence, the messages, and the measures that show a return turned into a habit again."
---

# Learner Re-engagement Plan Skill

A learner who has been away for three weeks opens the app and is shown what they were doing when they left. It is now too hard, a counter says their progress is gone, and they close it. Most comeback flows fail in that first minute, because they treat a returning learner as a continuing one. This skill plans the return by how long someone has been away: what they are likely to have forgotten, the smallest success that restores confidence, and what not to show. For the messages that invite them back, use `ethical-notification-strategy`. For a general commercial win-back, use `winback-playbook`.

> **Not quite this?** Use `winback-playbook` for winning back cancelled customers, and `spaced-review-schedule-spec` for the review scheduler itself.

## What This Skill Produces

- **Lapse segments**: groups by time away, with what each has likely lost
- **A return experience** for each segment: the first screen, the first task, what is hidden
- **A confidence step**: a short review pitched to succeed
- **Messages**: the invitation and the welcome back, with no guilt
- **Measures**: what shows a return became a habit again, and the harm signals
- **A test** of the return experience against the current one

## Required Inputs

Ask for these if not provided:
- **What is being learned**, and how fast it fades without practice
- **What a returning learner sees today**
- **How long people are away** before returning, and how many return at all, if known
- **What the product knows** about each learner: last level, weak items, goal, reason for learning
- **The channels available** for an invitation, and who has opted out

If return rates by time away are not known, say so and make that the first measurement. Do not invent how many lapsed learners come back.

## Framework: Easy to Return, Quick to Succeed

1. **Segment by time away**, not by a single "lapsed" flag. A week, a month and six months are different people.
2. **Estimate what has faded** for each segment, from the subject and the learner's own record. Longer away means review first.
3. **Make the first task one they can do.** A short review of things they once knew, ending in success within two minutes.
4. **Do not open with loss.** No broken streak, no "you are behind", no count of missed days. Show what they have kept.
5. **Offer a choice of re-entry.** Review, a quick placement check, or carry on. Let the learner decide; some want to be tested, some do not.
6. **Lower the ask.** A smaller daily goal for the first week back. A habit restarts small.
7. **Reconnect to their reason.** If they told you why they were learning, use it.
8. **Invite once or twice, then stop.** Say what is waiting, make it easy to decline, and respect silence.
9. **Measure the second week.** A return that lasts one session is not a return. Track sessions in the 7 and 28 days after coming back.
10. **Watch for harm.** Opt-outs after the invitation, and learners who return, fail the first task and leave for good.

## Output Format

# Re-engagement Plan: [product]

**Subject:** [what is learned] · **How fast it fades:** [estimate and basis]

## Lapse Segments
| Segment | Time away | Likely forgotten | Share of lapsed learners |
|---------|-----------|------------------|--------------------------|

## Return Experience
| Segment | First screen | First task | Hidden for now | Daily goal on return |
|---------|--------------|------------|----------------|----------------------|

## Confidence Step
[Length · what it draws on · how success is made likely · what happens if they struggle]

## Messages
| Moment | Message | Why it is not pressure |
|--------|---------|------------------------|
| Invitation | | |
| Welcome back | | |
| After the first session | | |

**Stops after:** [number of invitations]

## Measures
| Measure | Target direction | Harm signal |
|---------|------------------|-------------|
| Sessions in the 7 days after return | | |
| Still active at 28 days | | |

## Test
[Design · primary measure · guardrails]

## Not Known Yet
[Missing data and how to get it]

## Quality Checks

- [ ] Learners are segmented by time away
- [ ] Each segment's first task is one they are likely to succeed at
- [ ] Nothing on the first screen reports loss
- [ ] The learner chooses how to re-enter
- [ ] The daily ask is lower on return
- [ ] Invitations have a limit and an easy way to decline
- [ ] Success is measured beyond the first session back

## Anti-Patterns

- [ ] Do not resume a returning learner where they left off without review
- [ ] Do not greet them with a broken streak
- [ ] Do not force a long placement test before anything else
- [ ] Do not send repeated or guilt-based invitations
- [ ] Do not count a single returning session as success
- [ ] Do not invent return or retention figures

## Example Trigger Phrases

- "Design a comeback flow for lapsed learners."
- "What should a user see when they return after a month?"
- "People come back once and then leave again. Plan a fix."
- "How do we bring learners back without nagging them?"

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/learner-reengagement-plan.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: learner-reengagement-plan | source: skills/learner-reengagement-plan/SKILL.md | sha256: 396352c1ad5538f2d4278abbe029f1eab51edacb80b76eb03661fc8565cb7e1e | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
