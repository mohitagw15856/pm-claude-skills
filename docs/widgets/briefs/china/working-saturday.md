---
name: working-saturday
job: Show whether the coming weekend has a make-up working day in mainland China
uses: website (https://mohitagw15856.github.io/pm-claude-skills/widgets.json)
claude_requests_per_day: 0 (dates read from one public file and compared with today)
sizes: small upward; at small, "Working" or "Rest"
platforms: ios, android (no difference known)
lock_screen_safe: yes (public calendar dates)
status: ready
tested_on: null
screenshot: null
---
# Is this weekend a working day?

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show whether this coming Saturday or Sunday is a make-up working day (调休) in mainland China: "Working" with the date, or "Rest". Beneath, show the next public holiday and the days until it.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field data.cnWorkdays: for each year, a list of holidays and a list of workdays).
States: Before the first load show "No calendar yet". If a load fails keep the last result and show "Could not update". If today is past the last date in the file show "Calendar needs updating". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show "Working" or "Rest".
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show whether this coming Saturday or Sunday is a make-up working day (调休) in mainland China: "Working" with the date, or "Rest". Beneath, show the next public holiday and the days until it.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field data.cnWorkdays: for each year, a list of holidays and a list of workdays).
3. **States:** Before the first load show "No calendar yet". If a load fails keep the last result and show "Could not update". If today is past the last date in the file show "Calendar needs updating". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show "Working" or "Rest".
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The dates come from the library's own file, which says of itself that it has not been compared date by date with the State Council notice. Check the notice for anything that matters.
- It says which days are working days. It says nothing about what a contract means by a working day.
- Whether Claude widgets work for users in mainland China could not be confirmed.
