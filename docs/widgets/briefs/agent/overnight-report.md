---
name: overnight-report
job: Show what my agent finished overnight and the one thing that needs me
uses: scheduled-task
claude_requests_per_day: 0 (the task is one run each morning and counts toward the plan's usage, not toward the widget's own daily count; this is a reading of the help pages)
sizes: small upward; at small, the count finished and whether anything needs me
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (task names and whatever the queue holds)
status: ready
tested_on: null
screenshot: null
---
# Overnight report

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show what my agent finished overnight: how many items it completed, and the one item that needs me, in a line.
Source: Set up one scheduled task that runs once each morning and works through the queue in [one list or tracker I name], then writes how many it finished and the one it could not finish without me. The widget shows only what the task wrote; it reads no app itself.
States: If the task has not run yet show "No report yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
Smallest size: At the smallest size show the number finished and "1 needs you" or "Nothing needs you".
Refresh: Show the date and time the task last ran. Do not suggest the content is live.
Claude budget: The widget itself asks Claude 0 times a day. The task is one run each morning; tell me before building if it would be more.
Locked phone: On a locked phone show only the two counts. Never show an item's name or any text from the queue there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show what my agent finished overnight: how many items it completed, and the one item that needs me, in a line.
2. **Source:** Set up one scheduled task that runs once each morning and works through the queue in [one list or tracker I name], then writes how many it finished and the one it could not finish without me. The widget shows only what the task wrote; it reads no app itself.
3. **States:** If the task has not run yet show "No report yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
4. **Smallest size:** At the smallest size show the number finished and "1 needs you" or "Nothing needs you".
5. **Refresh:** Show the date and time the task last ran. Do not suggest the content is live.
6. **Claude budget:** The widget itself asks Claude 0 times a day. The task is one run each morning; tell me before building if it would be more.
7. **Locked phone:** On a locked phone show only the two counts. Never show an item's name or any text from the queue there.

## Known risks

- The task keeps running if the widget is removed from the Home Screen; delete it under Scheduled. Each run uses plan usage: see "Claude requests" in [LIMITS.md](../../LIMITS.md).
- What "finished" means has to be said in the task: drafting a reply is not sending it. Ask for drafts only, and check them.
- A task that works a queue can use a lot of plan usage in one run. Give it a ceiling on items.
