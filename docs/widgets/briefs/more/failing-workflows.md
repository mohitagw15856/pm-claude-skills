---
name: failing-workflows
job: Show how many scheduled workflows in one repository failed on their last run
uses: connector (GitHub)
claude_requests_per_day: 0 (a count and names read from GitHub)
sizes: small upward; at small, the count only
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (workflow names in a private repository; the count alone is safe for a public one)
status: ready
tested_on: null
screenshot: null
---
# Failing scheduled workflows

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

From idea 11 of the twenty ([ledger](../../../WIDGETS-TWENTY.md)).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: For the repository [owner/name], show how many scheduled workflows failed on their most recent run, and name the one that has been failing longest.
Source: Use my GitHub connector and nothing else. Read only; never re-run or change a workflow.
States: If none are failing show "All passing". If a load fails keep the last count and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the count only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show the count only, never a workflow or repository name.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** For the repository [owner/name], show how many scheduled workflows failed on their most recent run, and name the one that has been failing longest.
2. **Source:** Use my GitHub connector and nothing else. Read only; never re-run or change a workflow.
3. **States:** If none are failing show "All passing". If a load fails keep the last count and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the count only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show the count only, never a workflow or repository name.

## Known risks

- The idea asked for stars, downloads, failing workflows and the oldest pull request in one widget. That is four jobs, so it is split: this brief, `repo-stats` and `oldest-review`.
- Whether the GitHub connector can list workflow runs is not stated on the help pages. If it cannot, Claude should say so before building.
- The repository's own weekly check (`node scripts/workflow-health.mjs`) is the same count without a phone.
