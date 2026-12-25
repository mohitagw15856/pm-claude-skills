# Legal agent skills

**{{COUNT}} skills and ten document checks for cross-border legal work between English and Chinese, for any AI agent.**

Built for lawyers who work across the two languages: construction and infrastructure, arbitration, outbound investment, and the practice around them. Each skill is one Markdown file that tells a model how a careful practitioner would organise a piece of work. The checks need no model at all.

## The rule every skill keeps

**None of these skills states what the law is.** Each one organises facts, documents and questions, and sends points of law to qualified counsel in the right place, including PRC counsel for PRC law. They are drafting and organising aids, not legal advice. None has yet been reviewed by a qualified lawyer; `WARRANTY.json` says exactly what each has and has not been tested on.

## Start with the checks: no model, no key, no network

```bash
node tools/law-check.mjs bilingual en.docx zh.docx     # numbers, dates and clauses that differ between versions
node tools/law-check.mjs amounts contract.docx         # capital-form sums (大写) against the digits
node tools/law-check.mjs terms contract.docx           # defined terms and cross-references
node tools/law-check.mjs entities contract.docx        # credit codes and party names written two ways
node tools/law-check.mjs days --from 2027-01-28 --add 10 --unit working
node tools/law-check.mjs outbound paper.docx           # personal information, before a paper leaves the firm
```

## Then the skills

Copy any folder under `skills/` into your agent's skills folder, or paste a `SKILL.md` into any chat model. The skills are grouped in `SKILLS.md`.

## Where it comes from

Generated from [pm-claude-skills](https://github.com/mohitagw15856/pm-claude-skills) version {{VERSION}}. Changes are made there and exported here, so please open issues and pull requests on that repository. MIT licence.
