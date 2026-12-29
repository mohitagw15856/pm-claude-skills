---
name: go-outside
job: Show one word on whether today is a day to go outside
uses: website (api.open-meteo.com, public, no key)
claude_requests_per_day: 0 (a rule applied on the phone to forecast numbers)
sizes: small upward; at small, the one word
platforms: ios, android (Android has no location; name the city)
lock_screen_safe: yes (weather for a city)
status: ready
tested_on: null
screenshot: null
---
# Go outside?

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one word for [city] today: "Go", "Maybe" or "Stay", from the chance of rain and the temperature, with those two numbers beneath.
Source: Read one public forecast, no key: https://api.open-meteo.com/v1/forecast with the latitude and longitude of that city and daily precipitation_probability_max and temperature_2m_max.
States: Before the first load show "No forecast yet". If a load fails keep the last result and show "Could not update". If the forecast is for an earlier day, say so. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the one word.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one word for [city] today: "Go", "Maybe" or "Stay", from the chance of rain and the temperature, with those two numbers beneath.
2. **Source:** Read one public forecast, no key: https://api.open-meteo.com/v1/forecast with the latitude and longitude of that city and daily precipitation_probability_max and temperature_2m_max.
3. **States:** Before the first load show "No forecast yet". If a load fails keep the last result and show "Could not update". If the forecast is for an earlier day, say so. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the one word.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The rule for the word is yours to set. Say the thresholds in the chat.
- You are responsible for the terms of the site, including any limit on automated reading.
- The address answered from a laptop on 2026-12-29; it was not tried from a widget.
