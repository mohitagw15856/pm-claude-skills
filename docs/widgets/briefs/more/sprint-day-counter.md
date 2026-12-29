---
name: sprint-day-counter
job: Show which day of the sprint it is and how many working days are left
uses: none
claude_requests_per_day: 0 (worked out on the phone from two values I give)
sizes: small upward; at small, "Day N of M" only
platforms: ios, android (no difference known)
lock_screen_safe: yes (two numbers)
status: ready
tested_on: null
screenshot: null
---
# Sprint day counter

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

From idea 17 of the twenty ([ledger](../../../WIDGETS-TWENTY.md)).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show "Day N of M" for my sprint and the working days left, from a start date of [date] and a length of [number] working days, Monday to Friday. When a sprint ends, start the next one the following working day.
Source: No app and no website. Use only the two values above.
States: At a weekend show "Weekend" and the days left. It never asks Claude, so a daily limit notice should not appear. There is nothing to load, so there is no error state.
Smallest size: At the smallest size show "Day N of M" only.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show "Day N of M" for my sprint and the working days left, from a start date of [date] and a length of [number] working days, Monday to Friday. When a sprint ends, start the next one the following working day.
2. **Source:** No app and no website. Use only the two values above.
3. **States:** At a weekend show "Weekend" and the days left. It never asks Claude, so a daily limit notice should not appear. There is nothing to load, so there is no error state.
4. **Smallest size:** At the smallest size show "Day N of M" only.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- It knows nothing about public holidays or a sprint that was cut short. Ask Claude in the same chat to change the start date when that happens.
- The idea also named a release date and a review queue length. Those are other jobs: `oldest-review` covers the queue.
