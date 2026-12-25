# Sharp tools: forty items, and how far each one got

v93.0.0 set out to build forty things in three groups: ten checks a lawyer can verify by eye, ten things for a legal team in Beijing, and twenty that look further ahead, half of them borrowed from what the most-starred repositories on GitHub do well. This page lists all forty and says plainly how far each got. No skill was added.

The difference from v92 is where the weight sits. Most of this release has no model in it, so most of it could be tested, and was.

**How to read the status column**

- **Built and tested**: the code or data exists and its own checks pass on every change.
- **Built, not run with a model**: the logic is tested with scripted answers; the run that needs a model on a laptop has not been started.
- **Built, not tried on the real thing**: tested in the repository, never tried on the phone, chat group or client it is meant for.
- **Partly built**: the stated part exists; the rest is named in the last column.
- **Draft for the owner**: a document or an export the repository's owner has to act on personally. Nothing was published, posted or submitted.

## Real problems, no model

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 1 | Capital-form amounts against digits | Built and tested | `law-check amounts`: reads 大写 sums up to 亿 with 角 and 分, pairs each with the figure on its line | A figure on another line is "unpaired", not checked |
| 2 | Bilingual version diff | Built and tested | `law-check bilingual`: clauses aligned by number; numbers, dates, percentages and references compared, in digits, words and Chinese numerals | It does not compare wording or names. Tested on three invented contracts, no real one |
| 3 | Defined terms and cross-references | Built and tested | `law-check terms`: defined twice, never used, references to clauses that are not there | "Possibly undefined" is a guess from capital letters and raises false alarms |
| 4 | Credit code validator | Built and tested | `law-check entities`: the check character of an 18-character code, and party names spelled two ways | It cannot tell whether a valid code belongs to that company |
| 5 | Working days on the mainland calendar | Built and tested | `law-check days`, `data/cn-holidays.json` for 2026 and 2027 with adjusted weekends | The dates came from search summaries of the two State Council notices and were not compared line by line with the notices; `verified` is false |
| 6 | Notice time-bar tracker | Built and tested | `law-check deadlines`: your contract's periods in, dated deadlines and an `.ics` calendar out | It does not know when time starts. That is the hard question and it is the reader's |
| 7 | Glossary enforcer | Built and tested | `law-check glossary`: every agreed term in the source checked in the translation | It cannot tell whether a term was used in the right place. The default glossary is itself unreviewed |
| 8 | Hearing bundle builder | Built and tested | `law-check bundle`: a bilingual index with exhibit numbers and page ranges, as Markdown and CSV | It does not merge or paginate files. Page counts for anything but a PDF are estimates |
| 9 | Offline conflict matcher | Partly built | `law-check conflicts`: fuzzy matching within a script, aliases across scripts | No pinyin matching: a Chinese name finds its English form only through an alias on your list |
| 10 | Outbound data gate | Built and tested | `law-check outbound`; `run-matter` now holds a paper with personal information from a hosted endpoint until `--ack-personal` | Finds identity, mobile and card numbers and emails. Not names, not addresses |

## For Beijing

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 11 | Beijing model pack | Built, not run with a model | `scripts/beijing-models.mjs`: the exact command for Kimi, GLM and Doubao, read from the playground's own provider list | No run with a real key. ERNIE is absent. No published output per model |
| 12 | State-owned contractor matter | Built and tested | [Selwa Corridor](../examples/matters/selwa-corridor/README.md): six papers, 14 requests, four planted errors the tests assert | No model output |
| 13 | In-house legal starter | Built | [law/IN-HOUSE-START.md](law/IN-HOUSE-START.md): day one, week one, month one | No legal department has tried it |
| 14 | Law school teaching kit | Draft for the owner | [law/TEACHING-KIT.md](law/TEACHING-KIT.md): four sessions with mark sheets | No class has been taught and no school approached |
| 15 | Beijing arbitration matter | Partly built | [Lantern Quay](../examples/matters/lantern-quay/README.md): a clause naming a different Beijing institution in each language, nine requests | The idea was a matter under each institution's procedure. That needs rules data someone qualified has verified, which does not exist, so the matter states no rule |
| 16 | Legal community articles | Draft for the owner | [china-launch/beijing-articles.md](china-launch/beijing-articles.md): three openings and outlines in Chinese | Unreviewed Chinese, unpublished, and they need the owner's own experience |
| 17 | Chamber briefing | Draft for the owner | [law/CHAMBER-BRIEFING.md](law/CHAMBER-BRIEFING.md): a 20-minute running order and a handout | Nobody approached, nothing given |
| 18 | Named reviewer programme | Built and tested | [law/REVIEWERS.md](law/REVIEWERS.md), `data/law-reviewers.json`, a checker that refuses an entry without consent or without a read of the output | The register is empty. No lawyer has reviewed anything |
| 19 | Feishu and DingTalk cards | Built, not tried on the real thing | `scripts/approval-cards.mjs`: Feishu, DingTalk and WeCom formats, the draft left out by default | Never posted to a real group; the formats are from the maintainers' understanding of each platform |
| 20 | Offline kit | Built and tested | `scripts/offline-kit.mjs`: skills, checks, five no-network pages, a checksum for every file, a verifier | It extends the existing offline bundle. Never carried into a restricted network |

## Further ahead

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 21 | Disagreement panel | Built and tested | `scripts/disagree.mjs`: figures, dates and sentences not in every answer | `--ask`, which runs local models, has not been run. Agreement is not correctness |
| 22 | Obligation graph | Built and tested | `scripts/matter-map.mjs`: who owes what to whom by when, with paper and line | Only duties phrased as "X shall" or "X must" (应, 须, 不得) |
| 23 | Two-agent negotiation | Built, not run with a model | `scripts/negotiate.mjs`: red lines enforced by script, oversteps logged, nothing ever signed | Never run with two real agents |
| 24 | Signed outputs | Built and tested | `scripts/sign-output.mjs`: Ed25519 over the output's hash and its receipt | It proves a file is unchanged, not that it is right, and not who holds the key |
| 25 | Matter folder as an MCP server | Built, not tried on the real thing | `scripts/matter-mcp.mjs`: four read-only tools, an access log, no way out of the folder | Driven by tests and by hand, not from inside an MCP client |
| 26 | Mandarin dictation on the device | Built, not tried on the real thing | [dictation.html](https://mohitagw15856.github.io/pm-claude-skills/dictation.html), sealed, bilingual | The microphone path has not been exercised on any device |
| 27 | Matter replay | Built and tested | `scripts/matter-replay.mjs`: every step from receipts, memory and signatures | The 21 published outputs predate receipts, so their replay says only that nothing records how they were made |
| 28 | Drift alarm | Built, not run with a model | `scripts/drift-alarm.mjs`, ten tasks in `evals/drift/tasks.json` | No run on any model. Ten tasks are a smoke detector |
| 29 | WeChat summary | Partly built | `scripts/wechat-summary.mjs`: a request for any model, and a check of what a summary left out or invented | It writes no summary itself. Caveats cannot be matched across languages, so all are listed |
| 30 | Warranty card per skill | Built and tested | [law-warranty.html](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html) and `.json`: 49 cards, generated | For the legal skills only |

## Borrowed from GitHub's most-starred repositories

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 31 | The legal skills as their own repository | Draft for the owner | `export-standalone legal-agent-skills`: skills, checks, data, README, warranty | No repository was created. The name is a working name and the decision is the owner's |
| 32 | One hero tool as a tiny repository | Draft for the owner | `export-standalone bilingual-diff`: one file with no dependencies, an example, a before and after picture. The exported file is run by the tests | Not published |
| 33 | Evidence grade | Partly built | Grades A to E on every legal card; totals for the whole library on the page | No per-skill grade outside the legal skills |
| 34 | House-style distiller | Built and tested | `scripts/house-style.mjs`: counts a team's habits and writes a private skill | Tested on synthetic letters only. It reads English habits; Chinese drafting is barely covered |
| 35 | Contract and matter map | Built and tested | The same tool as item 22, for a folder: [Kestrel Ridge on one page](https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge-map.html) | One tool serves both items |
| 36 | Drag-and-drop checker | Built and tested | [law-checker.html](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html): five checks and the day counter, reads `.docx`, sealed | Checked in one desktop browser. A `.docx` with automatic numbering is compared by paragraph |
| 37 | Matter memory | Built and tested | `scripts/matter-memory.mjs`, `run-matter --memory`, hashed into the receipt | People write the memory. The assistant does not yet propose entries |
| 38 | Style gallery | Partly built | [advice-styles.html](https://mohitagw15856.github.io/pm-claude-skills/advice-styles.html): fifty forms, a request and a countable check for each | Four worked examples, written by hand for the page, not fifty rendered samples |
| 39 | Supervisor board | Built and tested | `scripts/build-supervisor-board.mjs`: one local page | Static: rebuilt when you run it, not live |
| 40 | Phone companion | Built, not tried on the real thing | `scripts/inbox-serve.mjs`: the approval inbox on your own network, token in the address | Never opened on a phone. Unencrypted on the local network |

## The count

| Status | Items |
|---|---|
| Built and tested | 22 |
| Built (a guide, no test possible) | 1 |
| Built, not run with a model | 3 |
| Built, not tried on the real thing | 4 |
| Partly built | 5 |
| Draft for the owner | 5 |

## What is still true after this release

- **No model was run.** The with and without comparison of the legal skills has still not been started, 28 of the 49 legal skills still have no published output, and the three sample matters added since v91 have none at all. `node scripts/matter-overnight.mjs --yes` is still the command.
- **No lawyer has reviewed anything.** The register exists and is empty.
- **All Chinese text is unreviewed.**
- One test, `tests/checks/sharp-tools.mjs`, runs every new tool's selftest and freshness check and asserts the planted errors are found. No gate was added for contributors.
