---
name: on-the-front-page
job: Show whether my project is on the Hacker News front page
uses: website (hn.algolia.com, public, no key)
claude_requests_per_day: 0 (a list read from a public file and searched on the phone)
sizes: small upward; at small, "Yes" or "No"
platforms: ios, android (no difference known)
lock_screen_safe: yes (a public ranking)
status: ready
tested_on: null
screenshot: null
---
# On the front page?

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show whether any story on the Hacker News front page links to [my domain]: "Yes" with its points, or "No".
Source: Read one public file, no key: https://hn.algolia.com/api/v1/search?tags=front_page and look for my domain in each hit's url.
States: Before the first load show "Not checked yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show "Yes" or "No".
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show whether any story on the Hacker News front page links to [my domain]: "Yes" with its points, or "No".
2. **Source:** Read one public file, no key: https://hn.algolia.com/api/v1/search?tags=front_page and look for my domain in each hit's url.
3. **States:** Before the first load show "Not checked yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show "Yes" or "No".
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The front page moves faster than a widget refreshes, so a short stay can be missed.
- You are responsible for the terms of the site, including any limit on automated reading.
- The address answered from a laptop on 2026-12-29; it was not tried from a widget.
