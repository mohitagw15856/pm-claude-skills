# Simo's world

The second batch of things made with Simo 思墨, the mascot: forty ideas, built in one pull request. The first batch is in [SIMO-EVERYWHERE.md](SIMO-EVERYWHERE.md).

Of the forty, **33 are built**, **4 are built and not yet run where they are meant to run**, and **3 wait for people**. Several are smaller than the idea that named them; the table says how.

Everything runs with no model, no key and no network, except one page that reads GitHub's public record of this repository's checks. Nothing here pays, signs, sends or posts. Nothing here states the law or gives advice.

Start at [the index page](https://mohitagw15856.github.io/pm-claude-skills/simo-world.html). On the command line: `node scripts/simo-world.mjs --help`.

## The forty

| # | Idea | Status | What exists |
|---|---|---|---|
| 1 | Simo's pause | Built | The card an agent shows before it pays, signs, sends, publishes or deletes: what, to whom, how much, can it be undone. [Page](https://mohitagw15856.github.io/pm-claude-skills/simo-pause.html), `simo-world.mjs pause` and `decide`, the `simo_pause` tool in the MCP server, and [the format](simo/PAUSE.md). No agent is known to use it yet. |
| 2 | The seal as an open format | Built | `simo-world.mjs seal` signs a record of which checks ran on a file and whether they found anything; `verify` and [a page](https://mohitagw15856.github.io/pm-claude-skills/simo-seal.html) check it. A seal made on the command line was checked in a browser, and a changed file was refused. [The format](simo/SEAL.md). |
| 3 | Ask Simo inside every agent | Built | The `ask_simo` tool in the MCP server and `simo-world.mjs ask`. The server's tool matches keywords; the command uses the better word ranker (BM25), which is still not in the server because the npm package does not carry it. |
| 4 | An oversight dashboard | Built | [A page](https://mohitagw15856.github.io/pm-claude-skills/simo-oversight.html) that sorts a pause log into waiting, approved and refused. It reads only; it shows only what an agent wrote down. |
| 5 | A GitHub Action | Built, not yet run | [action/simo-check](../action/simo-check/README.md). Its logic has a selftest; it has not run in any workflow. |
| 6 | A browser extension | Built, not yet run | [integrations/browser-simo](../integrations/browser-simo/README.md). Not loaded in a browser by the maintainer, no icons, not in a store. |
| 7 | A Word add-in | Built, not yet run | [integrations/word-simo](../integrations/word-simo/README.md). Not loaded in Word, not in AppSource. |
| 8 | A WeChat mini program | Built, not yet run | [integrations/wechat-miniprogram-simo](../integrations/wechat-miniprogram-simo/README.md), as source. Not opened in WeChat DevTools, not registered. |
| 9 | A desktop companion | Built | `simo-world.mjs watch <folder>` reads each paper saved into a folder and reacts in the terminal. It is not a character on the screen. |
| 10 | The Simo Cup | Built | [The game](https://mohitagw15856.github.io/pm-claude-skills/simo-cup.html) and [host notes](simo/KITS.md#the-simo-cup). No event has been held; scores stay on one device. |
| 11 | An annual mistake report | Built | `--log` on a check, `simo-world.mjs share-counts`, an issue form and [the report page](https://mohitagw15856.github.io/pm-claude-skills/simo-report.html). Nobody has shared counts, so the page says there is no report. |
| 12 | Her birthday | Built | 25 December. [A page](https://mohitagw15856.github.io/pm-claude-skills/simo-year.html) lists the year's releases from the changelog. The first birthday release is due in 2027. |
| 13 | "Read it twice", a course | Built | [Five lessons, five questions and a certificate](https://mohitagw15856.github.io/pm-claude-skills/read-it-twice.html). Marked in the browser; not a qualification. Nobody has taken it. |
| 14 | A cast | Built | Lu 路 the product manager, Gong 工 the engineer and An 安 the nurse, drawn in `scripts/lib/cast.mjs`. [Their page](https://mohitagw15856.github.io/pm-claude-skills/simo-cast.html). |
| 15 | A bilingual picture book | Built | [Eight pages](https://mohitagw15856.github.io/pm-claude-skills/simo-book.html), printable. The Chinese text has not been read by a native speaker. |
| 16 | An open character kit | Built | Design tokens, her flat shape and an OpenSCAD keyring in `docs/brand/kit/`. The keyring has not been printed. There is no Figma file; SVG opens in Figma. No fan art yet. |
| 17 | Localised Simo | Built | Sticker sheets and a name in Japanese, Korean, Spanish and Portuguese (`data/simo/captions.json`). No caption has been read by a native speaker. |
| 18 | A real seal and a pin | Waits | Artwork in `docs/brand/chop/`, mirrored for a carver, and [notes for a maker](simo/KITS.md#the-seal-and-the-pin). Nothing has been made. |
| 19 | Simo on your desk | Built | [A page](https://mohitagw15856.github.io/pm-claude-skills/simo-ar.html) that lays her over the camera view with five checks. It is not true augmented reality, and it has not been tried on a phone. |
| 20 | Her voice | Built | A "Hear it" button on the pause, papers and puzzle pages, using the browser's own speech. Whether speech is made on the device depends on the browser. Not added to the sealed contract checker. |
| 21 | A second opinion | Built | `simo-world.mjs second-opinion --skill NAME --output FILE` gives one line on what an output left out. A person runs it; nothing calls it after a skill by itself. |
| 22 | Her mood as a status | Built | [A page](https://mohitagw15856.github.io/pm-claude-skills/simo-mood.html) that reads the latest checks live, and two badges for other projects. |
| 23 | Simo's diff | Built | [Two versions in, three changes out](https://mohitagw15856.github.io/pm-claude-skills/simo-diff.html), and `simo-world.mjs diff a b --svg out.svg`. It ranks by what a change touches, not by what matters to a deal. |
| 24 | A glossary | Built | [Twenty-six words](https://mohitagw15856.github.io/pm-claude-skills/simo-glossary.html) in two languages and a hover script. The hover is used on the course page and the glossary page only. |
| 25 | An onboarding quest | Built | [Five tasks](https://mohitagw15856.github.io/pm-claude-skills/simo-quest.html) ticked by the visitor, with a card to save. The page does not check that a task was done. |
| 26 | Spot the mistake, weekly | Built | Twelve invented puzzles, [a page](https://mohitagw15856.github.io/pm-claude-skills/simo-puzzle.html) that shows the same one to everyone each week, and a card for each in `docs/brand/puzzles/`. Nothing is posted anywhere. |
| 27 | Simo reacts to the news | Built | `simo-world.mjs news --lesson "…"` draws a one-panel lesson, with [rules](simo/KITS.md#a-panel-about-the-news). No panel about any news story has been made. |
| 28 | A bookshelf | Built | [The fourteen papers](https://mohitagw15856.github.io/pm-claude-skills/simo-bookshelf.html) the measurements cite, as titles and links. No notes: only abstracts were read. |
| 29 | Before and after cards | Built | Eight cards in `docs/brand/before-after/`. |
| 30 | Numerals | Built | A poster of the capital-form numerals, `docs/brand/simo-numerals.svg`. It is a poster, not a typeface. |
| 31 | A guest book | Waits | [The page](https://mohitagw15856.github.io/pm-claude-skills/simo-guestbook.html) and an issue form. No entries. |
| 32 | Reviewer portraits | Built | `simo-world.mjs portrait --hair bob --glasses round --out me.svg`, from words and never from a photograph. No portrait has been made for anyone. |
| 33 | Campus chapters | Waits | [A kit](simo/KITS.md#a-campus-kit). No chapter exists. |
| 34 | Translate a sticker | Built | The captions file, a form and credit in the brand guide. No contributor yet. |
| 35 | A wall of fixes | Built | [Sixteen merged fixes](https://mohitagw15856.github.io/pm-claude-skills/simo-fixes.html) from the commit history; refresh with `simo-world.mjs fixes --refresh`. |
| 36 | Checks for other papers | Built | Invoices, payslips, leases and bills: `simo-world.mjs paper <kind> <file>` and [a page](https://mohitagw15856.github.io/pm-claude-skills/simo-papers.html) with four more museum rooms. Plain text in lines only. |
| 37 | For schools | Built | `simo-world.mjs class --answers <folder>` marks a class set of puzzle answers and writes one line of feedback each. It is a command, not a hosted service. |
| 38 | Simo in the meeting | Built | `simo-world.mjs minutes <file>` flags an action with no owner or no date. It reads written minutes; it does not listen to a meeting. |
| 39 | A time capsule | Built | [Two guesses](https://mohitagw15856.github.io/pm-claude-skills/simo-capsule.html) about agents, dated, marked open until there is a source. |
| 40 | A short film | Built | [Sixty seconds](https://mohitagw15856.github.io/pm-claude-skills/simo-film.html) animated on a page from her poses, and a storyboard. It is not a video file and has no sound. |

## What is tested, and how

- `node scripts/simo-world.mjs --selftest`: the pause, the seal (made, verified, then broken two ways), the four papers, minutes, the diff, puzzles, shared counts.
- `node scripts/build-simo-world.mjs --selftest`: every page has a title, one heading, labels and alt text; no page writes text as markup; only the mood page calls another site; the planted sums in the puzzles are right.
- `node action/simo-check/check.mjs --selftest`.
- `tests/checks/simo-world.mjs` runs all three, checks the generated files are fresh and checks this table against its own opening count.
- Every page was opened once in a headless browser with its buttons pressed: no script errors, no missing files, no sideways scroll at 1100 pixels wide.

## What is not tested

- Any page on a phone.
- The extension in a browser, the add-in in Word, the mini program in WeChat DevTools, the action in a workflow.
- The camera page with a camera, and speech in any browser.
- The paper checks on real papers: every example is invented, and real invoices are laid out in more ways than these checks read.
- The keyring file in OpenSCAD.

## Limits worth knowing

- The paper checks need text in lines with the sum at the end of each line. A scan or a PDF gives them nothing, and they then say they checked nothing.
- A seal proves that a key signed a record. It does not prove who holds the key.
- The mood page shows a worried face while any check on the latest commit has failed, including a publishing job.
- The Chinese, Japanese, Korean, Spanish and Portuguese text in this batch was written by the maintainer's assistant and awaits a native reader.
