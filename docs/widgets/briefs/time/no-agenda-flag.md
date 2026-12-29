---
name: no-agenda-flag
job: Show whether my next meeting has an agenda
uses: connector (a calendar)
claude_requests_per_day: 0 (it checks whether the event description is empty)
sizes: small upward; at small, "Agenda" or "No agenda"
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: yes (one word and a time; the title is never shown)
status: ready
tested_on: null
screenshot: null
---
# No agenda flag

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show whether my next meeting has an agenda: "Agenda" or "No agenda", with its start time.
Source: Use my calendar connector and nothing else. Read only. Treat a description that is empty, or holds only a video link, as no agenda.
States: If there are no more meetings today show "No more meetings". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show "Agenda" or "No agenda".
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Show the word and the start time only, locked or not. Never show the title or the description.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show whether my next meeting has an agenda: "Agenda" or "No agenda", with its start time.
2. **Source:** Use my calendar connector and nothing else. Read only. Treat a description that is empty, or holds only a video link, as no agenda.
3. **States:** If there are no more meetings today show "No more meetings". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show "Agenda" or "No agenda".
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Show the word and the start time only, locked or not. Never show the title or the description.

## Known risks

- A description with any text counts as an agenda, including a pasted signature.
- An agenda kept in a linked document is not seen.
