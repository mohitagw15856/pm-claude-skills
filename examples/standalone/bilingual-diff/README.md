# bilingual-diff

**Your contract exists in English and in Chinese. Do the two versions say the same thing?**

One file, no dependencies, no model, no network. It lines up the two versions clause by clause and tells you every number, date, percentage and cross-reference that appears in one and not in the other, and every clause that exists on one side only.

![Before and after](before-after.svg)

```bash
node bilingual-diff.mjs example/en.md example/zh.md
```

```text
Aligned by clause number. First version: 5 clauses. Second version: 5.
Clauses only in the first: 5
Clauses only in the second: 6
2: numbers differ. Only in the first: 30. Only in the second: 60.
3: percents differ. Only in the first: 10. Only in the second: 5.
4: numbers differ. Only in the first: 90. Only in the second: 30.
```

Three differences that cost money, and a clause that was renumbered on one side, found in under a second. The example contract is invented.

## What it reads

- Two files (`.md`, `.txt` or `.docx`), or one file that holds both languages.
- Arabic and Chinese numerals (`三十日`, `30 days`, `thirty days`), amounts with `万`, `亿`, `million`, `billion`, percentages (`百分之六`, `6%`, `6 per cent`), dates in either language, and clause references (`Clause 14.3`, `第14.3条`).

## What it does not do

- It does not translate, and it does not compare wording. Two clauses with the same numbers and different meanings pass. It finds the mistakes a tired reader misses; it does not replace the reader.
- It does not know which version prevails. That is in your contract, and what it means is a question for your lawyers.
- Word's automatic clause numbers are not part of a file's text, so a `.docx` with automatic numbering is compared paragraph by paragraph.

## Options

`--json` prints the findings as JSON. `--strict` exits 1 when anything differs, for use in a document pipeline.

## Where it comes from

Generated from [pm-claude-skills](https://github.com/mohitagw15856/pm-claude-skills), where the same check sits beside nine others (capital-form amounts, defined terms, credit codes, working days on the mainland calendar, deadline calendars, glossary enforcement, hearing bundles, conflict checks and personal information). MIT licence.
