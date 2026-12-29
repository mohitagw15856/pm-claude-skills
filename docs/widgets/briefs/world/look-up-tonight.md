---
name: look-up-tonight
job: Show whether the aurora might be visible tonight
uses: website (services.swpc.noaa.gov, public, no key)
claude_requests_per_day: 0 (one index read from a public file)
sizes: small upward; at small, the one word
platforms: ios, android (no difference known)
lock_screen_safe: yes (a public space weather index)
status: ready
tested_on: null
screenshot: null
---
# Look up tonight

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show tonight's chance of aurora as one word, "Unlikely", "Possible" or "Likely", from the latest planetary K index, with the index beneath.
Source: Read one public file, no key: https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json and use the newest Kp value.
States: Before the first load show "No reading yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the one word.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show tonight's chance of aurora as one word, "Unlikely", "Possible" or "Likely", from the latest planetary K index, with the index beneath.
2. **Source:** Read one public file, no key: https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json and use the newest Kp value.
3. **States:** Before the first load show "No reading yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the one word.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The index is for the whole planet. Whether you can see anything depends on how far north or south you are, on cloud and on city light; say your latitude in the chat so the words fit.
- The address answered from a laptop on 2026-12-29; it was not tried from a widget.
