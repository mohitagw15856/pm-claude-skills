---
name: quiet-widget
job: Show nothing unless something needs me
uses: scheduled-task
claude_requests_per_day: 0 (the task is one run each working morning and counts toward the plan's usage, not toward the widget's own daily count; this is a reading of the help pages)
sizes: small upward; at small, "All quiet", or the one line
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (when it speaks, the line can name anything)
status: ready
tested_on: null
screenshot: null
---
# Quiet widget

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show "All quiet" unless something needs me today; then show that one thing in a line.
Source: Set up one scheduled task that runs once each working morning and checks [the two or three things I name, for example failed builds and overdue replies], and writes either "All quiet" or the single most urgent line. The widget shows only what the task wrote; it reads no app itself.
States: If the task has not run yet show "Not checked yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
Smallest size: At the smallest size show "All quiet" or the one line.
Refresh: Show the date and time the task last ran. Do not suggest the content is live.
Claude budget: The widget itself asks Claude 0 times a day. The task is one run each working morning; tell me before building if it would be more.
Locked phone: On a locked phone show only "All quiet" or "1 thing needs you". Never show the line itself there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show "All quiet" unless something needs me today; then show that one thing in a line.
2. **Source:** Set up one scheduled task that runs once each working morning and checks [the two or three things I name, for example failed builds and overdue replies], and writes either "All quiet" or the single most urgent line. The widget shows only what the task wrote; it reads no app itself.
3. **States:** If the task has not run yet show "Not checked yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
4. **Smallest size:** At the smallest size show "All quiet" or the one line.
5. **Refresh:** Show the date and time the task last ran. Do not suggest the content is live.
6. **Claude budget:** The widget itself asks Claude 0 times a day. The task is one run each working morning; tell me before building if it would be more.
7. **Locked phone:** On a locked phone show only "All quiet" or "1 thing needs you". Never show the line itself there.

## Known risks

- The task keeps running if the widget is removed from the Home Screen; delete it under Scheduled. Each run uses plan usage: see "Claude requests" in [LIMITS.md](../../LIMITS.md).
- "All quiet" from a task that failed silently is worse than no widget. That is why the last run time must show.
- A widget cannot notify. This only helps if you look at the Home Screen.
