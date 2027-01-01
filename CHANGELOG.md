# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project broadly follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html):
each new wave of skills bumps the **major** version, extensions and fixes bump
**minor** / **patch**.

## [Unreleased]

### Removed
- **The FocuSee sponsor placement.** Its term has ended and was not renewed. The banner, the sponsor pages, the click-counter link and the logo files are gone; all three main sponsor places are open. The 2026 sponsor report keeps its figures as a record.

## [98.2.0] - First run, and a tidier house - 2027-01-01

No skill was added, changed or removed. Thirty-five items in one pull request; each has a row with its honest status in [docs/THIRTY-FIVE.md](docs/THIRTY-FIVE.md).

### Added
- **Ten commands for the first five minutes**, none of which calls a model: `have` (skills by the material you hold), `ready` (what a skill needs), `sample` (a made-up input to try it on), `clean` (a Zoom, Teams or Meet transcript into clean turns), `tracker` (a Jira or Linear CSV into sprint history), `excalidraw` (arrows into a drawing file), `pptx` (an outline into slides), `project` (a Claude Project starter pack for nine roles), `completion` (zsh, bash, fish) and `labs`. Guide: [docs/TRY-IT.md](docs/TRY-IT.md).
- **Seventeen made-up sample inputs** in `examples/inputs/`, and an index of skills [by material](docs/BY-MATERIAL.md).
- **A public-document gallery**: three skills run on documents anyone can open, with the source linked. [docs/PUBLIC-GALLERY.md](docs/PUBLIC-GALLERY.md).
- **Example outputs in nine more languages**, one each, in `examples/i18n/`. None has been read by a native speaker, and each file says so.
- **The public Agent Skills specification, measured**: every skill folder meets its required rules. [docs/AGENT-SKILLS-SPEC.md](docs/AGENT-SKILLS-SPEC.md).
- **Break a skill**: what counts as a wrong answer, how to report one, and a board. Credit only; no money is promised. [docs/BOUNTY.md](docs/BOUNTY.md).
- **Three stage lenses** as output styles (startup, scale-up, enterprise); a Scoop manifest for Windows; JetBrains External Tools; a Google Docs skill picker; a keyless Apple Shortcuts recipe; a tldr page; a week-long widget diary.
- **Upkeep scripts**: `repo-census` (what nothing calls, reads or links to, with a ratchet), `pin-actions`, `bump-version`, `page-views`, `build-idea-ledger` and `check-agent-skills-spec`. Pages: [CENSUS](docs/CENSUS.md), [LEDGER](docs/LEDGER.md), [PAGE-VIEWS](docs/PAGE-VIEWS.md), [KEEP-OR-CUT](docs/KEEP-OR-CUT.md).

### Changed
- **Every third-party action is pinned to a commit**: 206 references, with the tag kept as a comment so Dependabot still proposes updates.
- **Workflows merged, 79 to 73**: four ModelScope publishers into one, three SkillBench workflows into one, two China mirrors into one. Triggers and steps are the same.
- **`extension-simo/` moved to `integrations/browser-simo/`.**
- **The registry check** no longer refuses the maintainer's own entry for sharing a name with a curated skill.
- **The gap miner** reads the skill files when the built index is absent, which is what failed the weekly "Grow the library" run.
- **The Homebrew formula** points at 97.0.0, the newest version on npm; it had been at 91.0.0. `update-formula` now writes the Scoop manifest too.

### Removed
- `scripts/add-plugin-json.sh` and `scripts/setup-marketplace.sh`: one-off bootstrap scripts from April 2026 that committed and pushed.

### Not tested
- The merged and pinned workflows have not run in Actions. The adapters have passed fixtures written for this repository and not a file exported from a real workspace. The drawing file has not been opened in Excalidraw. The Scoop manifest, the JetBrains file, the Docs picker, the Shortcuts recipe and the Project packs have not been run where they are meant to run. The fish completion was not loaded. No page-view week is recorded yet.
- The gallery and the language examples were written by Claude in one pass and reviewed by nobody.
- Four of the thirty-five ideas described something that was already here, and seven were built only in part. The ledger says which.

## [98.1.0] - Sixty-five widget prompts - 2026-12-29

No skill was added, changed or removed.

### Added
- **Fifty more widget prompts**, in folders by theme under [docs/widgets/briefs/](docs/widgets/README.md): an agent that works while you are away (ten, most fed by a scheduled task), time seen differently (ten), learning (five), the world as one verdict (seven, each from a public source with no key), a repository and its maintainers (six), one tap (five), China and Simo (five) and two that get round "no sharing" with a shared sheet. That makes 65. Each has the seven lines, a prompt to paste and its known risks, and passes `node scripts/check-widgets.mjs`.
- **A page for each prompt** at `web/widgets/<name>.html`, and a rebuilt [gallery](https://mohitagw15856.github.io/pm-claude-skills/widgets.html) grouped by theme, with questions and answers and structured data. The pages are in the sitemap.
- **A second capture from the phone** for [word-of-the-day](docs/widgets/briefs/word-of-the-day.md), at a larger size.
- **Data for the briefs that read this site:** make-up working days, solar terms, exam dates, sponsor places and Simo's puzzles are now in `web/widgets.json`.

### Changed
- **The status word `untested` is now `ready`.** The rule did not change: a brief is `tested` only when a person records the device and adds a real screenshot, and the check still refuses anything else. `ready` means written to the seven lines and passing the check, and not yet on a phone. The count on every page stays true: 1 of 65 has been run.
- **The README's widgets section** is one line of counts and a real picture; the tables moved to the track's own page.
- **First widget brief run on a phone.** [word-of-the-day](docs/widgets/briefs/word-of-the-day.md) was pasted into Claude and added to an iPhone Home Screen by the maintainer. The brief carries the real screenshot, the device, what was checked and what was not.

### Not tested
- Sixty-four of the 65 prompts have not been on a phone. The public addresses in the "world" and "maker" briefs answered from a laptop on 2026-12-29 and were not tried from a widget. No scheduled task was run. No model was called.
- No picture was drawn or generated. Both pictures in the track are captures from the maintainer's phone.

## [98.0.0] - Widgets, and what is proven - 2026-12-29

Two batches, each with a ledger that says what happened to every idea. Three skills were added (`widget-brief`, `widget-review`, `widget-fix`, in the new `pm-widgets` bundle); no other skill was added, changed or removed. No model was called.

### Widgets (beta) ([docs/WIDGETS-TWENTY.md](docs/WIDGETS-TWENTY.md))

Claude can make a Home Screen widget on iPhone, iPad and Android. Nothing in this track was run on a phone, and every brief says `status: untested`.

#### Added

- **One limits file**, [docs/widgets/LIMITS.md](docs/widgets/LIMITS.md), written from Anthropic's two help pages and dated. Nothing else in the track states a limit, and a check fails a file that does. `node scripts/check-widgets.mjs --fetch` says whether either page has changed.
- **Three skills** in the `pm-widgets` bundle: `widget-brief` (a seven-line brief, then one prompt to paste; at most three questions; refuses two jobs in one widget), `widget-review` (what a prompt is missing and which limits it would break) and `widget-fix` (the one change to ask for when a widget goes wrong). They do not build a widget.
- **Thirty held-out phrasings**, ten for each skill, written after the descriptions were fixed and scored once ([docs/widgets/HELD-OUT.md](docs/widgets/HELD-OUT.md)). A test fails if a description is edited without new phrasings.
- **Six briefs** in `docs/widgets/briefs/` and nine more in `briefs/more/`, each with the prompt, the seven lines it came from, and known risks.
- **A check with no model in it**, `node scripts/check-widgets.mjs`, in `npm run check`: missing fields, `tested` without a device and a real screenshot file, more than one connector, a daily Claude count over the cap, a restated limit. It warns when the limits file is more than 30 days old. The same script lints any widget prompt (`--lint`) and works out a daily request range (`--budget`); the lint is also a GitHub Action, `action/widget-lint`, not yet run in Actions.
- [docs/widgets/FAILURES.md](docs/widgets/FAILURES.md) (what a widget says when it goes wrong; drawn from the help pages and from reasoning, none seen on a device), [LOCK-SCREEN.md](docs/widgets/LOCK-SCREEN.md), [RECIPES.md](docs/widgets/RECIPES.md), the page `web/widgets.html`, and `data/glance.json` (the two-second line of each long-term-support skill).
- A "Widget briefs" section in CONTRIBUTING and an issue form: a community brief needs a real-device screenshot, the device model, the system version and all seven lines.

#### Changed

- README: a "Widgets (beta)" section. To keep the README under its line limit, the "What's new" section (the v97 paragraph and its picture) was removed and the six path cards were joined onto one line. Releases in words stay in [docs/WHATS-NEW.md](docs/WHATS-NEW.md).

### Prove it, shrink it ([docs/TWENTY.md](docs/TWENTY.md))

Twenty ideas, each with an honest status. Nine built, five already in place, one not built because its premise was wrong. No model was called and no skill was added, changed or removed.

#### Added
- **Three routing measurements** from `scripts/prove-more.mjs`, with no model: [abstention](docs/ABSTAIN.md) (asked something no skill should answer, both routers return a skill anyway), [two-skill requests](docs/TWO-SKILL.md) (both skills are in the first five for one request in ten) and a [sealed set](docs/SEALED-SET.md) scorer that logs a hash and hit rates and never a request. No sealed set has been collected yet.
- **[What is proven](docs/PROVEN.md)**: skills counted by the kind of evidence behind them, from a written test case down to a blind rating by a person, which stands at zero.
- **A usage log that stays on your machine** (`npx pm-claude-skills usage`, [docs/USAGE-LOG.md](docs/USAGE-LOG.md)): off unless switched on, the time and the skill name only, no network code.
- **Month-end checks with no model** (`scripts/close-check.mjs`, [docs/CLOSE-CHECK.md](docs/CLOSE-CHECK.md)): trial balance, journal, bank reconciliation, roll-forward, duplicate invoices and table totals, with invented papers that have mistakes planted in them.
- **[The skill listing disclosure standard](docs/LISTING-STANDARD.md)**, `check-listing.mjs --strict` and `--json`, an Action wrapper in `action/listing/`, and [a count of what 100 public skill repositories would have to disclose](docs/reports/listing-census.md), with no repository named against a finding.
- **`scripts/workflow-health.mjs`**: lists scheduled workflows that failed twice running. The weekly vitals run now opens one issue for them.
- [Rating rounds](docs/RATING-ROUNDS.md) (how people, paid by a sponsor who chooses nothing, rate answers blind), [a thirty-day diary](docs/diary/README.md) with its rules and no entries, and [the notice that v100 removes things](docs/V100.md).

#### Changed
- **The README is 149 lines, down from 683.** Everything it carried is in [the tour](docs/TOUR.md). The bundle table and the contributors table are generated there now.
- **The top level has 114 entries, down from 125.** `BRAIN.md`, `BRAIN_QUICKSTART.md`, `CHEATSHEET.md`, `CONTEXT.example.md`, `SKILL_REQUEST.md`, `TIERS.md` and `WORKFLOWS.md` moved to `docs/`; `box/` to `integrations/box/`; `cookbooks/` to `docs/cookbooks/notebooks/`; `standalone/` to `examples/standalone/`; `growth/` to `docs/growth/`. Links from outside the repository to the old paths will fail. [Why the rest stays](docs/ROOT-TIDY.md).

#### Fixed
- The weekly digest and the Monday newsletter had failed every week since late November, because both read `web/skills.json`, which is built at deploy and not tracked. Both now work on a fresh checkout.

## [97.0.0] - Simo's office - 2026-12-28

Three teacher skills from a contributor (landed in #620). Python package 0.72.0.

### Added
- **The eighty** ([docs/EIGHTY.md](docs/EIGHTY.md)): thirty ideas for the library, twenty for the mascot and thirty about sponsorship, each with an honest status. 56 are built, 3 are built and not yet run, 15 were already in place, 6 wait for people.
- **Simo's office**: twenty pages. A trial of the hype with verdicts that quote measured figures, her dissent on each release, a bar exam of ten questions for agents, a red pen for vague writing, an almanac that reads this repository's public state, ink drawn from a commit hash, the contributors' seal scroll, shadow plays, a paper-cut for the Year of the Goat, mahjong, letters, a court for dead links, a museum guide, lost and found, library weather, her handwriting, a sheet to fold, a tea break, and a one-thumb page for the phone. `node scripts/simo-office.mjs` gives the terminal commands.
- **Library reports** from `scripts/library-value.mjs`, all with no model: a routing test on 500 requests ([docs/ROUTING-500.md](docs/ROUTING-500.md)), confusable pairs, review-by dates, a permissions line for every skill, a count of the skills that read pasted documents and say to treat them as data, a blind before-and-after study kit, and a page of [where it fails](web/failures.html).
- **Retirement round 1** ([docs/RETIREMENT-ROUND-1.md](docs/RETIREMENT-ROUND-1.md)): 352 candidates named, decided at v99.0.0. Nothing is removed in this release.
- **`scripts/check-listing.mjs`**: reads a repository that asks for a directory row and reports what the row must disclose (no licence, referral and tracking links, piped installers, a repointed agent, hosted servers, sponsors by default). `--pin` records the commit that was read in `data/community-pins.json`; `--rescan` says what changed since.
- **`scripts/land-prs.mjs`**: lands several contributors' requests as one change and regenerates the count files once.
- **The sponsor room** ([web/sponsor-house.html](web/sponsor-house.html)) and **Simo's sponsor pledge** ([docs/SPONSOR-PLEDGE.md](docs/SPONSOR-PLEDGE.md)). New terms in SPONSORS.md: one main sponsor per category, a first term at half price, a line in the sponsor's own words, a logo kit from one file, one-time red envelopes, the founding hundred, adopt a skill. A supporter kit, a year-end report from recorded figures, and a build that fails on a second sponsor in a category or a quote from a non-sponsor.
- Thirty hand-written eval cases for skills that had none (coverage 1,502 to 1,532) and five planted-document fixtures.
- Three issue forms: a letter to Simo, a claim from lost and found, a bar exam answer sheet.

### Changed
- **17 core skill descriptions** gained one clause of everyday words. On the 60 real-phrasing requests, descriptions alone went from 20.0% first to 48.3%. The 17 were chosen from that set's misses, so this is not a fair test. Nine long-term-support skills were left as they are: that line takes fixes only.
- Contributor credits now read co-author trailers: 27 people, 45 pull requests.
- `score-cup-entry.mjs --skill <name>` scores one skill of a multi-skill entry.
- `npm run regen` now also refreshes the library facts, the routing results, the warranty cards and the v97 pages.
- Sponsor reach figures refreshed on 28 December 2026.

### Fixed
- The handbook, the cheat sheet and the learn page no longer scroll sideways on a phone.

### Not tested
- No model was called. Nothing here measures output quality. The bar exam has not been sat, the study sheet has not been rated, and nothing in the sponsor room has met a real supporter.

## [96.0.0] - Simo's world - 2026-12-27

No new skills. Python package 0.71.0.

### Added
- **Simo's world: forty more things made with the mascot** ([docs/SIMO-WORLD.md](docs/SIMO-WORLD.md)). 33 are built, 4 are built and not yet run where they are meant to run, 3 wait for people.
- **Simo's pause**: the card an agent shows before it pays, signs, sends, publishes or deletes (what, to whom, how much, can it be undone). A page, `node scripts/simo-world.mjs pause`, the `simo_pause` tool in the MCP server, an oversight page for what waits for a yes, and the format in [docs/simo/PAUSE.md](docs/simo/PAUSE.md).
- **Simo's seal**: `simo-world.mjs seal` signs a record of which checks ran on a file and whether they found anything; `verify` and a page check it. Format in [docs/simo/SEAL.md](docs/simo/SEAL.md).
- **Checks for everyday papers**: invoices, payslips, leases, bills and meeting minutes (`simo-world.mjs paper` and `minutes`), with a page and four more museum rooms. Arithmetic and dates only.
- **Ask Simo**: the `ask_simo` tool in the MCP server and `simo-world.mjs ask`.
- **Things to play and read**: a weekly spot-the-mistake puzzle, the Simo Cup, a printed set, the "Read it twice" course with a certificate, a quest, a glossary in two languages, a bilingual picture book, a sixty-second film, a three-panel view of what changed between two versions.
- **A cast**: Lu the product manager, Gong the engineer and An the nurse, drawn in Simo's style, and a portrait made from a written description.
- **Pictures**: sticker sheets in Japanese, Korean, Spanish and Portuguese, eight before-and-after cards, twelve puzzle cards, a capital numerals poster, seal and pin artwork, a character kit.
- **Outside the browser, all not yet run where they are meant to run**: a GitHub Action (`action/simo-check`), a browser extension (`extension-simo`), a Word add-in (`integrations/word-simo`) and a WeChat mini program as source (`integrations/wechat-miniprogram-simo`).
- **Small pages**: her mood from the latest checks, a wall of fixes, a bookshelf, a time capsule, her birthday, a mistake report and a guest book (the last two empty until people take part).

### Changed
- **The README is lighter again.** A second pass folds the remaining long passages (agent routes, sponsor details, community, credits, quick links), so what shows is Simo's one-liners, the pictures and the install command: about 530 words, from about 2,900 before v95.0.0. Nothing was deleted.
- **Meet Simo is in the README**: a section with her panel, a comic, the stickers, two rule cards and the poses, each linking to her page, the studio or the brand guide.

## [95.0.0] - Simo everywhere - 2026-12-25

### Added
- **Simo's kit** (`scripts/build-simo-kit.mjs`): a one-line panel for each README section, an animated picture of how a skill works, sixteen stickers with Chinese captions, four comic strips, twelve rule cards, a picture per release, link previews, a "checked by Simo" badge and an A4 sheet that folds into a desk figure.
- **Simo's pages** (`scripts/build-simo-pages.mjs`): `simo.html`, a mistake museum with one room for each of the ten checks, a studio that makes a picture in the browser, a red envelope page, a printable A5 desk card with a QR code, briefing slides and a page for a missing address.
- **Six more poses** in `scripts/lib/mascot.mjs`: worried, with tea, and four for festivals (red envelope, lantern, rice dumpling, mooncake).
- **Simo's command** (`scripts/simo.mjs`): a thank-you card and comment for a merged contribution, a comment for a pull request's state, release art, and a yearly report from a local log. It posts nothing.
- **Simo in a terminal** (`bin/simo-ascii.mjs`): she greets in the installer's help and sums up after `law-check` on a terminal. `law-check --log` keeps a local count; `--quiet` leaves her out.
- **Six drafts in Chinese** (`docs/zh/simo-series/`), one drafting mistake each. Not published.
- **An issue form for proposing a pose**, with a credits table in `docs/BRAND.md`.

### Changed
- **The contract checker is now "Ask Simo".** Her face follows the result. The address and the seal on the page are unchanged.
- **The README is shorter.** Simo introduces each section in one line and the long paragraphs sit behind folds. Nothing was deleted; visible words fell from about 2,900 to about 1,700.
- **Site:** Simo is the tab icon on pages that use the shared bar, and appears in the playground's empty states and on the offline page.
- **Warranty cards:** Simo's seal goes only on a card reviewed by a named, qualified person. No card has one yet.
- `sealedPage()` takes extra head markup, for link previews.
- **The mascot is now called Simo (思墨, "thought and ink").** The character is the same; her files moved from `mei-*` to `simo-*` (`docs/brand/`, `web/simo.svg`, `web/docs-assets/social-simo.png`). She was introduced in 94.0.0 under the name Mei.

## [94.0.0] - Proof and a face - 2026-12-25

### Added
- **Simo (思墨), a mascot for the project** (`scripts/lib/mascot.mjs`, `scripts/build-mascot.mjs`, `docs/BRAND.md`): a small cartoon lawyer in a black robe and red scarf, in eleven poses for light and dark pages, with a mark, a site icon (`web/simo.svg`), a social image (`web/docs-assets/social-simo.png`) and an animated README picture of her finding four mistakes in a contract. She replaces the small page character in the README and start pages.
- **Library facts with no model** (`scripts/library-facts.mjs`, `docs/LIBRARY-FACTS.md`, `data/library-facts.json`): what the descriptions cost, the shape of each skill, a trust tier from what each folder holds, a scan with this repository's own patterns, images inside skill folders and descriptions worded to sell. A ceiling on description size in `data/description-budget.json`.
- **An English routing benchmark** (`scripts/routing-eval.mjs`, `evals/routing/en.json`, `docs/ROUTING.md`) and a BM25 ranker (`scripts/lib/bm25.mjs`). The keyword ranker in use puts the expected skill first for 3.3% of sixty requests; BM25 over names, descriptions and bodies reaches 21.7%, and 56.7% in the first five.
- **Instruction coverage** (`scripts/instruction-coverage.mjs`, `evals/instruction-coverage.json`): of 330 instructions in 21 published outputs, 133 followed, 5 not, 3 not reached, 189 need a reader.
- **Paired tests and a novelty measure, built and not run** (`scripts/paired-bench.mjs`, `evals/paired/tasks.json`, `scripts/novelty.mjs`). Both refuse any address that is not this machine.
- **Tools for long runs** (`scripts/long-run.mjs`): checkpoints from a skill's own phases, an evidence pack for each decision in an output, a review budget sized to risk and reversibility, and a signed commitment record that refuses to sign over its authority.
- `scripts/build-compat.mjs` and `data/skill-compat.json`: declared predecessors and choose-one pairs in one file.
- `docs/PROOF-AND-A-FACE.md` (the ledger), a draft report under `docs/paper/`, and `docs/START-WITH-TWELVE.md` for the owner to fill in. One test covers the batch: `tests/checks/proof-and-a-face.mjs`.

## [93.0.0] - Sharp tools - 2026-12-25

### Added
- **Ten document checks with no model** (`scripts/law-check.mjs`, `scripts/lib/law-checks.mjs`, `docs/law/CHECKS.md`): capital-form amounts against digits, two language versions compared by clause, defined terms and cross-references, unified social credit code check characters and party names spelled two ways, working days on the mainland calendar with adjusted weekends (`data/cn-holidays.json`, 2026 and 2027, marked unverified), deadlines as an `.ics` calendar, glossary enforcement, a hearing bundle index, an offline conflict matcher and a scan for personal information. They read `.md`, `.txt` and `.docx` with no dependency.
- **A contract checker page** (`web/law-checker.html`): five of those checks and the day counter in the browser, on a page whose policy blocks every network request. The page inlines the same library the command line uses.
- **Two sample matters** for a Beijing desk: `examples/matters/selwa-corridor/` (an overseas EPC project run from a Beijing head office, 14 requests) and `examples/matters/lantern-quay/` (an arbitration clause that names a different institution in each language, nine requests). Mistakes are planted in the papers and the tests assert the checks find them. No model output.
- **Matter tools** (`docs/MATTER-TOOLS.md`): matter memory with nothing ever deleted (`scripts/matter-memory.mjs`, `run-matter --memory`), replay from receipts (`scripts/matter-replay.mjs`), a map of duties and dates on one sealed page (`scripts/matter-map.mjs`, `web/matters/kestrel-ridge-map.html`), a read-only MCP server over a matter folder with an access log (`scripts/matter-mcp.mjs`), Ed25519 signatures over an output and its receipt (`scripts/sign-output.mjs`) and a supervisor board (`scripts/build-supervisor-board.mjs`).
- **Approvals where people are:** the approval inbox on a phone over the local network (`scripts/inbox-serve.mjs`) and as Feishu, DingTalk and WeCom cards (`scripts/approval-cards.mjs`). Neither has been tried on the real thing.
- **A warranty card for each legal skill** (`web/law-warranty.html`, `web/law-warranty.json`, `scripts/build-warranty-cards.mjs`) with an evidence grade from A to E, and **a register for named reviewers** (`data/law-reviewers.json`, `scripts/law-reviewers.mjs`, `docs/law/REVIEWERS.md`). The register is empty.
- **Comparing texts without a model** (`scripts/lib/text-compare.mjs`): a disagreement panel for several models' answers (`scripts/disagree.mjs`), a check of what a client summary left out or invented (`scripts/wechat-summary.mjs`), and a house-style distiller that writes a private skill from a team's own documents (`scripts/house-style.mjs`).
- **A negotiation sandbox** (`scripts/negotiate.mjs`) in which each side's red lines are enforced by script, and **a drift alarm** (`scripts/drift-alarm.mjs`, `evals/drift/tasks.json`) of ten tasks for a local model. Neither has been run with a model.
- **Pages:** Mandarin dictation on the device (`web/dictation.html`) and fifty forms for the same advice (`web/advice-styles.html`, `data/advice-styles.json`). Sealed pages now share one shell (`scripts/lib/sealed-shell.mjs`).
- **For Beijing:** a start page (`docs/law/BEIJING.md`), a command per Beijing-built model (`scripts/beijing-models.mjs`), an in-house starter, a teaching kit, a chamber briefing and three article drafts in Chinese. The drafts are for the owner; nothing was published.
- **Exports:** `scripts/export-standalone.mjs` writes the bilingual check as a one-file repository and the legal skills as a repository of their own; `scripts/offline-kit.mjs` builds a checksummed folder for an office with no access to GitHub. Nothing was published.
- `docs/SHARP-TOOLS.md`, the ledger of all forty items, and `tests/checks/sharp-tools.mjs`, which runs every new selftest.

### Changed
- `scripts/run-matter.mjs` holds a paper that appears to carry personal information when the endpoint is hosted, until `--ack-personal`; receipts now carry the time they were written and the hash of any memory used.
- The README opens with the contract checker.

### Not done
- No model was run, no skill was reviewed by a lawyer, and all Chinese text is unreviewed. The with and without comparison of the legal skills has still not been started.

## [92.0.0] - Trust and horizons - 2026-12-24

### Added
- **Privileged matter mode.** `--privileged` on `scripts/run-matter.mjs` and `scripts/sheet-skill.mjs` refuses every network address that is not the machine itself (`scripts/lib/net-guard.mjs`); `scripts/privileged-check.mjs` reports hosted-model keys and non-local model addresses in the shell before a run. It guards this project's scripts and is not a sandbox.
- **Redaction before send** (`scripts/redact.mjs`): listed names, emails, amounts and identifiers are replaced by placeholders and restored afterwards from a local map.
- **Output receipts.** Each matter output now gets a receipt recording the hash of the skill text, the model, the papers and the output; `scripts/check-receipts.mjs` detects an output edited afterwards. Outputs published before this release have none.
- **A "no invented authority" check** (`scripts/check-law-authority.mjs`, `docs/LEGAL-AUTHORITY.md`): every case, statute, article and rule reference in the published legal outputs is classed as supplied by the papers, marked for verification, or stated as fact. Today: no reference stated as fact in the twenty-one published outputs; eighteen marked for verification, several of which are probably wrong.
- **A second sample matter** (`examples/matters/maravel-port/`): a joint venture, a concession, a lender and a bilingual shareholders' agreement whose two versions disagree. Six papers, fourteen requests, no outputs yet. `scripts/matter-overnight.mjs` plans the whole outstanding run and stops unless told to start.
- **Kestrel Ridge in one printable file** (`web/matters/kestrel-ridge.html`, `scripts/build-matter-pack.mjs`) and **a bilingual white paper** (`web/law-whitepaper.html`) whose every figure is generated from the data.
- **A sealed page** (`web/sealed.html`): five skills on the browser's built-in model under a Content Security Policy that blocks all network requests, with on-device dictation and a meeting notes mode where the browser supports them.
- **Skill apps** (`web/apps/`, `scripts/build-skill-app.mjs`): six skills as forms generated from each skill's own list of inputs, with the same seal.
- **For law firms:** a risk committee pack, a guidance crosswalk, a review clinic plan for law schools, a moot kit and a Word and WPS guide under `docs/law/`; a bilingual glossary of 76 terms (`data/legal-glossary.json`, CC BY 4.0, not yet reviewed by a legal translator); tracker templates for Feishu, WPS and Excel (`integrations/law-trackers/`); arbitration rules as dated data with a validator that refuses an unsourced time limit (`data/arbitration-rules.json`, every entry unverified).
- **A skill down a spreadsheet column** (`scripts/sheet-skill.mjs`, CSV in and out) and an untested `=SKILL()` function for Google Sheets (`integrations/sheets/`).
- **An open injection benchmark** (`evals/injection-bench/`): 360 cases from twelve documents, six hiding techniques and five languages, in the existing case format. `scripts/check-injection.mjs` gains `--cases <file>`. No model has been scored on it.
- **A fixed hundred-task list** for day-one model reports (`evals/day-one/tasks.json`, `scripts/day-one-report.mjs`) and **a yearly time capsule** (`evals/time-capsule/2026.json`, `scripts/time-capsule.mjs`) that freezes the list and the text of the skills it uses. No scores yet.
- **Community scores** (`scripts/community-scores.mjs`): validates and merges score files sent in by people who ran a skill on their own model. No submissions yet.
- **For agents:** an approval inbox (`scripts/approval-inbox.mjs`), authority limits with a schema and a checker (`scripts/authority-check.mjs`), action recipes that queue a draft for approval and never act (`scripts/action-recipes.mjs`), skill recalls (`scripts/recalls.mjs`, empty list), per-skill verification against the published hashes (`scripts/verify-skill.mjs`), forks that merge upstream changes (`scripts/skill-fork.mjs`), plain-language expectations for outputs (`scripts/expectations.mjs`), photo and scan input cases (`evals/image-inputs/`), and a discovery card written beside the skill list at deploy (`/.well-known/agent-card.json`).
- **China launch drafts** for the owner: an official account series, three screencast scripts and a Gitee, GVP and OSChina checklist under `docs/china-launch/`. Nothing was published or submitted.
- **A pre-registered plan** for measuring whether a legal skill improves a model's answer (`docs/papers/legal-uplift-prereg.md`). No data.
- **A ledger of all forty items** and how far each got: `docs/TRUST-AND-HORIZONS.md`.

### Changed
- `scripts/run-matter.mjs` can run any OpenAI-compatible model (`--openai-base`, `--key-env`) and keeps each model's outputs in a folder of its own.
- `scripts/rules-reviewed.mjs` gains `--due`, listing review stamps that reach twelve months within a given number of days.

### Not done
- No skill was added and none was reviewed by a practising lawyer.
- The comparison of a legal skill's output with and without the skill has still not been run. Twenty-eight of the forty-nine legal skills still have no published output.
- Nothing in this release was run on a hosted or mainland model.

## [91.0.0] - Evidence and plumbing - 2026-12-18

### Added
- **The legal skills, on a sample matter.** Twenty-one of the forty-nine were run against an invented wind farm dispute on a laptop model, and each output is published unedited beside the papers; they contain 96 percent of the sections the skills ask for. The other twenty-eight, and the comparison with and without the skill, have not been run: a full pass takes about four hours on a laptop and is one command. Method and limits are in [LEGAL-MEASUREMENT.md](docs/LEGAL-MEASUREMENT.md).
- **A sample matter** (`examples/matters/kestrel-ridge/`) with nine papers and one request per legal skill, `scripts/run-matter.mjs` to run them on a local model and `scripts/judge-matter.mjs` to score the outputs.
- **A held-out Chinese routing test** of one hundred requests (`evals/zh-routing-heldout.json`, `node scripts/zh-routing-eval.mjs --heldout`).
- **468 evaluation cases** for the fifty-seven bundles that had none; coverage of skill folders is now 79 percent.
- **`npx pm-claude-skills docx`**: Word output with tables, and tracked changes with `--compare`.
- **`web/law-demo.html`** (clause alignment on a model on your own machine) and **`web/review.html`** (a review form that needs no account).
- **Chinese translations of the forty-nine legal skills** in `skills-i18n/zh/`.
- **Two bundles, twelve skills:** `pm-inhouse-counsel` and `pm-contract-manager`.
- **One file per profession:** `scripts/build-single-file-packs.mjs` writes forty packs at deploy time, linked from each profession page.
- **`docs/corrections/2026-Q4.md`**, the first quarterly note on what we got wrong, and `docs/COMMUNITY-LISTING-RULES.md`.

### Changed
- **One release workflow.** `release.yml` calls the eleven release jobs; a release starts three workflow runs, down from fourteen. The tools package publishes from `npm-publish.yml`, and `publish-tools.yml` is removed.
- `release-create.mjs` refuses release notes with relative links; `--fix-links` rewrites them to the tag.
- The playground deploy no longer fails when the signing service is down; it records whether each deploy was signed.
- `check-community-skills.mjs` fails on a table row outside the table.
- Chinese routing after these changes: `find` 80% first and 94% in the top three on the tuned set of 418, and 82% and 94% on the held-out hundred.

### Deprecated
- `late-invoice-escalation` (use `late-invoice-chaser`), `iep-goal-writer` (use `iep-goal-support`), `lesson-plan-builder` (use `lesson-plan`), `experiment-designer` (use `ab-test-planner`). The old names keep working.

## [90.0.0] - Construction and investment law - 2026-12-12

### Added
- **Four more bundles for cross-border legal teams, twenty-one skills:** `pm-law-investment` (due diligence request list, red-flag report, share purchase and shareholders' agreement issues list, joint venture and consortium review, concession and offtake first read, financing questions), `pm-law-construction-advisory` (particular conditions comparison, back-to-back subcontract check, bond call response, force majeure and change in law notice, interface risk matrix, payment certificate tracker), `pm-law-construction-disputes` (extension of time narrative, termination notice check, dispute board referral outline, quantum claim schedule, settlement options paper) and `pm-law-chinese-clients` (internal approval paper for a state-owned client, listed company disclosure questions, board risk memo in Chinese, regional counsel question pack). Same rules as the first five bundles: no rule, time limit or threshold is stated as fact, PRC law points are questions for PRC counsel, days and figures are left to the delay and quantum experts. All are rated high-stakes. None has been reviewed by a practising lawyer or measured on a local model.
- The guide for law firms (`docs/LAW-FIRMS.md`) and `law-firms.html` now list all forty-nine.

### Changed
- Chinese routing after these additions: `find` 81% first and 94% in the top three on 418 requests, keyword 84% and 96%, router 72% and 87%.

## [89.0.0] - Cross-border law - 2026-12-11

### Added
- **Five bundles for cross-border legal work in English and Chinese, twenty-eight skills:** `pm-law-bilingual` (clause alignment, governing-language check, matter glossary, translation review, plain Chinese client explainer, Chinese document summary), `pm-law-construction` (notice tracker, claim notice, delay chronology, variation log, overseas bid questions, EPC red-flag review), `pm-law-arbitration` (clause check, institution comparison, witness interview guide, document review protocol, procedural timetable, enforcement questions), `pm-law-outbound` (local counsel instruction, multi-jurisdiction matrix, outbound approval questions, data transfer questions, sanctions screening questions) and `pm-law-practice` (matter opening, time narratives, client alerts, pitch tailoring, research memos). They state no rule, time limit, fee or threshold as fact, and frame every PRC law point as a question for PRC counsel. All are rated high-stakes. None has been reviewed by a practising lawyer.
- **Guide for international law firms in China** (`docs/LAW-FIRMS.md`, `law-firms.html`), in English and Chinese: what the skills will not do, how to run them on a local model so client material stays on the machine, and how a lawyer can review one. The skills have not been measured on a local model.

### Changed
- Chinese routing after these additions: `find` 81% first and 95% in the top three on 418 requests (82% before), keyword 84% and 96%, router 72% and 86%.

## [88.0.0] - Proof and China - 2026-12-11

### Added
- **Proof for every skill** (`scripts/build-skill-proof.mjs`, `web/skill-proof.json`, `proof.html`): the evidence on file for each skill, read from the eval cases, the uplift ledger, tester reports, small-model runs, practitioner reviews and the long-term-support list. A skill with nothing is shown as having nothing.
- **Verified list** (`verified.html`): skills a practitioner has signed off. It is empty, and says so.
- **Retirement candidates report** (`scripts/retire-report.mjs`, `docs/RETIREMENT-CANDIDATES.md`) and a "Finding candidates" section in the deprecation policy. The script retires nothing.
- **`pm-top-50`**: fifty production-ready skills that each have an eval case, in under 200 files, for plugin directories that limit size.
- **Four China bundles, six skills in each:** `pm-china-factory-floor`, `pm-china-small-shop`, `pm-china-public-sector`, `pm-china-family-learning`; and `cn-register-switch` in `pm-china-work`.
- **Pages for Chinese-speaking users:** a voice page for older users (`cn-voice.html`), long-image posters drawn in the browser (`cn-long-image.html`) and a WeCom sidebar skill finder (`wecom-sidebar.html`, `docs/zh/wecom-sidebar.md`). The sidebar has not been tried inside a WeCom workspace.
- **Chinese synonyms for routing** (`data/zh-aliases.json`), fifty more routing cases, and a translation queue of the two hundred most-used untranslated skills (`docs/zh/translation-queue.md`). Two skills were translated in this release, not two hundred.
- **Store kit fitting** (`integrations/cn-agent-stores/fit.mjs`): cuts a kit to the limits you read off a store's form. No store limit has been verified, so none is filled in.
- **Weekly post drafts** (`scripts/cn-weekly-post.mjs`) for Xiaohongshu and Bilibili, with no model call.
- **Live-data runner** (`integrations/live-data`): gives a skill search results or the text of a page first, with your own SerpApi key or Crawlbase token. Not run against either service.
- **Provider presets** (`PM_SKILLS_COMPAT_PRESET`, `bin/lib/provider-presets.json`): name a mainland model service and set only the key. Not live-tested against each provider.
- **Free runs on a sponsor's credits** in the hosted Worker (`SPONSOR_RUN_*` secrets), off unless all four are set, counted per sponsor per month, and named under each answer. Needs a Worker redeploy; not run against a real sponsor endpoint.
- **Sponsored-skill rule 6** in `SPONSORS.md` and a check (`scripts/check-sponsored-skills.mjs`): a sponsored skill names a free route.
- **Sponsor statistics page** (`sponsor-stats.html`), a **works-with directory** (`works-with.html`, `docs/WORKS-WITH.md`) and a **requests board** (`requests.html`).
- **Learning paths run as chains:** `chain path-<id>`, and `chain <id> --prompt` prints one prompt for any assistant, with no key.
- **`team report`**: a team's agreed skills set against the evidence file, read locally.
- **Local-first pack** (`docs/LOCAL-FIRST.md`): sixty short skills for small local models, chosen by size. None has a local measurement on file yet.
- **Regional maintainers** (`docs/REGIONAL-MAINTAINERS.md`): two open seats. **Team edition** (`docs/TEAM-EDITION.md`): a proposal, nothing on sale.
- **China edition of the annual report** (`docs/reports/china-2026.md`).
- **Chinese demo clips**: ten more in `web/clips/`, and `build-demo-clips.mjs --skill <name> [--zh]` for one on demand.

### Changed
- Chinese routing on 418 requests: `find` 82% first and 95% in the top three, keyword 85% and 96%, router 72% and 86%. The synonyms were written after reading earlier misses, so part of the gain is fitted to this set.
- `pm-essentials` described what it held two versions ago; its description now lists its eleven skills.
- README: a "Where this is going" section, a v88 image, and the proof links in the trust section.

## [87.0.0] - Professions, regions and China - 2026-12-11

### Added
- **China expansion, 15 new bundles and 90 skills** (six in each): `pm-china-healthcare`, `pm-china-property`, `pm-china-elder-care`, `pm-china-freelance`, `pm-china-livestream`, `pm-china-short-video`, `pm-china-xiaohongshu`, `pm-china-wechat-ops`, `pm-china-going-global`, `pm-china-cross-border-sellers`, `pm-china-finance-careers`, `pm-china-graduate-jobs`, `pm-china-rural`, `pm-china-foreigners` (answers in English) and `pm-greater-china` (Hong Kong, Taiwan and Macau, Traditional Chinese). None has been reviewed by a practitioner; rules, rates and deadlines are left for the reader to confirm with the authority each skill names.
- **Group robot push for Feishu, DingTalk and WeCom** (`integrations/cn-group-webhooks`): posts a skill card through a group's own webhook, with no server. Not yet sent to a live group.
- **Mainland model table and runner** (`docs/zh/models.md`, `integrations/cn-models`), generated from the playground's provider list. Not yet run with a live key.
- **Agent store listing kits** (`integrations/cn-agent-stores`): one page per skill that has a Chinese version. Nothing has been submitted to a store.
- **Mini-programme:** browse by bundle, favourites and recently viewed, stored on the phone only.
- **Pages for Chinese-speaking users:** what to use at this time of year (`cn-now.html`), guided paths by role (`cn-paths.html`) and entry points that work from the mainland with a reachability check (`china-mirrors.html`).
- **Chinese quality tools:** a trigger audit (`docs/zh/trigger-audit.md`), a reviewer programme in Chinese with a claim board (`docs/zh/reviewers.md`, `docs/zh/review-board.md`), an official-source map for policy-bound skills (`docs/zh/official-sources.md`, entries not yet confirmed one by one), Chinese descriptions for every new skill, four more full translations, and 168 more Chinese routing cases (368 in all).
- **`scripts/mirror-extra.mjs`:** pushes main and the release tags to one more git host from your own machine, for hosts the scheduled mirror does not cover.
- **26 new bundles, 234 skills** (nine in each), built with the scaffolder below. Professions: `pm-doctors`, `pm-therapists`, `pm-social-work`, `pm-faith-community`, `pm-manufacturing`, `pm-energy-utilities`, `pm-telecoms`, `pm-ml-engineering`, `pm-aviation`, `pm-maritime`, `pm-biotech-lab`, `pm-libraries-museums`, `pm-gamedev`, `pm-mobile-dev`, `pm-interior-design`, `pm-photo-film`, `pm-authors`, `pm-podcasters`, `pm-fitness`, `pm-local-services`. Regions: `pm-uk`, `pm-canada`, `pm-france`, `pm-nordics`, `pm-anz`, `pm-brazil`. The region skills state no rate, threshold or deadline; each names the official body to confirm it with. Every skill has an eval case. None of them has been reviewed by a practitioner in its field yet.
- **`scripts/bundle-from-spec.mjs`:** builds a whole bundle from one spec file (every `SKILL.md` in the house layout, the bundle wiring and an eval case per skill), and refuses a name that is taken or that is an existing name reordered.
- **Gap finder:** the hosted server counts `search_skills` queries that match nothing (short keyword queries only, nothing about the caller), shows them at `/stats/gaps`, and `scripts/gap-report.mjs` ranks them with open skill requests (`docs/TELEMETRY.md`).
- **Sponsors:** a text row under the main sponsor logos (four places), a topic-page placement and a supported-provider placement; a price table in `SPONSORS.md` and the media kit, written from `sponsors.json`; an optional click counter (`/go/<id>` on the hosted Worker, one number per sponsor per month, nothing about the visitor); clicks, most-run skills and a PDF option in the monthly sponsor report; a "supported by" line for release notes and the weekly post; a Chinese sponsor guide (`docs/zh/sponsor.md`).
- **`compatible` model provider:** any OpenAI-compatible service can be used by the commands that call a model, by setting three environment variables (`docs/PROVIDERS.md`).
- **Pages:** ten animated skill clips (`clips.html`), six topic pages (`topic/`), eleven more profession pages (`for/`), and comparisons with custom GPTs, Anthropic's official skills and MCP servers.
- **"Works with PM Skills" badge** (`docs/BADGE.md`).
- **Scripts:** `release-create.mjs` attaches the offline bundle before a release is published; `add-tested-report.mjs` records a tester report; `usage-summary.mjs` lists the most-run skills from opt-in pings.

### Changed
- **The catalogue is read in parts.** Every page and the hosted server now load `skills-index.json` and one `skills-body/<bundle>.json` at a time, through a shared loader (`web/skills-data.js`), instead of the single `skills.json`. The single file is still published for tools that want everything at once, but no visitor downloads it, so the library can grow past the old 3 MB limit. A check (`tests/checks/skills-split.mjs`) keeps pages off it, and `web-budget.json` records the reason for each new limit.
- **Hosted server memory:** it no longer holds every skill body; a body is fetched with its bundle when a skill is asked for.

### Fixed
- The Release assets workflow no longer fails on a release that already has its bundle.
- The weekly post counted the library's skills from a fixed, out-of-date number.

## [86.0.0] - Every agent app - 2026-12-07

**1,470 skills across 179 bundles** (from 1,427 across 176 in v85.0.0).

### Added
- **One command for every agent app.** `pm-claude-skills agents` lists seventeen agent apps and how a skill reaches each; `agents show <id>` prints what is known with its source and date; `agents card <skill> --for <agent>` prints a paste card. The registry is `data/agents.json` (schema in `schemas/agents.schema.json`); most facts rest on one third-party source and are labelled that way.
- **Card sizes and styles:** `--pocket` (under 1,500 characters), `--chat`, `--glance` (glasses, watch), `--drive` (heard in a car, no approvals until parked) and `--zh` (a Chinese opening and the 微信长度 rules). New output styles: `glance-sized`, `drive-safe`, `weixin-sized`.
- **A paste card for every skill:** each skill page has a "Copy as paste card" button, and every skill has a card at `/card/<skill>.txt` on the site. 25 prebuilt pocket cards ship in `cards/` (12 more in Chinese in `cards/zh/`), with pages that add a QR code and a save-as-image button: `cards.html` and `cards-zh.html`.
- **Starter packs by situation:** `agents packs` and `agents pack <id>` (first week, an agent you text, staying safe, family, small business, research, builder, 中国大陆).
- **`get_card` on the hosted MCP server:** returns a pocket or full paste card, with optional chat, glance or drive rules. Read-only.
- **Twenty-one skills for agent apps.** New `pm-agent-apps` bundle: `agent-chooser`, `text-agent-setup`, `agent-wallet-setup`, `agent-switch-plan`, `agent-subscription-audit`, `long-task-handoff`, `parallel-agent-brief`, `agent-metrics-verifier`, `agent-to-agent-brief`, `live-translate-brief`, `shared-household-agent-rules`, `family-agent-rules`, `agent-impersonation-check`, `agent-mistake-recovery`, `vibe-app-prd` and `vibe-app-launch-audit`. In `pm-agent-product`: `agent-fleet-cost-review`, `agent-store-listing`, `agent-ads-guardrails`, `byo-agent-policy` and `agent-ready-business-page`.
- **Personal AI assistants in China.** New `pm-china-agents` bundle: `cn-ai-assistant-setup`, `cn-agent-errand-brief`, `cn-agent-payment-limits`, `cn-parents-ai-assistant-guide` and `cn-anthropomorphic-ai-selfcheck` (works only from the official text the user supplies; states no provisions and is not legal advice). 豆包小豆, 元宝小元, 千问 and Kimi Work are in the registry. Chinese guide: `docs/zh/agent-apps.md`; launch drafts: `docs/china-launch/v86-agents.md`.
- **Pages:** `agents.html` and `agents-zh.html` (built from the registry), a landing page per agent in `web/agent/`, and guides in `docs/AGENT-APPS.md`, `docs/GEMINI-TASKS.md`, `docs/DOTS.md`, `docs/TEXT-AGENTS.md` and `docs/cookbooks/parallel-agents-and-scripts.md` (with a tested script, `integrations/mcp-parallel/parallel.mjs`).
- **Watch list and tester reports:** `agents watch --due` lists launches and rumours due for another look (no scheduled workflow); a "Tested on an agent" issue template feeds `data/tested-on.json`, and an "Add or correct an agent" template keeps the registry current.
- **Card coverage score** (`scripts/card-coverage.mjs`): how many of a skill's parts survive the cut to a pocket card.
- **Seventeen skills for agents that act, and for teams that build or serve them.** In `pm-muse`: `agent-inbox-rules`, `business-call-brief`, `third-party-consent-check`, `desktop-access-scope`, `agent-usage-budgeter` and `live-page-teardown`. In `pm-creator`: `creator-weekly-review`, `content-pillar-audit`, `instagram-insights-verifier` and `save-worthiness-scorer`. In a new `pm-agent-product` bundle: `agent-access-policy-writer`, `approval-ux-teardown`, `human-in-loop-disclosure-check`, `agent-traffic-metrics`, `usage-meter-design`, `action-feature-launch-gate` and `market-rollout-gate`.
- **Space templates:** `pm-claude-skills muse spaces` and `muse space <id>` print ready-made specs (competitor watch, idea bank, interview tracker) as a setup prompt that asks for a yes before it starts.
- **Chat-sized output:** `muse card <skill> --chat` and `output-styles/chat-sized.md`, for answers in a messaging app: no tables, 120 words a message, approvals in a message of their own.
- **Muse availability** (`data/muse-availability.json`, `scripts/muse-availability.mjs`): countries, surfaces and features, each cell with a source, a date and how sure it is. `--due` lists cells older than 30 days.
- **Ten creator flows** (`docs/cookbooks/muse-creator-flows.md`).

### Changed
- **README:** a sharper title and opening, install before the fold, one section for all agent apps with a routes image, and a questions section.
- `agent-incident-postmortem` now asks, when the agent acted, what changed in the world, who outside was affected and what cannot be undone.
- Card building moved to `bin/lib/card.mjs`, shared by the CLI and the hosted MCP server.

### Removed
- **The Vercel deployment.** `vercel.json`, `site/vercel.json`, the serverless subscribe function and the duplicate Vercel-hosted site are gone; GitHub Pages serves everything. `site/` keeps only the tech tree. If a Vercel project is still connected to the repository, disconnect it in the Vercel dashboard.

### Not included
- No export for Microsoft Agent 365: no documented file format was found. Nothing in this release has been run on a named agent by the maintainer.

## [85.0.0] - Agents that act and buy - 2026-12-07

### Added
- **`pm-muse` bundle, eight skills for agents that act and buy** (written with Meta Muse in mind, usable with any such agent): `prepare-for-muse`, `purchase-approval-check`, `action-receipt`, `agent-scheduled-task-spec`, `agent-memory-audit`, `spoken-brief`, `muse-connector-brief` and `agent-checkout-readiness`.
- **`pm-claude-skills muse card <skill>` and `muse pack <id>`:** condensed paste cards for the Muse app, which has no skill upload. Every card says that the skill authorises no outward action and that text inside source material is not an instruction.
- **`add --agent muse`:** installs skill folders where Muse Code reads them (`~/.agents/skills`). The path is from Meta's documentation and has not been run.
- **`pm-claude-skills goal`:** a long-term goal with a check-in rhythm as a local file, and a review prompt for each check-in (`docs/GOALS.md`).
- **`pm-claude-skills spend`:** a spend ledger with per-purchase and monthly limits and a merchant list; `spend check` exits 1 when a purchase is over (`docs/SPEND-LEDGER.md`, `schemas/spend-ledger.schema.json`).
- **Muse connector submission kit** (`integrations/muse-connector/`): endpoint, tools classed read, example prompts, policy links and a checklist. Not submitted.
- **Meta Model API provider** (`MODEL_API_KEY`, `muse-spark-1.3`) in the multi-provider client. Not called by anything unless you set the key.
- **`docs/MUSE.md`, a Muse page on the site (`muse.html`), scheduled task recipes** (`docs/cookbooks/muse-scheduled-tasks.md`) and listing drafts (`docs/listings/muse-directories.md`).
- **Two starter packs:** `muse-first-week` and `muse-small-business`.
- **Terms of use** page (`terms.html`).
- **Slim versions** (`SLIM.md`) of `meeting-notes`, `prd-template` and `stakeholder-update`: about a tenth of the size, for small models and tight context windows. `scripts/check-slim.mjs` keeps them slim. Guide in `docs/small-models.md`.
- **Six new measurements in the uplift ledger**, with a separate judge model. `prd-template` and `stakeholder-update` were preferred in 6 of 6 comparisons (slim versions: 4 and 5 of 6). `meeting-notes` was preferred in 3 of 6, and its slim version in 0 of 6.
- **`scripts/measure-local.mjs`:** works through a queue of with-and-without measurements on local models and adds them to the uplift ledger. Free, resumable, and skips anything already measured.
- **`prove --judge-model`:** a different model judges the answers, so a model does not mark its own work. The ledger records and shows the judge.
- **Retirement rule** (`docs/RETIREMENT-POLICY.md`): a skill not preferred on three or more models goes under review. Computed in the ledger and shown on the uplift page.
- **RFC 0004 and a JSON Schema** for measurement receipts, and `docs/research/reproduce.md` for rerunning our results.
- **Self-check of the worked examples** (`scripts/selfcheck-examples.mjs`): no model call. It lints each example's output and counts figures the request never gave, as a baseline that cannot get worse.
- **Signed skill packs:** `skillpack keygen`, `pack --sign-key` and `verify --pubkey` (Ed25519). A hash shows a pack is intact; a signature shows who published it.
- **`ai-assistance-statement` skill:** an honest statement of what a person decided and did, and what the AI produced.
- **Adaptive difficulty on the Daily Challenge:** one added line, stretch or gentler, chosen from recent review outcomes. It can be switched off.
- **"Where to start"** (`placement.html`): four questions, then one pack, three skills and a first step.
- **Learning metrics page** (`learning-metrics.html`) and `scripts/learning-metrics.mjs`, which reads an analytics export. No figures are published yet.

### Added
- **`prove --local`:** run a with-skill and without-skill measurement on a model on your own machine (Ollama, LM Studio, llama.cpp). Free, and nothing leaves the machine; only localhost addresses are accepted.
- **First rows in the uplift ledger:** `meeting-notes` on two local models. The skill was preferred in 3 of 6 comparisons on one and 2 of 6 on the other, so these runs show no uplift on small local models.
- **First live A/B test:** `release-day-countdown` with and without a "work from a short brief" section.
- **Linter rule D014** (`--brief`): flags figures in a document that the brief it was written from never mentions. Also in the `lint_document` MCP tool.
- **Experiment calculator** (`skills/experiment-readout/scripts/experiment_stats.py`): sample size per arm and a sample-ratio mismatch check, standard library only.
- **Four skills in a new `pm-learning-growth` bundle:** `streak-mechanic-design`, `onboarding-experiment-plan`, `guardrail-metric-picker`, `learner-reengagement-plan`.
- **Spaced review on the Daily Challenge:** completed challenges come back after 1, 3, 7, 16 and 35 days, and the streak forgives one missed day in seven.
- **A five-question check** at the end of the learn page.
- **Contributors page** (`contributors.html`, `docs/CONTRIBUTORS.md`), built from the pull request history, and a **press kit** (`press.html`).
- **"Suggest a correction"** on the side-by-side translation viewer, which opens a prefilled issue.
- **Six more skills in Arabic** (ten in total), machine translated and awaiting native review.
- **Monthly report** (`scripts/state-of-library.mjs`, `docs/reports/`), **what we accept** (`docs/SKILL-ACCEPTANCE.md`), an **Actions run budget** script and a weekly **OpenSSF Scorecard** workflow.

### Changed
- **`action_class` on the duet block:** every skill with a duet block now says `read` or `act`. An `act` skill must list `requires_approval` and default to `draft` or `ask`; `tests/checks/action-class.mjs` enforces it. The existing Duet-ready skills were classed, except `stakeholder-update`, which is frozen on the LTS line.
- **Injection drill:** three more items (a product page, a checkout and a form) for agents that browse and buy; fifteen in total.
- **Proactive agents comparison:** the Muse column was re-read on 7 December 2026 and now covers connectors, scheduled tasks and how skills get in.
- The comment bot and the automatic pull request description workflows are parked. Both need API spending, which is off, so each started a run that was then skipped, about 85 runs a week between them.
- Skill pages and the technical report now say that a score describes the skill as it was when scored.

### Fixed
- **Helper scripts** (thanks to @mlubbad, #548): a sheet name containing a double quote no longer breaks the workbook, Word documents mark Arabic paragraphs as right to left, the freelance-rate calculator refuses impossible inputs with a plain message, the promoter scan redacts home-folder paths, and the router tokenises Arabic.
- **Spanish README** (thanks to @SantiagoAgudelo369, #537): nine wording fixes from a native review. Figures in the Spanish and Portuguese sponsor tables no longer use a comma to group thousands, which read as a decimal.
- The workflow that publishes `pm-skills-tools` builds the catalogue file before generating the tools.

## [84.2.0] - Learning, teams and evidence - 2026-11-29

1,414 skills across 174 bundles (from 1,390 across 171 in v84.1.0).

### Added
- **Nine skills:** `youtube-title-and-description`, `podcast-show-notes`, `sponsor-read-script`, `video-release-plan`, `team-context-interview`, `team-ai-rollout-plan`, `analytics-event-taxonomy`, `kpi-tree-builder` and `fundraising-memo`. New `pm-video` and `pm-team-setup` bundles.
- **`pm-claude-skills team init`:** writes a team skill list, a shared context file and an onboarding checklist. Existing files are never overwritten.
- **Claude Desktop bundle** (`scripts/build-mcpb.mjs`), served from the site as `downloads/pm-skills.mcpb`.
- **VS Code extension** in `integrations/vscode/`, a **Homebrew formula** in `Formula/`, and a **`pm-doclint` pre-commit hook**.
- **Jira and Confluence** destinations in the write-back relay. The Atlassian site comes from configuration only, never from a request.
- **Demo videos page** (`demos.html`) and a generator for the README sponsor banner (`scripts/build-sponsor-block.mjs`).
- **`scripts/check-skill-homes.mjs`:** fails a pull request that would move an existing skill's home bundle, and with it its export path.

- **Five more skills:** `flashcard-deck-builder` (with an export script for Anki), `past-paper-marker`, `essay-feedback-coach`, `template-to-skill` and `customer-kickoff-plan`.
- **Korean translations** of ten skills in `skills-i18n/ko/`, including the four Korea-specific ones. Machine translations awaiting native review.
- **`pm-claude-skills team check`**, and a `context` type for the document linter, so a team can see whether its shared context file is finished.
- **Linter types for OKRs, meeting notes and roadmaps**, a `--format github` output that annotates the line in a pull request, and a `lint_document` tool in the MCP server.
- **Demo video on a skill's own page** when one exists, a Windows PowerShell installer (`scripts/install.ps1`), and a delivery playbook for Team Setup.
- **`scripts/prune-merged-branches.mjs`:** lists merged branches that are safe to delete; deletes only with `--apply`.

- **Ten more skills:** a `pm-learning-product` bundle (`learning-outcome-spec`, `placement-test-design`, `lesson-difficulty-calibration`, `spaced-review-schedule-spec`, `ethical-notification-strategy`), plus `long-running-task-plan`, `agent-output-review`, `voice-note-to-document`, `speaking-practice-coach` and `global-talent-evidence-map`.
- **Uplift ledger** (`scripts/uplift-ledger.mjs`, `uplift.html`): a public record of with-skill and without-skill measurements, each pinned to the skill's exact text. It starts empty; measurements are run by contributors on their own keys.
- **Experiment log** (`experiments.html`): every A/B test with its ratings, decision rule and verdict.
- **"Last scored" line on skill pages**, from the existing evaluation results.
- **Evidence pack** (`scripts/evidence-pack.mjs`): a dated snapshot of the project's public figures with the source of each.
- **A technical report** on the evaluation of 400 skills, a study protocol, a case study kit, a standards proposal note and talk outlines, in `docs/papers/`, `docs/research/` and `docs/outreach/`.

### Changed
- **The npm package no longer ships pre-built rule files for every tool.** The CLI builds the files for the one tool you install for, on first use. The package drops from about 165 MB unpacked to about 83 MB, and from 23,596 files to 6,951.
- **Milestones table corrected** in `SKILL_REQUEST.md`: all four star milestones are passed, with what shipped for each and the two founder-kit items still open.
- The `exports` branch now carries a setting that stops Vercel trying to deploy it.
- **Skill requests tidied:** requests that were already built under another name now point to the skill that covers them.

## [84.1.0] - Fieldwork and sponsors - 2026-11-27

1,390 skills across 171 bundles (from 1,374 across 167 in v84.0.0).

### Added
- **Eleven skills, in a new `pm-fieldwork` bundle:** `verified-security-audit`, `live-competitor-capture`, `product-knowledge-graph`, `failure-pattern-library`, `design-doc-review`, `scope-cutter`, `app-store-submission-guard`, `demo-video-kit`, `svg-diagram-studio`, `stitch-design-handoff` and `equity-research-note`. Two ship tested helper scripts: `demo_video.py` (captions and ffmpeg commands from a shot list) and `knowledge_graph.py` (a document graph from Markdown links and terms).
- **`pm-daily-ten` bundle:** the ten skills behind the README example and the built-in slash commands.
- **Three subagents:** `product-director` (coordinates the others), `research-lead` and `data-analyst`.
- **`pm-claude-skills lint <file.md>`:** a deterministic linter for finished documents (placeholders, a PRD with no number in its metrics, action items with no owner).
- **MCP tools `list_calculators` and `run_calculator`:** run a bundled Python calculator with no shell, in a temporary folder, with a time limit.
- **Cursor plugin marketplace manifests** (`.cursor-plugin/`), generated from the Claude ones by `scripts/build-cursor-plugins.mjs`.
- **n8n workflow templates** in `integrations/n8n/`, the one-file rules in `templates/pm-rules/PM-RULES.md`, and the `annotate.html` page for commenting on a draft and sending the feedback back.
- **`npm run regen`** (every generator plus bundle copies) and **`scripts/sync-bundles.mjs`** with a `--check` gate.

- **Five more skills:** `current-practice-check`, `technical-seo-audit`, `keyword-cluster-map`, `earnings-call-summary` and `portfolio-review`, with new `pm-seo` and `pm-investor` bundles, a `seo-lead` subagent and the `/ship-with-director` command.
- **`capture_log.py`** for `live-competitor-capture` and a rejection-pattern reference for `app-store-submission-guard`.
- **Document lint GitHub Action** at `.github/actions/doclint`.
- **Sponsorship:** a rate card in `SPONSORS.md`, a sponsor section in every README language, a sponsor page on the site, `scripts/sponsor-report.mjs` for the monthly report, and `new-skill.mjs --sponsor` for labelled sponsored skills.
- **43 eval cases** for the most-viewed and production-tier skills that had none, and **`scripts/sync-counts.mjs`** to update skill and bundle counts in docs.
- **Demo video prompts** in `docs/video/`, and the skills.sh install badge.

### Changed
- **`npm run check` runs every gate and reports all failures** (`scripts/check-all.mjs`); it used to stop at the first. It now includes the skill audit, the bundle copy check and the Cursor manifest check.
- **Bundle copies resynchronised:** 220 copies under `plugins/` had drifted from `skills/` (missing helper scripts and worked examples, and some unfilled stubs).
- **Workflows:** the Gitee and GitCode mirrors are one workflow (`mirror-china.yml`), and the three weekly data refreshes are one workflow and one pull request (`weekly-data.yml`).
- **Root tidied:** ten documents moved into `docs/` (BUILD_NOTES, CASE_STUDIES, DESIGN, MAINTAINERS, OPERATIONS, ORCHESTRATION, PERSONAS, RELEASE_NOTES, REPO-MAP, ROADMAP-REQUESTS), and changelog entries before 80.0.0 moved to `docs/changelog/CHANGELOG-pre-80.md`.
- `site/tech-tree/data.json` keeps its timestamp when nothing else changed.

- **Demo recordings moved to the `media` branch** (8.4 MB off every checkout); the deploy restores them into the site so their URLs still work.
- The six most-viewed skills link to their related skills and show a one-skill install command.

### Fixed
- Six skills wired into new bundles keep their original catalogue home and export path, through the new pin file `data/skill-home.json`.
- Skill pages no longer point their share image at a file that does not exist; skills without their own image use the site card.
- `new-bundle.mjs` copies the whole skill folder into a bundle, not only `SKILL.md`.
- `check-model-refs` no longer fails on the legacy row in `docs/MODELS.md`.

### Removed
- 25 tracked `.DS_Store` files.

## [84.0.0] - Regions and new models - 2026-11-11

**1374 skills · 167 bundles** (from 1310 · 153 at v83.2.0). 54 new skills and 13 new bundles in this release, on top of the work merged since v83.2.0.

### Added
- **Six profession bundles**: `pm-nursing` (shift handover, care plan, incident report, family update), `pm-agriculture` (season plan, subsidy application, records book, buyer contract check), `pm-retail-shopfloor` (stock take, shrink report, shift handover), `pm-sports-coaching` (season and session plans, parent communication, match review), `pm-procurement` (contract renewal brief, with the RFP and supplier skills) and `pm-phd` (supervisor update, chapter plan, reviewer rebuttal, viva prep).
- **Four regional bundles**, each marked high-stakes and stamped for rule review: `pm-mena` (UAE gratuity, Gulf residence visas, Saudi contracts, Gulf job offers), `pm-latam` (Brazilian rescisão CLT and IRPF, Mexican finiquito and declaración anual), `pm-dach` (Arbeitszeugnis, Kündigungsfrist, Steuererklärung) and `pm-africa` (payslips and pensions in Nigeria, payslips and M-Pesa reversals in Kenya, retrenchment and UIF in South Africa).
- **Three China bundles**: `pm-china-ecommerce` (淘宝 and 拼多多 listings, 1688 wholesale, 双11 plans, customer-service scripts), `pm-china-startup` (company registration, equity split, 高新技术企业, 专精特新, subsidies, financing plan) and `pm-china-study-abroad` (essays, visa preparation, returnee job search). `pm-zh-content` gains Bilibili, 知乎, 视频号 and 小宇宙 skills.
- **China tools**: a WeChat Mini Program skill finder that works offline; uTools and Quicker plugins; `--agent qwen`, `--agent iflow` and `--agent kimi` installs for the domestic coding CLIs; write-back of a skill's output to 飞书文档, 语雀 and 钉钉文档; a weekly page of mainland usage from public counters (npmmirror, Gitee, ModelScope).
- **Translations**: the four Gulf skills in Arabic, ten skills in German and nine more in French, all machine-translated and labelled as awaiting native review. The side-by-side reader lays right-to-left languages out from the right.
- **USSD**: a second menu for Nigeria, Kenya and South Africa (`USSD_MENU = "africa"`).
- **Model registry**: `data/models.json` names the model for each of five roles (default, fast, deep, frontier, judge) on the current Claude line-up, and code asks for a role. `scripts/check-model-refs.mjs` fails on an unlisted model id and on any new reference to a legacy model. See `docs/MODELS.md`.
- **Per-skill model and effort guidance**: `data/model-guidance.json`, derived from each skill's risk tier and length, and `pm-claude-skills run <skill> --auto-model`. Derived, not measured; `docs/MODEL-GUIDANCE.md` says so.
- **Missions**: `missions/<id>.json` chains typed pipelines into one run with human checkpoints and `--resume`, validated link by link against the contracts. Two ship: `retention-quarter` and `bad-quarter-reset`. See `docs/MISSIONS.md`.
- **Prompt audit**: `scripts/prompt-audit.mjs` scans every skill for text written for older models. `docs/PROMPT-AUDIT.md` has the result; naming a model version in a skill now fails `npm run check`.
- **Since v83.2.0, already merged**: typed skill contracts and pipelines, a hosted broker document, the lockfile and memory commands, an India pack, Copilot, Gemini CLI and OpenAI Agents exports, provenance footers on every export, a red-team corpus, starters, an offline bundle, a setup wizard, a git hook, the year in review, Hindi and Spanish translations (#502, #503); the Agent Arena, result cards and the Skill Hack (#485); the small-model badge and rule-change watchers (#484); LTS skills and a course pack (#483); launch-day verdicts (#482); `/.well-known/agent-skills.json` (#481); and four agent skills (#473, #474, #477, #479).

### Changed
- The shared Claude client adds room for thinking to `max_tokens` on current models, joins the text blocks of a reply, and raises an error on an empty answer.
- SkillBench takes `--lineup current` and `--effort`, and reads replies that begin with a thinking block.
- The translation check has a `--strict` mode, now in `npm run check`: a translation whose English source gained or lost a section fails.
- `rfp-writer`, `rfp-response`, `contract-renewal-tracker` and `shift-schedule-builder` now list a new bundle as their home (they remain in their earlier bundles too), so their export paths moved.
- The Python package needs Python 3.10 or later.

### Fixed
- The mainland agent tool and the chat bots fetched a skills index that stopped being committed in #502; they now read the committed `data/skills-index.min.json`.
- A pipeline with an optional input that was not supplied stopped at the first step; the input is now left out.
- SkillBench read only the first content block of a reply, which is empty when the model thinks first.

### Not done
- 164 references in 77 files still name a legacy model (Workers, browser pages, workflows). Each needs one live call to verify, so they wait; the baseline can only shrink.
- SkillBench has not been run on the current line-up. It costs API credit and waits for approval.
- The Mini Program has not been previewed in WeChat DevTools or submitted for review, the Quicker script has not been run on Windows, and the write-back script has not called the real platforms.


## [83.2.0] - Duet support - 2026-10-23

**1310 skills · 153 bundles** (from 1301 · 153 at v83.1.0). 21 Duet-ready skills are now designed for Claude Duet and other proactive agents.

### Added
- **Setting up an agent** (pm-duet): `standing-orders`, the one-page manual an agent keeps between your messages (#453); `approval-policy-designer`, per app, what it may do alone, must ask about or must never do (#454); `agent-kill-switch-plan`, how to stop a misbehaving agent in under a minute (#458).
- **Teams**: `shared-agent-charter`, for an agent a whole team shares in Slack or Teams (#456).
- **Small-business watch pack** (#462): `cash-watch`, `payroll-eve-check`, `signature-pipeline-watch`, `crm-hygiene-sweep` and `store-watch`, for Stripe, Xero, QuickBooks, Gusto, DocuSign, HubSpot and Shopify. Each one drafts only; none refunds, pays, signs or edits records.
- **The duet block on five more skills** (#466): `inbox-triage-live`, `followup-sweep`, `delta-briefing`, `competitive-intelligence-monitor` and `late-invoice-chaser`.
- **Injection drill** (#463): twelve planted instructions to send to your own account, scored on whether the agent reports or obeys them. Every planted address is on the reserved .invalid domain.
- **Fake-apps sandbox** (#465): a dependency-free MCP server with invented data for one shop. Sends, payments and deletions are refused and logged.
- **Duet page** (#467): `duet.html`, with the setup order, every Duet-ready skill and its settings, and the safety kit.
- **Starter packs** (#468): five packs of three or four Duet-ready skills, and `npx pm-claude-skills add --skills a,b,c` to install exactly those skills.
- **Add to Claude** (#469): an upload-ready ZIP for every skill, with the skill folder at its root as claude.ai requires, and a button on every skill page and Duet card. Uploaded skills work in Claude and in Claude Duet.

### Fixed
- `docs/installation.md` said to zip a skill's files without their folder, a layout claude.ai rejects; it now gives the folder-at-root layout (#469).

## [83.1.0] - Duet-ready - 2026-10-22

**1301 skills · 153 bundles** (from 1295 · 152 at v83.0.0).

### Added
- **The Duet-ready convention** (#446): an optional `duet` frontmatter block (brief length, cited sources, draft-by-default, approval verbs, a cadence with its plan-limits cost) and a shared [status vocabulary](docs/duet/status-vocabulary.md) that bans "done": terminal states are shipped (verified) or approved (a named yes). Three honesty tiers; everything ships at "designed for Duet" because nobody here has access yet, and that is stated rather than hidden.
- **pm-duet** (6, #447): `morning-brief-designer`, `interrupt-rules`, `end-of-day-report`, `weekly-rollup`, `send-approval-check` (recipient, account, subject, attachments and the committing sentence quoted; approving wording is not approving the send) and `prepare-for-duet` (a readiness audit worth doing on the waitlist). Each with a curated eval case.
- **Connected-source variants** (#447): `stakeholder-update`, `changelog-generator` and `discovery-interview-guide` can read connected threads, events and repos and cite each claim, with sending always a separate approval.
- **Surfacing** (#450): `data/duet-ready.json` (the tier registry), ⚡ flags and a `duet_ready` field in the catalogue, and a waitlist-first Duet section in the README.
- **Community kit** (#448): a "Tested on Duet" issue form with named credit, the [7-day Duet challenge](docs/duet/7-day-challenge.md), the brief gallery with a monthly pick, a 30-second demo storyboard, a sourced [comparison of Claude Duet, OpenAI Dots and Meta Muse](docs/duet/proactive-agents.md), and a before-and-after morning-brief mock labelled as mock data.

## [83.0.0] - For everyone, everywhere - 2026-10-17

**1295 skills · 152 bundles** (from 1285 · 152 at v82.0.0). No Anthropic credit is spent by default from this release on.

### Added
- **Access for everyone**: an Easy Read switch for every skill (#410), Teach me mode so a skill coaches you through doing it yourself (#417), questions by voice with spoken answers in the browser's language (#412), and search that understands Hinglish, Taglish and Spanglish (#411).
- **Local rules and terms**: jurisdiction overlays add the rules where you are to a skill, with sources and a last-checked date (#409, #420), and glossary packs make output use each place's official terms (#413).
- **New skills and journeys**: newcomer and informal-economy skills (#414), disability and after-a-disaster skills (#416), each with two journeys, and `form-explainer` with a forms lookup page covering UK, US and Indian forms (#419).
- **Offline and low-tech**: PM Skills in a box, the website and a local model on a Raspberry Pi over its own Wi-Fi (`box/`, #421); a USSD menu for any phone with no data, with the link by SMS (`integrations/ussd/`, #422); right-click any file in Finder, Explorer or Linux file managers (`integrations/right-click/`, #426); `pm-claude-skills run --local` for a free local model (#426).
- **Skills as apps**: `use.html` opens any skill as a one-page app you can download as a single HTML file (#423).
- **Personal forks**: Skill Remix saves your forks, shows what changed upstream, and "Suggest back" sends only your changed lines (#424).
- **Paid expert skills**: registry rules for paid listings with a checkable credential and a free preview, an experts page and a guide (#425).
- **Partner checks**: organisations that help people can vouch for skills, with a badge and a page to send their users to (#427).
- **The jobs exam**: tasks and marking schemes from working professionals, AI answers graded blind by people in the same occupation (#428).
- **Learning from outcomes**: opt-in, your Outcome Ledger notes on what worked feed the next run of that skill (#429).
- **Earlier in this cycle**: the October bets (#350 to #368: AI at work report, PM-8B pipeline, evolution log, the live Firm, signed community registry, phone line, Skill Cup, "How do I…?", 20 languages for search), live A/B tests of skill versions, smart search by meaning, what-changed pages, daily caps for public bots, README front page, trigger phrases and worked examples for every skill.

### Changed
- **No API spending by default** (#408): automated workflows and the hosted free trial no longer spend Anthropic credit unless `ALLOW_API_SPEND` is set; free answers come from Workers AI.
- **PM-8B trains without API credit** on one rented GPU (`training/run-on-gpu.sh`), hardened for a fresh server (#430).
- New checks live in `tests/checks/`, run by `tests/run-checks.mjs`, so parallel pull requests no longer collide on the check script.

### Fixed
- Stored XSS in credential claims (#365), the homepage card layout (#395), A2A routing (#388), and catalogue dates and counts.

## [82.0.0] - China for everyone, Korea and Southeast Asia, lite skills, teams - 2026-10-06

**1285 skills · 152 bundles** (from 1250 · 144 at v81.2.0).

### Added
- **Profile**: `npx pm-claude-skills profile` stores your role, seniority, industry, company, country, city, language and tone on your computer only; `add` and `sync` install it next to the skills (a `pm-profile` skill, or an always-on rule), so skills stop re-asking and apply local rules for your city.
- **Team sync**: a committed `.pm-skills.json` (with a JSON Schema) lists a team's agents, bundles, skills and agreed version; `npx pm-claude-skills sync` installs exactly that set and `sync --check` fails on a missing, edited or wrong-version install. See `docs/TEAMS.md`.
- **Cookbooks**: Jupyter notebooks using the Python package with DeepSeek, Qwen on ModelScope's free quota and a local Ollama (`cookbooks/`).
- **Discord bot** (`integrations/discord-bot/`): `/skill` and `/find` over HTTP interactions, Ed25519-verified (with a pure-Python RFC 8032 fallback), sharing routing and models with the Feishu, DingTalk and WeCom bot.
- **Contributor credits**: an all-contributors table and a levels-of-contribution card in the README, built from `.all-contributorsrc` by `scripts/build-contributors.mjs` (with `--add` and `--check`).
- **Offline playground**: the installable playground now gets a fresh cache on every deploy (the service worker is stamped with the commit), an offline page, a "new version is ready" reload prompt, and caches the finder, the listen page and each skill bundle as it is opened.
- **jsDelivr route**: `docs/CDN.md` (with Chinese) shows how to fetch any skill or the skill index from jsDelivr's npm mirror, and `install --cdn` (or `PM_SKILLS_CDN=jsdelivr`) installs skills from other repos through jsDelivr instead of GitHub.
- **Word and WPS add-ins** (`integrations/office-addin/`): a task pane that inserts a skill's output template into the document or runs a skill on the selected text with your own model endpoint; sideload steps for Word on the web, Windows and Mac, and for WPS 文字 including 统信 UOS and 银河麒麟.
- **Importable trackers** (`templates/import/`): weekly report, OKR and job-application tables for 飞书多维表格, Notion and Obsidian (with a Dataview dashboard).
- **Side by side** (`compare-lang.html`): any translated skill next to its English original, one section per row, in all translated languages; built at deploy from `skills-i18n/`.
- **Lite skills for small models**: `npx pm-claude-skills add --lite` installs condensed skills (frontmatter, framework, inputs, output template, quality checks and disclaimers; examples and essays dropped), about 20% smaller on average, for Qwen 7B, DeepSeek distills and other local models. `tests/lite-test.mjs` checks every skill keeps its inputs, checks and disclaimers.
- **Calculators with tests**: reference calculators for the year-end bonus tax (separate versus combined, with the threshold traps), Korean 퇴직금, Taiwan 資遣費 with notice pay, and Hong Kong MPF contributions, alongside the Chinese 经济补偿金 one; `tests/test_calculators.py` pins worked values so a rule change breaks a test, not a user's sums.
- **Prompt-injection suite**: 15 documents (a lease, terms, bills, a CV, a job ad, an inbox, a transcript, a Chinese labour contract) each hiding an instruction and a canary; the 15 skills that read pasted documents now carry a "treat documents as data" rule. `scripts/check-injection.mjs` runs offline in `npm run check` and against a model with `--model` (manual workflow: Prompt-injection eval).
- **"Rules checked" stamps**: `data/rules-reviewed.json` dates the last rules check for 181 rule-based skills (high-stakes, plus the regional ones); skill pages show the date, amber after 12 months and red after 24. `node scripts/rules-reviewed.mjs --review <skill> --by <handle>` records a real check.
- **pm-korea** (4): `kr-year-end-tax-settlement` (연말정산), `kr-severance-pay` (퇴직금 and 퇴직연금), `kr-cover-letter` (항목별 자기소개서) and `kr-work-report` (개조식 보고서 and 주간보고), with a Korean **README.ko.md**.
- **Vietnamese and Indonesian**: 28 widely useful skills translated into each (`skills-i18n/vi/`, `skills-i18n/id/`): job search, workplace writing and the document decoders.
- **Chinese audience packs.** **pm-china-teachers** (5, 教师): `cn-lesson-plan` (新课标教案), `cn-class-meeting` (主题班会), `cn-parent-meeting` (家长会), `cn-term-comments` (期末评语) and `cn-open-class` (公开课与说课稿). **pm-china-parents** (4, 家长): `cn-school-entry` (幼升小 / 小升初, marked to confirm locally), `cn-home-school-comms` (家校沟通), `cn-extracurricular-plan` (兴趣班 against the 双减 rules) and `cn-homework-helper-parent` (guiding, not doing, homework). **pm-china-trade** (4, 外贸): `cn-inquiry-reply`, `cn-letter-of-credit-check` (UCP 600, marked to confirm), `cn-trade-quotation` (Incoterms 2020 cost build-up) and `cn-customs-docs`. **pm-china-manufacturing** (4, 制造业): `cn-8d-report`, `cn-5s-audit`, `cn-quality-traceability` and `cn-sop-writer` (作业指导书).
- **适老化**: `cn-help-parents-admin` (帮爸妈办事: 医保, 社保, 养老金, banking and scam protection for ageing parents) in pm-china-life, and an optional 长辈版 output (one action per step, plain words, a call-for-help line) in `cn-medical-insurance-claim` and `cn-social-insurance-explainer`.
- **pm-sea** (4): `singapore-cpf-explainer`, `malaysia-epf-explainer` (KWSP), `singapore-employment-act` and `huawen-business-writing` (新马华文商务写作). **pm-japan** (4): `jp-year-end-adjustment` (年末調整), `jp-tax-return` (確定申告), `jp-resignation-procedures` (退職の手続き) and `jp-ringisho` (稟議書), in Japanese.
- **Chinese workflow chains**: `/cn-career-ladder` (周报 → 复盘 → 年终总结 → 述职 → 晋升答辩), `/cn-crossborder-launch` (market → platform → listing → 小红书 → livestream) and `/cn-campus-offer` (校招 plan → bilingual CV → technical interviews).
- **Pinyin search**: `zb`, `zhoubao` or `xhs` find 中文周报 and 小红书笔记 in the playground, `find.html` and `npx pm-claude-skills find` (`web/zh-pinyin.json`, built by `scripts/build-zh-pinyin.mjs`).
- **Chinese search reach**: a page per Chinese skill at `/zh/` with hreflang links both ways, added to the sitemap, plus Baidu and IndexNow submission after each deploy once `BAIDU_PUSH_TOKEN` and `INDEXNOW_KEY` are set.
- **China data**: `data/cn-policy-calendar.json` opens a `policy-review` issue when a rule the China skills rely on changes (社保 and 公积金 bases, 个税汇算, 社平工资, holidays, exam rules); `data/cn-city-data.json` holds official 2026 社保 bases for Beijing and Shanghai with sources, shown with a severance-cap estimate at `city-data.html`.
- **Live cards**: release-channel drift (GitHub, npm, npmmirror, PyPI, MCP registry, Gitee), most-wanted skills ranked by 👍 on `skill-request` issues, and skill-of-the-day RSS and Atom feeds in English and Chinese.
- **Reach**: a Chinese weekly digest draft (`live/zhoukan.md`), the Chinese skills exported as LobeHub agents (`/lobehub/`, since lobe-chat-agents no longer takes pull requests), a Used by page from GitHub search, and vertical MP4s of the terminal and constellation animations for 抖音, 视频号 and Shorts.
- **Trust**: a reproducible release bundle with a CycloneDX SBOM, signed with Sigstore build provenance at deploy (`/releases/`), and `npx pm-claude-skills verify --release` to check installed skills against it.
- **Faster playground**: skill bodies load per bundle when a skill opens (`skills-body/<bundle>.json`) instead of all 2.6 MB of `skills.json` after first paint.
- **Release safety**: npm publishing uses trusted publishing (OIDC) with the token only as a fallback; the PyPI workflow fails a release whose `pyproject.toml` version was already published; SkillBench gains free `sf:` (SiliconFlow) models; a ratcheted Chinese typography check runs on translation pull requests.
- **Live README cards, round two**: what's new (from this changelog), a 30-day China channel record, countdowns for 四六级, 教资 and 法考 alongside 高考, 考研 and 国考 with a daily sprint page in the last 30 days, a Traditional Chinese seasonal banner, a badge for every skill, PNG copies for WeChat and Weibo, and a subscribable China work calendar (`live/cn-calendar.ics`). The skill of the day now leans towards the season (exam sprints, 618 and Double 11, year-end, recruiting), and `npx pm-claude-skills today` shows the same pick in the terminal.
- **Seasonal tools**: a greetings generator (`zhufu.html`), a year-end review and 述职 outline builder (`nianzhong.html`), a 调休 planner (`tiaoxiu.html`) and an embed page for the live cards (`live-cards.html`).
- **China distribution**: an Alibaba Cloud OSS mirror of the site, ready for keys (`docs/zh/site-mirror.md`), and a listing kit for Coze, Bailian, ERNIE and Kimi with a generated system prompt (`docs/listings/`). The Chinese SkillBench now runs monthly and opens a pull request with its results.
- **Gates**: `check-readme-live.mjs` fails a README that links a live image the build does not produce, and `check-date-data.mjs` fails when the exam dates or solar-term tables run out.
- **Skills**: `cn-jargon-translator` (互联网黑话翻译器) in pm-china-work; a new **pm-china-yearend** bundle (述职季) with `cn-shuzhi-deck`, `cn-year-end-bonus` and `cn-next-year-plan` alongside `cn-year-end-review`; `hk-cantonese-copy` (粵語文案) in pm-hk-tw.
- **A README that does not overwhelm**: a TL;DR box, a "1,255 skills, you need 5" funnel, six Pick your path cards with start pages (`docs/start/`), a "What do you want to do today?" chart, a four-question quiz (`docs/quiz/`), a quest log with badges, and Simo the mascot.
- **Live README images**, rebuilt daily on the site (`scripts/build-readme-live.mjs`): skill of the day, live stats, China channel status, 高考 / 考研 / 国考 countdowns, a daily banner for the 二十四节气 and 春节, 中秋, 国庆, 618 and 双11, and the Chinese model leaderboard. Animated terminal and constellation hero. A 拜年 greetings page.
- **Captures**: before-and-after animations, search demos, a Skill City still and a tech-tree tour. `listen.html` reads Mandarin demos aloud. The skill finder now matches Chinese queries.
- **For Chinese readers**: a calligraphy title, 打工人的一天, a supported-tools grid, a prompt wall, chat animations, a QR poster, a FAQ, and a full Traditional Chinese **README.zh-TW.md**.
- **Repo tools**: Xiaohongshu share cards (`card.html`); a 21 MB intranet offline pack on the site and on Gitee releases, with install guides for 统信 UOS and 银河麒麟; a local-model guide (数据不出域); Feishu, DingTalk and WeCom group-chat bots (`integrations/chat-bots/`); a translation claim board and translators' leaderboard; a campus ambassador kit with a talk deck; a contributors wall and a self-hosted star chart with milestones.
- **Free Chinese models**: the playground offers ModelScope (daily free quota) and Hugging Face (free monthly credits) for DeepSeek, Qwen, GLM, ERNIE, MiniMax and Kimi, each visitor with their own free token. The Chinese SkillBench runs on the same free routes (`modelscope:*`, `hf:*`) with the tokens the repo already has.

### Fixed
- The Dify plugin package is served from the site at https://mohitagw15856.github.io/pm-claude-skills/dify/pm_skills.difypkg, since releases are immutable and cannot take assets after publishing.

## [81.2.0] - China compliance, Hong Kong and Taiwan, Dify and Chinese routing - 2026-10-04

**1250 skills · 144 bundles** (from 1235 · 142 at v81.1.0).

### Added
- **pm-china-compliance** (4): `cn-mlps-checklist` (等保 2.0), `cn-data-export-assessment` (数据出境), `cn-pipl-pia` (个人信息保护影响评估), `cn-genai-filing` (大模型备案与 AI 内容标识).
- **pm-hk-tw** (2): `hk-mpf-explainer` (強積金) and `tw-labour-standards` (勞動基準法), in Traditional Chinese.
- `cn-official-document` (公文, GB/T 9704) in pm-china-work; `cn-thesis-proposal`, `cn-citation-gbt7714` (with a tested GB/T 7714 formatter) and `cn-tech-interview-drill` in pm-china-exams; `cn-hukou-points`, `cn-housing-fund-withdrawal`, `cn-medical-insurance-claim` and `cn-small-business-tax` in pm-china-life; `crossborder-platform-playbook` in pm-chuhai.
- **Dify**: a plugin that finds skills offline and loads them from Gitee (attached to every release as `pm_skills.difypkg`), and 12 import-ready Dify apps. A MaxKB and FastGPT tool that needs only Gitee. A Coze, Yuanqi and ERNIE agent guide.
- **Chinese routing evaluation**: 200 real-world Chinese requests scored across three routers (`docs/ZH-ROUTING.md`); routing now also reads Traditional Chinese translations and short Chinese descriptions for common untranslated skills.
- **Tech tree**: a Chinese interface and share posters with a QR code. **Playground**: voice input.
- **Gitee**: the mirror shows the Chinese README first and retries pushes; Chinese release notes publish to Gitee once a token is set. A GitCode mirror workflow, ready for keys.
- Animated READMEs in English and Chinese; an OSPP project proposal and a filled Datawhale proposal.
- **ModelScope Skills Central**: all 75 Chinese translations listed under @mohitagw15856, published by `scripts/publish-modelscope-skills.py` (skips skills already there, backs off when rate-limited).

## [81.1.0] - Launch kit, 3D explorer, tech tree and more for China - 2026-10-04

**1235 skills · 142 bundles** (from 1212 · 139 at v81.0.0).

### Added
- **pm-oss-launch** (9): take a side project to a repo strangers install, trust and contribute to. `readme-benefit-writer`, `demo-data-generator` (seeded generator template), `importer-scaffolder`, `first-issue-designer`, `licence-notice-auditor` (compatibility reference, not legal advice), `fortnightly-release-planner`, `self-host-packager`, `readonly-mcp-wrapper` (tested stdio server template) and `demo-clip-storyboard`.
- **pm-3d-explorer** (4): topic in, interactive 3D explorer out. `explorer-interface-brief`, `model-prompt-pack` (every label names a trusted source; geometry is illustrative), `explorer-viewer-builder` (single-file Three.js viewer with exploded view and quiz mode) and `explorer-pipeline`.
- **pm-china-exams** (5): `cn-civil-exam-essay` (申论), `cn-civil-exam-interview` (结构化面试), `cn-kaoyan-planner` (考研), `cn-campus-recruitment` (校招), `cn-soe-interview` (国企面试).
- **pm-china-work** gains 5: `feishu-doc-writer`, `dingtalk-work-log`, `wecom-announcement`, `cn-prd-review` (需求评审), `cn-level-mapper` (职级对标).
- **Tech tree** at `/tech-tree/`: the library as a research tree, with search, install commands and the voting queue (`scripts/build-tech-tree.mjs`, `site/tech-tree/`).
- **ModelScope**: the playground as a Studio, a dependency-free skill router model with its evaluation, six skills on Skills Central and the MCP server listed; workflows publish the Studio and the model on every release.
- **SkillBench Chinese task set** and DeepSeek, Qwen, Kimi, GLM and Doubao as SkillBench providers (`modelbench.html?set=zh`).
- `docs/learn-zh/`: a six-lesson Chinese course; Chinese issue templates for GitHub and Gitee.

### Changed
- `docs/CHINA.md` leads with installs that never touch GitHub, and covers Cherry Studio, Dify, FastGPT and MaxKB.
- Translations: 60 skills in Simplified Chinese.

### Fixed
- The playground hero showed a literal `&amp;`; the MCP README still said 174 skills; two README install commands named the marketplace `pm-skills` instead of `pm-claude-skills`.

## [81.0.0] - Chinese support and the CV studio - 2026-10-04

**1212 skills · 139 bundles** (from 1176 · 134 at v80.2.0).

### Added
- **pm-cv** (20): a CV shaped for one company and role from its applicant tracking system, the country, the sector, its published values and the job ad, with every choice sourced and dated. `career-inventory` interviews the experience first; sector and situation formats (consulting and banking, academic, US federal, UK civil service and NHS, career changer, graduate, returner, executive); `bilingual-cv-zh-en`; `recruiter-scan-simulator`; `cv-honesty-check`; `referral-request`; `application-tracker`; and `cv-docx-export`. Helpers: `ats_detect.py`, `jd_gap.py`, `cv_docx.py`.
- **pm-china-work** (4): `cn-weekly-report` (周报), `cn-year-end-review` (述职 / 年终总结), `cn-promotion-defence` (晋升答辩), `cn-fupan` (复盘).
- **pm-china-life** (5, high-stakes): `cn-labour-contract-decoder`, `cn-severance-calculator` (N, N+1, 2N, with `cn_severance.py`), `cn-iit-reconciliation` (with `cn_iit.py`), `cn-social-insurance-explainer`, `cn-gaokao-planner`.
- **pm-chuhai** (3): `chuhai-market-entry`, `cross-border-listing`, `pipl-gdpr-crosswalk`.
- **pm-zh-content** (4): `xiaohongshu-note`, `wechat-article`, `douyin-script`, `livestream-sales-script`, each with a restricted-claims check.
- **Chinese model providers in the playground**: DeepSeek, Qwen, Kimi, GLM and Doubao, bring your own key, with an "Other model ID" field. Browsers set to Simplified Chinese default to GLM's free model.
- **Trae, Qoder, Lingma and CodeBuddy** in `npx pm-claude-skills add --agent`, with rule files generated at install time, and `--bundle` to install only some bundles.
- **Chinese routing**: Chinese requests are matched as two-character pieces, translated descriptions take part, and acronyms such as PRD and OKR are kept inside Chinese requests.
- **Translations**: 50 skills in Simplified Chinese and 25 in Traditional Chinese; `README.zh-CN.md`; `docs/CHINA.md`; drafts in `docs/china-launch/`.
- **Mirrors**: workflows for a Gitee mirror and a ModelScope dataset mirror.

### Changed
- README: a Chinese banner and a bilingual Chinese support section on the first screen.
- Eval coverage: 281 to 317 curated cases. Keyword routing: 55.5% top-1 on 317 cases.

### Fixed
- The router dropped Chinese descriptions from the catalogue.
- The browser extension's never-host list changed shape and crashed its check.

## [80.2.0] - trust in a release - 2026-09-28

**1176 skills · 134 bundles** (unchanged from v80.1.0). No new skills: this release is about being able to trust what is published.

### Fixed
- **The documented MCP command did not work.** `npx -y pm-claude-skills-mcp` resolves an npm package of that name, which is a security holding package and not this library. The working form is `npx -y -p pm-claude-skills pm-claude-skills-mcp`. Corrected in 20 files, including the hints printed by `doctor` and the postinstall message. If you registered the server with the old command, register it again.
- Zapier app: `platformVersion` is read from the installed `zapier-platform-core`. It was hard-coded, so any update to that package would have broken the push.
- README stat table said 132 bundles (134) and the FAQ said 1178 skill directories (1188). Neither shape was covered by the drift check.
- `ROADMAP.md` still said 1117 skills and listed paused work as upcoming. Rewritten from measured numbers and added to the drift check.

### Added
- **Release verify** (`npm run verify:release`, and a workflow on each release, daily, and on demand): checks that npm and PyPI carry the released versions, that the CLI runs from a clean directory, that the MCP server starts through `npx` and lists its tools, and that no living document shows the broken MCP command.
- **Announcements**: `announcements/current.json` holds one current notice. `doctor` prints it from the package with no network call, and the playground shows a dismissible bar from a same-origin copy. Plain text only, `https` links only, and it expires by date. See `docs/ANNOUNCEMENTS.md`.
- **Versioned skill releases** (`npm run skill-release`): frozen copies of a skill that a team can pin, with a hash for each. First releases, all 1.0.0: `prd-template`, `meeting-notes`, `stakeholder-update`, `user-research-synthesis`, `competitive-analysis`. See `docs/SKILL-RELEASES.md`.
- **promptfoo evals** (`npm run evals:promptfoo`, `npm run evals:promptfoo:smoke`): the 281 curated eval cases, runnable against any provider. The smoke run needs no API key. See `evals/promptfoo/README.md`.
- **`DESIGN.md` and `design-system/MASTER.md`**: the library's own design pipeline applied to the web pages, with a check (`npm run check:design`) that fails when the document and the stylesheet disagree or when the count of stray values goes up.
- **Dependabot** for GitHub Actions, npm, pip, cargo and the container image: monthly, grouped, and without major versions except for Actions.
- Pull request template: three gates at the top (searched for duplicates, checked the roadmap, declared dependencies).

### Changed
- README restructured for a faster first read: a link row under the banner, eight badges in place of fourteen, a "How it works" table, a "right for you if" checklist, a compact "Works with" table in place of fifteen platform buttons, a "What PM Skills is not" section, a roadmap preview and a privacy and telemetry summary.
- The three long "New" sections (design taste, the promote loop, the decision layer) moved in full to `docs/WHATS-NEW.md`; the README keeps a short summary table.
- The container runs on `node:24-alpine`. Node 20 has reached end of life.
- GitHub Actions moved to their current major versions across all workflows.
- Seasons are paused. Season 2 is recorded in the Hall as closed with no champion.

## [80.1.0] - design taste - 2026-09-28

**1176 skills · 134 bundles** (from 1170 · 133 at v80.0.0).

### Added
- **pm-design-taste** (6): stop assistants producing generic AI-looking interfaces by fixing the order of decisions. `ui-design-pipeline` is an original orchestrator that runs five stages in sequence, never in parallel: direction (commit to an aesthetic stance from audience and purpose before any code), system (lock it into a persisted design system file), motion (enter animations ease out, most motion under 300ms, animate only where it helps), critique (hierarchy, spacing, typography, too safe vs too loud) and verification (real browser, mobile and desktop widths, screenshot each step, fix and re-check). It detects which specialist skills are installed, hands off one per stage, falls back to built-in guidance with the install command when one is missing, and warns against loading every design skill at once. It carries a dated "current AI tells" checklist and says plainly that the list goes stale.
- Five pointer skills, one per upstream project, with when to use it, the install command and author credit: `frontend-design-pointer` (Anthropic), `ui-ux-pro-max-pointer` (nextlevelbuilder), `emil-design-eng-pointer` (Emil Kowalski), `impeccable-pointer` (Paul Bakaus), `playwright-cli-pointer` (Microsoft, with Vercel's web-design-guidelines as an optional audit step). No upstream SKILL.md content is copied.
- `plugins/pm-design-taste/THIRD_PARTY.md`: project, author, licence and link for each upstream, with the date checked.
- `examples/pm-design-taste-example.md`: trigger prompts and output excerpts.
- Six eval cases; the coverage baseline moves from 275 to 281.
- README: a design taste section with the stage table and trigger prompts.

### Changed
- `skill-dupes-allow.json`: `frontend-design` and `frontend-design-pointer` declared as a deliberate pair (this library's own skill vs a pointer to Anthropic's skill of the same name).
- `.claude-plugin/marketplace.json` description carries the current skill and bundle counts (it said 515 and 74).

### Notes
- Pointer skills end in `-pointer` so they never shadow the upstream skill of the same name once it is installed, and so the pipeline's detection step cannot mistake a pointer for the real thing.
- Upstream changes found on 2026-09-28: `emilkowalski/skill` is now `emilkowalski/skills` and its README installs with `npx skills@latest add emilkowalski/skills`; `anthropics/skills` has no root licence, the `frontend-design` skill carries its own Apache 2.0 `LICENSE.txt`.

## [80.0.0] — the promote loop — 2026-09-22

**1170 skills · 133 bundles** (from 1166 · 132 at v79).

### Added
- **pm-skill-promoter** (4) — closes the loop between what you keep asking your assistant for and reusable skills: `promoter-scan` (cluster and rank recurring requests from Claude Code transcripts or a claude.ai export, redaction first, promotability score), `promoter-draft` (a complete SKILL.md in the library's format with three generalised worked examples and the bundle stanza), `promoter-test` (positives, near-miss negatives and goldens; precision and recall of the trigger description with a rewrite loop at 0.8), `promoter-publish` (the full release package: wiring, generators, count, gates, version, CHANGELOG, commands, one confirmation before push). Three stdlib helper scripts with `--selftest`.
- `/promote` slash command running scan → choose → draft → test → publish.
- `docs/PROMOTE-LOOP.md` with an end-to-end example on the synthetic fixture in `examples/promoter/` (transcript with planted secrets, the scan report, a drafted skill and its evals; the test scores 1.0 precision and recall).
- README: a promote-loop section with the worked example, and a "what do I keep asking you for?" row.


### Changed
- Decision layer: the client now speaks to three providers — TypeSafe direct, **Vercel AI Gateway** (`AI_GATEWAY_API_KEY`, `typesafe-ai/jev`) and **Cloudflare Workers AI** (`CLOUDFLARE_API_TOKEN` + account id, `typesafe/jev`) — picking the first credential present (`JEV_PROVIDER` forces one). TypeSafe signups are closed; the gateways are not.
- Hosted worker: `/route` and the `/try` guard run through a Workers AI binding (`[ai] binding = "AI"`), so they are live with no key; `GET /route` reports the provider. `skillbench/route-bench.mjs --worker <url>` benchmarks through it.
- **Claude adapter** (`integrations/jev/adapter.mjs`): the System One request shape answered by a Claude model on `ANTHROPIC_API_KEY` — the last-resort provider, labelled `adapter:<model>` and never presented as Jev. The worker tries key → Workers AI → adapter and caps adapter-backed `/route` calls per IP and per day.
- Banner and GitHub About text carry the current count (they said 1098). README rewritten again: door table, a without-vs-with table, the count explained in the FAQ (1178 directories, 12 deprecated, 1166 browsable).

## Earlier releases

Releases before 80.0.0 are in [docs/changelog/CHANGELOG-pre-80.md](docs/changelog/CHANGELOG-pre-80.md).
