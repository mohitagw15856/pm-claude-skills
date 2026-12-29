---
name: is-my-site-up
job: Show whether my own website answered, and when it last did
uses: website (your own site, which you name)
claude_requests_per_day: 0 (one address is requested and the result recorded)
sizes: small upward; at small, "Up" or "Down"
platforms: ios, android (no difference known)
lock_screen_safe: yes (the state of a public site)
status: ready
tested_on: null
screenshot: null
---
# Is my site up

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show whether [my site's address] answered the last time it was tried: "Up" or "Down", and the time it last answered.
Source: Request that one address and nothing else. No key and no sign-in.
States: Before the first try show "Not tried yet". If the request fails show "Down" and keep the time it last answered. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show "Up" or "Down".
Refresh: Show the time of the last try as well as the time it last answered. Say plainly that this is not live.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show whether [my site's address] answered the last time it was tried: "Up" or "Down", and the time it last answered.
2. **Source:** Request that one address and nothing else. No key and no sign-in.
3. **States:** Before the first try show "Not tried yet". If the request fails show "Down" and keep the time it last answered. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show "Up" or "Down".
5. **Refresh:** Show the time of the last try as well as the time it last answered. Say plainly that this is not live.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- A widget is tried when the phone refreshes it, so this can miss an outage or report one long after it ended. It is not monitoring.
- "Down" can mean the phone had no signal. That is why the widget keeps the time of the last answer.
- A widget cannot notify you. Use a monitoring service for anything that matters.
