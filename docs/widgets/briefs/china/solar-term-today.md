---
name: solar-term-today
job: Show the current solar term and the days to the next
uses: website (https://mohitagw15856.github.io/pm-claude-skills/widgets.json)
claude_requests_per_day: 0 (dates read from one public file)
sizes: small upward; at small, the current term
platforms: ios, android (no difference known)
lock_screen_safe: yes (a calendar term)
status: ready
tested_on: null
screenshot: null
---
# Solar term today

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the current solar term (节气) in Chinese with its English name, and the next one with the days until it.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field data.solarTerms: a list of name and date pairs, Beijing time).
States: Before the first load show "No calendar yet". If a load fails keep the last result and show "Could not update". If today is past the last date in the file show "Calendar needs updating". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the current term in Chinese.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the current solar term (节气) in Chinese with its English name, and the next one with the days until it.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field data.solarTerms: a list of name and date pairs, Beijing time).
3. **States:** Before the first load show "No calendar yet". If a load fails keep the last result and show "Could not update". If today is past the last date in the file show "Calendar needs updating". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the current term in Chinese.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The dates are in Beijing time. Far from that time zone a term can begin a day earlier or later on your calendar.
- The file carries the Chinese names only; the English names are for Claude to supply, so check them.
