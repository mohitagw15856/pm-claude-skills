---
name: waiting-on-me
job: Show one number: how many people are waiting on me across my tools
uses: scheduled-task
claude_requests_per_day: 0 (the task is one run each working morning and counts toward the plan's usage, not toward the widget's own daily count; this is a reading of the help pages)
sizes: small upward; at small, the number
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: yes (one number and no names)
status: ready
tested_on: null
screenshot: null
---
# Who is waiting on me

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one number: how many things are waiting on me, and the split between email, reviews and documents.
Source: Set up one scheduled task that runs once each working morning and counts emails awaiting my reply, reviews requested of me and document comments addressed to me, and writes the three counts and their total. The widget shows only what the task wrote; it reads no app itself.
States: If the task has not run yet show "Not counted yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
Smallest size: At the smallest size show the total only.
Refresh: Show the date and time the task last ran. Do not suggest the content is live.
Claude budget: The widget itself asks Claude 0 times a day. The task is one run each working morning; tell me before building if it would be more.
Locked phone: Show numbers only, locked or not. Never show a sender, a title or a subject.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one number: how many things are waiting on me, and the split between email, reviews and documents.
2. **Source:** Set up one scheduled task that runs once each working morning and counts emails awaiting my reply, reviews requested of me and document comments addressed to me, and writes the three counts and their total. The widget shows only what the task wrote; it reads no app itself.
3. **States:** If the task has not run yet show "Not counted yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
4. **Smallest size:** At the smallest size show the total only.
5. **Refresh:** Show the date and time the task last ran. Do not suggest the content is live.
6. **Claude budget:** The widget itself asks Claude 0 times a day. The task is one run each working morning; tell me before building if it would be more.
7. **Locked phone:** Show numbers only, locked or not. Never show a sender, a title or a subject.

## Known risks

- The task keeps running if the widget is removed from the Home Screen; delete it under Scheduled. Each run uses plan usage: see "Claude requests" in [LIMITS.md](../../LIMITS.md).
- "Awaiting my reply" is a judgement the task makes about each email. Expect it to be roughly right, not exact.
- This is the pattern where several apps feed one widget. Asking for the three apps in the widget itself would break the one-app rule.
