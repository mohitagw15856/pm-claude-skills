---
name: stroke-of-the-day
job: Show one character a day with the order of its strokes
uses: none
claude_requests_per_day: 0 (the characters are written in when the widget is made)
sizes: small upward; at small, the character
platforms: ios, android (no difference known)
lock_screen_safe: yes (a character and its meaning)
status: ready
tested_on: null
screenshot: null
---
# Character of the day

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one [Chinese or Japanese] character a day for a learner at [level]: the character, its reading, its meaning, the number of strokes, and the strokes listed in order by name.
Source: No app and no website. Write 60 characters into the widget and move to the next each day.
States: When the list ends start again. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the character only.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one [Chinese or Japanese] character a day for a learner at [level]: the character, its reading, its meaning, the number of strokes, and the strokes listed in order by name.
2. **Source:** No app and no website. Write 60 characters into the widget and move to the next each day.
3. **States:** When the list ends start again. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the character only.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- Drawing each stroke as a picture may be more than a widget can do. This asks for the strokes by name; ask for pictures and see what Claude says.
- Stroke order written by Claude can be wrong. Check against a dictionary.
