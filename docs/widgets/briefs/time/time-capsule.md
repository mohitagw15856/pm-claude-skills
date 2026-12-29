---
name: time-capsule
job: Keep a note sealed until a date, then show it
uses: none
claude_requests_per_day: 0 (the note and the date are written in when the widget is made)
sizes: small upward; at small, the days left, or the note's first line
platforms: ios, android (no difference known)
lock_screen_safe: no (after the date, the note shows)
status: ready
tested_on: null
screenshot: null
---
# Time capsule

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Keep this note sealed until [date], showing only the days left; from that date show the note: [my note].
Source: No app and no website. The note and the date are written into the widget.
States: Before the date show "Sealed" and the days left. On and after the date show the note. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the days left, or after the date the note's first line.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only "Sealed" and the days left. Never show the note there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Keep this note sealed until [date], showing only the days left; from that date show the note: [my note].
2. **Source:** No app and no website. The note and the date are written into the widget.
3. **States:** Before the date show "Sealed" and the days left. On and after the date show the note. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the days left, or after the date the note's first line.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only "Sealed" and the days left. Never show the note there.

## Known risks

- The note is in the chat where the widget was made and in the widget's page, so it is sealed from a glance, not from you.
- A change asked of Claude later can reset it.
