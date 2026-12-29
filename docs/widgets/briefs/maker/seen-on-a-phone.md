---
name: seen-on-a-phone
job: Show how many of these widget prompts have been run on a real phone
uses: website (https://mohitagw15856.github.io/pm-claude-skills/widgets.json)
claude_requests_per_day: 0 (two numbers read from one public file)
sizes: small upward; at small, the two numbers
platforms: ios, android (no difference known)
lock_screen_safe: yes (published figures)
status: ready
tested_on: null
screenshot: null
---
# Seen on a phone

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show how many widget prompts in the pm-claude-skills library have been run on a real phone, out of how many there are.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field seenOnARealPhone, and the length of the list briefs).
States: Before the first load show "No count yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the two numbers as "N of M".
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show how many widget prompts in the pm-claude-skills library have been run on a real phone, out of how many there are.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field seenOnARealPhone, and the length of the list briefs).
3. **States:** Before the first load show "No count yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the two numbers as "N of M".
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- This is the library counting itself. It is here for the maintainers.
