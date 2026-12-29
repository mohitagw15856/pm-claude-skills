---
name: competitor-changed
job: Show whether a competitor's public changelog changed this week
uses: scheduled-task
claude_requests_per_day: 0 (the task is one run each week and counts toward the plan's usage, not toward the widget's own daily count; this is a reading of the help pages)
sizes: small upward; at small, "Changed" or "No change"
platforms: ios, android (no difference known)
lock_screen_safe: yes (a public page and one word)
status: ready
tested_on: null
screenshot: null
---
# Competitor changed

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show whether [product]'s public changelog changed this week: "Changed" or "No change", and the newest entry's title if it changed.
Source: Set up one scheduled task that runs once each week and reads the public page [address], compares it with what it saw last week, and writes whether it changed and the newest entry's title. The widget shows only what the task wrote; it reads no app itself.
States: If the task has not run yet show "Not checked yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
Smallest size: At the smallest size show "Changed" or "No change".
Refresh: Show the date and time the task last ran. Do not suggest the content is live.
Claude budget: The widget itself asks Claude 0 times a day. The task is one run each week; tell me before building if it would be more.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show whether [product]'s public changelog changed this week: "Changed" or "No change", and the newest entry's title if it changed.
2. **Source:** Set up one scheduled task that runs once each week and reads the public page [address], compares it with what it saw last week, and writes whether it changed and the newest entry's title. The widget shows only what the task wrote; it reads no app itself.
3. **States:** If the task has not run yet show "Not checked yet". If what it wrote is from an earlier day show its date and "Not today's". If the task failed show "Task failed" and the last result. The widget never asks Claude itself; if a usage notice shows, show it as it is.
4. **Smallest size:** At the smallest size show "Changed" or "No change".
5. **Refresh:** Show the date and time the task last ran. Do not suggest the content is live.
6. **Claude budget:** The widget itself asks Claude 0 times a day. The task is one run each week; tell me before building if it would be more.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The task keeps running if the widget is removed from the Home Screen; delete it under Scheduled. Each run uses plan usage: see "Claude requests" in [LIMITS.md](../../LIMITS.md).
- You are responsible for the terms of the site, including any limit on automated reading.
- A page that reorders or restyles itself will read as changed when nothing new was announced.
