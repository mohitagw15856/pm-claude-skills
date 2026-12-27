# v96.0.0: Simo's world

**1,876 skills across 236 bundles** (unchanged from v95.0.0).

This release adds no skill. It is forty more things made with the mascot, Simo 思墨, and two small formats that others can use.

**Honest status:** of forty ideas, 33 are built, 4 are built and not yet run where they are meant to run (a GitHub Action, a browser extension, a Word add-in, a WeChat mini program), and 3 wait for people (a guest book, campus chapters, a carved seal and a pin). Nothing has been tried on a phone. Text in Chinese, Japanese, Korean, Spanish and Portuguese has not been read by a native speaker.

Start here: **[the ledger](docs/SIMO-WORLD.md)** · [Simo's world](https://mohitagw15856.github.io/pm-claude-skills/simo-world.html)

## Simo's pause

Before an agent pays, signs, sends, publishes or deletes, it shows a person four things, always in the same order: what, to whom, how much, and whether it can be undone. If that last answer is not known, the card says so and treats it as a no.

- [Try the card](https://mohitagw15856.github.io/pm-claude-skills/simo-pause.html), or `node scripts/simo-world.mjs pause --kind pay --what "the March invoice" --amount 1944`.
- The MCP server has a `simo_pause` tool. It does nothing itself and always answers "waiting".
- [The oversight page](https://mohitagw15856.github.io/pm-claude-skills/simo-oversight.html) sorts a log of pauses into waiting, approved and refused. It reads in the browser only.
- [The format](docs/simo/PAUSE.md). It is a way of asking, not a lock, and no agent is known to use it yet.

## Simo's seal

`node scripts/simo-world.mjs seal contract.md --checks amounts,terms` signs a record that those checks ran on that exact file and whether each found anything. `verify`, or [the page](https://mohitagw15856.github.io/pm-claude-skills/simo-seal.html), checks it; change one character of the file and it fails. A seal does not say the paper is right, and anyone can make a key. [The format](docs/simo/SEAL.md).

## Everyday papers

Not only contracts. [Paste an invoice, a payslip, a lease or a bill](https://mohitagw15856.github.io/pm-claude-skills/simo-papers.html) and the same kind of script multiplies out the lines, adds them up, works out the tax and compares the dates. Meeting minutes are read for actions with no owner or no date. Plain text in lines only; every example so far is invented.

## To play, to read and to print

- [Spot the mistake](https://mohitagw15856.github.io/pm-claude-skills/simo-puzzle.html): one invented clause a week, the answer the week after. [The Simo Cup](https://mohitagw15856.github.io/pm-claude-skills/simo-cup.html) races all twelve.
- [Read it twice](https://mohitagw15856.github.io/pm-claude-skills/read-it-twice.html): five lessons, five questions, a printable certificate. Not a qualification.
- [A picture book](https://mohitagw15856.github.io/pm-claude-skills/simo-book.html) in English and Chinese, and [sixty seconds](https://mohitagw15856.github.io/pm-claude-skills/simo-film.html) animated on a page.
- [What changed, in three panels](https://mohitagw15856.github.io/pm-claude-skills/simo-diff.html), [a glossary](https://mohitagw15856.github.io/pm-claude-skills/simo-glossary.html), [a quest](https://mohitagw15856.github.io/pm-claude-skills/simo-quest.html).
- [The gallery](https://mohitagw15856.github.io/pm-claude-skills/simo-gallery.html): before-and-after cards, a capital numerals poster, stickers in Japanese, Korean, Spanish and Portuguese, seal and pin artwork, a character kit.

## Her colleagues

[Lu the product manager, Gong the engineer and An the nurse](https://mohitagw15856.github.io/pm-claude-skills/simo-cast.html), drawn in her style. A portrait for a reviewer is built from words they write, never from a photograph.

## Also

`ask_simo` in the MCP server and `simo-world.mjs ask`; `watch` reads papers as they land in a folder; `second-opinion` says what an output left out; `class` marks a class set of puzzle answers. Her mood, a wall of fixes, a bookshelf, a time capsule and her birthday (25 December) each have a page.

## Checks

All 80 repository gates pass. `tests/checks/simo-world.mjs` covers the batch. Every new page was opened in a headless browser with its buttons pressed: no script errors, no missing files.

Python package 0.71.0.
