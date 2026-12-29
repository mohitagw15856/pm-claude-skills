---
name: skill-of-the-week
job: Show this week's featured skill from the library
uses: website (https://mohitagw15856.github.io/pm-claude-skills/skill-of-the-week.json)
claude_requests_per_day: 0 (title and summary are read from one public file)
sizes: small upward; at small, the title only
platforms: ios, android (no difference known)
lock_screen_safe: yes (public text)
status: ready
tested_on: null
screenshot: null
---
# Skill of the week

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

From idea 1 of the twenty ([ledger](../../../WIDGETS-TWENTY.md)).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show this week's featured skill from the pm-claude-skills library: its title and one-sentence summary. Tapping it opens the skill's page.
Source: Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/skill-of-the-week.json (fields title, summary, link).
States: Before the first load show "No skill yet". If a load fails keep the last one and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the title only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show this week's featured skill from the pm-claude-skills library: its title and one-sentence summary. Tapping it opens the skill's page.
2. **Source:** Read one public file, no key: https://mohitagw15856.github.io/pm-claude-skills/skill-of-the-week.json (fields title, summary, link).
3. **States:** Before the first load show "No skill yet". If a load fails keep the last one and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the title only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The file changes weekly, so this is a skill of the week and not of the day.
- On Android the app usually asks before it opens a link, unless the site was allowed.
