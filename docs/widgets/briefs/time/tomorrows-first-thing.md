---
name: tomorrows-first-thing
job: Show the first event of tomorrow, for the bedside
uses: connector (a calendar)
claude_requests_per_day: 0 (one event read from the calendar)
sizes: small upward; at small, the start time
platforms: ios, android (on iPhone a small widget can also show in StandBy; Android has no Lock Screen widget)
lock_screen_safe: no (an event title)
status: ready
tested_on: null
screenshot: null
---
# Tomorrow's first thing

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the first event on my calendar tomorrow: its start time and title. Before noon show today's next event instead.
Source: Use my calendar connector and nothing else. Read only.
States: If tomorrow is empty show "Nothing tomorrow". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the start time only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only the start time. Never show the title there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the first event on my calendar tomorrow: its start time and title. Before noon show today's next event instead.
2. **Source:** Use my calendar connector and nothing else. Read only.
3. **States:** If tomorrow is empty show "Nothing tomorrow". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the start time only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only the start time. Never show the title there.

## Known risks

- StandBy shows the small size, which is why the smallest size carries the time alone.
- Whether the content is fresh by bedtime depends on when the phone last refreshed it.
