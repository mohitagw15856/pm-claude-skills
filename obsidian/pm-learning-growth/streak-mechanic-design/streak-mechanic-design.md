---
aliases: ["Streak Mechanic Design"]
tags: [pm-skills, skill]
skill: streak-mechanic-design
description: "Design or review a streak mechanic for a habit product so that it supports the habit without punishing people: what counts as a day, how a missed day is handled, what is shown, and how to tell whether it is helping. Use when asked to design a streak, should we add streak freezes, our streak is causing churn, review our streak rules, or how should a streak reset. Produces the streak rules, a missed-day policy, the edge cases with a decision for each, the metrics that show whether it helps or harms, and an experiment to test it."
---

# Streak Mechanic Design Skill

A streak is a simple promise: do the thing today and a number goes up. It works because people dislike breaking a run, and that is also how it goes wrong. A streak that resets to zero after one bad day teaches the most committed users that their effort was erased, and many do not come back. A streak that counts opening the app, not doing the activity, trains the wrong behaviour. This skill designs the rules so the streak rewards the habit the product exists for, and specifies how to check that it does. For the reminders around it, use `ethical-notification-strategy`. For a personal habit plan, use `habit-builder`.

## What This Skill Produces

- **Streak rules**: what counts as a day, when the day starts and ends, what breaks the streak
- **A missed-day policy**: forgiveness, freezes or repair, with limits
- **Edge cases**, each with a decision: time zones, travel, outages, late-night use, account merges
- **What the user sees**: on the day, after a miss, and after a break
- **Measures**: what would show the streak helps the habit, and what would show it harms
- **An experiment** to test the design against the current one

## Required Inputs

Ask for these if not provided:
- **The activity that matters**: what a person does that the product exists to encourage
- **How often is right**: daily, most days, or a weekly rhythm. Not every habit is daily
- **Who the users are**, including whether any are children or in a vulnerable situation
- **Current behaviour**: how streaks work today, if they exist, and what happens after a break
- **Any data**: return rate after a broken streak, share of users with a streak, complaints

If there is no data on what happens after a streak breaks, say so and make measuring it the first step. Do not assume the streak helps because streak holders are active: active people hold streaks either way.

## Framework: Reward the Habit, Forgive the Day

1. **Count the real activity.** A day counts when the person does the smallest meaningful unit of the activity, such as finishing one lesson. Opening the app does not count.
2. **Match the rhythm to the habit.** If three sessions a week is the healthy pattern, a daily streak sets most people up to fail. Consider a weekly goal.
3. **Define the day in the user's time.** Use local time with a grace period after midnight. Decide what happens when someone crosses time zones, and decide in their favour.
4. **Forgive a miss, within limits.** One missed day in a week kept automatically, or an earned freeze. State the limit plainly so it stays a streak.
5. **Never erase history.** After a break, keep and show the longest streak and the total days. "Your record is 41 days" is true and encouraging; "0" is neither.
6. **Do not sell relief from a punishment you created.** Charging to repair a streak that the product chose to break is a dark pattern. If repair exists, it should be earned by doing the activity.
7. **Protect against the product's own failures.** An outage, a sync error or a failed payment must not break a streak.
8. **Do not use the streak as a threat.** Messages describe progress, not loss. No countdowns to destruction, no guilt.
9. **Measure the habit, not the streak.** The question is whether people do more of the activity over months and come back after a miss, not whether streak numbers rise.
10. **Test the forgiving version against the strict one**, with return after a missed day and long-term retention as the measures.

## Output Format

# Streak Design: [product]

**The activity that counts:** [smallest meaningful unit] · **Rhythm:** [daily / n per week]

## Rules
| Rule | Decision | Why |
|------|----------|-----|
| What counts as a day | | |
| Day boundary and grace period | | |
| What breaks the streak | | |

## Missed-Day Policy
[Forgiveness or freeze · the limit · how it is earned · what the user sees]

## Edge Cases
| Case | Decision |
|------|----------|
| Time zone change | |
| Outage or sync failure | |
| Late-night session across midnight | |
| Long absence | |

## What the User Sees
| Moment | Message or display |
|--------|--------------------|
| Day completed | |
| After one missed day | |
| After the streak ends | |

## Measures
| Measure | Shows it helps if | Shows it harms if |
|---------|-------------------|-------------------|

## Experiment
[Design · primary measure · guardrails · how long]

## Not Known Yet
[Data that is missing and how to get it]

## Quality Checks

- [ ] The streak counts the real activity, not an app open
- [ ] The rhythm fits the habit; daily was a choice, not a default
- [ ] A missed day has a stated, limited forgiveness
- [ ] History is kept and shown after a break
- [ ] Nothing charges money to undo a break
- [ ] Product failures cannot break a streak
- [ ] The measures are about the habit and return after a miss, with a harm signal for each

## Anti-Patterns

- [ ] Do not reset to zero and show only the zero
- [ ] Do not count opening the app
- [ ] Do not write loss or guilt messages about the streak
- [ ] Do not offer paid streak repair as a revenue line
- [ ] Do not read "streak holders retain better" as proof the streak causes retention
- [ ] Do not invent retention figures; mark them as not known

## Example Trigger Phrases

- "Design a streak for our language app."
- "Should we add streak freezes?"
- "Our streak resets after one missed day and people leave. Review the rules."
- "What should happen when a streak breaks?"

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/streak-mechanic-design.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: streak-mechanic-design | source: skills/streak-mechanic-design/SKILL.md | sha256: 030d6f694f4e9802e31cf35d6f5128276df3ae71ddec5cd93659548fa510cb9e | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
