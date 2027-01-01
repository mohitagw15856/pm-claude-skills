# Keep or cut: what was measured, and what was decided

[v100](V100.md) promises to remove things. This page records the measurements taken for v98.2.0 on 2027-01-01, what was done with each, and what is left for the maintainer to decide. The lists behind it are generated: [the census](CENSUS.md), [page views](PAGE-VIEWS.md) and [the ledger](LEDGER.md).

## Done in v98.2.0

| What | Before | After | How |
|---|---:|---:|---|
| Workflow files | 79 | 73 | Four ModelScope publishers became one workflow with four jobs; three SkillBench workflows became one with a `set` input; two China mirrors became one with two jobs. Same triggers, same steps. **Not yet run in Actions in their merged form.** |
| Action references pinned to a commit | 0 of 206 | 206 of 206 | `node scripts/pin-actions.mjs --write`. The tag stays as a comment so Dependabot still proposes updates. This repository's own actions and the Rust toolchain action are left as they are, and the script says why. |
| Scripts nothing calls | 16 | 14 | Two one-off bootstrap scripts from April 2026 were removed (`add-plugin-json.sh`, `setup-marketplace.sh`): each wrote files for eight bundles, committed and pushed. The other fourteen are listed in the census and kept: several are installers fetched by address, or tools run by hand. |
| Top-level entries | 114 | 113 | `extension-simo/` moved to `integrations/browser-simo/`. |
| Version files edited by hand at a release | 5 | 0 | `node scripts/bump-version.mjs <version>` writes all five and reads each back. |
| Homebrew formula | pointed at 91.0.0 | points at 97.0.0 | It had not been updated for six releases. 97.0.0 is the newest version on npm; see "npm" below. |

## Scheduled workflows that were failing

| Workflow | Cause | State |
|---|---|---|
| The Ledger (weekly digest) | Read `web/skills.json`, which is built at deploy and not tracked | Fixed in #626. Its last failure was an hour before that fix landed; the next weekly run is the proof. |
| Grow the library | The same cause, in `scripts/mine-gaps.mjs` | Fixed here: it reads the skill files when the built index is absent. Run locally with the index moved away. |
| Community registry check | The registry's one worked example, `mohitagw15856/podcast-guest-pitch`, has the same name as a curated skill added later, and the guard against borrowed names refused it | Fixed here by exempting the maintainer's own namespace from that guard (the namespace is still checked against the repository owner). The alternative, renaming one of the two, is still open to the maintainer. |
| Release verify | npm does not have 98.0.0 or 98.1.0 | Not a fault in the workflow. It passes when the package is published. |

## npm

The registry's newest version is 97.0.0. Releases 98.0.0 and 98.1.0 exist on GitHub and not on npm, because the publish workflow's token is dead and a local publish needs the maintainer's second factor. The lasting fix is trusted publishing, which needs no token: [OPERATIONS.md](OPERATIONS.md) has the steps. Until then each release waits on two commands run by the maintainer.

## The Python package: keep

| | Last 30 days |
|---|---:|
| `pm-skills` on PyPI | 1,940 downloads |
| `pm-claude-skills` on npm | 56,046 |
| `pm-skills-tools` on npm | 1,614 |

Download counts include mirrors and automated installs, so they are a ceiling on real use. Even so, the Python package costs three tracked files and one version line, and that line is now written by the bump script. There is no saving in removing it. **Kept.**

## The Cockpit desktop app: recommended for retirement at v100

| | |
|---|---|
| Last release | 0.3.0, on 2026-07-17 |
| Downloads of that release | 3 for the macOS image, 8 for the Windows installer, 3 for the Linux image |
| Downloads of the two releases before | 3 or 4 each |
| Last change to its source | 2026-07-17 |
| What it costs | A release workflow that builds on three operating systems, a signing key, and both Dependabot pull requests open on 2027-01-01 |

A figure of three is what link checkers and scanners produce on their own. There is no sign that anyone uses the app. **Recommendation: retire it at v100**, which means removing `cockpit/`, its release workflow and its Dependabot entries, and leaving the published downloads in place. It has not been removed here: taking out a product is the maintainer's decision, and v100 is the release this repository has said removals belong to. To overrule, change this paragraph.

## The translated READMEs: keep, at the top

The five short translations (Spanish, Japanese, Korean, Brazilian Portuguese, Traditional Chinese) are 105 to 113 lines each against 144 for the English one; the Simplified Chinese one is longer by design. Every relative link in all six resolves and every command they name exists. They are not stale, they are already short, and GitHub and readers expect them at the top level. `tests/checks/thirty-five.mjs` now fails if a link in one breaks or it names a command that does not exist.

## Repository weight: measured, not reduced

The `.git` folder is 757 MB. That is history: deleting a file today does not shrink it, and rewriting history would break every fork and every clone. The 15 heaviest media files in the tree add up to about 10 MB and each one is used by a page, so none was removed. What helps a newcomer is not to download the history at all: `git clone --depth 1`. The census fails the build if a heavy media file is added that nothing uses.

## Left for v100

- The fourteen uncalled scripts and the twenty-odd named only in prose: [census](CENSUS.md).
- The top-level docs that nothing links to: same page.
- Pages nobody opens: [page views](PAGE-VIEWS.md) needs six recorded weeks before it names any.
- Every item that was built and never proven, and every one that waits on a person: [the ledger](LEDGER.md) counts and lists them.
- The Cockpit, above.
