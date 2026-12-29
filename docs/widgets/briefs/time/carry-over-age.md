---
name: carry-over-age
job: Show my top task and how many days it has rolled over
uses: none
claude_requests_per_day: 0 (one task and a counter on the phone)
sizes: small upward; at small, the days rolled over
platforms: ios, android (no difference known)
lock_screen_safe: no (the task's wording)
status: ready
tested_on: null
screenshot: null
---
# Carry-over age

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show my one top task and how many days it has rolled over undone. "Done" clears it; "New" lets me set the next one.
Source: No app and no website. The task and the counter live in the widget.
States: With no task show "Set a task". Add one to the count each day the task is not done. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the days rolled over.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only the number of days. Never show the task there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show my one top task and how many days it has rolled over undone. "Done" clears it; "New" lets me set the next one.
2. **Source:** No app and no website. The task and the counter live in the widget.
3. **States:** With no task show "Set a task". Add one to the count each day the task is not done. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the days rolled over.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only the number of days. Never show the task there.

## Known risks

- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- Setting a new task needs text. On iPhone that may mean a short list of preset tasks, or asking Claude in the chat.
