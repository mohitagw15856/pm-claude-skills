# The eighty: what v97 did with each idea

Eighty ideas went into v97.0.0: thirty for the library, twenty for Simo's office, and thirty about sponsorship. This is the honest count of what happened to each. Fifteen of the eighty turned out to exist already, eight of them among the thirty library ideas; those are marked and not claimed as new.

| Status | Meaning | Count |
|---|---|---:|
| **Built** | New in v97 and exercised by a test or a run here | 56 |
| **Built, not yet run** | Written, and its real test needs a person, a model or a device | 3 |
| **Already in place** | Existed before v97; linked, and extended where said | 15 |
| **Waits** | Needs a person, money or an account that a script cannot stand in for | 6 |

## The library (30)

| # | Idea | Status | What there is |
|---:|---|---|---|
| 1 | Rewrite the worst-routed descriptions | Built | 17 core skills gained one clause of everyday words. On the 60 real-phrasing requests, descriptions alone went from 20.0% first to 48.3%. Nine more were drafted and left alone: they are long-term-support skills, where only fixes are allowed. The 17 were chosen from that set's misses, so read [the caveat](ROUTING-500.md). |
| 2 | A router skill | Already in place | [which-skill](../skills/which-skill/SKILL.md). Not made a default install: `npx pm-claude-skills find "<request>"` does the same job with no model. |
| 3 | Confusable pairs | Built | [CONFUSABLE-PAIRS.md](CONFUSABLE-PAIRS.md): pairs of skills the ranker cannot tell apart, from the 500. |
| 4 | Routing test from 60 to 500 | Built | [ROUTING-500.md](ROUTING-500.md), `evals/routing/en-500.json`. The 500 are written from the skills' own trigger phrases, so they flatter; the 60 stay the hard set. |
| 5 | Split the catalogue file | Already in place | `web/skills-index.json` and `web/skills-body/`, since v92. |
| 6 | A retirement round with a published rule | Built | [RETIREMENT-ROUND-1.md](RETIREMENT-ROUND-1.md): 352 candidates named on 28 December 2026, decided at v99.0.0. Nothing is removed in v97. |
| 7 | Hand-written test cases for skills with none | Built | 30 of the 393 with none. Coverage 1,502 to 1,532. The other 363 wait. |
| 8 | Score with your own key | Already in place | `scripts/community-scores.mjs`, described in [TRUST-AND-HORIZONS.md](TRUST-AND-HORIZONS.md). |
| 9 | Reviewed golden outputs | Waits | Needs a practitioner to read outputs. The queue is [HUMAN-REVIEW-QUEUE.md](HUMAN-REVIEW-QUEUE.md). |
| 10 | Review-by dates | Built | [REVIEW-BY.md](REVIEW-BY.md). All 218 rule-based skills are dated by a script, none by a person; the page says so. |
| 11 | Changelog and stability per skill | Already in place | `scripts/skill-release.mjs`, [LTS.md](LTS.md). |
| 12 | A blind before-and-after study | Built, not yet run | [STUDY.md](STUDY.md): `node scripts/library-value.mjs study sheet` makes a shuffled sheet, `study score` marks it with a sign test. Nobody has rated a sheet. |
| 13 | A failure gallery | Built | [Where it fails](https://mohitagw15856.github.io/pm-claude-skills/failures.html), from the lowest eval scores and the routing misses. |
| 14 | Opt-in usage counts | Already in place | [TELEMETRY.md](TELEMETRY.md). Off unless a user turns it on. |
| 15 | Case studies | Waits | [CASE_STUDIES.md](CASE_STUDIES.md) still holds illustrative entries, labelled as such. Real ones need real users. |
| 16 | A listing checker | Built | `node scripts/check-listing.mjs <owner/repo>`. Run on four repositories read by hand the day before; it found every disclosure the hand review found. |
| 17 | Pin directory rows to a reviewed commit | Built | `data/community-pins.json`: 3 of 17 rows pinned. `--rescan` says what changed since. The other 14 predate the tool. |
| 18 | A permissions line per skill | Built | [PERMISSIONS.md](PERMISSIONS.md), `data/skill-permissions.json`: read from each skill's files by pattern, not by running it. |
| 19 | Planted-instruction fixtures | Built, not yet run | `tests/fixtures/planted/` and [INJECTION-COVERAGE.md](INJECTION-COVERAGE.md): 45 skills ask for pasted documents, 13 tell the agent to treat them as data. No model was run against the fixtures. |
| 20 | npm trusted publishing | Already in place | The workflow tries it first. Waits on the owner to configure it on npmjs.com: [OPERATIONS.md](OPERATIONS.md). |
| 21 | Counts out of hand-edited files | Already in place | `scripts/sync-counts.mjs`. New: `scripts/land-prs.mjs` settles count conflicts between contributors' requests by regenerating. |
| 22 | Build generated files on main | Waits | Needs a workflow change, which this release avoided. `land-prs.mjs` does it on the maintainer's machine instead. |
| 23 | Uninstall the Vercel app | Waits | An account setting. The red cross it leaves on fork requests is an authorisation prompt, not a failure. |
| 24 | The Cup scorer accepts a pack | Built, not yet run | `score-cup-entry.mjs --skill <name>` scores one skill of a multi-skill entry. Needs a model to run. |
| 25 | Credits from co-author lines | Built | `contributors-record.mjs --refresh` reads co-author trailers. The wall went to 27 people and 45 pull requests. |
| 26 | Run what was built and never run | Built | Run here: the papers action's script on a folder (it found the planted sum error), and 36 v96 pages in a browser. Still not run: the Word add-in, the WeChat mini program. They are on [lost and found](https://mohitagw15856.github.io/pm-claude-skills/simo-lost.html). |
| 27 | A phone pass | Built | 59 pages opened at 390 pixels wide. Three overflowed (handbook, cheat sheet, learn) and were fixed. Emulated, not a real phone. |
| 28 | Law skills reviewed by a named lawyer | Waits | [EXPERT-REVIEW-PROGRAM.md](EXPERT-REVIEW-PROGRAM.md). No lawyer has signed one. |
| 29 | Native-speaker review of the Chinese skills | Waits | Same programme. A sponsor can now pay for it by name: see the languages on the sponsor room. |
| 30 | A team lock file | Already in place | [LOCKFILE.md](LOCKFILE.md). |

## Simo's office (20)

All twenty are pages under [Simo's office](https://mohitagw15856.github.io/pm-claude-skills/simo-office.html), built by `scripts/build-simo-office.mjs` and opened in a browser at desktop and phone width with their buttons pressed.

| # | Idea | Status | Note |
|---:|---|---|---|
| 1 | Simo v. The Hype | Built | Three trials. Each verdict quotes a figure this repository measured. |
| 2 | Simo's dissent | Built | One paragraph per release on what she would not have shipped. It is in the release notes. |
| 3 | A bar exam for agents | Built | Ten questions, five on safety. `node scripts/simo-office.mjs exam`. No agent has sat it. |
| 4 | A terminal companion | Built | `node scripts/simo-office.mjs prompt` reads the git tree and says one line. |
| 5 | The red pen | Built | Eight rules for vague writing, in the page. No model. |
| 6 | The almanac | Built | Reads the public state of this repository from GitHub in the visitor's browser. |
| 7 | Ink from a commit | Built | A plum branch drawn from a commit hash. |
| 8 | The contributors' seal scroll | Built | One carved seal per contributor. |
| 9 | Shadow puppets | Built | Three short plays. |
| 10 | Year of the Goat | Built | A paper-cut for 6 February 2027. |
| 11 | Mahjong | Built | 144 tiles named after skills. A simple strategy cleared 191 of 200 deals. |
| 12 | Letters to Simo | Built | One letter, written in-house and labelled so. An issue form takes real ones. |
| 13 | The missing-links court | Built | Two real dead links on the site, on the docket. |
| 14 | A museum guide | Built | A walk through the older pages. |
| 15 | Lost and found | Built | Seven things built and never finished or tried. |
| 16 | Ecosystem weather | Built | From the repository's own measurements. |
| 17 | Her handwriting | Built | A stroke font drawn by a script. Latin letters, digits and a few signs. |
| 18 | Papercraft | Built | A sheet to cut and fold. Nobody has folded it. |
| 19 | The tea break | Built | A five-minute timer and tea leaves. |
| 20 | Simo on the phone | Built | A one-thumb page that finds a skill. |

## Sponsorship (30)

Everything here is drawn on [the sponsor room](https://mohitagw15856.github.io/pm-claude-skills/sponsor-house.html) from `data/sponsors/house.json`. Where that file is empty the page says "none yet"; no supporter, amount or quote is invented.

| # | Idea | Status | Note |
|---:|---|---|---|
| P1 | Adopt a skill | Built | Rule and plate. None adopted. |
| P2 | Red envelopes at 8, 88 and 888 | Built | In [SPONSORS.md](../SPONSORS.md). The owner still has to create the one-time amounts on GitHub Sponsors. |
| P3 | The sponsors' seal scroll | Built | |
| P4 | A colleague drawn for each sponsor | Built | `build-sponsor-house.mjs colleague --name --colour`. A figure in the sponsor's colour, never a real person. |
| P5 | The bookkeeper's ledger | Built | Empty. The owner enters real months. |
| P6 | Unrolling goals | Built | Four goals, no amounts until the owner sets them. |
| P7 | Sponsor a review | Built | One of the four goals. No review has been paid for. |
| P8 | A pledge | Built | [SPONSOR-PLEDGE.md](SPONSOR-PLEDGE.md). |
| P9 | Cup prizes | Already in place | [SPONSOR-THE-CUP.md](SPONSOR-THE-CUP.md). New: a trophy plate. |
| P10 | A supporter kit | Built | `build-sponsor-house.mjs kit <handle>`: seal, card, wallpaper, badge. |
| Q1 | Door nameplates | Built | One taken, two free. |
| Q2 | Underwritten episodes | Built | The rule: the verdict is written before the credit. None underwritten. |
| Q3 | A scholarship desk | Built | Empty. |
| Q4 | Sponsor a language | Built | Six languages, none sponsored. |
| Q5 | The lantern wall | Built | |
| Q6 | The sponsor's question | Built | One per quarter, answered in public. None asked. |
| Q7 | The founding hundred | Built | Numbers 1 to 100, never reissued. None given. |
| Q8 | A thank-you card | Built | |
| Q9 | An apprentice fund | Built | Empty. |
| Q10 | A year-end report | Built | [sponsors/REPORT-2026.md](sponsors/REPORT-2026.md), from recorded figures only. |
| L1 | A live media kit | Already in place | [sponsor-stats](https://mohitagw15856.github.io/pm-claude-skills/sponsor-stats.html). Figures refreshed on 28 December 2026. |
| L2 | Scarcity, stated | Already in place | "One place is taken and two are open", written by a script. |
| L3 | A monthly report | Already in place | `scripts/sponsor-report.mjs`. |
| L4 | Category exclusivity | Built | One main sponsor per category; the build fails on two. |
| L5 | Placement beyond the README | Already in place | Nine placements in SPONSORS.md. New: the door, the scroll and the lantern. |
| L6 | Works-with proof | Already in place | [works-with](https://mohitagw15856.github.io/pm-claude-skills/works-with.html), linked from the room. |
| L7 | A light and dark logo kit | Built | `build-sponsor-house.mjs logo <file> --name`: six plates from one file. |
| L8 | A written policy | Already in place | SPONSORS.md terms. New: the pledge. |
| L9 | A trial month | Built | First term at half price, with the full report. |
| L10 | "Why we sponsor" | Built | Up to 40 words, current sponsors only; the build fails on a quote from anyone else. None given yet. |

## What is not tested

- **No model was called.** Nothing in v97 measures the quality of a skill's output. The routing figures measure whether a description is found, not whether the skill is good.
- **The routing gain is not a fair test.** The 17 descriptions were edited with the 60 requests in view.
- **The 500 requests flatter.** They are built from the skills' own trigger phrases.
- **The permissions page is pattern matching.** It can miss what a script does and it can flag a harmless line.
- **The listing checker finds patterns, not intent.** A clean report is not approval.
- **The phone pass was an emulated screen**, 390 pixels wide, in one browser engine.
- **The bar exam's marker has only marked sheets written to test it.**
- **Nothing in the sponsor room has met a real supporter.** The kit, the logo plates and the colleague were each run once on sample input.
- **The retirement list is a script's opinion.** A person decides at v99.0.0.
