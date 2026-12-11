# v89.0.0: Cross-border law

**1,847 skills across 230 bundles** (from 1,819 across 225 in v88.0.0).

Twenty-eight skills for legal teams that work between English and Chinese: international firms in China, in-house counsel at Chinese companies going abroad, and the contract managers who work beside them.

**Honest status:** none of these skills has been reviewed by a practising lawyer, and none was measured on a local model. They organise, compare, draft and ask. They state no rule, time limit, fee or threshold as fact, and every PRC law point is framed as a question for PRC counsel. All twenty-eight are rated high-stakes.

Start here: **[the guide for law firms](https://github.com/mohitagw15856/pm-claude-skills/blob/v89.0.0/docs/LAW-FIRMS.md)** · [the page](https://mohitagw15856.github.io/pm-claude-skills/law-firms.html)

## Bilingual work

Clause alignment between the English and Chinese versions with every divergence quoted, a governing-language check, a matter glossary, a translation review that looks for shifts in meaning, a plain Chinese explainer for a client's project team, and an English summary of a Chinese document for a colleague who cannot read it.

## Construction, infrastructure and energy

A notice tracker that pulls every notice obligation into one table, a first notice of claim from the site's account, a delay chronology with the source on every line, a variation log, questions before a Chinese contractor bids abroad, and a first-pass EPC risk read.

## Arbitration

An arbitration clause check, an institution comparison that fills a cell only from rules you supply, a bilingual witness interview guide, a document review protocol for a two-language set, a procedural timetable with a work-back plan, and enforcement questions for counsel where the assets are.

## Chinese clients going abroad

An instruction letter to local counsel with a question schedule, a multi-jurisdiction matrix, and question lists for outbound approvals, data leaving the mainland, and sanctions and export control screening.

## Running the practice

Matter opening and a conflict result summary, time narratives from rough notes with the time unchanged, a bilingual client alert tied to the source text, pitch tailoring from the firm's own matter list, and a research memo that states its limits.

## Confidential use

Every one of these is short enough for a small local model, so client material can stay on the machine:

```bash
npx pm-claude-skills run law-bilingual-clause-aligner --local qwen2.5:7b --input contract.txt
```

## Review one

The [verified list](https://mohitagw15856.github.io/pm-claude-skills/verified.html) is empty. A lawyer who reads one of these and says what is wrong with it would be the first reviewer in the library: [how to review](https://github.com/mohitagw15856/pm-claude-skills/blob/v89.0.0/docs/EXPERT-REVIEW-PROGRAM.md).

## Also

Chinese routing moved from 82% to 81% for `find` on the 418-request set after these skills were added.

## Upgrade

```bash
npx pm-claude-skills@latest update
```

Full list: [CHANGELOG.md](https://github.com/mohitagw15856/pm-claude-skills/blob/v89.0.0/CHANGELOG.md).
