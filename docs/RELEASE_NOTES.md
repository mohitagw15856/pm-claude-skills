# v98.0.0: Widgets, and what is proven

**1,882 skills across 237 bundles** (three more than v97.0.0: the widget skills).

Two batches went into this release, each with a ledger that says what happened to every idea. No model was called in building or testing any of it.

**Honest status:** nothing in the widgets track was run on a phone, so all fifteen briefs say `untested`. In the other batch, nine of twenty ideas are built, five already existed, and one was not built because its premise was wrong.

Start here: **[the widgets track](docs/widgets/README.md)** · [its ledger](docs/WIDGETS-TWENTY.md) · [what is proven](docs/PROVEN.md) · [the other ledger](docs/TWENTY.md)

## Widgets (beta)

Claude can make a Home Screen widget on iPhone, iPad and Android when asked in a chat. A widget cannot be shared, so what a library can offer is the prompt, and a way to write a better one.

- **[One limits file](docs/widgets/LIMITS.md)**, written from Anthropic's two help pages and dated. Nothing else in the track states a limit; a check fails a file that does.
- **Three skills** (`npx pm-claude-skills add pm-widgets`): `widget-brief` turns a want into seven lines and one prompt to paste, `widget-review` reads a prompt you already have, and `widget-fix` finds the one change to ask for when a widget goes wrong. They do not build the widget.
- **[Fifteen briefs](docs/widgets/README.md)**: six core ones (repository stats, next meeting, oldest pull request to review, word of the day, next fixture, morning digest) and nine more. Each has the prompt, the seven lines behind it and its known risks.
- **A check with no model in it**: `node scripts/check-widgets.mjs` refuses a brief marked tested without a device and a real screenshot file, more than one connected app, and a daily Claude count over the cap. `--lint <file>` reads any widget prompt and `--budget` works out a daily request range.
- **[When a widget goes wrong](docs/widgets/FAILURES.md)**, **[what must never show on a locked phone](docs/widgets/LOCK-SCREEN.md)** and **[feeding a widget from a scheduled task](docs/widgets/RECIPES.md)**.
- **[Held-out phrasings](docs/widgets/HELD-OUT.md)**: thirty requests written after the descriptions were fixed and scored once. The right skill came first for 53% and was in the first five for 93%. The descriptions were not changed afterwards.

To have a brief marked tested, run it and [tell us the device](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml).

## What is proven

- **[Skills counted by evidence](docs/PROVEN.md)**: of 1,882 live skills, 1,525 have a written test case and 399 a model-judged score. One has a rating from a person and none has been rated blind.
- **[Abstention](docs/ABSTAIN.md)**: asked forty things no skill should answer, the router returned a skill every time. **[Two-skill requests](docs/TWO-SKILL.md)**: both skills were in the first five for 10% of thirty requests.
- **[A sealed set](docs/SEALED-SET.md)** can now be scored without anyone who edits descriptions reading it. None has been collected yet.

## Smaller, and checked

- The README went from 683 lines to under 150. The long version is **[the tour](docs/TOUR.md)**.
- Eleven top-level entries moved ([what moved and why the rest stay](docs/ROOT-TIDY.md)). Links from outside the repository to those paths now fail.
- [Month-end checks with no model](docs/CLOSE-CHECK.md), [a usage log that stays on your machine](docs/USAGE-LOG.md), [a disclosure standard for skill listings](docs/LISTING-STANDARD.md), and a weekly check that opens an issue when a scheduled workflow keeps failing.

## Not tested

- No widget brief was run on a phone, and no failure in the failure list was seen on one.
- The two new GitHub Actions (`action/widget-lint`, `action/listing`) were not run in a workflow.
- The usage log hook was not run in a live session; the month-end checks have only seen their test papers.

## Install or update

```bash
npx pm-claude-skills@latest add
```

Full list: [CHANGELOG](CHANGELOG.md).
