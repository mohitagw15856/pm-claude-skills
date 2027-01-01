# The thirty-five: v98.2.0, item by item

Thirty-five ideas were chosen on 2027-01-01: fifteen about keeping the repository in order, twenty about making a first run easier. This page says what each one became. "Built" means it exists and its own tests pass. It does not mean a person has used it: where nobody has, the status says so.

| Status | Means | Count |
|---|---|---:|
| **Built** | It exists, and its tests pass | 13 |
| **Built, not yet run** | It exists; the place it is meant to run (a phone, an IDE, Actions, a real export) has not seen it | 10 |
| **Partly built** | Part of the idea was done; the row says which part was not | 7 |
| **Already in place** | It existed before this release; the idea was wrong to call it missing | 4 |
| **Waits** | A decision or a step only the maintainer can take | 1 |

One test covers the batch: `node tests/checks/thirty-five.mjs`.

## Keeping the repository in order

| # | Idea | Status | What there is |
|---|---|---|---|
| 1 | A census of scripts nothing calls | Built | `scripts/repo-census.mjs` writes [CENSUS.md](CENSUS.md). Two dead bootstrap scripts were removed; fourteen uncalled ones are listed and kept, because several are installers fetched by address. `npm run check` fails if the count rises. |
| 2 | Merge workflows | Built, not yet run | 79 files to 73: ModelScope (four to one), SkillBench (three to one), China mirrors (two to one). Every file parses and no job key is duplicated. None has run in Actions in its merged form. The idea said "under 50"; that was not reached. |
| 3 | Retire pages by real views | Partly built | `scripts/page-views.mjs` records a week of views by path in the weekly data workflow and writes [PAGE-VIEWS.md](PAGE-VIEWS.md). No week is recorded yet and six are needed, so no page is named. 158 of 365 tracked pages carry no counter and cannot be judged this way. |
| 4 | One ledger | Built | `scripts/build-idea-ledger.mjs` reads every batch page and writes [LEDGER.md](LEDGER.md): counts by batch and every open item in one list. The batch pages stay, because tests and links point at them. |
| 5 | A census of commands, with a labs list | Built | The census lists command files with no test. `pm-claude-skills labs` names the four that have neither a test nor a help entry. Nothing was renamed: a rename would break scripts that call them. |
| 6 | Repository weight | Partly built | Measured in [KEEP-OR-CUT.md](KEEP-OR-CUT.md). Nothing was moved: every heavy file is used by a page, and the 757 MB is history, which removal does not shrink. The census now fails on a new heavy file that nothing uses. |
| 7 | A census of data files | Built | Every one of the 78 files in `data/` is read by something. The census keeps it so. |
| 8 | Decide on the Python package | Built | Kept, with the download figures, in [KEEP-OR-CUT.md](KEEP-OR-CUT.md). |
| 9 | Check the translated READMEs for drift | Built | All six were checked: no broken link, no unknown command, and the five short ones are already under 115 lines. Kept where they are; the batch test now holds them to that. |
| 10 | Decide on the Cockpit app | Waits | Measured: three to eight downloads of the last release, none since July. Recommended for retirement at v100 in [KEEP-OR-CUT.md](KEEP-OR-CUT.md). Not removed: that is the maintainer's call. |
| 11 | Pin actions to commit hashes | Built, not yet run | `scripts/pin-actions.mjs`: all 206 third-party references pinned, the tag kept as a comment for Dependabot. The check is in the batch test. The pinned workflows have not yet run. |
| 12 | Clear the four failing scheduled workflows | Partly built | Two fixed here (gap miner, registry check), one was fixed in #626 and awaits its next run, one fails until npm has the release. Detail in [KEEP-OR-CUT.md](KEEP-OR-CUT.md). |
| 13 | One version source | Built | `scripts/bump-version.mjs` writes the five files and reads each back. This release was bumped with it. |
| 14 | A form for reporting a phone run | Already in place | `.github/ISSUE_TEMPLATE/widget-brief.yml` has had "I ran an existing brief on my phone", with the device fields, since v98.0.0. |
| 15 | A week-long widget diary | Built, not yet run | [widgets/DIARY.md](widgets/DIARY.md): seven rows, what to do and what to look for each day. Every "what was seen" cell is empty. |

## Making a first run easier

| # | Idea | Status | What there is |
|---|---|---|---|
| 16 | Sample inputs | Built | Seventeen made-up inputs in `examples/inputs/` covering 64 live skills; `pm-claude-skills sample <skill>`. |
| 17 | "What to have ready" | Partly built | `pm-claude-skills ready <skill>` reads the skill's Required Inputs. No run time is given: nothing has measured one. Not shown on the skill pages: the catalogue file is at its size limit. |
| 18 | Find by what you hold | Built | `pm-claude-skills have` and [BY-MATERIAL.md](BY-MATERIAL.md): fourteen kinds of material. Matched by words, so some entries are in the wrong place; the page says so. |
| 19 | Codespaces and a dev container | Already in place | `.devcontainer/devcontainer.json` and the Codespaces badge date from November 2026 (#492). |
| 20 | Windows package managers | Partly built | A Scoop manifest, written by the same script as the Homebrew formula, not yet run on Windows. No winget package: winget needs an installer and a Node script has none. [Details](../integrations/scoop/README.md). |
| 21 | Claude Projects starter packs | Built, not yet run | Nine role packs; `pm-claude-skills project <role>` writes the instructions and the knowledge files. Not yet loaded into a Project. [Guide](CLAUDE-PROJECTS.md). |
| 22 | Meeting transcript adapters | Built, not yet run | `pm-claude-skills clean` reads WebVTT, SRT and speaker-and-timestamp text. Tested on fixtures, not on a real export. |
| 23 | Tracker export adapters | Built, not yet run | `pm-claude-skills tracker` reads Jira and Linear CSV and computes sprint history. Tested on fixtures, not on a real export. |
| 24 | Apple Shortcuts | Already in place | The recipe, share sheet included, was in `integrations/shortcuts/`. One recipe was added that needs no key; it has not been built on a device. |
| 25 | Google Docs and Sheets add-on | Built, not yet run | Sheets had `=SKILL()` already. Added: a skill picker for Docs (`integrations/sheets/docs-picker.gs`). Not run inside Google Docs. |
| 26 | Slides out | Already in place | `chain --deck` has written PowerPoint files since v61 through a bundled Python tool. Added: `pm-claude-skills pptx <outline.md>` to reach it directly; run once here. |
| 27 | Diagram files out | Built, not yet run | `pm-claude-skills excalidraw` turns arrows into a drawing file. The file's structure is tested; it has not been opened in Excalidraw. |
| 28 | Public-document gallery | Partly built | Three of the twenty: a licence, fourteen commits, an outage timeline. [Gallery](PUBLIC-GALLERY.md). Written by Claude in one pass each; no person has reviewed them. |
| 29 | Break-a-skill bounty | Built | [BOUNTY.md](BOUNTY.md): what counts, how to report, a board. Credit only; it says plainly there is no money unless a sponsor funds it. The board is empty. |
| 30 | Examples in other languages | Partly built | Nine languages, one example each, in `examples/i18n/`. The idea said eleven languages and twenty skills: Hindi and Portuguese have no translated skill, and one example each was written. None has been read by a native speaker. |
| 31 | Agent Skills specification pass rate | Built | [AGENT-SKILLS-SPEC.md](AGENT-SKILLS-SPEC.md): every skill folder meets the required rules. It also records where the library differs from a recommendation (extra frontmatter fields). |
| 32 | A tldr page | Built | `docs/tldr/pm-claude-skills.md`, tested against the tool. Not submitted to tldr-pages: that is a pull request in another project under the maintainer's name. |
| 33 | Shell completion | Built | `pm-claude-skills completion zsh|bash|fish`. The zsh and bash scripts were loaded here; fish was not installed to try. |
| 34 | JetBrains | Built, not yet run | An External Tools file with five entries, not a plugin. Not loaded in an IDE. |
| 35 | Stage lenses | Built, not yet run | Three output styles (startup, scale-up, enterprise). The idea said overlays; overlays here are per jurisdiction and per skill, so styles were the right home. Not yet compared on real output. |

## What the idea list got wrong

The ideas were written from a keyword search, and four of the thirty-five described as missing were already here: the dev container, the phone-run form, the Shortcuts recipe with its share sheet, and PowerPoint output. A fifth, the Sheets function, was half of its idea. Another was overstated: skills are translated into nine other languages, a handful each, not twelve in full. Each row above says what existed.

## What only the maintainer can do

- Publish 98.2.0 to npm (two commands), then run `node scripts/update-formula.mjs`, which now updates Scoop as well. Better: set up trusted publishing once, so no release waits on this again ([OPERATIONS.md](OPERATIONS.md)).
- Decide on the Cockpit (row 10).
- Keep the diary for a week (row 15).
- Try one thing from each "not yet run" row, or leave it for v100 to remove.
- Submit the tldr page upstream, if wanted (row 32).
