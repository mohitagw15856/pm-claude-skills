# Feeding a widget from a scheduled task

A widget may use one connected app. A scheduled task may read several and write a result, and a widget may show that result. This is the only way to put more than one app's content on one widget, and it is the pattern behind [morning-digest](briefs/morning-digest.md). The rules it rests on are in [LIMITS.md](LIMITS.md), under "One connected app per widget" and "Claude requests".

Nothing on this page was run on a phone.

## The split

| | The task | The widget |
|---|---|---|
| Does | Reads the apps, decides, writes a few lines | Shows the lines and when they were written |
| Runs | At a time you set | Whenever the phone refreshes it |
| Costs | Plan usage on every run | Nothing, if it asks Claude for nothing |
| Asks "Allow" | No | No, when it only shows what the task wrote |

The widget must not also read an app. A widget that shows a task's digest and reads the calendar itself has two jobs, and its states double.

## What people get wrong

1. **Asking for the apps in the widget.** "Show my email, calendar and tasks" names three apps. Ask for one scheduled task that reads the three, and a widget that shows what it wrote.
2. **No date on the output.** If the task fails, the widget still shows the last result. Without the date it was written, yesterday's digest reads as today's.
3. **Running the task too often.** Every run uses plan usage whether or not anyone looks at the phone. Work out runs a week before asking, and say the number in the prompt.
4. **Forgetting the task exists.** Removing the widget from the Home Screen does not stop the task. Delete the task under Scheduled, or delete the widget in the app and then check Scheduled.
5. **Private lines on a Lock Screen.** A digest is made of meeting titles and email subjects. See [LOCK-SCREEN.md](LOCK-SCREEN.md).
6. **Expecting the task to send things.** A digest is for reading. Do not ask a widget's task to send an email or a message.

## Three recipes

Each is a job for one task and one widget. Write the full prompt with the `widget-brief` skill; these are the first two lines of the brief.

**Morning digest.** Job: the three things to know before starting work. Source: a task each weekday morning reading calendar, email and task list. The worked brief is [morning-digest](briefs/morning-digest.md).

**Friday numbers.** Job: this week's figure against last week's, for one metric. Source: a task each Friday reading one sheet and writing two numbers and the difference. The widget shows the two numbers and the date. This needs only one app, so it could be a plain widget; the task is worth it only if the sum is more than a lookup.

**Review queue.** Job: how many items wait on me across two tools. Source: a task each working morning that counts open review requests in the code host and in the document tool, and writes one total with the two parts. A single-tool version needs no task: see [oldest-review](briefs/oldest-review.md).

## Before asking Claude

Run the numbers, then the prompt:

```bash
node scripts/check-widgets.mjs --budget --fixed 0      # the widget itself asks Claude nothing
node scripts/check-widgets.mjs --lint my-prompt.txt
```

The budget command counts the widget's own requests. Task runs are counted against the plan, not against the widget, which is this project's reading of the help pages and has not been confirmed on a phone.
