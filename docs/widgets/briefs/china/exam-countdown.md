---
name: exam-countdown
job: Show the days left to a national exam in China
uses: website (https://mohitagw15856.github.io/pm-claude-skills/widgets.json)
claude_requests_per_day: 0 (a date read from one public file)
sizes: small upward; at small, the days left
platforms: ios, android (no difference known)
lock_screen_safe: yes (a public exam date)
status: ready
tested_on: null
screenshot: null
---
# Exam countdown

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the days left to the next sitting of [高考, 考研 or 国考], with the date, and whether the date is confirmed.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field data.exams: each with a label, a date and confirmed).
States: Before the first load show "No date yet". If a load fails keep the last result and show "Could not update". On the day show "今天". If no future sitting is listed show "Date not announced". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the days left only.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the days left to the next sitting of [高考, 考研 or 国考], with the date, and whether the date is confirmed.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field data.exams: each with a label, a date and confirmed).
3. **States:** Before the first load show "No date yet". If a load fails keep the last result and show "Could not update". On the day show "今天". If no future sitting is listed show "Date not announced". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the days left only.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- A date marked unconfirmed is the library's estimate from the usual rule. Go by the official notice.
- Whether Claude widgets work for users in mainland China could not be confirmed.
