---
name: word-of-the-day
job: Show one word a day in a language I am learning, and count my streak
uses: none
claude_requests_per_day: 0 (the word list is written once when the widget is made, so there is no daily request)
sizes: small upward; at small, the word and its meaning, and the example sentence and streak drop
platforms: ios, android (on iPhone the "Got it" button can also be a Control Center control or the Action button; Android has neither)
lock_screen_safe: yes (a dictionary word and a count)
status: tested
tested_on: iPhone 15 Pro Max, iOS 27.0.1, 2026-12-29 (partly: see "Seen on the phone")
screenshot: word-of-the-day.jpg
---
# Word of the day with a streak

Run once on a phone, by the maintainer, for Mandarin at HSK 1 and 2. Not everything was checked: see "Seen on the phone" below. Widgets are in beta and the limits can change: see [LIMITS.md](../LIMITS.md).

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

## Seen on the phone

![The widget on the Home Screen after "Got it" was tapped](word-of-the-day.jpg)

![The same widget at the largest size tried, before "Got it" was tapped](word-of-the-day-large.jpg)

Both pictures are captures from the phone, cropped to the widget.

The device and date are in `tested_on`. The prompt above was pasted with "Mandarin" and "HSK 1 and 2" in the two brackets.

Checked:

- Claude built it from the prompt as written and named nothing it could not do.
- The word, its meaning, the example sentence and the date all appeared, with no text cut off, at the two sizes tried.
- Tapping "Got it" took the streak from 0 to 1.
- The widget's own files declare no connected app and no outside site, and hold a list of 90 words.

Not checked yet:

- The next day: whether the word and date change, and when.
- A missed day: whether the streak returns to 0 and says so once.
- A locked phone.
- The small square size. The smallest size tried on the phone still had the example sentence, the streak and the button; the widget's files say a smaller one drops them, and that one was not seen.

What Claude added that the prompt did not ask for:

- Romanisation (pinyin) for the word and the sentence. For a language in another script this is worth asking for outright.
- An "Undo" button in place of "Got it" after a tap.
- At the largest size, a list of the next four words and a grid of dots for recent days.
- Lock Screen versions.

## Known risks

- The streak is saved on the phone only. It is lost on sign-out, on a new phone and in the other cases listed under "Data stays on the device" in [LIMITS.md](../LIMITS.md).
- The word list is written by Claude and can hold mistakes. Read it before trusting it; ask for a correction in the same chat.
- The word changes when the phone next refreshes the widget after midnight, not at midnight. The widget that was built schedules the change for midnight itself; whether the phone honours that was not checked.
- The prompt says what to show and not what to leave out, so Claude filled the larger sizes with extras. To prevent that, add "Show nothing else at any size."
