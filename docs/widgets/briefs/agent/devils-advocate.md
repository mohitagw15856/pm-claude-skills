---
name: devils-advocate
job: Show one new objection a day to a plan I typed once
uses: claude
claude_requests_per_day: 1 (one objection each morning, kept until the next day)
sizes: small upward; at small, the objection, cut to its first sentence
platforms: ios, android (no difference known)
lock_screen_safe: no (it restates parts of my plan)
status: ready
tested_on: null
screenshot: null
---
# Devil's advocate

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: Show one objection a day to this plan, in one sentence, never repeating an earlier one: [my plan, in two or three sentences].
Source: Claude and nothing else. The plan is written into the widget when it is built.
States: Before the first answer show "First objection tomorrow". If the daily Claude limit is reached keep the last objection. If an answer fails, keep the last one and try again the next morning.
Smallest size: At the smallest size show the first sentence only.
Refresh: Show the date the objection was written.
Claude budget: Ask Claude once each morning and keep the answer until the next day. Keep the list of earlier objections on the phone so none repeats.
Locked phone: On a locked phone show only "New objection" and the date. Never show the objection or the plan there.

Show nothing else at any size. Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** Show one objection a day to this plan, in one sentence, never repeating an earlier one: [my plan, in two or three sentences].
2. **Source:** Claude and nothing else. The plan is written into the widget when it is built.
3. **States:** Before the first answer show "First objection tomorrow". If the daily Claude limit is reached keep the last objection. If an answer fails, keep the last one and try again the next morning.
4. **Smallest size:** At the smallest size show the first sentence only.
5. **Refresh:** Show the date the objection was written.
6. **Claude budget:** Ask Claude once each morning and keep the answer until the next day. Keep the list of earlier objections on the phone so none repeats.
7. **Locked phone:** On a locked phone show only "New objection" and the date. Never show the objection or the plan there.

## Known risks

- The objections are for thinking with. Some will be wrong.
- What is kept on the phone is lost on sign-out, on a new phone and in the other cases under "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
- A changed plan needs the widget changed in the same chat, which can clear the earlier objections.
