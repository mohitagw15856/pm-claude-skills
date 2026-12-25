# v93.0.0: Sharp tools

**1,876 skills across 236 bundles** (unchanged from v92.0.0).

This release adds no skill. It adds forty things in three groups: ten document checks a lawyer can verify by eye, ten things for a legal team in Beijing, and twenty that look further ahead, half of them taken from what the most-starred repositories on GitHub do well.

Most of it has no model in it. That is the point: a check with no model cannot make anything up, cannot leak a document, and can be tested. So most of this release was.

**Honest status:** 22 of the forty are built and covered by their own tests. Three are built but have not been run with a model, four have not been tried on the phone, chat group or client they are meant for, five are partly built, five are drafts or exports that the repository's owner has to act on, and one is a guide. No model was run for this release, no lawyer has reviewed any skill, and all Chinese text is unreviewed.

Start here: **[drop a contract on the checker](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html)** · [the ledger of all forty](docs/SHARP-TOOLS.md) · [for a legal team in Beijing](docs/law/BEIJING.md)

## Ten checks, no model

Open [law-checker.html](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html) and drop a `.docx` on it, or use `node scripts/law-check.mjs`. [The guide](docs/law/CHECKS.md) lists each check and its limit.

- **Capital-form amounts.** 壹亿柒仟贰佰万元整 beside ¥172,800,000.00 is reported as a mismatch.
- **Two language versions.** Clauses are aligned by number, then numbers, dates, percentages and references are compared across digits, words and Chinese numerals. "Thirty days" and 三十日 agree; 21 days and 14日 do not.
- **Defined terms and cross-references.** Defined twice, never used, or pointing at a clause that is not there.
- **Credit codes and party names.** The check character of an 18-character unified social credit code, and a party spelled two ways.
- **Working days on the mainland calendar**, with adjusted working weekends, for 2026 and 2027. The dates came from search summaries of the State Council's notices and have not been compared line by line with them, so the file is marked unverified.
- **Deadlines** from your own contract's periods as a calendar file, **glossary enforcement** for a translation, a **hearing bundle index**, an **offline conflict matcher** and a scan for **personal information** before a paper leaves the firm. The matter runner now holds such a paper from a hosted model until someone says it may go.

None of them states what the law is. A clean report means the checks found nothing, not that the document is right.

## For a legal team in Beijing

- **A start page.** [BEIJING.md](docs/law/BEIJING.md), in English and Chinese: what works today without sending a document anywhere, and what has not been tried.
- **Two matters with mistakes planted in them.** [Selwa Corridor](examples/matters/selwa-corridor/README.md) is an overseas EPC project run from a Beijing head office: a late notice, a threatened bond call, a subcontract that differs between its languages. [Lantern Quay](examples/matters/lantern-quay/README.md) is an export contract whose arbitration clause names a different Beijing institution in each language. The tests assert that the checks find every planted mistake. Neither matter has been run on a model.
- **Models built in Beijing.** `node scripts/beijing-models.mjs` prints the command that runs a sample matter on Kimi, GLM and Doubao. None has been run with a real key.
- **For a company's legal department:** [IN-HOUSE-START.md](docs/law/IN-HOUSE-START.md). For a teacher: [a four-session teaching kit](docs/law/TEACHING-KIT.md). Both untried.
- **Named reviewers.** [A register and its rules](docs/law/REVIEWERS.md): nobody is named without written consent, and a review of the instructions alone does not count. The register is empty.
- **Approval cards** for Feishu, DingTalk and WeCom, and **an offline kit** with a checksum for every file, for an office that cannot reach GitHub.

## Working on a matter

[MATTER-TOOLS.md](docs/MATTER-TOOLS.md) describes each of these and what has not been tried.

- **Memory** that people write and nobody can silently delete, put in front of each request and hashed into the receipt.
- **Replay:** every step on a matter, in order, with whether each output is still as the model wrote it.
- **A map:** who owes what to whom and by when, and every date in the papers, each row with its paper and line. [Kestrel Ridge on one page](https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge-map.html).
- **A read-only door:** a matter folder as an MCP server with four tools and an access log.
- **Signed outputs**, a **supervisor board**, and the **approval inbox on a phone** over your own network.

## Evidence

- **A warranty card for every legal skill.** [law-warranty.html](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html): what it claims, what it has been tested on, what it has not, who reviewed it. Of the 49 legal skills, 21 have a published output, 28 have structure checks only, and none has a named reviewer.
- **A disagreement panel:** give several models the same request and see only the figures, dates and sentences they do not share.
- **A drift alarm:** ten tasks with one right answer, to run weekly on a local model. Not yet run on any model.

## Also

- [Mandarin dictation on the device](https://mohitagw15856.github.io/pm-claude-skills/dictation.html) (the microphone path is untested) and [fifty forms for the same advice](https://mohitagw15856.github.io/pm-claude-skills/advice-styles.html).
- A negotiation sandbox in which each side's red lines are enforced by a script, a check of what a client summary left out, and a house-style distiller that writes a private skill from a team's own documents.
- `node scripts/export-standalone.mjs` writes the bilingual check as a one-file repository, and the legal skills as a repository of their own. Neither was published.

## Upgrade

```bash
npx pm-claude-skills@93.0.0 --help
```

Nothing changes for existing skills. `scripts/run-matter.mjs` now holds papers that appear to carry personal information when you point it at a hosted endpoint; add `--ack-personal` once someone has decided they may go.
