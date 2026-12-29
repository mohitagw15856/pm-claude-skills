---
name: future-self-drip
job: Show one new line each week from a letter I wrote
uses: none
claude_requests_per_day: 0 (the letter is written in when the widget is made)
sizes: small upward; at small, this week's line
platforms: ios, android (no difference known)
lock_screen_safe: no (a private letter)
status: ready
tested_on: null
screenshot: null
---
# A line a week from my past self

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one line each week from this letter, in order, one new line every [day of the week]: [my letter, one thought per line].
Source: No app and no website. The letter is written into the widget.
States: After the last line show "That was the last line" and the date the letter was written. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show this week's line, cut at a word if it must be.
Refresh: Change the line when the week changes on the phone. Show which line of how many this is.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only "Line N of M". Never show the line there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one line each week from this letter, in order, one new line every [day of the week]: [my letter, one thought per line].
2. **Source:** No app and no website. The letter is written into the widget.
3. **States:** After the last line show "That was the last line" and the date the letter was written. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show this week's line, cut at a word if it must be.
5. **Refresh:** Change the line when the week changes on the phone. Show which line of how many this is.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only "Line N of M". Never show the line there.

## Known risks

- The whole letter is visible in the chat where the widget was made.
- A long line will not fit a small widget. Write short lines.
