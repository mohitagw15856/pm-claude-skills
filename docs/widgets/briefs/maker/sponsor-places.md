---
name: sponsor-places
job: Show how many main sponsor places are taken and open
uses: website (https://mohitagw15856.github.io/pm-claude-skills/widgets.json)
claude_requests_per_day: 0 (two numbers read from one public file)
sizes: small upward; at small, the places open
platforms: ios, android (no difference known)
lock_screen_safe: yes (published figures)
status: ready
tested_on: null
screenshot: null
---
# Sponsor places

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show how many main sponsor places of the pm-claude-skills repository are taken and how many are open.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field data.sponsorPlaces, with taken and open).
States: Before the first load show "No figures yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the places open only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show how many main sponsor places of the pm-claude-skills repository are taken and how many are open.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/widgets.json (field data.sponsorPlaces, with taken and open).
3. **States:** Before the first load show "No figures yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the places open only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- No sponsor name or logo is shown, on purpose.
- The file is rebuilt when the site is deployed, so it is as fresh as the last deploy.
