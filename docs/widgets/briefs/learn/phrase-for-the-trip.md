---
name: phrase-for-the-trip
job: Show one useful phrase a day until I travel
uses: none
claude_requests_per_day: 0 (the phrases are written in when the widget is made)
sizes: small upward; at small, the phrase
platforms: ios, android (no difference known)
lock_screen_safe: yes (travel phrases and a day count)
status: ready
tested_on: null
screenshot: null
---
# Phrase for the trip

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one phrase a day in [language] for a trip to [city] on [date]: the phrase, how to say it, and its meaning, with the days left. Start with the phrases a visitor needs first.
Source: No app and no website. Write a phrase for each day until the trip into the widget.
States: After the trip date show "Have a good trip" and stop. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the phrase only.
Refresh: Change when the date changes on the phone. Show today's date.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one phrase a day in [language] for a trip to [city] on [date]: the phrase, how to say it, and its meaning, with the days left. Start with the phrases a visitor needs first.
2. **Source:** No app and no website. Write a phrase for each day until the trip into the widget.
3. **States:** After the trip date show "Have a good trip" and stop. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the phrase only.
5. **Refresh:** Change when the date changes on the phone. Show today's date.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The phrases are written by Claude and can be wrong or too formal. Check a few with a speaker.
- For a language in another script, ask for romanisation outright.
