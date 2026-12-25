# Simo everywhere (v95.0.0)

<img src="brand/simo-cheer.svg" width="110" align="right" alt="Simo, the PM Skills mascot, cheering">

Thirty ideas for putting the mascot to work, and a shorter README that she explains. This page says how far each one got. **No new skill, and no model was run.**

Of the thirty: **23 are built**, **4 are ready and wait on the owner or on other people**, and **3 are commands a person runs, not automation**.

Everything is drawn from one file, `scripts/lib/mascot.mjs`. Three scripts write the rest: `scripts/build-simo-kit.mjs` (pictures), `scripts/build-simo-pages.mjs` (site pages) and `scripts/simo.mjs` (her command). The test is `tests/checks/simo-everywhere.mjs`.

## Her name

Simo is written 思墨 (Sīmò), "thought and ink".

## The first twenty

| # | Idea | Status | Where, and what is not done |
|---|---|---|---|
| 1 | Favicon and site header | Built, partly | `web/nav.js` sets her as the tab icon on the 86 pages that use the shared bar, and adds "Meet Simo" to the Explore menu. Sealed pages allow no image at all, by design, so they have no icon |
| 2 | Simo on the contract checker | Built | Her face follows the result: waving at rest, a tick when nothing is found, worried when something is. The page stays sealed |
| 3 | Empty and error states | Built | Playground search with no result, a failed load, the quick search, and the offline page |
| 4 | Profile and organisation avatar | Waits on the owner | `docs/brand/simo-avatar.png`, 460 pixels. Uploading a profile picture is the owner's step |
| 5 | Link previews per page | Built for her pages | `web/docs-assets/social-{ask-simo,simo-museum,simo-studio,hongbao}.png`, set on those pages. The other pages keep the general image |
| 6 | "Checked by Simo" badge | Built | `web/badge/checked-by-simo{,-zh}.svg`. The badge itself says "a script check, not legal advice". Nobody outside the project uses it yet |
| 7 | WeChat sticker pack | Waits on the owner | Sixteen stickers in `docs/brand/stickers/`, 240 pixel PNGs with a clear background. Not submitted; a pack needs the owner's WeChat account and WeChat's own review |
| 8 | Emoji for Telegram, WhatsApp and Slack | Built | `docs/brand/emoji/simo_<pose>.png`, 128 pixels. Not uploaded to any workspace |
| 9 | Contributor cards | Built by hand | `node scripts/simo.mjs card --name <login> --pr <n>` prints the comment and writes a card. Nothing posts it when a pull request merges: that would need a workflow, and this release adds none |
| 10 | Release art | Built | `docs/brand/release/`, one picture per release in the same layout; `node scripts/simo.mjs release-art` makes the next |
| 11 | Comic strip | Built | Four strips in `docs/brand/comics/`, each a real kind of drafting mistake, in English and Chinese. Not a weekly series: four exist |
| 12 | Rule of the week | Built | Twelve cards in `docs/brand/rules/`. They are habits of careful drafting; a test fails if one uses a word such as "law" or "void" |
| 13 | A terminal Simo | Built | `bin/simo-ascii.mjs`. She greets in `npx pm-claude-skills help` and sums up after `law-check` on a terminal (`--quiet` leaves her out; piped output is unchanged) |
| 14 | An animated explainer | Built | `docs/readme-assets/simo-explains.svg`: how a skill works, in three steps. An animated picture, not a video |
| 15 | Simo as the guide through the docs | Built on five pages | A "start here" line on the law firm guide, the ten checks, installation, the Beijing page and CONTRIBUTING |
| 16 | Festival editions | Built | Four poses: red envelope, lantern, rice dumpling, mooncake. No dated campaign is scheduled |
| 17 | A red envelope page | Built | [hongbao.html](https://mohitagw15856.github.io/pm-claude-skills/hongbao.html): one of sixteen skills, picked in the browser |
| 18 | Printable desk card | Built | [simo-desk-card.html](https://mohitagw15856.github.io/pm-claude-skills/simo-desk-card.html), A5, with a QR code to the checker. The code's structure is tested; it has not been scanned with a phone from paper |
| 19 | Briefing slides | Built | [simo-briefing.html](https://mohitagw15856.github.io/pm-claude-skills/simo-briefing.html), nine slides. The talk is still a draft and has not been given |
| 20 | A "dress Simo" page | Built | [simo-studio.html](https://mohitagw15856.github.io/pm-claude-skills/simo-studio.html): pose, background, one line, save. Poses and backgrounds only; she keeps her robe |

## The next ten

| # | Idea | Status | Where, and what is not done |
|---|---|---|---|
| 21 | "Ask Simo" as the checker's name | Built | The page title, heading and link previews. The address is still `law-checker.html`, so no link breaks |
| 22 | Simo's seal on receipts | Built, narrowly | On the warranty cards the seal goes only on a card reviewed by a named, qualified person. No card has one yet, and the page says so. Receipts are text files and carry no picture |
| 23 | Simo reacts on pull requests | Built by hand | `node scripts/simo.mjs react passed` prints the comment. Not posted automatically, for the same reason as 9 |
| 24 | A 404 page and an offline page | Built | `web/404.html` and `web/offline.html` |
| 25 | The mistake museum | Built | [simo-museum.html](https://mohitagw15856.github.io/pm-claude-skills/simo-museum.html): one room for each of the ten checks, with an invented example and what the check cannot do |
| 26 | Posts in Chinese | Waits on the owner | Six drafts in [docs/zh/simo-series](zh/simo-series/README.md). Not published, and not read by a native-speaking editor |
| 27 | A paper Simo | Built | `docs/brand/simo-papercraft.svg`, an A4 tent card. Not yet printed and folded |
| 28 | A progress line in the terminal | Built by hand | `simoProgress()` in `bin/simo-ascii.mjs`. The document checks finish in milliseconds, so they do not show it; a progress line there would be a fake wait |
| 29 | A year-end report | Built | `node scripts/law-check.mjs … --log` keeps a count (date, check, number found, never the file), and `node scripts/simo.mjs report --out report.html` makes the page. Made on your machine; nothing is sent |
| 30 | An open pose library | Waits on people | The issue form `simo-pose.yml` and a credits table in [BRAND.md](BRAND.md). No pose has been proposed |

## The README

Simo now introduces each section in one line, and everything else sits behind folds that open on a click. Nothing was deleted. Visible words went from about 2,900 to about 530 (a second pass after v95.0.0 folded the rest).

## What only the owner can do

1. Upload `web/docs-assets/social-simo.png` under Settings, General, Social preview.
2. Set `docs/brand/simo-avatar.png` as a profile picture, if wanted.
3. Submit the sticker pack to WeChat.
4. Publish the six Chinese posts.

## What was not tested

- No page was opened on a phone.
- The studio's saved picture was looked at in one browser.
- Nobody outside the project has seen any of it.
