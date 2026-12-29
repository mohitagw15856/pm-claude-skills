---
name: decline-this
job: Show the one meeting today most worth declining
uses: connector (a calendar), claude
claude_requests_per_day: 1 (one reading of today's calendar each morning; the answer is kept until the next day)
sizes: small upward; at small, the meeting's start time
platforms: ios, android (Android has no Lock Screen widget)
lock_screen_safe: no (meeting titles)
status: ready
tested_on: null
screenshot: null
---
# Decline this

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show the one meeting today that I could most easily decline, with the reason in a line: no agenda, too many people, or a clash.
Source: Use my calendar connector and nothing else. Read only; never decline or change an event.
States: If there are no meetings show "Nothing to decline". If a load fails keep the last result and show "Could not update". If the daily Claude limit is reached keep this morning's answer.
Smallest size: At the smallest size show the meeting's start time only.
Refresh: Show the time the answer was written. It is this morning's view and does not follow later changes.
Claude budget: Ask Claude once each morning and keep the answer on the widget until the next day. Never ask on a refresh.
Locked phone: On a locked phone show only the start time. Never show a title, a guest or the reason there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show the one meeting today that I could most easily decline, with the reason in a line: no agenda, too many people, or a clash.
2. **Source:** Use my calendar connector and nothing else. Read only; never decline or change an event.
3. **States:** If there are no meetings show "Nothing to decline". If a load fails keep the last result and show "Could not update". If the daily Claude limit is reached keep this morning's answer.
4. **Smallest size:** At the smallest size show the meeting's start time only.
5. **Refresh:** Show the time the answer was written. It is this morning's view and does not follow later changes.
6. **Claude budget:** Ask Claude once each morning and keep the answer on the widget until the next day. Never ask on a refresh.
7. **Locked phone:** On a locked phone show only the start time. Never show a title, a guest or the reason there.

## Known risks

- It is a suggestion from titles and guest lists. It does not know which meeting your manager cares about.
- The answer is fixed each morning, so a meeting added at noon is not considered.
- It must never act on the calendar. Check the "Allow" sheet says it can read only.
