---
name: new-contributor-waiting
job: Show the oldest open pull request from a first-time contributor
uses: connector (GitHub)
claude_requests_per_day: 0 (read from GitHub)
sizes: small upward; at small, the days waiting
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (names and titles in a private repository; the day count alone is safe for a public one)
status: ready
tested_on: null
screenshot: null
---
# New contributor waiting

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: For [owner/name], show the oldest open pull request from someone who has not had one merged there before: who, the title, and the days it has waited.
Source: Use my GitHub connector and nothing else. Read only.
States: If there is none show "Nobody waiting". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the days waiting only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show the days only.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** For [owner/name], show the oldest open pull request from someone who has not had one merged there before: who, the title, and the days it has waited.
2. **Source:** Use my GitHub connector and nothing else. Read only.
3. **States:** If there is none show "Nobody waiting". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the days waiting only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show the days only.

## Known risks

- Whether the connector can tell a first-time contributor from a returning one is not stated on the help pages. If it cannot, Claude should say so.
- First impressions matter most here, which is why this is separate from the general review queue.
