---
name: pace-needed
job: Show how much I must do each day to finish by my date
uses: none
claude_requests_per_day: 0 (arithmetic on the phone from numbers I enter)
sizes: small upward; at small, the amount needed today
platforms: ios, android (no difference known)
lock_screen_safe: yes (two numbers about a book or a course)
status: ready
tested_on: null
screenshot: null
---
# Pace needed

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show how many [pages] a day I need to finish [total] by [date], recalculated each day from what I have done. A button adds what I did today.
Source: No app and no website. Use only the total, the date and what I enter.
States: Before I enter anything show the pace from zero done. If the date has passed show "Date passed" and what is left. When I finish show "Done". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the amount needed today only.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show how many [pages] a day I need to finish [total] by [date], recalculated each day from what I have done. A button adds what I did today.
2. **Source:** No app and no website. Use only the total, the date and what I enter.
3. **States:** Before I enter anything show the pace from zero done. If the date has passed show "Date passed" and what is left. When I finish show "Done". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the amount needed today only.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- On iPhone, entering a number may need a step of buttons, such as plus one and plus ten; typed text in a widget is described on the Android help page only.
