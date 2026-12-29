# The widgets track: twenty ideas, each with its status

Claude can make a Home Screen widget on iPhone, iPad and Android. This is the record of what the library did about it: the track the maintainer asked for (three skills, six briefs, one limits file, one check), and twenty further ideas. The track is in [docs/widgets/](widgets/README.md).

**Nothing here was run on a phone when it was written.** Since then one brief, [word-of-the-day](widgets/briefs/word-of-the-day.md), has been run once on an iPhone and partly checked; the others are `ready`, which means written and checked by the script and not yet on a phone. Fifty more briefs were added afterwards, in folders by theme; they are listed in [the track's README](widgets/README.md) and are `ready` too. No model was called. The limits were written from Anthropic's two help pages as they read on the date in [LIMITS.md](widgets/LIMITS.md).

## What was asked for

| Part | Where | Status |
|---|---|---|
| One limits file | [widgets/LIMITS.md](widgets/LIMITS.md) | Written from both pages; every other file links it |
| Three skills | `widget-brief`, `widget-review`, `widget-fix` in the `pm-widgets` bundle | Written; no model has run them |
| Held-out phrasings | [widgets/HELD-OUT.md](widgets/HELD-OUT.md) | Thirty, scored once, descriptions not changed afterwards |
| Six briefs | [widgets/briefs/](widgets/README.md#the-six-briefs) | Written; one run on a phone, five `ready` |
| A check | `node scripts/check-widgets.mjs`, in `npm run check` | Passes its own tests |
| README, registry, contributing | README section, marketplace entry, [CONTRIBUTING](../CONTRIBUTING.md#widget-briefs) | Done |

## The twenty ideas

| # | Idea | Status | What exists |
|---|---|---|---|
| 1 | Skill of the day widget | Built, not run on a phone | [skill-of-the-week](widgets/briefs/more/skill-of-the-week.md). The public file changes weekly, so it is a skill of the week |
| 2 | Glance variants of existing skills | Partly | [weekly-review-nudge](widgets/briefs/more/weekly-review-nudge.md). The morning brief is the sixth core brief and the sprint one is idea 17 |
| 3 | Gallery page on the site | Built | `web/widgets.html`. It lists status only; the screenshots part is empty until a person adds one |
| 4 | Scheduled task and widget recipes | Built, not run on a phone | [widgets/RECIPES.md](widgets/RECIPES.md) |
| 5 | A launch article | Waits for a person | It can only be written after briefs are run on a phone |
| 6 | Seen on a real phone, as a count | Built | The count (0) is on the track's README, the gallery page and `web/widgets.json`; [PROVEN.md](PROVEN.md) points to it |
| 7 | Limits tracker with a change log | Built | The change log in LIMITS.md, and `node scripts/check-widgets.mjs --fetch`, which says whether either help page changed |
| 8 | Lint as a command and an Action | Built, Action not yet run | `node scripts/check-widgets.mjs --lint <file>` and [action/widget-lint](../action/widget-lint/README.md) |
| 9 | Failure atlas | Built from the help pages, not from phones | [widgets/FAILURES.md](widgets/FAILURES.md): fifteen notices from the pages, five reasoned, none seen on a device |
| 10 | Request budget calculator | Built | `node scripts/check-widgets.mjs --budget` |
| 11 | Maintainer widget | Built, not run on a phone | Split by the one-job rule: [failing-workflows](widgets/briefs/more/failing-workflows.md), with stars in `repo-stats` and the queue in `oldest-review` |
| 12 | Sponsor reach widget | Built, not run on a phone | [sponsor-reach](widgets/briefs/more/sponsor-reach.md). Repository figures, not views of one logo; no logo is shown |
| 13 | Simo on the Home Screen | Built, not run on a phone | [simo-line](widgets/briefs/more/simo-line.md), text only, from `web/widgets.json` |
| 14 | Contributor widget | Built, not run on a phone | [my-open-pr](widgets/briefs/more/my-open-pr.md). A good first issue would be a second job and was left out |
| 15 | Lock Screen privacy rule | Built | [widgets/LOCK-SCREEN.md](widgets/LOCK-SCREEN.md) |
| 16 | Law pack | Partly | One brief: [next-deadline-count](widgets/briefs/more/next-deadline-count.md). A number and a date only; it states no law |
| 17 | Product pack | Partly | [sprint-day-counter](widgets/briefs/more/sprint-day-counter.md); the review queue is `oldest-review`; a release date brief was not written |
| 18 | Chinese-language briefs | Built, not run on a phone | [word-of-the-day-zh](widgets/briefs/more/word-of-the-day-zh.md). Whether widgets work for users in mainland China could not be confirmed; not read by a native speaker |
| 19 | A glance line for each skill | Built differently | [`data/glance.json`](../data/glance.json) for the twenty long-term-support skills. They are frozen, so the line is not in their frontmatter. Nothing reads the file yet, and the lines were not checked against real outputs |
| 20 | Community briefs with a real-device rule | Built | [CONTRIBUTING](../CONTRIBUTING.md#widget-briefs) and the widget brief issue form. No link to the rating rounds was made |

Counted: Built 7, Built and not run on a phone 7, Built differently 1, Partly 3, Built from the help pages only 1, Waits for a person 1.

## Where this departs from what was asked

- **The folder is `docs/widgets/`, not `widgets/`.** A test from the release before caps the number of entries at the top of the repository, and it was at the cap.
- **Fifteen briefs, not six.** The six asked for are the core set in `briefs/`. The nine in `briefs/more/` come from the ideas above, at the maintainer's later request.
- **Still three skills.** No fourth was added.

## What nobody has checked

- Whether any prompt here, other than the one that was run, produces a good widget.
- Whether a widget can reach the public addresses the briefs name.
- Whether a scheduled task's runs count against the plan and not the widget's own daily count. That is a reading of the help pages.
- Whether the lint's word matching agrees with a careful reader.
- The Action, inside GitHub Actions.
