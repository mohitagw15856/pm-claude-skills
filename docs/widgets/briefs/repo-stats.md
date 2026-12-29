---
name: repo-stats
job: Show the star count and last week's npm downloads for pm-claude-skills
uses: website (api.github.com and api.npmjs.org, public, no key)
claude_requests_per_day: 0 (two numbers are read from public JSON; nothing is written by Claude)
sizes: small upward; at small, stars only and the downloads figure drops
platforms: ios, android (no difference known)
lock_screen_safe: yes (both numbers are public)
status: ready
tested_on: null
screenshot: null
---
# Repository stats

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show two numbers for the GitHub repository mohitagw15856/pm-claude-skills: its stars, and its npm downloads in the last week.
Source: Read public JSON only, with no key: https://api.github.com/repos/mohitagw15856/pm-claude-skills (field stargazers_count) and https://api.npmjs.org/downloads/point/last-week/pm-claude-skills (field downloads).
States: Before the first load show "No data yet". If a load fails, keep the last numbers and show "Could not update". If the numbers are more than a day old, say so beside the time. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the stars only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show two numbers for the GitHub repository mohitagw15856/pm-claude-skills: its stars, and its npm downloads in the last week.
2. **Source:** Read public JSON only, with no key: https://api.github.com/repos/mohitagw15856/pm-claude-skills (field stargazers_count) and https://api.npmjs.org/downloads/point/last-week/pm-claude-skills (field downloads).
3. **States:** Before the first load show "No data yet". If a load fails, keep the last numbers and show "Could not update". If the numbers are more than a day old, say so beside the time. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the stars only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- It reads two addresses, so there are two sites to allow, and the seven-line rule of one source is bent. A single-file alternative: `https://mohitagw15856.github.io/pm-claude-skills/sponsor-reach.json` holds both (fields `stars` and `npmWeek`), but is only as fresh as the site's last build.
- GitHub limits how many calls an address without a key can make in an hour. On a shared network the stars figure may fail to load.
- The help pages do not say which public addresses a widget can reach. Both answered from a laptop on 2026-12-29; neither was tried from a widget.
