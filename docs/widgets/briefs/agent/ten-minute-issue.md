---
name: ten-minute-issue
job: Show the open issue I could close fastest today
uses: scheduled-task
claude_requests_per_day: 0 (the task is one run each working morning and counts toward the plan's usage, not toward the widget's own daily count; this is a reading of the help pages)
sizes: small upward; at small, the issue number
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (issue titles in a private repository; fine for a public one)
status: ready
tested_on: null
screenshot: null
---
# Ten-minute issue

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the open issue in [owner/name] that looks quickest to close: its number, its title, and the reason in a few words.
Source: Set up one scheduled task that runs once each working morning and reads the open issues in that repository, picks the one that looks smallest to resolve, and writes its number, title and reason. The widget shows only what the task wrote; it reads no app itself.
States: If the task has not run yet show "No issue picked yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
Smallest size: At the smallest size show the issue number only.
Refresh: Show the date and time the task last ran. Do not suggest the content is live.
Claude budget: The widget itself asks Claude 0 times a day. The task is one run each working morning; tell me before building if it would be more.
Locked phone: On a locked phone show only the issue number. Never show the title or the reason there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the open issue in [owner/name] that looks quickest to close: its number, its title, and the reason in a few words.
2. **Source:** Set up one scheduled task that runs once each working morning and reads the open issues in that repository, picks the one that looks smallest to resolve, and writes its number, title and reason. The widget shows only what the task wrote; it reads no app itself.
3. **States:** If the task has not run yet show "No issue picked yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
4. **Smallest size:** At the smallest size show the issue number only.
5. **Refresh:** Show the date and time the task last ran. Do not suggest the content is live.
6. **Claude budget:** The widget itself asks Claude 0 times a day. The task is one run each working morning; tell me before building if it would be more.
7. **Locked phone:** On a locked phone show only the issue number. Never show the title or the reason there.

## Known risks

- The task keeps running if the widget is removed from the Home Screen; delete it under Scheduled. Each run uses plan usage: see "Claude requests" in [LIMITS.md](../../LIMITS.md).
- How long an issue takes cannot be known from its text. Read "ten minutes" as "smallest-looking".
