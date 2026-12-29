---
name: simo-puzzle
job: Show one clause with a drafting slip in it, and reveal the slip on a tap
uses: website (https://mohitagw15856.github.io/pm-claude-skills/widgets.json)
claude_requests_per_day: 0 (the puzzles are read from one public file and picked by the date)
sizes: small upward; at small, the puzzle's title
platforms: ios, android (no difference known)
lock_screen_safe: yes (made-up clauses)
status: ready
tested_on: null
screenshot: null
---
# Simo's slip of the day

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one short clause a day that has a drafting slip in it. A tap reveals what the slip is and the habit that catches it.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (list simoPuzzles; each has title, clause, why and lesson). Pick by the day of the year, wrapping round.
States: Before the first load show "Simo is thinking". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the puzzle's title only.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one short clause a day that has a drafting slip in it. A tap reveals what the slip is and the habit that catches it.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (list simoPuzzles; each has title, clause, why and lesson). Pick by the day of the year, wrapping round.
3. **States:** Before the first load show "Simo is thinking". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the puzzle's title only.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The clauses are invented for practice. Nothing here is legal advice and nothing states what the law is.
- There are only a dozen puzzles, so they come round quickly.
- Ask for text only; a drawing of Simo made by Claude would not be the mascot in `docs/BRAND.md`.
