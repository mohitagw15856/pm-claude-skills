---
name: simo-line
job: Show one of Simo's drafting habits each day
uses: website (https://mohitagw15856.github.io/pm-claude-skills/widgets.json)
claude_requests_per_day: 0 (the lines are read from one public file and picked by the date)
sizes: small upward; at small, the English line only and the Chinese line drops
platforms: ios, android (no difference known)
lock_screen_safe: yes (public text)
status: ready
tested_on: null
screenshot: null
---
# Simo's line of the day

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

From idea 13 of the twenty ([ledger](../../../WIDGETS-TWENTY.md)).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one line a day from Simo, the library's mascot: a drafting habit in English with the same line in Chinese.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (list simoLines; each entry has en and zh). Pick the entry by the day of the year, wrapping round.
States: Before the first load show "Simo is thinking". If a load fails keep the last line. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the English line only.
Refresh: Change the line when the date changes on the phone. No "updated" time is needed beyond today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one line a day from Simo, the library's mascot: a drafting habit in English with the same line in Chinese.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (list simoLines; each entry has en and zh). Pick the entry by the day of the year, wrapping round.
3. **States:** Before the first load show "Simo is thinking". If a load fails keep the last line. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the English line only.
5. **Refresh:** Change the line when the date changes on the phone. No "updated" time is needed beyond today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The lines are habits for careful drafting. They are not legal advice and state no law.
- The Chinese lines were written by the maintainer's assistant and have not all been read by a native speaker.
- Ask for text only. A drawing of Simo made by Claude would not be the mascot in `docs/BRAND.md`.
