# Root tidy: what is at the top of the repository, and why

The top level had 125 tracked entries. A first tidy moved 11 of them, leaving 114. That is far from the "about 25" first hoped for, and this page says why: most of what is left is held in place by something outside this repository.

## Moved in the first tidy

| Was | Now |
|---|---|
| `BRAIN.md`, `BRAIN_QUICKSTART.md`, `CHEATSHEET.md`, `CONTEXT.example.md`, `SKILL_REQUEST.md`, `TIERS.md`, `WORKFLOWS.md` | `docs/` |
| `box/` | `integrations/box/` |
| `cookbooks/` | `docs/cookbooks/notebooks/` |
| `standalone/` | `examples/standalone/` |
| `growth/` | `docs/growth/` |

Every relative link to and from these was rewritten by script, and a before-and-after scan found no link that the move broke. Links from outside the repository to the old paths will now fail; GitHub does not redirect a moved file.

## Moved since

| When | Was | Now | Why |
|---|---|---|---|
| v98.2.0 | `extension-simo/` | `integrations/browser-simo/` | It sits with the other Simo surfaces (the Word add-in and the mini program), and only its generator and one test named the path. The top level is now 113. |

## Why the rest stays, for now

| Reason | Entries | Examples |
|---|---:|---|
| **A tool looks for it at the top.** GitHub, npm, Docker, Homebrew, registries and editors read these from the root and nowhere else. | 36 | `README.md` and its six translations, `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CITATION.cff`, `CHANGELOG.md`, `package.json`, `Dockerfile`, `Formula`, `action.yml`, `server.json`, `smithery.yaml`, `glama.json`, `giscus.json`, `crowdin.yml`, `.github`, `.claude-plugin`, `.cursor-plugin`, the other dotfiles, `AGENTS.md`, `CLAUDE.md` |
| **It ships in the npm package at that path.** Installed copies of the CLI and the MCP server read these by path; moving one breaks every install made before the move. | 21 | `bin`, `mcp`, `skills`, `agents`, `commands`, `output-styles`, `templates`, `connectors`, `announcements`, `pipelines`, `missions`, `cards`, `schemas`, `org`, `web`, `skills-i18n`, `data`, `icon.svg`, `skill-tiers.json`, `skill-sources.json`, `workflows.json` |
| **Installed copies or other sites fetch it by address.** The registry, the plugin marketplace, exports and published schemas are read from `main` by URL. | 12 | `plugins`, `exports`, `community`, `packs`, `spec`, `skillspec`, `conformance`, `sponsors.json`, `SKILLS.md`, `SKILLSPEC.md`, `COMMUNITY-SKILLS.md`, `SPONSORS.md` |
| **A workflow names the path.** These can move, but the workflow's path filter must move in the same change, and workflow triggers are left alone outside a planned change. | 19 | `cockpit`, `credentials`, `design-system`, `firm-sessions`, `newsletters`, `proposals`, `seasons`, `site`, `skill-releases`, `skill-dupes-allow.json`, `web-budget.json`, `DISAMBIGUATION.md`, `EVOLUTION.md`, `SKILL-CUP.md`, `dataset`, `training`, `skillbench`, `python`, `tools-pkg` |
| **It is part of the offline bundle's layout.** The bundle copies these to its own top level, and their links are written for that. | 3 | `PACKS.md`, `JOURNEYS.md`, `OFFLINE-README.md` |
| **Nothing holds it; it was not reached this time.** | 22 | `action`, `assets`, `config`, `docs`, `evals`, `examples`, `extension`, `vscode-extension`, `hooks`, `i18n`, `integrations`, `journeys`, `mcp-remote`, `newsletter`, `overlays`, `print`, `scripts`, `starters`, `tests`, `QUICKSTART.md`, `ROADMAP.md`, `SKILL-AUTHORING-STANDARD.md` |

The counts are a reading of the tree on 2026-12-28, not a generated figure. Several of the last row belong at the top in any layout (`docs`, `scripts`, `tests`, `evals`, `integrations`).

## What a real tidy needs

1. **A second tidy at [v100](V100.md)** for the workflow-held row: move each folder and its path filter in one change, and run the workflow once by hand to see it still fires.
2. **A layout decision for the package.** Getting much below 80 means moving what ships in npm, which needs a major version of the CLI that reads both the old and the new paths for a while.
3. **One home for extensions** (`extension`, `vscode-extension`; `extension-simo` moved in v98.2.0) and one for newsletters (`newsletter`, `newsletters`), which are two folders by accident.

Until then, [REPO-MAP.md](REPO-MAP.md) is the guide to what you can ignore.
