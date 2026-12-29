---
name: sponsor-reach
job: Show how many people saw the pm-claude-skills repository in the last 14 days
uses: website (https://mohitagw15856.github.io/pm-claude-skills/sponsor-reach.json)
claude_requests_per_day: 0 (figures are read from one public file)
sizes: small upward; at small, unique visitors only
platforms: ios, android (no difference known)
lock_screen_safe: yes (the figures are published on the site)
status: ready
tested_on: null
screenshot: null
---
# Sponsor reach

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

From idea 12 of the twenty ([ledger](../../../WIDGETS-TWENTY.md)).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the reach of the pm-claude-skills repository over the last 14 days: unique visitors, views, and the date the figures were taken.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/sponsor-reach.json (fields uniques14, views14, asOf).
States: Before the first load show "No figures yet". If a load fails keep the last figures and show "Could not update". If asOf is more than a week old, say so. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show unique visitors only.
Refresh: Show the asOf date from the file as well as the time of the last load; the two differ.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the reach of the pm-claude-skills repository over the last 14 days: unique visitors, views, and the date the figures were taken.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/sponsor-reach.json (fields uniques14, views14, asOf).
3. **States:** Before the first load show "No figures yet". If a load fails keep the last figures and show "Could not update". If asOf is more than a week old, say so. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show unique visitors only.
5. **Refresh:** Show the asOf date from the file as well as the time of the last load; the two differ.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- These are the repository's figures, not a count of people who saw one sponsor's logo. Nothing measures that.
- No sponsor name or logo is shown by this widget, on purpose: it is for a sponsor to read, not an advert.
- The file is rebuilt by a scheduled job; if that job fails the figures go stale, which is why asOf is shown.
