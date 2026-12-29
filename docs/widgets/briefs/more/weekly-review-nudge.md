---
name: weekly-review-nudge
job: Remind me to do my weekly review and count the weeks I kept it up
uses: none
claude_requests_per_day: 0 (three fixed questions and a counter kept on the phone)
sizes: small upward; at small, "Review due" or "Done" and the count, and the questions drop
platforms: ios, android (a widget does not notify; on Android the help page says a reminder on a widget does not ring)
lock_screen_safe: yes (the questions are generic and nothing I type is shown)
status: ready
tested_on: null
screenshot: null
---
# Weekly review nudge

Ready to paste into a Claude chat. It has not been on a phone yet; if you run it, [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). Widgets are in beta and the limits can change: see [LIMITS.md](../../LIMITS.md).

From idea 2 of the twenty ([ledger](../../../WIDGETS-TWENTY.md)).

## Prompt to paste

```text
Make me a Home Screen widget.

Job: On [day of the week], show "Weekly review due" with three questions: what moved, what is stuck, what is first next week. A "Done" button counts the weeks in a row I did it.
Source: No app and no website. Everything is fixed text and one counter.
States: On other days show the count and the day the next review is due. If I miss a week the count returns to 0 and the widget says so once. It never asks Claude, so a daily limit notice should not appear.
Smallest size: At the smallest size show "Review due" or "Done", and the count.
Refresh: Change state when the date changes on the phone. Show the date of the last review I marked done.
Claude budget: Do not ask Claude for anything after the widget is built. That is 0 requests a day.
Locked phone: Nothing here is private, so it may show on a locked phone.

Before you build it, tell me anything here that you cannot do.
```

## The seven-line brief

1. **Job:** On [day of the week], show "Weekly review due" with three questions: what moved, what is stuck, what is first next week. A "Done" button counts the weeks in a row I did it.
2. **Source:** No app and no website. Everything is fixed text and one counter.
3. **States:** On other days show the count and the day the next review is due. If I miss a week the count returns to 0 and the widget says so once. It never asks Claude, so a daily limit notice should not appear.
4. **Smallest size:** At the smallest size show "Review due" or "Done", and the count.
5. **Refresh:** Change state when the date changes on the phone. Show the date of the last review I marked done.
6. **Claude budget:** Do not ask Claude for anything after the widget is built. That is 0 requests a day.
7. **Locked phone:** Nothing here is private, so it may show on a locked phone.

## Known risks

- This is a nudge, not the review. The review itself is the `pm-weekly-review` skill, run in a chat.
- A widget cannot send a notification, so it only helps if you look at the Home Screen.
- The count is saved on the phone only: see "Data stays on the device" in [LIMITS.md](../../LIMITS.md).
