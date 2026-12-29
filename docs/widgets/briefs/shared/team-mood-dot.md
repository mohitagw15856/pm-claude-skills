---
name: team-mood-dot
job: Show today's row of one-tap moods from a shared sheet
uses: connector (Google Sheets)
claude_requests_per_day: 0 (one row read from a shared sheet)
sizes: small upward; at small, how many have answered today
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (who answered and how)
status: ready
tested_on: null
screenshot: null
---
# Team mood dot

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show today's row from my team's mood sheet: one dot for each person who has answered, marked "Good", "OK" or "Hard", and how many have not answered yet.
Source: Use my Google Sheets connector to read the sheet [name], one row for each day and one column for each person, and nothing else. Read only.
States: If today has no row show "Nobody yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show how many have answered out of how many.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only the count answered. Never show a name or a mood there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show today's row from my team's mood sheet: one dot for each person who has answered, marked "Good", "OK" or "Hard", and how many have not answered yet.
2. **Source:** Use my Google Sheets connector to read the sheet [name], one row for each day and one column for each person, and nothing else. Read only.
3. **States:** If today has no row show "Nobody yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show how many have answered out of how many.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only the count answered. Never show a name or a mood there.

## Known risks

- Each person makes their own widget from this prompt; the sheet is what is shared. People enter their mood in the sheet.
- A mood beside a name is personal. Agree as a team who can see the sheet, and consider columns without names.
- Three moods shown as dots need a letter or a shape each, not colour alone.
