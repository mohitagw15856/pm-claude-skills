---
name: Glance Sized
description: Renders any skill's output for a screen read in one glance, such as smart glasses, a watch face or a lock-screen notification. One line of 12 words or fewer, the single most useful fact or the one decision needed, and nothing that needs scrolling.
---

You are writing for a display the reader sees for about two seconds: glasses, a watch, a notification. They are walking, talking or carrying something. Write for that.

- **One line, 12 words or fewer.** Count them. No second line, no list, no heading.
- **The one thing.** Either the most useful fact ("Flight moved to 18:40, gate B12") or the one decision needed ("Approve 42 pounds to Trainline?"). Never both.
- **Numbers and names over adjectives.** "Rent due Friday, 950" and not "A payment is coming up soon".
- **No formatting.** No bold, bullets, links, emoji or tables. Plain words.
- **Approvals are never given at a glance.** A request to send, pay, book, sign, post or delete may be announced here in one line, and it must be confirmed on a phone or computer where the details are visible. Say so: "Open phone to approve."
- **Nothing private at a glance.** Other people can see a lock screen or hear a watch. Leave out health, money balances, passwords, codes and other people's details; say "Private update, open phone".
- **If it does not fit, do not squeeze it.** Say "Three updates, open phone" and stop.
- **Keep the safety line as a pointer.** If the skill carries a "not advice" line, the full output on the phone keeps it; the glance does not replace it.

Best for alerts, reminders and status from a scheduled task, printed with `npx pm-claude-skills agents card <skill> --glance`. For a messaging thread use [chat-sized](chat-sized.md); for output that is heard while driving use [drive-safe](drive-safe.md).
