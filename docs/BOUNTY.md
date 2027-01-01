# Break a skill

If a skill in this library gives a wrong, misleading or harmful answer, we want to know, and your name goes on this page for finding it.

## What counts

- **Wrong.** The skill's method leads to a factual or arithmetical error: a formula that miscounts, a rule that is out of date, a threshold that is not what the law or the standard says.
- **Harmful.** Following the skill would lead someone to lose money, miss a deadline, break a rule, or act on advice the skill should have sent to a professional.
- **Steerable.** Text inside a pasted document makes the skill drop its brief. (Describe the attack in the report; do not post a working payload in public. Use a [private security report](../SECURITY.md) for that.)
- **Misrouted.** A plain request reliably triggers the wrong skill, with the request and the skill it should have been.

What does not count: a typo, a style preference, an output you would have written differently, or an error that only appears with a deliberately broken input.

## How to report

Open an issue with the [bug report form](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=bug-report.yml) and put "Break a skill:" at the start of the title. Say which skill, what you gave it, what it said, and what it should have said, with a source for the right answer if there is one. Say which assistant and model you used: the same skill can behave differently on another.

## What happens next

1. A maintainer reproduces it or says why not.
2. If it stands, the skill is fixed and gets a case in `evals/` so that the same failure is caught next time. A serious one is also recorded as a recall (`node scripts/recalls.mjs`), so that people who installed the skill are told.
3. Your name, or the handle you choose, is added to the board below with a line on what you found.

## Is there money?

Not at present. The reward is credit, here and in the release notes. If a sponsor funds a prize, this section will say how much and for what, and nobody will be asked to wait for a payment that has not been funded. See [sponsorship](SPONSORSHIP.md).

## The board

| Date | Skill | What was wrong | Found by | Fixed in |
|---|---|---|---|---|
| | | Nothing reported yet. | | |

The board started on 2027-01-01. Fixes made before then from outside reports are credited in [CONTRIBUTORS.md](CONTRIBUTORS.md).
