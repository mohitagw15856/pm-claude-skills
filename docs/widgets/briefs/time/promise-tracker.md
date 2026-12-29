---
name: promise-tracker
job: Show the things I said I would do, with days left on each
uses: none
claude_requests_per_day: 0 (a list I keep on the phone)
sizes: small upward; at small, the nearest promise and its days left
platforms: ios, android (adding a promise by typing is described on the Android help page; on iPhone ask Claude to add them in the chat)
lock_screen_safe: no (what I promised, and to whom)
status: ready
tested_on: null
screenshot: null
---
# Promise tracker

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show my open promises, nearest first: each in a few words with the days left. A tap marks one kept.
Source: No app and no website. The list lives in the widget.
States: With no promises show "Nothing promised". Show an overdue one first with "Overdue" in words. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the nearest promise and its days left.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only how many are open and how many overdue. Never show a promise or a name there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show my open promises, nearest first: each in a few words with the days left. A tap marks one kept.
2. **Source:** No app and no website. The list lives in the widget.
3. **States:** With no promises show "Nothing promised". Show an overdue one first with "Overdue" in words. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the nearest promise and its days left.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only how many are open and how many overdue. Never show a promise or a name there.

## Known risks

- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- Adding a promise is the hard part. On iPhone each new one may mean asking Claude in the chat, and some changes there clear what the widget holds.
