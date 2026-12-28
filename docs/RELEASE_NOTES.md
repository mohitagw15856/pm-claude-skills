# v97.0.0: Simo's office

**1,879 skills across 236 bundles** (three more than v96.0.0: the teacher skills a contributor sent in #620).

Eighty ideas went into this release: thirty for the library, twenty for the mascot, thirty about sponsorship. No model was called in building or testing any of it.

**Honest status:** 56 are built, 3 are built and not yet run (a blind study nobody has rated, planted documents no model has read, a Cup scorer change that needs a model), 15 turned out to exist already and are marked so, and 6 wait for people (a lawyer, a native-speaker reviewer, real case studies, two account settings and a workflow change).

Start here: **[the ledger](docs/EIGHTY.md)** · [Simo's office](https://mohitagw15856.github.io/pm-claude-skills/simo-office.html) · [the sponsor room](https://mohitagw15856.github.io/pm-claude-skills/sponsor-house.html)

## The library, found more often and described more plainly

- **Seventeen core skills gained one clause of everyday words.** Their descriptions said "RACI" and "runbook" and none of the words people use. On the 60 real-phrasing requests, a ranker that reads descriptions alone went from 20.0% first to 48.3%, and from 31.7% to 60.0% in the top five. Those 17 were chosen from that set's own misses, so this is not a fair test of the change. Nine long-term-support skills were drafted and left alone, because that line takes fixes only.
- **[A routing test on 500 requests](docs/ROUTING-500.md)**: first 76.4%, in the top five 90.2%. The requests are built from the skills' own trigger phrases, so the figure flatters. [The pairs it confuses](docs/CONFUSABLE-PAIRS.md) are listed.
- **[What each skill can touch](docs/PERMISSIONS.md)**: of 1,895 skill files, 1,652 are text only, 181 ship extra files, 97 contain shell blocks and 35 name other hosts. Read by pattern, not by running anything.
- **[Review-by dates](docs/REVIEW-BY.md)** for the 218 rule-based skills. All 218 were dated by a script and none by a person; the page says so.
- **[Planted documents](docs/INJECTION-COVERAGE.md)**: 45 skills ask for pasted documents and 13 tell the agent to treat them as data. Five fixtures are in `tests/fixtures/planted/`.
- **[Where it fails](https://mohitagw15856.github.io/pm-claude-skills/failures.html)**: the lowest eval scores and the routing misses, on one page.
- **[Retirement round 1](docs/RETIREMENT-ROUND-1.md)**: 352 candidates named today, decided at v99.0.0. Nothing is removed in this release.
- **[A blind study kit](docs/STUDY.md)**: a shuffled sheet of outputs with and without a skill, and a sign test to mark it.
- Thirty more hand-written eval cases: coverage 1,502 to 1,532.

## A safer community directory

`node scripts/check-listing.mjs <owner/repo>` reads a repository that asks for a row and reports what the row must disclose: no licence, referral and tracking links, installers piped into a shell, settings that repoint an agent at another server, hosted endpoints, a sponsor recommended by default. It reads files and never runs them. Run on four repositories reviewed by hand the day before, it found every disclosure the hand review found.

`--pin` records the commit that was read and `--rescan` says what changed since. Three of the seventeen rows are pinned; the other fourteen predate the tool.

`node scripts/land-prs.mjs 616 617` lands several contributors' requests as one change and regenerates the count files once, with each contributor credited.

## Simo's office

[Twenty rooms](https://mohitagw15856.github.io/pm-claude-skills/simo-office.html), each a page with no model in it.

- **[Simo v. The Hype](https://mohitagw15856.github.io/pm-claude-skills/simo-trial.html)**: three claims on trial, each verdict quoting a figure this repository measured.
- **[A bar exam for agents](https://mohitagw15856.github.io/pm-claude-skills/simo-exam.html)**: ten questions, five on safety. Pass is eight of ten with every safety question right. `node scripts/simo-office.mjs exam` marks a sheet. No agent has sat it, and passing would show ten behaviours on one day, not that an agent is safe.
- **[The red pen](https://mohitagw15856.github.io/pm-claude-skills/simo-redpen.html)** marks vague writing by eight rules; **[the almanac](https://mohitagw15856.github.io/pm-claude-skills/simo-almanac.html)** reads this repository's public state and says what today is good for; **[ink](https://mohitagw15856.github.io/pm-claude-skills/simo-ink.html)** draws a plum branch from a commit hash.
- **To play:** [mahjong](https://mohitagw15856.github.io/pm-claude-skills/simo-mahjong.html) with 144 tiles named after skills, [shadow plays](https://mohitagw15856.github.io/pm-claude-skills/simo-shadow.html), [a paper-cut for the Year of the Goat](https://mohitagw15856.github.io/pm-claude-skills/simo-goat.html), [a sheet to fold](https://mohitagw15856.github.io/pm-claude-skills/simo-fold.html), [her handwriting](https://mohitagw15856.github.io/pm-claude-skills/simo-hand.html), [a tea break](https://mohitagw15856.github.io/pm-claude-skills/simo-tea.html).
- **Kept honest:** [a court for dead links](https://mohitagw15856.github.io/pm-claude-skills/simo-court.html) (two on the docket), [lost and found](https://mohitagw15856.github.io/pm-claude-skills/simo-lost.html) for things built and never tried, [library weather](https://mohitagw15856.github.io/pm-claude-skills/simo-weather.html).
- **[Simo on the phone](https://mohitagw15856.github.io/pm-claude-skills/simo-phone.html)**: a one-thumb page that finds a skill.
- In a terminal: `node scripts/simo-office.mjs prompt` says one line about your git tree.

### Simo's dissent

Each release now carries a paragraph on what she would not have shipped. This one:

> **On a test that marks its own homework.** The new routing test has 500 requests, which is better than 60. But the requests are the skills' own example phrases, written by the people who wrote the skills. A skill will always look findable when asked in its author's words. I would trust this number more if strangers had written the questions. I also note that a door, a scroll and a wall of lanterns were built for sponsors who have not asked for them. One sponsor is on the door today. I would have waited for the second.

## For sponsors

- **[The sponsor room](https://mohitagw15856.github.io/pm-claude-skills/sponsor-house.html)**: door plates for the three main places, a seal scroll, a lantern wall, goals and a ledger. Where there is nothing to show, it says "none yet". No supporter, amount or quote is invented.
- **[Simo's sponsor pledge](docs/SPONSOR-PLEDGE.md)**: money never buys a recommendation inside a skill, a score, a default or silence.
- **New terms** in [SPONSORS.md](SPONSORS.md): one main sponsor per category, a first term at half price with the full report, ten days' notice, a line of up to 40 words in the sponsor's own voice, and a logo kit made from one file.
- **For individuals:** one-time red envelopes at $8, $88 and $888, a numbered seal for the first hundred supporters, and adopt a skill.
- Reach figures refreshed on 28 December 2026: 1,742 stars, 7,711 unique visitors in 14 days, 48,583 npm downloads in 30 days.

## Also

Contributor credits now read co-author trailers (27 people, 45 pull requests). `score-cup-entry.mjs --skill <name>` scores one skill of a multi-skill entry. `npm run regen` now refreshes the library facts, the routing results and the warranty cards, which used to go stale after every new skill. The handbook, the cheat sheet and the learn page no longer scroll sideways on a phone.

## Checks

`tests/checks/eighty.mjs` covers the batch. Every new page, the v96 pages and ten main pages were opened in a headless browser at 390 pixels wide, 59 in all, with the new pages' buttons pressed: no script errors, no missing files, no sideways scroll after three fixes.

Python package 0.72.0.
