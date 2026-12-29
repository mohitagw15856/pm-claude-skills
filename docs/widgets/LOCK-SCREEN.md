# What must never show on a locked phone

A widget on a Lock Screen, in StandBy or on a car display is read by whoever is nearest. This is the rule the widgets track applies to line 7 of every brief. It is a habit for careful work. It is not legal advice and it states no law; a firm, a hospital or a regulator may ask for more.

What each platform does about a locked phone is in [LIMITS.md](LIMITS.md), under "Lock Screen, Control Center and the Action button". Read that first: one platform has no Lock Screen widget at all, and on the other, hiding depends on a setting on the phone and on Claude marking a value as private, which the help page says it can miss.

## Never on a locked phone

- **A client, patient, pupil or matter name**, or anything that identifies one: a case reference, a project code name, a meeting title that contains a name.
- **Money that belongs to someone**: a balance, an invoice amount, a salary, a deal value, a fee.
- **Health**: a condition, an appointment type, a medicine, a result.
- **Message text**: an email subject, a chat line, a sender's name.
- **Where someone is or will be**: a home address, a child's school, a travel plan with a date.
- **Anything that signs you in**: a code, a password, a card or identity number.

## What may show

- A count with no noun that gives it away: "3", "2 days".
- A time or a date on its own.
- A state in a word: "Ready", "Due", "All passing".
- Text that is already public.

## The three questions

Before putting a widget on a Lock Screen, answer these about the worst thing the source could ever send, not the usual thing:

1. If a stranger photographed this, would anyone other than me be affected?
2. Would I read this line aloud in a lift?
3. Does it still make sense to me with the private part removed? If yes, remove it everywhere, not only when locked.

A "no", a "no" or a "yes" means the brief's line 7 has to say so, and `lock_screen_safe` in the brief is `no`.

## Why the brief cannot promise it

Line 7 is an instruction to Claude, and Claude building what was asked is not something this project has seen on a phone. A calendar title or an email subject is text from a connected app, and the help pages say text from a connected app can still show a value Claude was told to keep off a widget. So:

- Prefer a brief that never loads the private value at all (see [next-deadline-count](briefs/more/next-deadline-count.md), which shows a number and a date and nothing else, locked or not).
- After the widget is made, lock the phone and read it yourself.
- If your work is regulated, ask the person responsible for information security before putting client content on any widget, locked or not.

## For contributors

A brief marked `lock_screen_safe: yes` has to give the reason in brackets, and the reason has to hold for the worst case of the source. `node scripts/check-widgets.mjs` checks that the reason is there. It cannot check that it is true.
