---
name: life-in-weeks
job: Show my life as a grid of weeks, the lived ones filled
uses: none
claude_requests_per_day: 0 (worked out on the phone from one date)
sizes: small upward; at small, the number of weeks lived
platforms: ios, android (no difference known)
lock_screen_safe: no (it gives away my date of birth)
status: ready
tested_on: null
screenshot: null
---
# Life in weeks

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show a grid with one dot for every week of a life of [number] years, the weeks since [date of birth] filled, and the count of weeks lived.
Source: No app and no website. Use only the date and the number above.
States: There is nothing to load, so there is no empty or error state. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the number of weeks lived only.
Refresh: Fill one more dot each week. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only nothing from this widget. Never show the grid or the count there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show a grid with one dot for every week of a life of [number] years, the weeks since [date of birth] filled, and the count of weeks lived.
2. **Source:** No app and no website. Use only the date and the number above.
3. **States:** There is nothing to load, so there is no empty or error state. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the number of weeks lived only.
5. **Refresh:** Fill one more dot each week. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only nothing from this widget. Never show the grid or the count there.

## Known risks

- A grid of several thousand dots may not fit or may be slow to draw. If Claude says so, ask for years as rows of months.
- Some people find this motivating and some find it bleak. Try it for a week.
