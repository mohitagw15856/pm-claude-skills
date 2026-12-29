---
name: blocking-decision
job: Show the one decision that most other work is waiting on
uses: scheduled-task
claude_requests_per_day: 0 (the task is one run each working morning and counts toward the plan's usage, not toward the widget's own daily count; this is a reading of the help pages)
sizes: small upward; at small, the decision in a few words
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (project and decision names)
status: ready
tested_on: null
screenshot: null
---
# The blocking decision

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the one open decision that the most other work is waiting on: the decision in a line, and how many items wait on it.
Source: Set up one scheduled task that runs once each working morning and reads [my tracker], finds the open item that the most other items are blocked by, and writes its title and that count. The widget shows only what the task wrote; it reads no app itself.
States: If the task has not run yet show "No decision found yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
Smallest size: At the smallest size show the decision in a few words.
Refresh: Show the date and time the task last ran. Do not suggest the content is live.
Claude budget: The widget itself asks Claude 0 times a day. The task is one run each working morning; tell me before building if it would be more.
Locked phone: On a locked phone show only the count of waiting items. Never show the decision or a project name there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the one open decision that the most other work is waiting on: the decision in a line, and how many items wait on it.
2. **Source:** Set up one scheduled task that runs once each working morning and reads [my tracker], finds the open item that the most other items are blocked by, and writes its title and that count. The widget shows only what the task wrote; it reads no app itself.
3. **States:** If the task has not run yet show "No decision found yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
4. **Smallest size:** At the smallest size show the decision in a few words.
5. **Refresh:** Show the date and time the task last ran. Do not suggest the content is live.
6. **Claude budget:** The widget itself asks Claude 0 times a day. The task is one run each working morning; tell me before building if it would be more.
7. **Locked phone:** On a locked phone show only the count of waiting items. Never show the decision or a project name there.

## Known risks

- The task keeps running if the widget is removed from the Home Screen; delete it under Scheduled. Each run uses plan usage: see "Claude requests" in [LIMITS.md](../../LIMITS.md).
- It can only see blocking that is recorded in the tracker. If links between items are not kept up, the answer is a guess.
