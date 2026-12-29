---
name: release-readiness
job: Show whether main is ready to release
uses: connector (GitHub)
claude_requests_per_day: 0 (read from GitHub)
sizes: small upward; at small, "Ready" or "Not ready"
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (a private repository's state; the one word alone is safe for a public one)
status: ready
tested_on: null
screenshot: null
---
# Release readiness

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: For [owner/name], show "Ready" or "Not ready": ready means the latest checks on the main branch pass. Beneath, show how many commits there are since the last release.
Source: Use my GitHub connector and nothing else. Read only; never tag or release.
States: If a load fails keep the last result and show "Could not update". If checks are still running show "Checks running". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show "Ready" or "Not ready".
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show the one word only.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** For [owner/name], show "Ready" or "Not ready": ready means the latest checks on the main branch pass. Beneath, show how many commits there are since the last release.
2. **Source:** Use my GitHub connector and nothing else. Read only; never tag or release.
3. **States:** If a load fails keep the last result and show "Could not update". If checks are still running show "Checks running". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show "Ready" or "Not ready".
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show the one word only.

## Known risks

- Passing checks is necessary, not sufficient. It says nothing about the changelog or the version files.
- Whether the connector exposes check results is not stated on the help pages.
