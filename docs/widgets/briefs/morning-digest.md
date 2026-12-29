---
name: morning-digest
job: Show the three things I need to know before I start work
uses: scheduled-task
claude_requests_per_day: 0 (the task runs once each morning and counts toward the plan's usage, not toward the widget's own daily count; this is my reading of the help pages)
sizes: small upward; at small, the first line only
platforms: ios, android (on Android, Claude is told not to send email or messages from a widget's task)
lock_screen_safe: no (meeting titles, email subjects and task names)
status: ready
tested_on: null
screenshot: null
---
# Morning digest from a scheduled task

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show a morning digest of three lines: my first meeting, the one email that most needs a reply, and my top task.
Source: Set up one scheduled task that runs once each weekday morning, reads my calendar, my email and my task list, and writes the three lines. The widget shows only what the task wrote; it reads no app itself.
States: If the task has not run yet show "No digest yet". If the digest is from an earlier day show its date and "Not today's". If the task failed show "Digest failed" and the last one. The widget never asks Claude itself; if a usage notice shows, show it as it is.
Smallest size: At the smallest size show the first line only.
Refresh: Show the date and time the task last ran. Do not suggest the lines are live.
Claude budget: The widget itself asks Claude 0 times a day. The task is one run each weekday morning; tell me before building if it would be more.
Locked phone: On a locked phone show only "Digest ready" and the time. Never show a meeting title, an email subject, a sender or a task there.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show a morning digest of three lines: my first meeting, the one email that most needs a reply, and my top task.
2. **Source:** Set up one scheduled task that runs once each weekday morning, reads my calendar, my email and my task list, and writes the three lines. The widget shows only what the task wrote; it reads no app itself.
3. **States:** If the task has not run yet show "No digest yet". If the digest is from an earlier day show its date and "Not today's". If the task failed show "Digest failed" and the last one. The widget never asks Claude itself; if a usage notice shows, show it as it is.
4. **Smallest size:** At the smallest size show the first line only.
5. **Refresh:** Show the date and time the task last ran. Do not suggest the lines are live.
6. **Claude budget:** The widget itself asks Claude 0 times a day. The task is one run each weekday morning; tell me before building if it would be more.
7. **Locked phone:** On a locked phone show only "Digest ready" and the time. Never show a meeting title, an email subject, a sender or a task there.

## Known risks

- The task keeps running if the widget is removed from the Home Screen. To stop it, delete the task under Scheduled. See "Claude requests" and the rule on opening the app in [LIMITS.md](../LIMITS.md).
- Each run uses plan usage, and usage credits past the plan's limit if they are on.
- A widget fed by a task does not ask "Allow" for the apps the task reads, so check what the task was set up to read.
- This is the one pattern where more than one app can feed a widget. Asking for three apps in the widget itself would break the one-app rule.
