---
aliases: ["Ethical Notification Strategy"]
tags: [pm-skills, skill]
skill: ethical-notification-strategy
description: "Design a notification and reminder strategy that helps people keep a habit they chose, without guilt, false urgency or pressure they did not ask for. Use when asked to design our reminder strategy, write push notification copy, review our streak mechanics, are our notifications manipulative, or reduce notification opt-outs. Produces the user goal each message serves, a message plan with trigger, timing, cap and copy, a review of streak and loss mechanics against stated tests, the controls users get, and the measures that show whether it helps or harms."
---

# Ethical Notification Strategy Skill

A reminder is a favour when it helps someone do what they already decided to do, and a harm when it makes them feel bad for having a life. The same mechanics, a streak, a daily nudge, a "you are about to lose your progress", do both. The difference is whether the user's own goal is being served and whether they can make it stop. This skill designs reminders to the first standard and reviews existing ones against it. It will say so when a mechanic works by guilt or fear, even if it raises engagement. For an individual building their own habit, use `habit-builder`.

## What This Skill Produces

- **The goal each message serves**, stated as the user's goal, not the product's
- **A message plan**: trigger, timing, frequency cap, channel and copy
- **A mechanics review**: streaks, losses, countdowns and social pressure, tested one by one
- **User controls**: what people can change, pause and switch off, and where
- **Measures**: what would show the strategy helps, and what would show harm
- **Changes recommended**, with the engagement trade-off stated plainly

## Required Inputs

Ask for these if not provided:
- **What users are trying to achieve** with the product, in their words
- **The current notifications**: triggers, copy, timing, caps
- **The mechanics in play**: streaks, leagues, hearts or lives, freezes, countdowns
- **The audience**, including whether children or vulnerable users are present
- **What is known**: opt-out and uninstall patterns, complaints, if available
- **Rules that apply**: platform policies, local law on marketing messages and on children

Do not invent open rates, retention lifts or opt-out figures. Describe mechanisms and trade-offs, and tell the user to check platform rules and local law for the current requirements.

## Framework: Five Tests

Apply each to every message and mechanic.

1. **The chosen-goal test.** Does this help the user do something they said they wanted? "Your lesson is ready" passes for someone who set a daily goal. A re-engagement push to someone who stopped using the product weeks ago needs a much better reason.
2. **The honesty test.** Is every claim true? No invented urgency, no "last chance" that returns tomorrow, no implied social obligation that does not exist.
3. **The feeling test.** Read the copy as the user on a bad day. Encouragement and plain information pass. Guilt, shame, a sad mascot blaming the user, or fear of loss as the main lever do not.
4. **The off-switch test.** Can the user reduce, pause or stop this in one or two steps, from the message itself or settings, without a penalty? Is "pause for a week" available, not only "off"?
5. **The regret test.** Would a user who looked back at how the product got them to return be glad, or feel manipulated?

Then design:

6. **Time by the user's own behaviour.** Send when they usually practise, not when the send volume is convenient.
7. **Cap frequency and back off.** Each ignored message should make the next one less likely, not more. Stop after a stated number.
8. **Make streaks forgiving.** A streak that breaks on one missed day teaches people to quit when it breaks. Provide rest days or a repair, and make coming back after a break feel welcome.
9. **Measure harm as well as return.** Opt-outs, uninstalls after a message, and complaints sit beside return rate. Long-term retention outranks next-day return.

## Output Format

# Notification Strategy: [product]

**User goal served:** [in the user's words]

## Message Plan
| # | Trigger | Serves which goal | Timing | Cap and back-off | Copy |
|---|---------|-------------------|--------|------------------|------|

## Mechanics Review
| Mechanic | Chosen goal | Honest | Feeling | Off switch | Regret | Verdict |
|----------|-------------|--------|---------|------------|--------|---------|

## User Controls
[What can be changed, where, and whether pausing is offered]

## Recommended Changes
| Change | Why | Likely effect on short-term engagement |
|--------|-----|----------------------------------------|

## Measures
| Helps if… | Harms if… | Review when |
|-----------|-----------|-------------|

## Check Before Launch
[Platform policy and local law items to confirm, especially for children]

## Quality Checks

- [ ] Every message names the user goal it serves
- [ ] Every mechanic is run through all five tests, with a verdict
- [ ] Frequency caps and back-off are specified
- [ ] Users can pause as well as stop, without penalty
- [ ] Harm measures sit beside engagement measures
- [ ] Engagement trade-offs of each recommendation are stated honestly
- [ ] No figures were invented

## Anti-Patterns

- [ ] Do not use guilt, shame or a disappointed character as the lever
- [ ] Do not manufacture urgency or scarcity
- [ ] Do not escalate frequency when a user stops responding
- [ ] Do not hide the off switch or punish its use
- [ ] Do not judge a strategy on next-day return alone

## Example Trigger Phrases

- "Design a reminder strategy for our learning app."
- "Are our streak notifications manipulative?"
- "Write push notification copy that is not guilt-tripping."
- "Review our re-engagement messages."

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/ethical-notification-strategy.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: ethical-notification-strategy | source: skills/ethical-notification-strategy/SKILL.md | sha256: 85dba9747c36495af50b444a58dbaf6b125b5991cc637c93d704f32cab0cd88d | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
