---
name: run-or-not
job: Show whether the air is fit for a run
uses: website (air-quality-api.open-meteo.com, public, no key)
claude_requests_per_day: 0 (one index read and compared with a threshold)
sizes: small upward; at small, "Run" or "Not now"
platforms: ios, android (Android has no location; name the city)
lock_screen_safe: yes (an air quality figure for a city)
status: ready
tested_on: null
screenshot: null
---
# Run or not

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show "Run" or "Not now" for [city], from the current European air quality index, with the index beneath.
Source: Read one public file, no key: https://air-quality-api.open-meteo.com/v1/air-quality with the latitude and longitude of that city and current=european_aqi.
States: Before the first load show "No reading yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show "Run" or "Not now".
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show "Run" or "Not now" for [city], from the current European air quality index, with the index beneath.
2. **Source:** Read one public file, no key: https://air-quality-api.open-meteo.com/v1/air-quality with the latitude and longitude of that city and current=european_aqi.
3. **States:** Before the first load show "No reading yet". If a load fails keep the last result and show "Could not update". It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show "Run" or "Not now".
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- This is a figure from a model for an area, not a sensor on your street, and it is not health advice.
- The threshold between the two words is yours to set.
- The address answered from a laptop on 2026-12-29; it was not tried from a widget.
