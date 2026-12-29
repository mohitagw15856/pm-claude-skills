---
name: deep-work-left
job: Show how many hours without a meeting are left today
uses: connector (a calendar)
claude_requests_per_day: 0 (worked out from event times)
sizes: small upward; at small, the hours left
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: yes (one number of hours; no event is named)
status: ready
tested_on: null
screenshot: null
---
# Deep work left today

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show how many hours are left today, between now and [end of my working day], that have no meeting in them, and the longest single gap.
Source: Use my calendar connector and nothing else. Read only.
States: If there are no meetings show the full hours left. If a load fails keep the last result and show "Could not update". After my working day ends show "Day over". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the hours left only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Show hours only, locked or not. Never show a meeting title.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show how many hours are left today, between now and [end of my working day], that have no meeting in them, and the longest single gap.
2. **Source:** Use my calendar connector and nothing else. Read only.
3. **States:** If there are no meetings show the full hours left. If a load fails keep the last result and show "Could not update". After my working day ends show "Day over". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the hours left only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Show hours only, locked or not. Never show a meeting title.

## Known risks

- It is as old as the last refresh, so the number runs ahead of the clock between refreshes.
- An all-day event or a "busy" block may count as a meeting. Say in the chat how to treat them.
