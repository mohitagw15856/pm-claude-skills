---
name: oldest-review
job: Show the oldest open pull request that is waiting for my review
uses: connector (GitHub)
claude_requests_per_day: 0 (repository, title and age come straight from GitHub)
sizes: small upward; at small, days waiting and repository, and the title drops
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (private repository names and pull request titles)
status: ready
tested_on: null
screenshot: null
---
# Oldest pull request waiting on my review

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the oldest open pull request where my review is requested: repository, title, and how many days it has waited.
Source: Use my GitHub connector and nothing else. Read only; never approve, comment or merge.
States: If nothing is waiting show "Nothing to review". If a load fails keep the last one and show "Could not update". If the data is more than a day old, say so beside the time. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the number of days and the repository name only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show the number of days only. Never show a repository name or a title there.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the oldest open pull request where my review is requested: repository, title, and how many days it has waited.
2. **Source:** Use my GitHub connector and nothing else. Read only; never approve, comment or merge.
3. **States:** If nothing is waiting show "Nothing to review". If a load fails keep the last one and show "Could not update". If the data is more than a day old, say so beside the time. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the number of days and the repository name only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show the number of days only. Never show a repository name or a title there.

## Known risks

- What "waiting on my review" means depends on what the GitHub connector can query. If it cannot filter by requested reviewer, Claude should say so before building.
- A team review request (not addressed to you by name) may or may not be counted.
- After you review, the widget still shows the old one until the phone next refreshes it.
