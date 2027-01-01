# v98.2.0: First run, and a tidier house

**1,882 skills across 237 bundles** (the same as v98.1.0: no skill was added, changed or removed).

Two halves. The first is for the five minutes before a skill is any use: finding the one that fits the file in your hand, knowing what it will ask for, and getting a real export into a shape it can read. The second is housekeeping ahead of [v100](docs/V100.md), which has promised to remove things and needs to know what is there.

Thirty-five items went into one pull request. **Honest status:** thirteen are built and tested; ten are built and have not yet run where they are meant to run; seven are only part of the idea; four turned out to be here already; one waits on a decision. Every row: **[the ledger](docs/THIRTY-FIVE.md)**.

## Start from what you hold

```bash
npx pm-claude-skills have transcript        # the skills that ask for one
npx pm-claude-skills ready meeting-notes    # what that skill needs before you run it
npx pm-claude-skills sample meeting-notes   # a made-up input to try it on
npx pm-claude-skills clean call.vtt         # a Zoom, Teams or Meet transcript, tidied
npx pm-claude-skills tracker export.csv     # a Jira or Linear export, as sprint history
```

None of these calls a model or the network. There are ten new commands in all; the others are `excalidraw` (arrows into a drawing file), `pptx` (an outline into slides), `project` (a Claude Project starter pack for nine roles), `completion` (zsh, bash, fish) and `labs`. Guide: **[try it](docs/TRY-IT.md)** · [skills by material](docs/BY-MATERIAL.md) · [Claude Projects](docs/CLAUDE-PROJECTS.md).

## Examples you can check

- **[Three skills run on public documents](docs/PUBLIC-GALLERY.md)**: a licence, fourteen real commits and a published outage timeline, each with its source linked so the output can be held against it.
- **One example in each of nine more languages**, in [`examples/i18n/`](examples/i18n/README.md).
- **[The public Agent Skills specification, measured](docs/AGENT-SKILLS-SPEC.md)**: every skill folder meets its required rules, and the page records where the library differs from a recommendation.
- **[Break a skill](docs/BOUNTY.md)**: what counts as a wrong answer and how to report one. The reward is credit; no money is promised.

## A tidier house

- **Every third-party action is pinned to a commit**: 206 references. The tag stays as a comment so Dependabot still proposes updates.
- **79 workflows became 73**: the ModelScope publishers, the SkillBench runs and the China mirrors were each merged into one file.
- **[A census](docs/CENSUS.md)** of scripts nothing calls, data nothing reads and docs nothing links to, with a check that fails when any count rises.
- **[One ledger](docs/LEDGER.md)** across every batch page: what is done, what was built and never proven, what waits on a person.
- **[What is kept and what is cut](docs/KEEP-OR-CUT.md)**: the Python package stays; the Cockpit desktop app, with three to eight downloads of its last release, is recommended for retirement at v100.
- **One command bumps the version** in all five files.
- Two of the four failing scheduled workflows are fixed; one was fixed last release and one fails only until npm has this version.

Also new: three company-stage lenses as output styles, a Scoop manifest for Windows, JetBrains External Tools, a Google Docs skill picker, a keyless Apple Shortcuts recipe, a tldr page and a week-long widget diary.

## Not tested

- The merged and pinned workflows have not run in Actions.
- The transcript and tracker adapters pass fixtures written for this repository. Neither has read a file exported from a real workspace.
- The drawing file has not been opened in Excalidraw. The Scoop manifest, the JetBrains file, the Docs picker, the Shortcuts recipe and the Project packs have not been run where they are meant to run. The fish completion was not loaded.
- The gallery and the language examples were written by Claude in one pass each. No person has reviewed them, and no native speaker has read the translations.
- No week of page views is recorded yet, so no page has been named for retirement.

## Upgrade

```bash
npx pm-claude-skills@latest add
```

The Python package is `pm-skills` 0.75.0.
