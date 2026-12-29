---
name: log-one-thing
job: Count one thing I do, with a single tap
uses: none
claude_requests_per_day: 0 (a counter on the phone)
sizes: small upward; at small, today's count
platforms: ios, android (on iPhone the button can also be a Control Center control or the Action button; Android has neither)
lock_screen_safe: yes (a count of something I chose to count)
status: ready
tested_on: null
screenshot: null
---
# Log one thing

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Count [one thing, for example glasses of water] with a "+1" button: today's count against a goal of [number], and the last few days as dots.
Source: No app and no website. The counts live in the widget.
States: Start each day at 0. When the goal is met show "Goal met" in words. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show today's count only.
Refresh: Reset when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Count [one thing, for example glasses of water] with a "+1" button: today's count against a goal of [number], and the last few days as dots.
2. **Source:** No app and no website. The counts live in the widget.
3. **States:** Start each day at 0. When the goal is met show "Goal met" in words. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show today's count only.
5. **Refresh:** Reset when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- If what you count is private, keep this widget off the Lock Screen.
- This is a tally, not health advice or a medical record.
