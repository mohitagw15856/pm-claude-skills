---
name: one-flashcard
job: Show one flashcard and bring back the ones I miss sooner
uses: none
claude_requests_per_day: 0 (the cards are written in when the widget is made)
sizes: small upward; at small, the front of the card
platforms: ios, android (no difference known)
lock_screen_safe: yes (study cards)
status: ready
tested_on: null
screenshot: null
---
# One flashcard

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one flashcard from this set: the front, and the back after a tap. "Knew it" and "Missed it" decide when it returns; a missed card comes back the next day, a known one after a longer gap each time. [my cards, front and back]
Source: No app and no website. The cards are written into the widget.
States: When no card is due show "Nothing due" and when the next one is. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
Smallest size: At the smallest size show the front of the card only.
Refresh: Show how many cards are due today.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one flashcard from this set: the front, and the back after a tap. "Knew it" and "Missed it" decide when it returns; a missed card comes back the next day, a known one after a longer gap each time. [my cards, front and back]
2. **Source:** No app and no website. The cards are written into the widget.
3. **States:** When no card is due show "Nothing due" and when the next one is. It never asks Claude, so a daily limit notice should not appear; if one does, show it as it is.
4. **Smallest size:** At the smallest size show the front of the card only.
5. **Refresh:** Show how many cards are due today.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- The schedule is a simple doubling gap, not a tuned algorithm.
- A widget has little room. Keep each side of a card to a few words.
