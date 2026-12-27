# Kits: things to do with Simo that need people

Each of these is ready to use and has not been used yet.

## The Simo Cup

A race between people and a script to find planted drafting mistakes.

- **What you need:** a room, a projector or a printout, twenty minutes.
- **On screens:** everyone opens [the game](https://mohitagw15856.github.io/pm-claude-skills/simo-cup.html) and presses Start together. Twelve invented clauses, one mistake in each. The page shows how many were found and how long it took. Scores stay on each device, so read them out.
- **On paper:** print [the set](https://mohitagw15856.github.io/pm-claude-skills/simo-puzzle-sheet.html); the answers are on the last sheet.
- **The reveal:** run `node scripts/law-check.mjs amounts` on a contract with a planted sum, on the projector. It finishes before anyone has read the first line. The point is not that people are slow; it is that a script never tires, so let it do the counting.
- **Say this at the start:** every clause is invented, and nothing here teaches the law.

No event has been held.

## A campus kit

For a law school or business school society that wants a session.

1. [The twenty-minute briefing slides](https://mohitagw15856.github.io/pm-claude-skills/simo-briefing.html)
2. [The Simo Cup](#the-simo-cup), on screens or on paper
3. ["Read it twice"](https://mohitagw15856.github.io/pm-claude-skills/read-it-twice.html), for those who want the certificate
4. [The desk card](https://mohitagw15856.github.io/pm-claude-skills/simo-desk-card.html) and [the numerals poster](../brand/simo-numerals.svg), printed
5. A sticker sheet from `docs/brand/`

A session needs one named student to run it. To mark a class set, pupils write `p01: b` on each line of a text file and `node scripts/simo-world.mjs class --answers <folder> --out marks.csv` writes a mark and one line of feedback for each.

No chapter exists and no session has been run.

## A panel about the news

When a drafting slip is in the news, a one-panel lesson can travel a long way. It can also be unkind or wrong. The rules:

1. **The lesson only.** "Add up the parts and compare them with the total." Not what happened, not who did it.
2. **Never the law.** No view on who is liable, what a court will do, or what anyone should have done in law.
3. **Never the people.** No names, no firms, no faces, no hints that identify anyone.
4. **Only what a script could have caught.** If it took judgement to see the mistake, it is not Simo's lesson.
5. **A person decides to post it.** Nothing here posts anything.

```bash
node scripts/simo-world.mjs news --lesson "Add up the parts and compare them with the total." --zh "把各部分加起来，再和总数对一遍。" --out panel.svg
```

No panel about any news story has been made.

## The seal and the pin

Artwork for a maker, in `docs/brand/chop/`.

- **The seal:** `seal.svg` is how the print should look; `seal-mirrored.svg` is what a carver cuts. Square, 25 mm for a desk seal. One character, 技 ("skill"), in a frame, to be used with vermilion paste. Colour for print: `#c8452f`.
- **The pin:** `pin.svg`. Round, 30 mm, soft enamel. Seven colours: cream `#fbf7ef`, vermilion `#c8452f`, robe `#22252c`, hair `#262a33`, skin `#fde6d2`, blossom `#f2b3bf`, glasses `#b48a4e`. The fine lines of the glasses may need thickening at this size; ask the maker for a proof.

The seal is for contributors and reviewers. By the rule in [the brand guide](../BRAND.md), her seal goes only on what was really checked, so a carved one is a gift, not a mark of approval.

Nothing has been carved or made.

## The guest book

A team that uses the checks can leave one line and a city through the "Sign Simo's guest book" issue form. An entry is added to `data/simo/guestbook.json` only at the team's own request and is removed whenever they ask. No logo is needed and no company name unless the team wants one.

No one has signed.

## A caption in your language

`data/simo/captions.json` holds a caption for each of the sixteen stickers in Japanese, Korean, Spanish and Portuguese. None has been read by a native speaker. To correct one, or to add a language, open a pull request on that file or use the "Simo sticker captions" issue form. When a native speaker has read a set, their name goes in the file's `reviewed` list and in the brand guide.
