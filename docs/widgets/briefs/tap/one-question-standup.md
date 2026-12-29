---
name: one-question-standup
job: Record how today went with one tap, and show the last weeks as dots
uses: none
claude_requests_per_day: 0 (one mark a day kept on the phone)
sizes: small upward; at small, today's mark in a word
platforms: ios, android (no difference known)
lock_screen_safe: yes (three generic words and dots)
status: ready
tested_on: null
screenshot: null
---
# One-question stand-up

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Ask one question each working day, "How did today go?", with three buttons: "Moved", "Stuck", "Off". Show the last four weeks as a row of dots.
Source: No app and no website. The marks live in the widget.
States: Before today's tap show the question. After it show the word chosen, with a way to change it. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show today's word, or "?" before I have tapped.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Ask one question each working day, "How did today go?", with three buttons: "Moved", "Stuck", "Off". Show the last four weeks as a row of dots.
2. **Source:** No app and no website. The marks live in the widget.
3. **States:** Before today's tap show the question. After it show the word chosen, with a way to change it. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show today's word, or "?" before I have tapped.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- Three states shown as coloured dots need a shape or a letter each as well.
