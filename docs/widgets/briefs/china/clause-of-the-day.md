---
name: clause-of-the-day
job: Show one clause a day from my own playbook
uses: connector (Google Sheets)
claude_requests_per_day: 0 (a row read from my sheet and picked by the date)
sizes: small upward; at small, the clause's name
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (my firm's own wording)
status: ready
tested_on: null
screenshot: null
---
# Clause of the day

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one clause a day from my playbook: its name and its text. Pick the row by the day of the year, wrapping round.
Source: Use my Google Sheets connector to read the sheet [name], columns Name and Text, and nothing else. Read only.
States: If the sheet is empty show "No clauses yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the clause's name only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only the clause's name. Never show the text there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one clause a day from my playbook: its name and its text. Pick the row by the day of the year, wrapping round.
2. **Source:** Use my Google Sheets connector to read the sheet [name], columns Name and Text, and nothing else. Read only.
3. **States:** If the sheet is empty show "No clauses yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the clause's name only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only the clause's name. Never show the text there.

## Known risks

- A playbook is confidential to whoever owns it. Ask before putting your firm's wording on a phone widget: see [LOCK-SCREEN.md](../../LOCK-SCREEN.md).
- It shows your wording back to you. It does not review it and states no law.
- A clause longer than a few lines will not fit; the widget should cut at a sentence and say so.
