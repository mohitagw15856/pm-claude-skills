---
name: golden-hour
job: Show how long until the best light today
uses: website (api.open-meteo.com, public, no key)
claude_requests_per_day: 0 (sunrise and sunset read once a day; the countdown is worked out on the phone)
sizes: small upward; at small, the time golden hour starts
platforms: ios, android (Android has no location; name the city)
lock_screen_safe: yes (sun times for a city)
status: ready
tested_on: null
screenshot: null
---
# Golden hour

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show when the evening golden hour starts in [city] today, taken as the hour before sunset, and how long until then.
Source: Read one public forecast, no key: https://api.open-meteo.com/v1/forecast with the latitude and longitude of that city and daily=sunrise,sunset.
States: Before the first load show "No times yet". If a load fails keep the last result and show "Could not update". After sunset show tomorrow's time. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the time golden hour starts.
Refresh: Show the time the sun times were loaded. Count in hours and minutes to the nearest ten; never tick.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show when the evening golden hour starts in [city] today, taken as the hour before sunset, and how long until then.
2. **Source:** Read one public forecast, no key: https://api.open-meteo.com/v1/forecast with the latitude and longitude of that city and daily=sunrise,sunset.
3. **States:** Before the first load show "No times yet". If a load fails keep the last result and show "Could not update". After sunset show tomorrow's time. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the time golden hour starts.
5. **Refresh:** Show the time the sun times were loaded. Count in hours and minutes to the nearest ten; never tick.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- "The hour before sunset" is a rule of thumb. Cloud decides the light.
- The address answered from a laptop on 2026-12-29; it was not tried from a widget.
