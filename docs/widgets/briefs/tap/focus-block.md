---
name: focus-block
job: Start a focus block with one tap and show when it ends
uses: none
claude_requests_per_day: 0 (one start time kept on the phone)
sizes: small upward; at small, the time the block ends
platforms: ios, android (a widget does not ring; on Android the help page says so outright)
lock_screen_safe: yes (a time)
status: ready
tested_on: null
screenshot: null
---
# Focus block

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: A "Start" button begins a focus block of [number] minutes. Show the time it ends, and after that time show "Block over" until I start another. Count the blocks finished today.
Source: No app and no website. The start time lives in the widget.
States: With no block running show "Start" and today's count. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the time the block ends.
Refresh: Show the end time as a clock time, not a ticking countdown, so it is right whenever the widget is drawn.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** A "Start" button begins a focus block of [number] minutes. Show the time it ends, and after that time show "Block over" until I start another. Count the blocks finished today.
2. **Source:** No app and no website. The start time lives in the widget.
3. **States:** With no block running show "Start" and today's count. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the time the block ends.
5. **Refresh:** Show the end time as a clock time, not a ticking countdown, so it is right whenever the widget is drawn.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- It cannot ring or notify, so you have to look. Use the phone's timer if you need a sound.
- "Block over" appears when the phone next draws the widget after the end time, which may be late.
