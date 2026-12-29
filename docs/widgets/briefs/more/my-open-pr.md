---
name: my-open-pr
job: Show the state of my newest open pull request in one repository
uses: connector (GitHub)
claude_requests_per_day: 0 (state is read from GitHub)
sizes: small upward; at small, checks passing or failing only
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (pull request titles)
status: ready
tested_on: null
screenshot: null
---
# My open pull request

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

From idea 14 of the twenty ([ledger](../../../WIDGETS-TWENTY.md)).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: For the repository [owner/name], show my newest open pull request: whether its checks pass, and whether it is waiting for review, has changes requested, or is approved.
Source: Use my GitHub connector and nothing else. Read only.
States: If I have none open show "No open pull request". If a load fails keep the last state and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show "Checks passing" or "Checks failing" only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show the check state only, never the title.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** For the repository [owner/name], show my newest open pull request: whether its checks pass, and whether it is waiting for review, has changes requested, or is approved.
2. **Source:** Use my GitHub connector and nothing else. Read only.
3. **States:** If I have none open show "No open pull request". If a load fails keep the last state and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show "Checks passing" or "Checks failing" only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show the check state only, never the title.

## Known risks

- For a contributor to this library the repository is `mohitagw15856/pm-claude-skills`.
- Whether the connector exposes check results is not stated on the help pages.
- The state is as old as the last refresh; a review left a minute ago will not show yet.
