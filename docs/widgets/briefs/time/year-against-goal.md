---
name: year-against-goal
job: Show how far through the year we are beside how far through my goal I am
uses: none
claude_requests_per_day: 0 (two percentages worked out on the phone)
sizes: small upward; at small, the two percentages
platforms: ios, android (no difference known)
lock_screen_safe: yes (two percentages)
status: ready
tested_on: null
screenshot: null
---
# The year against my goal

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show two bars: how much of the year has passed, and how much of my goal of [number] [units] I have done. A button adds to the goal.
Source: No app and no website. Use only the goal and what I enter.
States: Before I enter anything show the goal at zero. When the goal is met show "Met". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the two percentages.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show two bars: how much of the year has passed, and how much of my goal of [number] [units] I have done. A button adds to the goal.
2. **Source:** No app and no website. Use only the goal and what I enter.
3. **States:** Before I enter anything show the goal at zero. When the goal is met show "Met". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the two percentages.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- State is shown by two bars. Ask for the words "ahead" or "behind" as well, so it does not depend on colour.
