# Trust and horizons: forty items, and how far each one got

v92.0.0 set out to build forty things: twenty to make the library useful to lawyers and to people working in China, twenty that look further ahead. This page lists all forty and says plainly how far each got. No skill was added; this release is about evidence, safety and plumbing around the skills that exist.

**How to read the status column**

- **Built and tested**: the code or data exists and its own checks pass on every change.
- **Extended**: the feature existed; this release added to it. What was added is stated.
- **Ready, not run**: built, but the run that would produce a result costs time or money and has not been started.
- **Unverified data**: the structure is in place; the facts in it have not been checked against their sources and are marked so in the file.
- **Draft for the owner**: a document the repository's owner has to act on personally. Nothing was published or submitted.

## For lawyers and for China

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 1 | Finish and publish the legal measurement | Ready, not run | `scripts/matter-overnight.mjs` plans and runs the missing outputs, a with and without comparison, the judge and every report, in privileged mode | The run. It prints its plan and stops unless given `--yes`. 28 of 49 outputs are still missing |
| 2 | A "no invented authority" check | Built and tested | `scripts/check-law-authority.mjs`, [LEGAL-AUTHORITY.md](LEGAL-AUTHORITY.md): 21 of 21 published outputs state no authority as fact | It matches patterns. A reference marked "to verify" can still be wrong, and some are |
| 3 | Bar guidance crosswalk | Unverified data | [law/BAR-GUIDANCE-CROSSWALK.md](law/BAR-GUIDANCE-CROSSWALK.md): seven themes mapped to the line in every legal skill that addresses each, checked by script | The six sources are named from memory with no links; none is verified against its current text |
| 4 | Risk committee pack | Built | [law/RISK-COMMITTEE-PACK.md](law/RISK-COMMITTEE-PACK.md): ten questions, each with the file or command that answers it | No firm has reviewed it |
| 5 | Privileged matter mode | Built and tested | `--privileged` on `run-matter` and `sheet-skill` refuses every address but the machine itself; `scripts/privileged-check.mjs` inspects the shell | It guards this project's scripts. It is not a sandbox: raw sockets and child processes are outside it |
| 6 | Redaction before send | Built and tested | `scripts/redact.mjs`: names you list, emails, amounts, identifiers out; a local map puts them back | It finds patterns, not meaning. A fact can still identify a client |
| 7 | Law skills on mainland models | Ready, not run | `run-matter --openai-base <url> --key-env NAME` runs any OpenAI-compatible model and keeps each model's outputs apart | No mainland model has been run. A hosted run costs the caller money |
| 8 | Verify official sources | Extended | `scripts/verify-cn-sources.mjs`: 12 of 13 listed official sites answered | It checks that links answer. It does not check that what a skill says matches the source, so nothing was marked verified |
| 9 | Law school review clinic | Draft for the owner | [law/REVIEW-CLINIC.md](law/REVIEW-CLINIC.md): a two-hour session and a mark sheet | No clinic has been held and no school has been asked |
| 10 | Word and WPS tracked changes | Extended | [law/WORD-AND-WPS.md](law/WORD-AND-WPS.md) documents the existing `docx --compare` redline | Nothing new was built. Not tested in WPS |
| 11 | Arbitration rules as dated data | Unverified data | `data/arbitration-rules.json` and a validator that refuses a time limit or fee with no source and date | Six institutions listed, none verified, every limit empty |
| 12 | A second sample matter | Built; ready, not run | [Maravel Port](../examples/matters/maravel-port/README.md): six papers, fourteen requests, five planted points a good answer finds. [Kestrel Ridge in one printable file](https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge.html) | Maravel Port has no outputs |
| 13 | Feishu and WPS matter trackers | Built | `integrations/law-trackers/`: three CSV templates with English and Chinese headers | Not imported into Feishu or WPS by anyone on the project. Chinese headers not reviewed |
| 14 | A skill in a spreadsheet | Built and tested; part untested | `scripts/sheet-skill.mjs` runs a skill down a CSV column. `integrations/sheets/skill.gs` is a `=SKILL()` function for Google Sheets | The CSV handling is tested; a full run on a live model is not. The Sheets function has never been run in a sheet. WPS and Feishu cannot host one |
| 15 | Moot kit | Draft | [law/MOOT-KIT.md](law/MOOT-KIT.md): what to use it for, what not to, a ninety-minute session | Not tried with a team. It tells students to read their competition's rules on AI first |
| 16 | Bilingual white paper | Built | [law-whitepaper.html](https://mohitagw15856.github.io/pm-claude-skills/law-whitepaper.html), every figure generated from the data | The Chinese half is not reviewed by a native-speaking lawyer |
| 17 | Official account series | Draft for the owner | [china-launch/official-account-series.md](china-launch/official-account-series.md): six article outlines | Nothing written in full, nothing published |
| 18 | Bilibili screencasts | Draft for the owner | [china-launch/bilibili-law-scripts.md](china-launch/bilibili-law-scripts.md): three shot-by-shot scripts | Nothing recorded |
| 19 | Gitee, GVP and OSChina | Draft for the owner | [china-launch/gitee-gvp.md](china-launch/gitee-gvp.md): the steps and the material to prepare | No mirror, no application. The steps were not checked against the sites' current pages |
| 20 | Open bilingual legal glossary | Unverified data | [law/GLOSSARY.md](law/GLOSSARY.md), `data/legal-glossary.json` and a CSV: 76 terms, CC BY 4.0 | Drafted by an AI assistant; no term reviewed by a legal translator |

## Further ahead

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 21 | Output receipts | Built and tested | Every new matter output gets a receipt (skill hash, model, papers, output hash); `scripts/check-receipts.mjs` detects an edited output | The 21 outputs published before this release have none. A receipt shows a file is unchanged, not that it is right |
| 22 | Per-skill verification | Extended | `scripts/verify-skill.mjs` checks a skill folder against the published hash list or a checkout | Hashes, not signatures: it trusts wherever the list came from |
| 23 | Skill recalls | Built and tested | `data/recalls.json`, `scripts/recalls.mjs check` | The list is empty. Nothing notifies anyone; you have to run the check |
| 24 | Review-by dates | Extended | `rules-reviewed.mjs --due` lists stamps reaching twelve months | The legal skills are not stamped: they state no rules, so there is nothing to date |
| 25 | Open injection benchmark | Built; ready, not run | `evals/injection-bench/`: 360 cases, twelve documents by six techniques by five languages, scored by the existing runner | No model has been scored on it. Translations not reviewed |
| 26 | Day-one model report | Ready, not run | `evals/day-one/tasks.json`: one hundred fixed tasks; `scripts/day-one-report.mjs` prints the commands and writes the report from a finished run | No report exists. A run costs the caller money |
| 27 | Yearly time capsule | Built | `evals/time-capsule/2026.json` freezes the task list and the text of the hundred skills | It holds no scores |
| 28 | Federated scoring | Built and tested | `scripts/community-scores.mjs` validates and merges score files people send | There are no submissions, and nothing can prove one is honest |
| 29 | Plain-language expectations | Built and tested | `scripts/expectations.mjs`: 23 of 23 expectations met on four published outputs | Four skills covered. Expectations are sentence patterns, not understanding |
| 30 | A research paper | Draft | [papers/legal-uplift-prereg.md](papers/legal-uplift-prereg.md): the question, method and analysis fixed before any data | No data, no paper |
| 31 | A model in the browser, sealed | Built and tested in one browser | [sealed.html](https://mohitagw15856.github.io/pm-claude-skills/sealed.html): five skills on the browser's built-in model under a policy that blocks all network requests | Tried in one desktop Chrome. Browsers without a built-in model get a copy button only |
| 32 | Voice on a phone | Partly built | The sealed page dictates only where the browser can recognise speech on the device | Not tested on a phone. The microphone path was not exercised |
| 33 | Photo and scan inputs | Built; ready, not run | `evals/image-inputs/`: six invented documents drawn as pictures, with a scorer | No model has been given them |
| 34 | Skill apps | Built | [apps/](https://mohitagw15856.github.io/pm-claude-skills/apps/index.html): six skills as forms generated from each skill's own input list, no network | Six of the library's skills. No one outside the project has used one |
| 35 | Meeting companion | Partly built | The sealed page's "meeting notes" mode: on-device speech into a timestamped transcript, then the meeting notes skill | Same limits as item 32. Not tried in a meeting |
| 36 | Standing orders with an approval inbox | Built and tested | `scripts/approval-inbox.mjs`: a scheduled agent leaves a draft; a named person approves or rejects; a changed draft is refused | It is not wired into `subscribe` or `nightwatch`. It never acts |
| 37 | Action recipes | Built and tested | `data/action-recipes.json` (eight recipes) and `scripts/action-recipes.mjs`, which queues a draft for approval and checks it against authority limits | It performs no action; a person or their agent does that after approval |
| 38 | Agent discovery card | Built | `/.well-known/agent-card.json`, written at deploy beside the skill list | It follows no outside standard and says so. Live only after the next site deploy |
| 39 | Authority limits | Built and tested | `schemas/authority-limits.schema.json`, an example, and `scripts/authority-check.mjs` returning allow, ask or deny | Nothing enforces it unless an agent is built to ask |
| 40 | Forks that follow upstream | Built and tested | `scripts/skill-fork.mjs`: fork a skill, later merge upstream changes, stop on conflict without touching your file | Needs git on the machine |

## The short version

Of the forty: thirteen are built and covered by their own tests; six are built with no test of their own beyond a build check; six are ready but waiting for a run nobody has started or paid for; four extend something that existed; three hold data that is marked unverified; two are partly built; and six are documents, four of which only the owner can act on.

Not one of these adds evidence that a skill makes a model's answer better. Item 1 and item 30 are how that gets answered.
