---
name: next-deadline-count
job: Show the number of days until the next calendar event I marked as a deadline
uses: connector (a calendar)
claude_requests_per_day: 0 (a date is read and the days are counted on the phone)
sizes: small upward; at small, the number of days only
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: yes (a number and a date only; the event title is never shown anywhere on the widget)
status: ready
tested_on: null
screenshot: null
---
# Days to my next deadline

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

From idea 16 of the twenty ([ledger](../../../WIDGETS-TWENTY.md)).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the number of calendar days until my next event whose title starts with [tag, for example "[D]"], and that event's date. Show nothing else about the event.
Source: Use my calendar connector and nothing else. Read only.
States: If there is no tagged event show "No deadline marked". If a load fails keep the last date, count from it, and show "Could not update". On the day show "Today". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the number of days only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Never show the event title, description, location or guests, on a locked phone or an unlocked one. Number and date only.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the number of calendar days until my next event whose title starts with [tag, for example "[D]"], and that event's date. Show nothing else about the event.
2. **Source:** Use my calendar connector and nothing else. Read only.
3. **States:** If there is no tagged event show "No deadline marked". If a load fails keep the last date, count from it, and show "Could not update". On the day show "Today". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the number of days only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Never show the event title, description, location or guests, on a locked phone or an unlocked one. Number and date only.

## Known risks

- It counts days to a date you entered. It does not work out any deadline, and it states no law: a filing or limitation date has to come from a qualified person.
- Line 7 depends on Claude building it as asked. Read the widget on your own phone before putting it on a Lock Screen: see [LOCK-SCREEN.md](../../LOCK-SCREEN.md).
- It counts calendar days, not working days or court days.
- If the date is stale the count is still worked out from it, so a moved deadline shows wrong until the next load.
