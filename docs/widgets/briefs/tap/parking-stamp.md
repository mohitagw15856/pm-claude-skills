---
name: parking-stamp
job: Save where and when I parked with one tap
uses: none
claude_requests_per_day: 0 (one time and one label kept on the phone)
sizes: small upward; at small, the label
platforms: ios, android (no difference known)
lock_screen_safe: no (where my car is)
status: ready
tested_on: null
screenshot: null
---
# Parking stamp

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: A "Parked" button saves the time now. Buttons for [my usual places or levels, for example Level 1 to Level 5] save where. Show the place and how long ago.
Source: No app and no website. The stamp lives in the widget.
States: With nothing saved show "Not parked". A "Clear" button removes it. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the label only.
Refresh: Show the time parked as a clock time, and today or the day's name.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: On a locked phone show only "Parked" and the time. Never show the place there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** A "Parked" button saves the time now. Buttons for [my usual places or levels, for example Level 1 to Level 5] save where. Show the place and how long ago.
2. **Source:** No app and no website. The stamp lives in the widget.
3. **States:** With nothing saved show "Not parked". A "Clear" button removes it. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the label only.
5. **Refresh:** Show the time parked as a clock time, and today or the day's name.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** On a locked phone show only "Parked" and the time. Never show the place there.

## Known risks

- It does not use location; it saves the label you tap. That works on both platforms.
- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
