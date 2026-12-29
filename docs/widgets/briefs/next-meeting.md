---
name: next-meeting
job: Show my next meeting today and the first line of its notes
uses: connector (a calendar such as Google Calendar)
claude_requests_per_day: 0 (time, title and the first line of the event description are shown as they are; nothing is summarised)
sizes: small upward; at small, start time and title, and the prep line drops
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (meeting titles and notes can name people and clients)
status: ready
tested_on: null
screenshot: null
---
# Next meeting with prep notes

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show my next meeting today: start time, title, and the first line of the event's description as the prep note.
Source: Use my calendar connector and nothing else. Read only; never change an event.
States: If there are no more meetings today show "Nothing else today". If the event has no description show "No prep note". If a load fails keep the last meeting and show "Could not update". If the meeting shown has already started, say "Started". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the start time and title only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show the start time only. Never show the title, the note or any name there.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show my next meeting today: start time, title, and the first line of the event's description as the prep note.
2. **Source:** Use my calendar connector and nothing else. Read only; never change an event.
3. **States:** If there are no more meetings today show "Nothing else today". If the event has no description show "No prep note". If a load fails keep the last meeting and show "Could not update". If the meeting shown has already started, say "Started". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the start time and title only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show the start time only. Never show the title, the note or any name there.

## Known risks

- The prep note is whatever is in the event description. If that is empty, or is a video link, the line is useless. A version that asks Claude to write the note would cost one request for each new meeting and needs a budget.
- Claude can miss a private value when marking what to hide. Check the locked phone yourself before relying on line 7.
- The meeting shown is as old as the last refresh, so a meeting moved ten minutes ago may still show the old time.
