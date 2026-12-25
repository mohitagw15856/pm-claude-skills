# v95.0.0: Simo everywhere

**1,876 skills across 236 bundles** (unchanged from v94.0.0).

This release adds no skill. It puts the mascot, Simo 思墨, to work, and makes the README shorter.

**Honest status:** of thirty ideas, 23 are built, 4 are ready and wait on the owner or on other people (a profile picture, a WeChat sticker pack, six Chinese posts, and pose proposals), and 3 are commands a person runs, not automation. No model was run.

Start here: **[the ledger](docs/SIMO-EVERYWHERE.md)** · [meet Simo](https://mohitagw15856.github.io/pm-claude-skills/simo.html) · [the brand guide](https://github.com/mohitagw15856/pm-claude-skills/blob/main/docs/BRAND.md)

## Ask Simo

The contract checker is now [Ask Simo](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html). Her face follows the result: waving at rest, a tick when the checks find nothing, worried when they find something. The page is still sealed: no model, and it cannot make a network request.

## New pages

- **[The mistake museum](https://mohitagw15856.github.io/pm-claude-skills/simo-museum.html):** one room for each of the ten document checks, with an invented example and a plain line on what the check cannot do.
- **[The studio](https://mohitagw15856.github.io/pm-claude-skills/simo-studio.html):** pick a pose and a background, write one line, save the picture. Made in the browser.
- **[A red envelope](https://mohitagw15856.github.io/pm-claude-skills/hongbao.html):** open it for one skill.
- **[A desk card](https://mohitagw15856.github.io/pm-claude-skills/simo-desk-card.html):** A5, the five checks in English and Chinese, a QR code.
- **[Briefing slides](https://mohitagw15856.github.io/pm-claude-skills/simo-briefing.html):** nine slides for the twenty-minute talk. The talk is still a draft.
- A page for a missing address, and Simo asleep on the offline page.

## Things made with her

Sixteen stickers with Chinese captions, emoji-sized pictures of every pose, four comic strips (one drafting mistake each), twelve rule cards, a picture per release, a "checked by Simo" badge that says it is a script check and not legal advice, and an A4 sheet that folds into a figure for a desk. Six more poses: worried, with tea, and four for festivals.

## In the terminal

She greets in `npx pm-claude-skills help` and sums up after `node scripts/law-check.mjs` on a terminal; piped output is unchanged. `--log` keeps a local count (the date, the check and the number found, never the file), and `node scripts/simo.mjs report --out report.html` turns a year of it into a page.

## The README

Simo introduces each section in one line, and the long paragraphs sit behind folds. Nothing was deleted. Visible words fell from about 2,900 to about 1,700.

## Also

- The mascot introduced in v94.0.0 as Mei is now called Simo.
- On the warranty cards, her seal goes only on a card reviewed by a named, qualified person. No card has one yet.

## Not done

- The sticker pack is not submitted to WeChat and the Chinese posts are not published. Both need the owner's accounts.
- Thank-you cards and pull request comments are printed for a person to post. Nothing posts by itself.
- No page was opened on a phone, and the QR code has not been scanned from paper.

## Upgrade

```bash
npx pm-claude-skills@95.0.0 --help
```

Nothing changes for existing skills.
