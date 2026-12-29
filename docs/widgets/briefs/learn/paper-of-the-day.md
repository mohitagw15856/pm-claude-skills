---
name: paper-of-the-day
job: Show the newest paper in one field
uses: website (export.arxiv.org, a public feed, no key)
claude_requests_per_day: 0 (a title read from a public feed)
sizes: small upward; at small, the title, cut at a word
platforms: ios, android (no difference known)
lock_screen_safe: yes (a public title)
status: ready
tested_on: null
screenshot: null
---
# Newest paper in my field

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the newest paper in the arXiv category [for example cs.AI]: its title and first author. Tapping opens it.
Source: Read one public feed, no key: https://export.arxiv.org/api/query?search_query=cat:[category]&sortBy=submittedDate&max_results=1
States: Before the first load show "No paper yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the title, cut at a word.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the newest paper in the arXiv category [for example cs.AI]: its title and first author. Tapping opens it.
2. **Source:** Read one public feed, no key: https://export.arxiv.org/api/query?search_query=cat:[category]&sortBy=submittedDate&max_results=1
3. **States:** Before the first load show "No paper yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the title, cut at a word.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The feed is XML, not JSON. If the widget cannot read it, Claude should say so before building.
- You are responsible for the terms of the site, including any limit on automated reading. arXiv asks automated readers to go slowly.
- The address answered from a laptop on 2026-12-29; it was not tried from a widget.
