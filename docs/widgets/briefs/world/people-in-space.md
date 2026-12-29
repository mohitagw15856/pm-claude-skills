---
name: people-in-space
job: Show how many people are in space right now
uses: website (api.open-notify.org, public, no key)
claude_requests_per_day: 0 (one number read from a public file)
sizes: small upward; at small, the number
platforms: ios, android (no difference known)
lock_screen_safe: yes (a public number)
status: ready
tested_on: null
screenshot: null
---
# People in space

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show how many people are in space right now, and on which craft.
Source: Read one public file, no key: http://api.open-notify.org/astros.json (field number, and people with their craft).
States: Before the first load show "No count yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the number only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show how many people are in space right now, and on which craft.
2. **Source:** Read one public file, no key: http://api.open-notify.org/astros.json (field number, and people with their craft).
3. **States:** Before the first load show "No count yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the number only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The address is plain http, not https. A widget may refuse it; if so, Claude should say so and you can name another source.
- The file is kept by a volunteer and can lag behind a launch or a landing.
