# v91.0.0: Evidence and plumbing

**1,876 skills across 236 bundles** (from 1,868 across 234 in v90.0.0).

The last two releases added forty-nine legal skills with no measurement behind them. This release goes back and starts the checking, makes the skills easier to try and to review, and repairs the release machinery that broke twice this quarter. Twelve new skills in two packs; everything else is evidence, tooling and fixes.

**Honest status:** still no review by a practising lawyer. The sample matter run covers twenty-one of the forty-nine legal skills on a small laptop model, and the comparison with and without the skill has not been run yet. The single release workflow runs for the first time with this release.

Start here: **[what we got wrong this quarter](docs/corrections/2026-Q4.md)** · [the guide for law firms](docs/LAW-FIRMS.md) · [the measurement](docs/LEGAL-MEASUREMENT.md)

## Evidence

- **The legal skills, on a sample matter.** Twenty-one of the forty-nine were run against an invented wind farm dispute on a laptop model, and each output is published unedited beside the papers; they contain 96 percent of the sections the skills ask for. The other twenty-eight, and the comparison with and without the skill, have not been run: a full pass takes about four hours on a laptop and is one command. Method and limits are in [LEGAL-MEASUREMENT.md](docs/LEGAL-MEASUREMENT.md).
- **A sample matter.** [Kestrel Ridge](examples/matters/kestrel-ridge/README.md): nine short papers (contract extracts, correspondence, site diary, payments, a bond, a subcontract, notes in Chinese, a bilingual side letter, investment papers) and one request per skill. `node scripts/run-matter.mjs --model <yours>` runs them on your machine.
- **A held-out Chinese routing test.** One hundred requests the router was never tuned against: search finds the right skill first time for 82 and in the top three for 94, against 80 and 94 on the tuned set of 418. The published figure held up. Both are now run together: [ZH-ROUTING-HELDOUT.md](docs/ZH-ROUTING-HELDOUT.md).
- **Tests for the bundles that had none.** 468 new evaluation cases cover all fifty-seven bundles that had shipped without one. Coverage is now 79 percent of skill folders.
- **A corrections note.** [What we got wrong, October to December](docs/corrections/2026-Q4.md), to be written every quarter.

## For lawyers

- **Try it in the browser.** [Paste two clauses](https://mohitagw15856.github.io/pm-claude-skills/law-demo.html), English and Chinese, and get the alignment table from a model running on your own computer.
- **Word output.** `npx pm-claude-skills docx output.md` writes a Word document with real tables; `--compare earlier.md` shows the differences as tracked changes.
- **Review without a GitHub account.** [A twenty-minute form](https://mohitagw15856.github.io/pm-claude-skills/review.html) with five questions. Nothing is sent until you choose to send it.
- **In Chinese.** All forty-nine legal skills are translated in [skills-i18n/zh](skills-i18n/zh/README.md).

## Two new packs

- **`pm-inhouse-counsel`**: contract intake triage, playbook check, outside counsel invoice review and instruction letter, obligations register, workload report.
- **`pm-contract-manager`**: for the site team: daily record, notices register, early warning notice, confirmation of a verbal instruction, monthly record pack, payment application check.

## One file per profession

Each profession page now has a "download as one file" link: every skill for that job in a single text file you can paste into any assistant. Forty packs, built at deploy time by `scripts/build-single-file-packs.mjs`.

## Retired

Four duplicates now point to the skill that replaces them, and the old names keep working: `late-invoice-escalation`, `iep-goal-writer`, `lesson-plan-builder`, `experiment-designer`.

## Plumbing

- **One release workflow.** A release used to start fourteen workflow runs. It now starts three: `release.yml` runs the eleven release jobs, and the npm and PyPI publishes stay separate because the registries tie trust to the workflow file.
- **npm without the laptop.** The tools package now publishes from the same workflow as the library, ready for trusted publishing with no stored token.
- **Release notes links are checked.** `release-create.mjs` refuses notes with relative links, and `--fix-links` rewrites them to the tag.
- **A signing outage no longer stops a deploy.** The site publishes unsigned when the signing service is down and records which it was in `releases/signing.json`.
- **The community table check fails on rows outside the table,** and there are written [listing rules](docs/COMMUNITY-LISTING-RULES.md).

## Not done

- No lawyer has reviewed a legal skill.
- Twenty-eight legal skills have not been run on the sample matter, and none has been compared with and without the skill.
- The Word export was verified by reading files back and with a system converter, not in every version of Word.
- The Chinese translations were written by a model and checked for typography only.
- Trusted publishing still has to be switched on at npm for both packages.
