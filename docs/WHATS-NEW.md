# What's new

The most recent additions, in full. Every release is in the [changelog](../CHANGELOG.md).

## First run, and a tidier house (v98.2.0)

Thirty-five items, each with its status in [the ledger](THIRTY-FIVE.md). No skill was added.

- **Start from what you hold.** `have transcript` lists the skills that ask for one, `ready <skill>` says what to have to hand, `sample <skill>` prints a made-up input. [Try it](TRY-IT.md).
- **Real exports in.** `clean` reads a Zoom, Teams or Meet transcript; `tracker` reads a Jira or Linear CSV and works out sprint history. Neither calls a model.
- **Files out.** `excalidraw` and `pptx`.
- **In Claude itself.** `project <role>` writes a [Claude Project starter pack](CLAUDE-PROJECTS.md) for nine roles.
- **Checkable examples.** [Three skills run on public documents](PUBLIC-GALLERY.md), and one example in each of nine more languages.
- **A tidier house.** Every action pinned to a commit, 79 workflows down to 73, a [census](CENSUS.md) of what nothing uses, [one ledger](LEDGER.md) for every batch, and [what is kept and what is cut](KEEP-OR-CUT.md).
- **Not tested:** the merged workflows in Actions; the adapters on a real export; the Windows, JetBrains, Google Docs and Shortcuts pieces where they run. Nobody has reviewed the gallery or the language examples.

## Sixty-five widget prompts (v98.1.0)

- **Fifty more prompts for Claude widgets**, which makes [65](widgets/README.md), in folders by theme: an agent that reports each morning, time left in the day, one flashcard, "go outside?", star velocity, a one-tap counter, China's working weekends, and a rota from a shared sheet.
- **A page for each one** and a [gallery](https://mohitagw15856.github.io/pm-claude-skills/widgets.html) to browse them.
- **`ready`, not `untested`.** A prompt that passes the check is `ready`. It becomes `tested` only with a device and a real screenshot. One of the 65 has been run on a phone, and every page says so.
- **Not tested:** the other sixty-four on a phone; any scheduled task; the public sources from inside a widget. No picture is drawn or generated.

## Widgets, and what is proven (v98.0.0)

Two batches, each with a ledger: [the widgets track](WIDGETS-TWENTY.md) and [prove it, shrink it](TWENTY.md).

- **Widgets (beta).** Claude can make a Home Screen widget on iPhone, iPad and Android. The library now has [one limits file](widgets/LIMITS.md) written from Anthropic's help pages, three skills that plan, review and fix a widget prompt, and [fifteen briefs](widgets/README.md). **None has been run on a phone**, and each says so until a person records a device and a real screenshot.
- **Kept honest by a script.** `node scripts/check-widgets.mjs` refuses a brief marked tested without a device and a screenshot, more than one connected app, a daily Claude count over the cap, and any file that restates a limit. It also lints any widget prompt and works out a daily request range.
- **What is proven.** [Skills counted by the evidence behind them](PROVEN.md), and three new routing measurements: [abstention](ABSTAIN.md), [two-skill requests](TWO-SKILL.md) and a way to score [a sealed set](SEALED-SET.md) nobody here has read.
- **Smaller.** The README went from 683 lines to under 150; the long version is [the tour](TOUR.md). Eleven top-level entries moved ([why the rest stay](ROOT-TIDY.md)).
- **Also:** [month-end checks with no model](CLOSE-CHECK.md), [a usage log that stays on your machine](USAGE-LOG.md), [a disclosure standard for skill listings](LISTING-STANDARD.md) and a weekly check on scheduled workflows.
- **Not tested:** no model was called; no widget brief was run; the usage hook, both new Actions and the month-end checks on real papers are untried.

## Simo's office (v97.0.0)

Eighty ideas, and [a ledger](EIGHTY.md) that says what happened to each: 56 built, 3 built and not yet run, 15 already in place, 6 waiting for people.

- **Simo's office.** [Twenty rooms](https://mohitagw15856.github.io/pm-claude-skills/simo-office.html): [the trial of the hype](https://mohitagw15856.github.io/pm-claude-skills/simo-trial.html), [her dissent](https://mohitagw15856.github.io/pm-claude-skills/simo-dissent.html), [a bar exam for agents](https://mohitagw15856.github.io/pm-claude-skills/simo-exam.html), [the red pen](https://mohitagw15856.github.io/pm-claude-skills/simo-redpen.html), [mahjong](https://mohitagw15856.github.io/pm-claude-skills/simo-mahjong.html) and [a tea break](https://mohitagw15856.github.io/pm-claude-skills/simo-tea.html).
- **Found more often.** Seventeen core skills gained a clause of everyday words. [A routing test on 500 requests](ROUTING-500.md), with its caveats, and [the pairs it confuses](CONFUSABLE-PAIRS.md).
- **Said plainly.** [What each skill can touch](PERMISSIONS.md), [when each rule-based skill is due a review](REVIEW-BY.md), [where the library fails](https://mohitagw15856.github.io/pm-claude-skills/failures.html), and [352 candidates for retirement](RETIREMENT-ROUND-1.md), decided at v99.
- **A safer directory.** `node scripts/check-listing.mjs <owner/repo>` reads a repository that asks to be listed and says what its row must disclose. Three rows are pinned to the commit that was read.
- **For sponsors.** [The sponsor room](https://mohitagw15856.github.io/pm-claude-skills/sponsor-house.html), [a pledge](SPONSOR-PLEDGE.md) on what money never buys, one sponsor per category, and a first term at half price.
- **Not tested:** no model was called, no agent has sat the exam, and the sponsor room has not met a real supporter.

## Simo's world (v96.0.0)

No new skills. Forty more things made with the mascot; [the ledger](SIMO-WORLD.md) says which are built, which are untested and which wait for people.

- **Simo's pause.** [The card](https://mohitagw15856.github.io/pm-claude-skills/simo-pause.html) an agent shows before it pays, signs, sends or deletes: what, to whom, how much, can it be undone. Also a tool in the MCP server, and [a page](https://mohitagw15856.github.io/pm-claude-skills/simo-oversight.html) for what waits for your yes. [The format](simo/PAUSE.md).
- **Simo's seal.** A signed record of which checks ran on a file; [check one in the browser](https://mohitagw15856.github.io/pm-claude-skills/simo-seal.html). [The format](simo/SEAL.md).
- **Everyday papers.** [Invoices, payslips, leases, bills and meeting minutes](https://mohitagw15856.github.io/pm-claude-skills/simo-papers.html): arithmetic and dates, no model.
- **To play and to read.** [A weekly puzzle](https://mohitagw15856.github.io/pm-claude-skills/simo-puzzle.html), [the Simo Cup](https://mohitagw15856.github.io/pm-claude-skills/simo-cup.html), [a thirty-minute course](https://mohitagw15856.github.io/pm-claude-skills/read-it-twice.html), [a picture book](https://mohitagw15856.github.io/pm-claude-skills/simo-book.html) and [a sixty-second film](https://mohitagw15856.github.io/pm-claude-skills/simo-film.html).
- **Her colleagues.** [Lu, Gong and An](https://mohitagw15856.github.io/pm-claude-skills/simo-cast.html), and stickers in four more languages.
- **Not yet run where they are meant to run:** a GitHub Action, a browser extension, a Word add-in and a WeChat mini program.

## Simo everywhere (v95.0.0)

No new skills. The mascot put to work, and a shorter README. [The ledger](SIMO-EVERYWHERE.md) says how far each of thirty ideas got.

- **Ask Simo.** [The contract checker](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html) has her name and her face, which follows the result.
- **The mistake museum.** [Ten kinds of drafting mistake](https://mohitagw15856.github.io/pm-claude-skills/simo-museum.html) a script can catch, each with what the check cannot do.
- **Make your own.** [The studio](https://mohitagw15856.github.io/pm-claude-skills/simo-studio.html) saves a picture of her with your own line; there are sixteen stickers, four comics and twelve rule cards in [the brand guide](BRAND.md).
- **In the terminal.** She sums up after a check, and `node scripts/simo.mjs report` makes a page from your own year of checks.
- **A shorter README.** She introduces each section in one line; the detail opens on a click.

Not done: the stickers are not submitted to WeChat, the Chinese posts are not published, and nothing posts a comment by itself.

## Proof and a face (v94.0.0)

No new skills. The library measured with no model, and a mascot. [The ledger](PROOF-AND-A-FACE.md) says how far each item got.

- **Meet Simo 思墨.** [A small lawyer in a black robe and red scarf](BRAND.md) who reads everything twice. She is on the README, the start pages and the social image.
- **The library does not fit in a context window.** [Its descriptions alone](LIBRARY-FACTS.md) come to about 237,670 tokens. Nine in ten skills are instructions only and cannot run anything by themselves.
- **English routing, measured.** [On sixty requests](ROUTING.md) the ranker in use puts the right skill first 3.3% of the time; a new one reaches 21.7%, and 56.7% in the first five. Poor numbers, published. (Figures as measured at v94; v97 changed them.)
- **Did the output follow the skill?** Of 330 instructions in 21 published outputs a script can check 141; 133 were followed.
- **Waiting for a run.** Paired tests with and without the skill, and a measure of what a skill says that a model would not, both for a model on your own machine.
- **For long runs.** Checkpoints, an evidence pack for each decision, a review budget and a signed commitment record: `node scripts/long-run.mjs`.

Not done: still no number for whether a skill improves an answer.

## Sharp tools (v93.0.0)

No new skills. Forty things, most of them with no model in them, and [a ledger](SHARP-TOOLS.md) that says how far each got.

- **Drop a contract on a page.** [The checker](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html) compares the sum in words with the digits, the English version with the Chinese, defined terms with their uses, and reads credit codes and personal data. No model, and the page cannot make a network request. [All ten checks](law/CHECKS.md) run from a terminal too.
- **Two matters for a Beijing desk.** [Selwa Corridor](../examples/matters/selwa-corridor/README.md) and [Lantern Quay](../examples/matters/lantern-quay/README.md), with mistakes planted for the checks to find. [Where a legal team in Beijing starts](law/BEIJING.md).
- **Working on a matter.** [Memory, replay, a map on one page, a read-only door for other agents, signatures, a supervisor board and approvals from a phone](MATTER-TOOLS.md).
- **What has been shown.** [A warranty card for every legal skill](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html): 21 have a published output, 28 have structure checks only, none has a named reviewer. [How to be the first](law/REVIEWERS.md).
- **Also.** [Mandarin dictation on the device](https://mohitagw15856.github.io/pm-claude-skills/dictation.html), [fifty forms for the same advice](https://mohitagw15856.github.io/pm-claude-skills/advice-styles.html), a disagreement panel, a negotiation sandbox, a drift alarm and a house-style distiller.

Not done: no model was run, no lawyer has reviewed anything, and the Chinese is unreviewed.

## Trust and horizons (v92.0.0)

No new skills. Forty things around the skills that exist, and [a ledger](TRUST-AND-HORIZONS.md) that says how far each got.

- **For confidential work:** privileged mode (`node scripts/run-matter.mjs --privileged`) refuses every network address but the machine itself; `scripts/redact.mjs` hides names, amounts and identifiers before anything is sent; every new matter output gets a receipt. [The risk committee pack](law/RISK-COMMITTEE-PACK.md) lists ten questions and where to check each answer.
- **A sealed page:** [five skills on the browser's own model](https://mohitagw15856.github.io/pm-claude-skills/sealed.html) with every network request blocked by the page's own policy.
- **For lawyers:** [a check that no output states an authority as fact](LEGAL-AUTHORITY.md), [a second sample matter](../examples/matters/maravel-port/README.md), [the first matter in one printable file](https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge.html), [a white paper in English and Chinese](https://mohitagw15856.github.io/pm-claude-skills/law-whitepaper.html), [tracker templates](../integrations/law-trackers/README.md), [a glossary](law/GLOSSARY.md), [a review clinic plan](law/REVIEW-CLINIC.md) and [a moot kit](law/MOOT-KIT.md).
- **Further ahead:** [skills as forms](https://mohitagw15856.github.io/pm-claude-skills/apps/index.html), [an open injection benchmark](../evals/injection-bench/README.md) of 360 cases, a fixed hundred-task list and a yearly time capsule, [community scores](../evals/community-scores/README.md), and for agents an approval inbox, authority limits, action recipes and skill recalls.
- **Not done:** much is built but not run, and some data is unverified. No lawyer has reviewed a skill, and the with and without comparison has still not been run.

## Evidence and plumbing (v91.0.0)

The legal skills get evidence behind them, and the release machinery gets repaired.

- **A sample matter:** twenty-one of the forty-nine legal skills run against [an invented matter](../examples/matters/kestrel-ridge/README.md) on a laptop model, outputs published unedited, [what was counted and what was not](LEGAL-MEASUREMENT.md) beside them.
- **Easier to try and review:** a [browser demo](https://mohitagw15856.github.io/pm-claude-skills/law-demo.html) on your own machine, Word output with tracked changes (`npx pm-claude-skills docx`), a [review form](https://mohitagw15856.github.io/pm-claude-skills/review.html) with no account, and [Chinese translations](../skills-i18n/zh/README.md).
- **Two packs:** in-house counsel, and contract managers on site.
- **One file per profession**, a held-out Chinese routing test, and evaluation cases for every bundle that had none.
- **Corrections:** [what we got wrong this quarter](corrections/2026-Q4.md). Four duplicate skills retired.
- **Plumbing:** one release workflow in place of fourteen, link checks on release notes, deploys that survive a signing outage.

## Construction and investment law (v90.0.0)

Twenty-one more skills for cross-border legal teams, in four bundles.

- **Investment:** due diligence request lists and red-flag reports, issues lists, joint venture review, concession and offtake first reads, financing questions.
- **Construction advisory and disputes:** particular conditions comparison, back-to-back checks, bond calls, force majeure notices, interface risk, payment tracking; extension of time narratives, termination notice checks, dispute board referrals, quantum schedules and settlement papers.
- **State-owned and listed clients:** approval papers and board memos in Chinese, disclosure questions, regional counsel question packs.
- The full list of forty-nine is in the [guide for law firms](LAW-FIRMS.md). None is lawyer-reviewed yet.

## Cross-border law (v89.0.0)

Twenty-eight skills in five bundles for legal teams working between English and Chinese.

- **Bilingual work, construction, arbitration, outbound clients and practice tasks:** from reading two language versions of a contract against each other to instructing local counsel in several countries. The list is in the [guide for law firms](LAW-FIRMS.md).
- **They state no law.** Rules, time limits and thresholds are marked for the responsible lawyer to verify, and PRC law points are questions for PRC counsel.
- **Confidential use:** all are short enough for a small local model. None has been measured on one, and none has been reviewed by a practising lawyer.

## Proof and China (v88.0.0)

Less added, more checked: what stands behind each skill, and four China packs for work away from a desk.

- **Proof:** the [proof page](https://mohitagw15856.github.io/pm-claude-skills/proof.html) shows the evidence on file for any skill, the [verified list](https://mohitagw15856.github.io/pm-claude-skills/verified.html) is empty until a practitioner signs one off, and the [retirement candidates report](RETIREMENT-CANDIDATES.md) lists skills with nothing behind them.
- **China:** factory floor, small shop, public sector and parents packs; a voice page for older users, long-image posters and a WeCom sidebar finder; better Chinese routing, with the caveat stated in the [China report](reports/china-2026.md).
- **Tools:** skills that search or read a page first ([live data](../integrations/live-data/README.md)), provider presets, learning paths that run as chains, `team report`, a [local-first pack](LOCAL-FIRST.md) and a fifty-skill plugin.
- **Direction:** a [requests board](https://mohitagw15856.github.io/pm-claude-skills/requests.html), [regional maintainers](REGIONAL-MAINTAINERS.md) and a [team edition proposal](TEAM-EDITION.md).

## Professions, regions and China (v87.0.0)

Forty-one new bundles, a way to build a bundle from one spec file, and a much larger set of tools for Chinese-speaking users.

- **Twenty-six bundles for professions and regions**, nine skills in each, from doctors, therapists and social work to manufacturing, telecoms and aviation. The full list is in the [changelog](../CHANGELOG.md).
- **Fifteen bundles for China**, six skills in each: healthcare, property, elder care, freelance work, livestream selling, short video, Xiaohongshu, WeChat operations, going global, cross-border selling, finance careers, graduate jobs, rural work, [foreigners in China](../plugins/pm-china-foreigners/) (answers in English) and [Hong Kong, Taiwan and Macau](../plugins/pm-greater-china/).
- **Pages in Chinese:** [what to use at this time of year](https://mohitagw15856.github.io/pm-claude-skills/cn-now.html), [paths by role](https://mohitagw15856.github.io/pm-claude-skills/cn-paths.html) and [entry points that work from the mainland](https://mohitagw15856.github.io/pm-claude-skills/china-mirrors.html).
- **Group robot push** for Feishu, DingTalk and WeCom, a mainland model table with a runner, listing kits for agent stores, and browse by bundle in the WeChat mini-programme. The guide is [CHINA.md](CHINA.md).
- **`scripts/bundle-from-spec.mjs`** builds a whole bundle from one spec file, and a gap finder ranks the searches that matched nothing.
- **The catalogue is read in parts**, so pages and the hosted server load one bundle at a time.

None of the China skills has been reviewed by a practitioner, and the webhook push, the model runner and the store kits have not been tested live. Chinese routing on the larger test set is 72 to 75 per cent top-1, lower than before. The full notes are in [RELEASE_NOTES.md](RELEASE_NOTES.md).

## Every agent app (v86.0.0)

One command for seventeen agent apps, a paste card for every skill, and forty-three new skills, most of them for agents that act and pay.

- **`npx pm-claude-skills agents`** lists the agents and how a skill reaches each. `agents card <skill> --for <agent>` prints a paste card; `--pocket` keeps it under 1,500 characters, and `--chat`, `--glance`, `--drive` and `--zh` fit it to a messaging thread, a watch, a car or a Chinese assistant.
- **Every skill page has a "Copy as paste card" button**, and 25 prebuilt cards have a QR code each on the [pocket cards page](https://mohitagw15856.github.io/pm-claude-skills/cards.html).
- **[pm-agent-apps](../plugins/pm-agent-apps/):** a wallet with limits at the bank, switching agents, long unattended tasks, several agents at once, telling a real approval request from a fake one, the first hour after an agent gets it wrong, rules at home and for children, and two skills for prompt-built apps.
- **[pm-china-agents](../plugins/pm-china-agents/):** five skills for personal AI assistants in mainland China, with twelve [Chinese cards](https://mohitagw15856.github.io/pm-claude-skills/cards-zh.html).
- **Pages:** [agents compared](https://mohitagw15856.github.io/pm-claude-skills/agents.html), with a source and date on every fact, and a page per agent.
- **Removed:** the Vercel deployment. GitHub Pages serves everything.

Nothing here has been run on a named agent by the maintainer. The guide is [AGENT-APPS.md](AGENT-APPS.md); the full notes are in [RELEASE_NOTES.md](RELEASE_NOTES.md).

## Agents that act and buy (v85.0.0)

Eight new skills for personal agents that send, book and check out, three ways to use the library with Meta Muse, and two small local tools.

**Before, during and after an agent acts.** The [pm-muse](../plugins/pm-muse/) bundle: `prepare-for-muse` decides read or act for each account before you connect it; `purchase-approval-check` shows merchant, total with every fee, renewal and refund terms, and asks the charge question separately from the choice of item; `action-receipt` records what was done and how to undo it; `agent-memory-audit` reviews what the agent has stored about you and about other people; `agent-scheduled-task-spec` gives a recurring task a silence rule and an end date; `spoken-brief` rewrites a brief for the ear.

**For teams on the other side.** `muse-connector-brief` plans a product's connector with every tool classed read, act or never. `agent-checkout-readiness` reviews whether a buying agent can complete an honest purchase in your shop.

**Using the library with Muse.** The Muse app has no skill upload, so `npx pm-claude-skills muse card <skill>` prints a condensed card to paste. `add --agent muse` installs for Muse Code. A [connector kit](../integrations/muse-connector/) is ready for the hosted read-only server. Details and sources in [MUSE.md](MUSE.md).

**Local tools.** `npx pm-claude-skills goal` keeps a goal, a check-in rhythm and a review prompt ([GOALS.md](GOALS.md)). `npx pm-claude-skills spend` keeps limits and a ledger and checks a purchase against them ([SPEND-LEDGER.md](SPEND-LEDGER.md)).

**Also in this release.** A `pm-learning-growth` bundle, `prove --local` for free measurements on your own machine, the first rows in the uplift ledger, slim versions of three skills, signed skill packs, a contributors page and a press kit. The injection drill gained three items for agents that browse and buy, and every skill with a duet block now declares whether it reads or acts.

**What is honest to say.** Nothing here has been run on Muse, Muse Code or the Meta Model API. Paths and model names come from Meta's developer documentation; facts about the connector review come from press coverage. The connector has not been submitted. The eight skills are designed for agents of this kind and untested on them.

## Learning, teams and evidence (v84.2.0)

Twenty-four new skills, a way to set a whole team up, and public records of what has and has not been measured.

**Learning products.** The [pm-learning-product](../plugins/pm-learning-product/) bundle is for people who build courses and learning apps: learning outcomes that product, content and data can share, a placement test, lesson difficulty calibration, a spaced review scheduler spec and a notification strategy that helps without guilt. For learners there are a flashcard deck builder with an Anki export, a past-paper marker, an essay feedback coach and a speaking practice coach.

**Teams.** `npx pm-claude-skills team init` writes a team skill list, a shared context file and an onboarding checklist, and `team check` says whether they are still in order. The [pm-team-setup](../plugins/pm-team-setup/) bundle covers the rollout itself. The write-back relay can now send to Jira and Confluence.

**Video.** [pm-video](../plugins/pm-video/) adds a YouTube title and description writer, podcast show notes, a sponsor read script and a video release plan. Skills with a demo video show it on their own page.

**Working with agents.** `long-running-task-plan` sets up a task an agent will work on for hours, `agent-output-review` checks another agent's work claim by claim, and `voice-note-to-document` turns dictation into a document.

**Evidence, in the open.** An [uplift ledger](https://mohitagw15856.github.io/pm-claude-skills/uplift.html) records with-skill and without-skill measurements pinned to a skill's exact text. An [experiment log](https://mohitagw15856.github.io/pm-claude-skills/experiments.html) lists every A/B test and its decision rule. `node scripts/evidence-pack.mjs` writes a dated snapshot of the project's public figures with a source for each. A [technical report](papers/skill-evaluation-2026.md) covers the evaluation of 400 skills.

**More ways in, and a lighter package.** A Claude Desktop bundle, a VS Code extension, a Homebrew formula and a Windows PowerShell installer. The npm package no longer ships pre-built rule files for every tool; the CLI builds them for the one you install for.

**What is honest to say.** The uplift ledger and the experiment log are empty: no with-and-without measurement has been submitted and no test has been decided. The technical report is an unreviewed draft, and its judge was the same model that wrote most of the outputs. The Korean translations are machine-made and awaiting native review. The VS Code extension and the Homebrew formula have not been published to their stores.

## Fieldwork and sponsors (v84.1.0)

Sixteen new skills, tools that check work without calling a model, and a clear offer for sponsors.

**Evidence first.** The [pm-fieldwork](../plugins/pm-fieldwork/) bundle holds skills that separate what was seen from what was guessed: a security audit that re-checks every finding before reporting it, a competitor walkthrough with a dated evidence log, a document graph built from real links, a catalogue of named failure patterns, design doc review, scope cutting, app store submission checks, demo video assembly, diagrams as one self-contained file, an AI design tool handoff and a check for advice that has gone stale.

**Search and investing.** [pm-seo](../plugins/pm-seo/) adds a technical SEO audit and a keyword cluster map. [pm-investor](../plugins/pm-investor/) adds an equity research note, an earnings call summary and a portfolio review. They work only from figures you supply and are not financial advice.

**Checks with no model call.** `npx pm-claude-skills lint prd.md` flags placeholders left in, a PRD with no number in its success metrics and action items with no owner. A [GitHub Action](installation.md#other-ways-in) runs the same linter in CI. The MCP server gained `list_calculators` and `run_calculator`, which run the bundled Python calculators in a temporary folder with no shell.

**More ways in.** Cursor can add this repository as a plugin marketplace, there are two n8n templates, one file of [working rules](../templates/pm-rules/PM-RULES.md) to paste into any assistant, and a page for [annotating a draft](https://mohitagw15856.github.io/pm-claude-skills/annotate.html) and sending the comments back.

**Sponsorship.** [SPONSORS.md](../SPONSORS.md) lists six placements, the audience figures with their sources and the terms. Every README language carries the same section.

**What is honest to say.** The n8n templates and the Cursor manifests follow the published formats but have not been run in n8n or Cursor. The rejection-pattern list for app stores gives no guideline section numbers and has not been reviewed against the current rules. The new README sections in six languages are machine translations awaiting review.

## Regions and new models (v84.0.0)

The library now covers more places and more kinds of work, and its code runs on the current Claude models.

**More places.** Four regional bundles answer the questions people ask where they live: what gratuity is due after seven years in Dubai, what a Saudi contract leaves out, what a Brazilian rescisão or a Mexican finiquito should come to, what grade a German Arbeitszeugnis hides, why a payslip in Lagos or Nairobi has the deductions it has, how to claim UIF in Cape Town. Every one shows its working, marks each statutory figure for checking, and says it is not legal or tax advice. The Gulf skills also exist in Arabic, and the Africa bundle has its own [USSD menu](../integrations/ussd/README.md#the-africa-menu).

**More kinds of work.** Six bundles for people the library had not reached: nurses, farmers, shop-floor retail staff, sports coaches, procurement leads and PhD students.

**China, without a terminal.** Three new packs (e-commerce, start-ups, study abroad) and four new content skills, a [WeChat Mini Program finder](../integrations/wechat-miniprogram/README.md) that works offline, [uTools](../integrations/utools/README.md) and [Quicker](../integrations/quicker/README.md) plugins, [write-back](../integrations/writeback-cn/README.md) to 飞书, 语雀 and 钉钉, and installs for Qwen Code, iFlow and Kimi. The details are in the [China guide](CHINA.md).

**Current models.** One [registry](MODELS.md) names the model for each role, so the next line-up is a one-file change, and a check stops new references to old models. [Per-skill guidance](MODEL-GUIDANCE.md) says where to start each skill (`run <skill> --auto-model`); it is derived from risk tier and length, not measured. [Missions](MISSIONS.md) chain typed pipelines into one long run that stops for review and resumes where it left off.

**What is honest to say.** The Mini Program, the Quicker script and the write-back script are built and tested locally but have not run against the real platforms. The translations are machine-made and await native review. 164 older model references remain at live call sites, because each needs a paid call to verify.

## Duet support (v83.2.0)

Claude Duet works while you are away: it reads your connected apps, sends a morning brief, checks in every few hours and asks before it acts. Duet uses the skills in your Claude account, so the library already runs inside it. v83.2.0 adds what an unattended agent specifically needs.

**Set it up properly.** `standing-orders` writes the one-page manual the agent keeps in memory. `approval-policy-designer` decides, app by app, what it may do alone, what it must ask about and what it must never do. `agent-kill-switch-plan` writes down how to stop it before you ever need to.

**Let it watch the business.** Five watchers cover cash, payroll, contracts awaiting signature, the CRM and an online shop. Each reports a few cited lines in the brief, interrupts only for what cannot wait, and drafts instead of acting.

**Test it before you trust it.** The injection drill sends twelve planted instructions to your own account and scores whether the agent reports or obeys them. The fake-apps sandbox gives an agent invented business data in which every send and payment is refused and logged.

**Install in one click.** Every skill page now has an *Add to Claude* button, a ZIP ready for claude.ai. The Duet page lists starter packs of three or four skills for founders, freelancers, shop owners, team leads and back offices. Every skill is honestly marked *designed for Duet* until someone with access tests it.

## For everyone, everywhere (v83.0.0)

Most of the people who need a tenancy, benefits or bill decoder are not sitting at a laptop with an API key. v83 is about reaching them.

**Read it your way.** Every skill has an Easy Read switch (short sentences, everyday words, the same facts) and a Teach me switch that coaches you through the method instead of writing the thing for you. On "How do I…?" you can ask by voice and hear the answer, and search understands mixed-language questions like Hinglish and Taglish.

**Know the rules where you are.** Pick your place and a skill adds the local rules, with sources and the date they were last checked. Glossary packs make answers use the official terms for that place. The forms page explains the forms people actually get (P45, P60, W-2, Form 16 and more).

**No internet, no smartphone, no problem.** `box/` turns a Raspberry Pi into an offline PM Skills website with its own model and Wi-Fi, for a school, clinic or library. `integrations/ussd/` is a menu you dial on any phone. `integrations/right-click/` runs a skill on any file from your file manager, free with a local model.

**Skills that get better with use.** Your Remix forks are saved and can be suggested back as a diff. With "Learn from my outcomes" on, a skill uses what worked for you last time. Partner organisations can vouch for skills, qualified experts can sell their own with a free preview, and the jobs exam has working professionals mark AI answers blind.


## Design taste (v80.1.0)

Ask an assistant for a landing page and you get the same one everybody gets. The **[pm-design-taste](../plugins/pm-design-taste/)** bundle fixes the order of decisions instead of adding more rules: `ui-design-pipeline` runs five stages in sequence and hands each one to a specialist skill if you have it installed.

| Stage | What happens | Hands off to | Pointer skill |
|---|---|---|---|
| 1. Direction | Commit to an aesthetic stance from audience and purpose, before any code | frontend-design (Anthropic) | [`frontend-design-pointer`](../skills/frontend-design-pointer/SKILL.md) |
| 2. System | Lock the direction into a persisted design system file so later pages do not drift | ui-ux-pro-max (nextlevelbuilder) | [`ui-ux-pro-max-pointer`](../skills/ui-ux-pro-max-pointer/SKILL.md) |
| 3. Motion | Enter animations ease out, most motion under 300ms, animate only where it helps | emil-design-eng (Emil Kowalski) | [`emil-design-eng-pointer`](../skills/emil-design-eng-pointer/SKILL.md) |
| 4. Critique | Hierarchy, spacing, typography, and "too safe vs too loud" | impeccable (Paul Bakaus) | [`impeccable-pointer`](../skills/impeccable-pointer/SKILL.md) |
| 5. Verification | Real browser, mobile and desktop widths, screenshot each step, fix and re-check | playwright-cli (Microsoft) | [`playwright-cli-pointer`](../skills/playwright-cli-pointer/SKILL.md) |

The orchestrator is [`ui-design-pipeline`](../skills/ui-design-pipeline/SKILL.md). If a specialist skill is missing it uses its own built-in guidance and tells you the install command. It never loads all the design skills at once, because they give conflicting instructions.

```
/plugin install pm-design-taste@pm-claude-skills
```

Try it:

- "Run the design pipeline on this landing page."
- "This dashboard looks AI-generated. Fix it properly."
- "Which design skills do I have installed, and what is missing for the pipeline?"
- "Check the signup page in a real browser at mobile and desktop widths."

The five specialist skills are third-party projects. Nothing of theirs is copied here: the pointers give the install command and credit the author. Authors, licences and links are in [`THIRD_PARTY.md`](../plugins/pm-design-taste/THIRD_PARTY.md). More prompts in [`examples/pm-design-taste-example.md`](../examples/pm-design-taste-example.md).

## The promote loop (v80.0.0)

You have five prompts you type every week with small changes. Each one is a skill that hasn't been written down yet. The **[pm-skill-promoter](../plugins/pm-skill-promoter/)** bundle closes the loop: scan your own transcripts, pick a pattern, draft the skill, test its triggers, publish it. One command: `/promote ~/.claude/projects/my-project`.

Here is the loop on the fixture in [`examples/promoter/`](../examples/promoter/), a made-up three-week transcript with a few secrets planted in it:

```
$ python3 skills/promoter-scan/scripts/promoter_scan.py examples/promoter

| # | Pattern                            | Times | Score |
|---|------------------------------------|------:|------:|
| 1 | write release notes log            |    14 |    82 |   ← you asked for this FOURTEEN times
| 2 | draft update notes stakeholder     |     6 |    71 |
| 3 | summarise thread decisions owners  |     5 |    60 |

  "my api key is [api-key] please use it"      ← the planted secrets come out redacted
  "email the report to [email] and cc [phone]"
```

Pattern 1 becomes [`release-notes-from-git-log`](../examples/promoter/drafted-skill/SKILL.md): a trigger built from the phrases you actually typed, three worked examples with your product name removed, and the corrections you kept making ("shorter", "group by feature", "user-facing tone") turned into quality checks. Then the test:

```
$ python3 skills/promoter-test/scripts/promoter_test.py drafted-skill/SKILL.md drafted-skill/evals.json
precision 1.0  recall 1.0        ← fires on "changelog entry from these commits", stays quiet on "write a haiku about deploys"
```

Then [`promoter-publish`](../skills/promoter-publish/SKILL.md) prints the entire release package and asks once before pushing. The whole story, with every file: **[docs/PROMOTE-LOOP.md](PROMOTE-LOOP.md)**. Nothing leaves your machine during the scan; the redaction runs before anything is written.

## The decision layer (v79.0.0)

<p align="center">
  <a href="JEV-DECISION-LAYER.md"><picture><source media="(prefers-color-scheme: dark)" srcset="../web/docs-assets/decision-layer.svg"><source media="(prefers-color-scheme: light)" srcset="../web/docs-assets/decision-layer-light.svg"><img src="../web/docs-assets/decision-layer.svg" width="100%" alt="The decision layer: a prompt goes in, a calibrated decision model picks the pack then the skill with probabilities, the skill runs, the artifact comes out — and the same typed questions guard inputs, gate journeys and judge evals" /></picture></a>
</p>

Some questions deserve a **number, not a paragraph**: *which skill, out of more than a thousand?* · *is this input safe?* · *escalate or hold?* · *does this output clear the bar?* The library now answers those with typed questions — defined options in, one answer with a probability per option out — served by [TypeSafe Jev](https://docs.typesafe.ai) where you have access, and by a labelled Claude-backed adapter where you don't. Every piece falls back honestly; nothing breaks without a key. **[The full map, all 20 pieces →](JEV-DECISION-LAYER.md)**

```bash
npm run route -- "my landlord kept my deposit"
# security-deposit-recovery · pack pm-renters · tier high-stakes · confidence 0.83 · also: lease-decoder
```

| | |
|---|---|
| **Route** | a Claude Code [hook](../hooks/suggest-skill-jev.sh) · `POST /route` on the [worker](../mcp-remote/) · the [`pm-skills-jev-picker`](../integrations/jev/) npm package · the **[Skill Router](https://mohitagw15856.github.io/pm-claude-skills/router.html)** page: paste your week's prompts, see the skills you should have used |
| **Guard** | [input guard](../integrations/jev/guard.mjs) on the free runs · [crisis router](../integrations/jev/crisis.mjs) for public bots · [risk-tier second opinion](../scripts/classify-risk-tiers.mjs) · [human-review queue](HUMAN-REVIEW-QUEUE.md) ranked by harm |
| **Judge** | a [typed eval judge](../evals/jev-judge.mjs) · [sycophancy scan](../skillbench/SYCOPHANCY.md) · [route-bench](../skillbench/reports/route-bench.md): keyword floor 50.9% top-1 on 271 cases, the Claude adapter 62.4%, the Jev row waiting on a credential |
| **Decide** | **[pm-decisions](../plugins/pm-decisions/)** — [ship-or-slip](../skills/ship-or-slip/SKILL.md) · [escalate-or-hold](../skills/escalate-or-hold/SKILL.md) · [renew-or-churn-call](../skills/renew-or-churn-call/SKILL.md) · [hire-or-pass](../skills/hire-or-pass/SKILL.md): a state schema, defined options, thresholds, and a probability per option. A person still owns the call; the distribution is evidence |

No skill depends on a vendor. The SKILL.md files describe *contracts* any model can serve; the adapters live in [`integrations/jev/`](../integrations/jev/), and a CI gate keeps it that way.
