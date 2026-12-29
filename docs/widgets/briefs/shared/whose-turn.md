---
name: whose-turn
job: Show whose turn it is, from a sheet everyone can edit
uses: connector (Google Sheets)
claude_requests_per_day: 0 (one row read from a shared sheet)
sizes: small upward; at small, the name
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (names of the people I live or work with)
status: ready
tested_on: null
screenshot: null
---
# Whose turn

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show whose turn it is for [the chore or the rota]: the name in the first row of my sheet whose "Done" column is empty.
Source: Use my Google Sheets connector to read the sheet [name], columns Name and Done, and nothing else. Read only.
States: If every row is done show "Round finished". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the name only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only "Your turn" or "Not your turn". Never show anyone's name there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show whose turn it is for [the chore or the rota]: the name in the first row of my sheet whose "Done" column is empty.
2. **Source:** Use my Google Sheets connector to read the sheet [name], columns Name and Done, and nothing else. Read only.
3. **States:** If every row is done show "Round finished". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the name only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only "Your turn" or "Not your turn". Never show anyone's name there.

## Known risks

- A widget cannot be shared, so each person makes their own from this prompt and points it at the same sheet. The sheet is what is shared.
- Marking a turn done happens in the sheet, not on the widget, unless you ask for a button and allow changes; then check the "Allow" sheet.
- It is as fresh as the last refresh, so two people can both see the same turn for a while.
