---
name: word-of-the-day
job: Show one word a day in a language I am learning, and count my streak
uses: none
claude_requests_per_day: 0 (the word list is written once when the widget is made, so there is no daily request)
sizes: small upward; at small, the word and its meaning, and the example sentence and streak drop
platforms: ios, android (on iPhone the "Got it" button can also be a Control Center control or the Action button; Android has neither)
lock_screen_safe: yes (a dictionary word and a count)
status: untested
tested_on: null
screenshot: null
---
# Word of the day with a streak

Not run on a phone. Whether it works as written is unknown until someone tries it and records the device. Widgets are in beta and the limits can change: see [LIMITS.md](../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one word a day in [language] for a learner at [level]: the word, its meaning in English, and one short example sentence. A "Got it" button adds one to my streak, once a day.
Source: No app and no website. Write a list of 90 words into the widget when you build it, and move to the next word each day.
States: Before I have tapped anything show the streak as 0. If I miss a day the streak goes back to 0 and the widget says so once. When the list ends, start again from the first word. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the word and its meaning only.
Refresh: Change the word when the date changes on the phone. Show today's date beside the word so I can see it is current.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one word a day in [language] for a learner at [level]: the word, its meaning in English, and one short example sentence. A "Got it" button adds one to my streak, once a day.
2. **Source:** No app and no website. Write a list of 90 words into the widget when you build it, and move to the next word each day.
3. **States:** Before I have tapped anything show the streak as 0. If I miss a day the streak goes back to 0 and the widget says so once. When the list ends, start again from the first word. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the word and its meaning only.
5. **Refresh:** Change the word when the date changes on the phone. Show today's date beside the word so I can see it is current.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- The streak is saved on the phone only. It is lost on sign-out, on a new phone and in the other cases listed under "Data stays on the device" in [LIMITS.md](../LIMITS.md).
- The word list is written by Claude and can hold mistakes. Read it before trusting it; ask for a correction in the same chat.
- The word changes when the phone next refreshes the widget after midnight, not at midnight.
