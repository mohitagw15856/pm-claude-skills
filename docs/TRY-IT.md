# Try it: from the file in your hand to a first run

Ten commands, added in v98.2.0, for the five minutes before a skill is any use: finding the one that fits what you have, knowing what it will ask for, having something to try it on, and getting a real export into a shape it can read. None of them calls a model or the network.

```bash
npx pm-claude-skills have                     # what are you holding? a transcript, a CSV, a contract...
npx pm-claude-skills have transcript          # the skills that ask for one
npx pm-claude-skills ready meeting-notes      # what that skill needs before you run it
npx pm-claude-skills sample meeting-notes     # a made-up input to try it on
```

## Start from the material

`have` lists fourteen kinds of material and how many skills ask for each; `have <material>` lists the skills. The index is [by material](BY-MATERIAL.md). It is built by matching words in each skill's "Required Inputs" section, with no model, so it is the same every time and sometimes wrong.

## What a skill needs

`ready <skill>` prints that skill's required inputs, split into what it needs and what helps if you have it. It reads the skill file, so it cannot drift from it. It does not say how long a run takes: nothing has measured that, so no figure is given.

## Something to try it on

`sample <skill>` prints a made-up input: a customer interview, rough meeting notes, a sprint export, a churn table, a one-sided contract, an incident timeline and eleven more, in [`examples/inputs/`](../examples/inputs/). Seventeen inputs cover 64 of the live skills. Every name, company and figure in them is invented. `sample --list` shows them all.

## Adapters: what tools export

| Command | Reads | Gives you |
|---|---|---|
| `clean <file>` | A transcript as WebVTT (Zoom, Teams, Google Meet), SRT, or a text export with speaker names and timestamps (the shape Otter, Fireflies and Granola write) | One turn per stretch of speech, fillers removed, who spoke and for what share of the words |
| `tracker <file.csv>` | A Jira or Linear CSV export | A sprint-by-sprint table of committed and completed points, carry-over and dropped work, with the average, the spread and how each figure was worked out |
| `excalidraw <file>` | Arrows in text: `A[Sign up] --> B[Welcome email]`, the part of Mermaid that skills already write | A `.excalidraw` file to open and drag about |
| `pptx <outline.md>` | A markdown outline: `#` title, `##` a slide, `-` its points | A PowerPoint file. Needs `python3`; nothing to install |

```bash
npx pm-claude-skills clean call.vtt --out call.md
npx pm-claude-skills tracker jira-export.csv --out sprints.md
```

**What has and has not been checked.** Each adapter passes tests on files written for this repository (`tests/fixtures/adapters/`, run by `node bin/kit.mjs --selftest`). None has been run on a file exported from a real workspace. The likely surprises: a Jira site that names its estimate column differently, a transcript tool that changes its text layout, and an Excalidraw release that wants a field this writer does not set. The drawing has not been opened in Excalidraw by the maintainer. If an export of yours does not read, an issue with the header row (no data) is enough to fix it.

The tracker figures describe each issue as it is today. An issue finished after its sprint closed still counts as completed in that sprint, and "committed" includes work added mid-sprint. The output says so every time.

## In Claude itself, and on Windows

- `project <role>` writes a folder for a Claude Project: see [Claude Projects](CLAUDE-PROJECTS.md).
- `completion zsh|bash|fish` prints tab-completion for commands and skill names. It needs the command on your PATH (Homebrew, Scoop or `npm install -g`); it cannot complete `npx pm-claude-skills`.
- Windows: a [Scoop manifest](../integrations/scoop/README.md). There is no winget package, and that page says why.
- In a browser with nothing installed: the repository has a dev container, so "Open in Codespaces" on the repository page gives a terminal with Node and Python ready. That has been there since November 2026.
- `labs` lists the commands that run but have no automated test yet.

## See also

- [The public-document gallery](PUBLIC-GALLERY.md): skills run on documents you can open yourself.
- [Example outputs in nine other languages](../examples/i18n/README.md), none yet read by a native speaker.
- Three company-stage lenses in [`output-styles/`](../output-styles/README.md): startup, scale-up, enterprise.
- Editors and documents: [JetBrains External Tools](../integrations/jetbrains/README.md), a [Google Docs skill picker](../integrations/sheets/README.md), an [Apple Shortcuts recipe](../integrations/shortcuts/README.md), and a [tldr page](tldr/README.md).
