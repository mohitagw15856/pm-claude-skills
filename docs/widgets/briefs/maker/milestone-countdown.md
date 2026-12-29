---
name: milestone-countdown
job: Show how many downloads are left to the next round number
uses: website (api.npmjs.org, public, no key)
claude_requests_per_day: 0 (one number read and subtracted)
sizes: small upward; at small, the number left
platforms: ios, android (no difference known)
lock_screen_safe: yes (a public count)
status: ready
tested_on: null
screenshot: null
---
# Milestone countdown

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the npm downloads of [package] in the last month, and how many are left to the next round number above it.
Source: Read one public file, no key: https://api.npmjs.org/downloads/point/last-month/[package] (field downloads).
States: Before the first load show "No count yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the number left only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the npm downloads of [package] in the last month, and how many are left to the next round number above it.
2. **Source:** Read one public file, no key: https://api.npmjs.org/downloads/point/last-month/[package] (field downloads).
3. **States:** Before the first load show "No count yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the number left only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- A monthly figure can fall as well as rise, so the countdown can go backwards.
- Say what counts as round: the next ten thousand, or the next hundred thousand.
- The address answered from a laptop on 2026-12-29; it was not tried from a widget.
