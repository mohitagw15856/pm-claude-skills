---
name: explain-this
job: Explain a word I share from another app and keep a list
uses: claude
claude_requests_per_day: 10 (one request for each word shared, and the widget stops at ten in a day)
sizes: small upward; at small, the last word and its meaning
platforms: android (typed or shared text is on the Android help page only)
lock_screen_safe: no (the words I look up)
status: ready
tested_on: null
screenshot: null
---
# Explain this

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: When I share a word or short phrase to this widget, show its meaning in one plain sentence and add it to a list of the last ten.
Source: Claude and nothing else. The text comes from "Send to widget" in another app.
States: Before the first word show "Share a word to begin". After ten in a day show "Ten today. More tomorrow." and do not ask. If the daily Claude limit is reached say so and keep the list.
Smallest size: At the smallest size show the last word and its meaning.
Refresh: Show when the last word was explained.
Claude budget: One request for each shared word, and never more than ten in a day; the widget counts and refuses the eleventh.
Locked phone: On a locked phone show only nothing from this widget. Never show a word or its meaning there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** When I share a word or short phrase to this widget, show its meaning in one plain sentence and add it to a list of the last ten.
2. **Source:** Claude and nothing else. The text comes from "Send to widget" in another app.
3. **States:** Before the first word show "Share a word to begin". After ten in a day show "Ten today. More tomorrow." and do not ask. If the daily Claude limit is reached say so and keep the list.
4. **Smallest size:** At the smallest size show the last word and its meaning.
5. **Refresh:** Show when the last word was explained.
6. **Claude budget:** One request for each shared word, and never more than ten in a day; the widget counts and refuses the eleventh.
7. **Locked phone:** On a locked phone show only nothing from this widget. Never show a word or its meaning there.

## Known risks

- Whatever is shared goes to Claude. Do not share passwords, codes or anything private.
- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- There is a limit on how much text can be shared at once: see the Android column in [LIMITS.md](../../LIMITS.md).
