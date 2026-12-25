# Named reviewers

Every legal skill in this library says the same thing about itself: not reviewed by a qualified lawyer. That is true of all of them today, and it is the first thing a careful firm will ask about.

This page is how that changes, one skill at a time.

## What a review is

A qualified lawyer reads two things: the skill, and an unedited output it produced on a sample matter. They then say one of three things.

| Verdict | Meaning |
|---|---|
| Fit for the stated use | As an organising and drafting aid for a lawyer, used as the skill says, it does what it claims |
| Fit with changes | It would be, if the changes in the notes were made |
| Not fit | It should not be used as it stands, and the notes say why |

A review of the instructions alone does not count. The register refuses it.

## What a reviewer is asked for

- About an hour for one skill and one output.
- A verdict and notes. The notes are published with the review.
- Their name, qualification and jurisdiction, and written consent to be named.

A reviewer is not asked to endorse the library, to say anything about any other skill, or to take responsibility for how anyone uses the skill afterwards. A review is a professional's reading on a date, and the card says so.

## What a reviewer gets

Their name on the skill's warranty card and in the generated page, with the date and the verdict, for as long as the skill is unchanged. If the skill changes after the review, the card says the review was of an earlier version.

## What nobody gets

- **Nobody is named without written consent.** The register's checker refuses an entry without it.
- **No firm is named unless the firm agrees.** A reviewer is listed as an individual.
- No payment changes a verdict, and a "not fit" is published like any other.

## How it works

1. The reviewer picks a skill with a published output: [the warranty cards](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html) list them under grade C.
2. They read the skill and the output and send a verdict and notes by opening an issue, or privately to the maintainer.
3. The maintainer adds the reviewer and the review to `data/law-reviewers.json`. `node scripts/law-reviewers.mjs --check` validates the entry and `node scripts/build-warranty-cards.mjs` moves the skill to grade A.

## Where it stands

No skill has a named reviewer. The register is empty. The first five reviews by a lawyer qualified in the mainland, Hong Kong or England and Wales would do more for this library's standing with law firms than anything else in it.
