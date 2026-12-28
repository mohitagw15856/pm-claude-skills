# The twenty: prove it, shrink it, and what was already here

Twenty ideas were put forward on 2026-12-28 in three groups. This is what became of each one. As with [the eighty](EIGHTY.md), a status is one of a fixed set, and "already in place" is said plainly: five of the twenty turned out to exist before anyone built them, and one rested on a wrong premise.

| Status | Count |
|---|---:|
| Built | 9 |
| Built, not yet run | 1 |
| Built, waits for people | 3 |
| Partly | 1 |
| Already in place | 5 |
| Not built | 1 |

No model was called for any of this. No skill was added, changed or removed.

## Prove it

| # | Idea | Status | What there is |
|---|---|---|---|
| 1 | A sealed set of real-phrasing requests | Built, waits for people | `node scripts/prove-more.mjs sealed <file>` scores a file kept outside the repository and logs only its hash and hit rates. [The rules](SEALED-SET.md). No set has been collected, so the v97 routing gain is still unproven. |
| 2 | An abstention test | Built | [ABSTAIN.md](ABSTAIN.md): forty requests no skill should answer. Both routers return a skill for nearly all of them; a score floor would cut that sharply and is not wired in. |
| 3 | Two-skill requests | Built | [TWO-SKILL.md](TWO-SKILL.md): thirty requests that need two skills in order. Both are in the first five for one request in ten. |
| 4 | Chinese real-phrasing routing | Already in place | [ZH-ROUTING.md](ZH-ROUTING.md) scores 418 requests and [ZH-ROUTING-HELDOUT.md](ZH-ROUTING-HELDOUT.md) a further 100 written without sight of the trigger phrases. |
| 5 | Run the study, with sponsors paying raters | Built, waits for people | [RATING-ROUNDS.md](RATING-ROUNDS.md), a form to offer, and a line in SPONSORS.md. No round has run and nobody has set what a rater is paid. |
| 6 | A local usage log | Built, not yet run | `npx pm-claude-skills usage`, off unless switched on, with no network code: [USAGE-LOG.md](USAGE-LOG.md). The hook was tested by hand-fed events, not in a live session. |
| 7 | Thirty days with the library | Built, waits for people | [The rules and the entry template](diary/README.md). There are no entries; nothing was invented to fill it. |

## Shrink it

| # | Idea | Status | What there is |
|---|---|---|---|
| 8 | Root tidy | Partly | 125 top-level entries became 114. [ROOT-TIDY.md](ROOT-TIDY.md) says what holds each of the rest in place. "About 25" was not realistic without breaking installed copies. |
| 9 | A one-screen README | Built | 683 lines became 149. Everything it used to carry is in [the tour](TOUR.md). |
| 10 | Merge confusable pairs | Not built | The premise was wrong. [Confusable pairs](CONFUSABLE-PAIRS.md) are skills a word-matching router mixes up, not duplicates: an A/B test planner and a load test plan share words, not a purpose. True near-duplicates are already found by `scripts/skill-dupes.mjs`, and each one on file is a reviewed decision to keep both. The shortlist for merging is the close-neighbour table in [RETIREMENT-CANDIDATES.md](RETIREMENT-CANDIDATES.md). |
| 11 | A status table for every surface | Already in place | [WORKS-WITH.md](WORKS-WITH.md) has a "Run live by a maintainer" column. It reads 0 run live, which is the finding. |
| 12 | A workflow health gate | Built | `node scripts/workflow-health.mjs` lists scheduled workflows that failed twice running, and the weekly vitals run opens one issue for them. Its first run found three. The weekly digest and the Monday newsletter are fixed; the community registry check is not (see below). |
| 13 | v100 as a release that removes things | Built | [V100.md](V100.md) is the notice and the rule. Nothing has been removed yet. |
| 14 | Lead with the proven number | Built | [PROVEN.md](PROVEN.md) counts skills by the kind of evidence behind them, and the README now opens its proof section with it. |

## New directions

| # | Idea | Status | What there is |
|---|---|---|---|
| 15 | The state of public agent skills | Built | A census by conformance already existed (`scripts/skill-census.mjs`). New: [what 100 public repositories would have to disclose](reports/listing-census.md), counted, with no repository named against a finding. |
| 16 | The listing rules as a standard | Built | [LISTING-STANDARD.md](LISTING-STANDARD.md), `check-listing.mjs --strict` for a repository to run on itself, and an Action wrapper that has not yet been run inside GitHub Actions. No badge, on purpose. |
| 17 | A deep vertical: finance close | Built | Six checks with no model in [CLOSE-CHECK.md](CLOSE-CHECK.md), and invented papers with planted mistakes. No new skill. Run on invented papers only. |
| 18 | Domain maintainers | Already in place | [MAINTAINERS.md](MAINTAINERS.md) has had a co-maintainer programme for some time. Nobody has been recruited, which is the open part. |
| 19 | A paid team workshop | Already in place | [SERVICES.md](SERVICES.md) lists three paid offers, one with a working session. It was not changed here. |
| 20 | Recall notices | Already in place | `scripts/recalls.mjs` and `data/recalls.json`. No skill has been recalled. |

## Found along the way

- **Three scheduled workflows had been failing for weeks**, unseen. Two read `web/skills.json`, which is built at deploy and not tracked; both now work on a fresh checkout. The third, the community registry check, fails because the registry's one skill entry has the same name as a skill added to the library on 2026-12-09. Which of the two is renamed is the maintainer's choice, so it was left.
- **The numbers on the README did not agree with each other** until the proven count used the same definition of a live skill as the trust numbers.

## What is not tested

- No model was called. Nothing here says a skill's output is good.
- The abstention and two-skill requests were written by the maintainers' assistant, and nobody else has reviewed them.
- The sealed-set scorer has run on a made-up file in its self-test only.
- The usage hook, the listing Action and the weekly issue step have not run in the places they are for.
- The close checks have never seen a real month-end.
- The census patterns were checked by hand on four repositories, not on the hundred.
- Links from outside the repository to the eleven moved paths now fail.
