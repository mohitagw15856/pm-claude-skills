---
name: six-minute-units
job: Tally blocks of time for today with one tap each
uses: none
claude_requests_per_day: 0 (a counter on the phone)
sizes: small upward; at small, today's total in hours
platforms: ios, android (no difference known)
lock_screen_safe: yes (one total; no client or matter is ever entered)
status: ready
tested_on: null
screenshot: null
---
# Six-minute units

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Tally time in units of six minutes: a "+1" button adds a unit and "-1" removes one. Show today's units and the same as hours, and this week's total.
Source: No app and no website. The counts live in the widget. There is no field for a client, a matter or a description.
States: Start each day at 0. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show today's total in hours.
Refresh: Reset the day when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Show totals only, locked or not. The widget holds no names to show.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Tally time in units of six minutes: a "+1" button adds a unit and "-1" removes one. Show today's units and the same as hours, and this week's total.
2. **Source:** No app and no website. The counts live in the widget. There is no field for a client, a matter or a description.
3. **States:** Start each day at 0. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show today's total in hours.
5. **Refresh:** Reset the day when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Show totals only, locked or not. The widget holds no names to show.

## Known risks

- This is a private tally to check against your real time record. It is not a time recording system and holds nothing a bill could be drawn from.
- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- See [LOCK-SCREEN.md](../../LOCK-SCREEN.md) before adding anything that names a client.
