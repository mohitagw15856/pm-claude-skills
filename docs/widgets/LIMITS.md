# Widget limits

Last checked: 2026-12-29

This is the only file in the widgets track that states a limit. Every brief, skill and page links here. It is a summary of two Anthropic help pages, written from the pages as they read on the date above:

- iPhone and iPad: <https://support.claude.com/en/articles/18999074>
- Android: <https://support.claude.com/en/articles/18999073>

Widgets are in beta, so expect these to change. If this file and a help page disagree, the help page is right; please open an issue.

## Who can use widgets

| | iPhone and iPad | Android |
|---|---|---|
| Plans | Pro, Max and Ultra (beta) | Pro, Max and Ultra (beta) |
| System | iOS 26.4 or iPadOS 26.4, or later | Android 12 or later, with Android System WebView 140 or later |
| App | Latest Claude app | Latest Claude app |
| Extra large size | An iPad, or an iPhone on iOS 27 | Not mentioned; a widget is resized by dragging its edges |
| Incognito chat | Cannot make a widget | Cannot make a widget |

Both pages say the newest Opus or Sonnet model makes the best widgets.

## One connected app per widget

- A widget can use **one** connected app (connector).
- A scheduled task can combine content from more than one, and the widget then shows what the task produced.
- A widget that uses a connected app, Claude or an outside website waits until "Allow" is tapped in the Claude app. On iPhone and iPad the same holds for location.
- A widget fed by a scheduled task does not ask (on iPhone and iPad the same holds for one fed by a chat).
- The person who installs the widget is responsible for the terms of the services it reads, including limits on automated access.

## How often a widget updates

- The phone decides, not the widget. For a widget looked at often, expect new data every 15 to 60 minutes.
- iPhone and iPad: it can take longer at some times of day, such as at night.
- Android: it loads less often when the phone is not in use. With Battery Saver on, it updates only when a button on it is tapped or Claude is opened.
- Nothing on either page promises a refresh at a set time, so a widget should show when its data was last loaded.

## Claude requests

- Each widget can ask Claude 30 times a day on each device. After that it says "Daily limit reached".
- Every answer a widget gets from Claude counts toward the plan's usage limits. So does making or changing a widget, and so do safety checks on what a widget does.
- Past the plan's limit, these use usage credits if they are switched on, even while the app is closed, and auto-reload can buy more. Without credits, a widget that asks Claude says "Usage limit reached". On Android that notice can stay for 30 minutes or more after credits are added.
- Each run of a scheduled task counts toward the plan's usage limits.

## The seven day rule

- Open the Claude app at least once a week. After about seven days without it, a widget that uses a connected app, Claude or a scheduled task can stop getting new content and say "Update in Claude".
- iPhone and iPad: the same applies to location and to content from a chat, and location reading stops after seven days.
- Android: the app has to be opened while online.
- A scheduled task may keep running until it is deleted, whether or not the widget is still on the Home Screen.

## What a widget cannot use

- Claude Docs, including documents and sheets (Google Sheets works), and Claude Data.
- Most apps for finance, health or fitness. The iPhone page names QuickBooks, TurboTax, Credit Karma, Stripe and Strava. That kind of information can still arrive through a connector added by the user, a website or an email.
- Some other connectors the directory lists under finance or health.
- Connectors that start Claude Code sessions.
- Sites that need a key: the iPhone page says some widgets cannot use them; the Android page says a widget cannot.
- Android only: location (tell Claude the city instead), and a timer or reminder on a widget does not ring or notify.

## Data stays on the device

- Counts, streaks, lists and anything typed in are saved on the device where they were entered. They do not sync to another device and are not in device backups.
- A widget can send them to a site that was allowed, a connected app or Claude.
- They are lost on sign-out or session end, on deleting the app (or clearing its storage on Android), on moving to a new device, on deleting the widget or its artifact, on disconnecting an app the widget uses, on taking back the widget's access, and on asking Claude for a change to which services the widget uses. Each page has the full list.
- After signing in again the widgets come back, without what was entered.
- Requests a widget already sent to Claude are kept under Anthropic's data retention practices, even after the widget is deleted.

## No sharing

A widget cannot be shared. On iPhone and iPad a copied link opens only for its owner. Another person has to ask Claude for their own, which is why this track publishes prompts and not widgets.

## Lock Screen, Control Center and the Action button

| | iPhone and iPad | Android |
|---|---|---|
| Lock Screen | A widget can be added above or below the clock. Not every widget has a Lock Screen version; ask Claude to add one | Widgets are not made for the lock screen |
| Other places | A small widget can also show in StandBy, CarPlay and on an iPad Lock Screen | The default home app only |
| Control Center | A "Widget action" control runs the widget's main action. Not every widget has one | None |
| Action button | The same control can be a Lock Screen button or the Action button | None |
| Private values | Claude tries to mark money, health and messages as private and can miss some. iOS hides them only if Lock Screen Widgets is turned off under Face ID & Passcode | The home screen app shows the widget, so it can read what the widget shows and press its buttons |

On both, Claude is told not to show passwords or bank, card or government ID numbers, and text from a connected app can still show one. See [LOCK-SCREEN.md](LOCK-SCREEN.md) for the rule this track applies.

## Other differences between the two

| | iPhone and iPad | Android |
|---|---|---|
| Location | Available after "Allow"; rounded to about one kilometre unless exact location is switched on | Not available |
| Typed or shared text | Not mentioned | Up to 500 characters at a time, typed or sent from another app's share menu |
| Changes in a connected app | If the sheet says "Can read and make changes", a button can change things in the app | Normally only after a tap; deleting usually needs a second tap |
| Scheduled task sending messages | Not mentioned | Claude is told not to send email or messages from a widget's task; it can save a draft |
| Face ID on the Claude app | iOS hides the widgets of apps that require Face ID or Touch ID | Not mentioned |

## Change log

| Date | What changed |
|---|---|
| 2026-12-29 | First written from both pages. |

To check for changes: `node scripts/check-widgets.mjs --fetch` downloads both pages and says whether their text differs from the copy this file was written from. It does not rewrite this file; a person reads the page and edits the lines above.

<!-- limits: {"claude_requests_per_day": 30, "refresh_minutes": [15, 60], "open_app_days": 7, "connected_apps_per_widget": 1, "android_text_characters": 500, "last_checked": "2026-12-29"} -->
