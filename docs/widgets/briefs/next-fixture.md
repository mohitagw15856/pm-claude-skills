---
name: next-fixture
job: Show how long until my football club's next match
uses: website (the club's public fixtures page, which you name)
claude_requests_per_day: 1 (one reading of the fixtures page a day if it cannot be read without Claude; 0 if the page has data the widget can read directly)
sizes: small upward; at small, days to go and opponent, and the kick-off time and competition drop
platforms: ios, android (no difference known)
lock_screen_safe: yes (public fixture information)
status: ready
tested_on: null
screenshot: null
---
# Next fixture countdown

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show how long until [club]'s next match: days to go, opponent, kick-off date and time in my time zone, and the competition.
Source: Read one public page only: [address of the club's fixtures page]. No key and no sign-in.
States: If no fixture is listed show "No fixture listed". If a load fails keep the last fixture and show "Could not update". On match day show "Today" with the kick-off time. If the daily Claude limit is reached, keep the last fixture and count down from it.
Smallest size: At the smallest size show the days to go and the opponent only.
Refresh: Do not promise a refresh time. Show "Updated" with the time the data was last loaded. Count in days, and in hours only on match day; never show ticking minutes or seconds.
Claude budget: Ask Claude at most once a day, and only if the page cannot be read without it. Work the countdown out on the phone from the stored kick-off time.
Locked phone: Nothing here is private, so it may show on a locked phone.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show how long until [club]'s next match: days to go, opponent, kick-off date and time in my time zone, and the competition.
2. **Source:** Read one public page only: [address of the club's fixtures page]. No key and no sign-in.
3. **States:** If no fixture is listed show "No fixture listed". If a load fails keep the last fixture and show "Could not update". On match day show "Today" with the kick-off time. If the daily Claude limit is reached, keep the last fixture and count down from it.
4. **Smallest size:** At the smallest size show the days to go and the opponent only.
5. **Refresh:** Do not promise a refresh time. Show "Updated" with the time the data was last loaded. Count in days, and in hours only on match day; never show ticking minutes or seconds.
6. **Claude budget:** Ask Claude at most once a day, and only if the page cannot be read without it. Work the countdown out on the phone from the stored kick-off time.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- You are responsible for the site's terms, including any limit on automated reading. Check them before naming the page.
- A postponed or rescheduled match shows the old time until the next load.
- Kick-off times on club sites are usually local to the ground. If the page does not state a time zone, the widget can be wrong by hours.
- A page that needs a key or a sign-in cannot be used.
