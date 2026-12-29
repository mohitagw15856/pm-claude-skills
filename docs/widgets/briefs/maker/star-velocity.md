---
name: star-velocity
job: Show how many stars my repository gained today against its recent average
uses: website (api.github.com, public, no key)
claude_requests_per_day: 0 (the count is read and compared with counts kept on the phone)
sizes: small upward; at small, today's gain
platforms: ios, android (no difference known)
lock_screen_safe: yes (a public count)
status: ready
tested_on: null
screenshot: null
---
# Star velocity

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show how many stars [owner/name] gained today, beside its average daily gain over the days the widget has been running.
Source: Read one public file, no key: https://api.github.com/repos/[owner/name] (field stargazers_count). Keep the first count seen each day on the phone.
States: On the first day show the count and "Average from tomorrow". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show today's gain only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show how many stars [owner/name] gained today, beside its average daily gain over the days the widget has been running.
2. **Source:** Read one public file, no key: https://api.github.com/repos/[owner/name] (field stargazers_count). Keep the first count seen each day on the phone.
3. **States:** On the first day show the count and "Average from tomorrow". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show today's gain only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md). The average starts again then.
- GitHub limits how many calls an address without a key can make in an hour.
- A day the phone never refreshed the widget is a day with no count; the average skips it.
