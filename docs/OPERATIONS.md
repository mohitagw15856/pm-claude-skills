# 🛠️ Operations — where everything lives

A single reference for every URL, dashboard, and config location for this project.
**No secrets/tokens are stored here** — the admin dashboards below are all login-gated.

## 🌐 Public URLs (live)

| What | URL |
|---|---|
| Repo | https://github.com/mohitagw15856/pm-claude-skills |
| Playground | https://mohitagw15856.github.io/pm-claude-skills/ |
| Leaderboard | https://mohitagw15856.github.io/pm-claude-skills/leaderboard.html |
| `llms.txt` | https://mohitagw15856.github.io/pm-claude-skills/llms.txt |
| npm package | https://www.npmjs.com/package/pm-claude-skills |
| PyPI package | https://pypi.org/project/pm-skills/ |
| Hosted MCP connector | https://pm-skills-mcp.pm-claude-skills.workers.dev/ |
| Smithery (hosted MCP) | https://smithery.ai/servers/mohit15856/pm-skills |
| Official MCP registry | `io.github.mohitagw15856/pm-claude-skills` (see `server.json`) |
| Sister project | https://github.com/mohitagw15856/ContentGoldMine |

## 🔐 Your dashboards (login required)

| What | Where | Notes |
|---|---|---|
| **Analytics (GoatCounter)** | https://mohitagw.goatcounter.com/ | Page views + `run/<skill>` events. Code `mohitagw`, set in `web/nav.js`. |
| **Cloudflare Worker** | https://dash.cloudflare.com → Workers → `pm-skills-mcp` | Redeploy: `cd mcp-remote && npx wrangler deploy` |
| **PyPI publishing** | https://pypi.org/manage/account/publishing/ | Trusted Publisher: project `pm-skills`, workflow `publish-python.yml`, env `pypi` |
| **GitHub Actions** | https://github.com/mohitagw15856/pm-claude-skills/actions | Eval leaderboard, npm/PyPI/MCP publish, deploy |
| **VS Code Marketplace** | https://marketplace.visualstudio.com/manage | Publisher `mohitagw15856` (for the `vscode-extension/`) |
| **Chrome Web Store** | https://chrome.google.com/webstore/devconsole | For the `extension/` (zip on Desktop) |

## ⚙️ Config — where things are set

| Setting | File |
|---|---|
| Analytics on/off + code | `web/nav.js` (`ANALYTICS_CODE`) |
| Hosted MCP worker | `mcp-remote/wrangler.toml` + `mcp-remote/src/index.js` |
| MCP registry manifest | `server.json` (version must match npm on publish) |
| Smithery config | `smithery.yaml` |
| PyPI publish | `.github/workflows/publish-python.yml` |
| MCP registry publish | `.github/workflows/publish-mcp-registry.yml` |
| Eval the library | Actions → "Update Skill Leaderboard" (`scope=all`, `seed_branch=eval-results`) |

## 📋 Still to submit (your account; see PM-Skills-Launch-Checklist on Desktop)

- Chrome Web Store · VS Code Marketplace · Anthropic plugin directory ([clau.de/plugin-directory-submission](https://clau.de/plugin-directory-submission))
- mcp.so · PulseMCP (optional) · 4 awesome-list PRs (travisvn, ComposioHQ, BehiSecc, hesreallyhim)

## 📦 Standing decisions

| Decision | Call | Revisit when |
|---|---|---|
| **Committing `exports/` to git** (2026-07-02, **reversed 2026-10-11**) | **Stop committing; build at publish.** At 1,285 skills the folder was 15,577 files and 108 MB, and #335 touched 10,719 files, so GitHub skipped the path-filtered CI checks entirely. Now `exports/` is gitignored, built by `prepack` before every npm publish (the package still ships it), built in CI before linting, built on first use from a clone by the CLI and `install.sh`, and published as one commit to the browsable [`exports` branch](https://github.com/mohitagw15856/pm-claude-skills/tree/exports) by `publish-exports-branch.yml`, so deep links keep working. | If a tool needs exports at a fixed git path on main again. |
| **Tier entry policy** (2026-07-02) | New self-contained skills enter **Stable**; **Experimental** only for external-dependency skills. Matches actual practice; authoring standard §8 updated. | If unscored-Stable skills draw quality complaints, revisit gating Stable on an eval score. |
| **Teams = folder convention, no backend** (2026-07-04) | **No accounts, no hosted DB, no server-side team features.** The workspace bridge + a shared git repo + replay links + registry packs ARE the team story. Full reasoning: [docs/TEAMS-DECISION.md](TEAMS-DECISION.md). | Two of: repeated asks the conventions can't serve · an ops-dedicated maintainer · sustainable funding for the operational tax. |
| **Evolution loop is dispatch-only** (2026-07-04) | `evolve-skills.yml` never runs on a schedule — it spends API credits (1 rewrite + 2 judge calls per skill). Winners land on `evolve-<run>` branches, never main; humans merge. | If a free/local judge becomes good enough to make runs costless. |

## API spending is off by default (October 2026)

Nothing calls the Anthropic API automatically unless the **`ALLOW_API_SPEND`** variable is `true`:

- **GitHub:** set it as a repository variable. It gates PR descriptions, the `/skill` issue bot, daily scheduled reports, the monthly AI-at-work and Chinese benchmarks, and Skill Cup scoring.
- **Cloudflare:** set it as a worker variable. It gates Claude for the site's free answers (otherwise Cloudflare Workers AI's free allowance) and the router's Claude fallback.

Manual dispatches of benchmark workflows still run when you start them. The PM-8B teacher pass refuses to use Claude without `--allow-api-spend`; its free route is `training/run-on-gpu.sh`.

## npm publishing without a token (one-time setup still to do)

`npm-publish.yml` is already written for npm trusted publishing: GitHub proves to npm that the workflow is publishing, so no token is needed and none can expire. It fails today only because the npm side has not been switched on. On npmjs.com, signed in as the package owner:

1. Open the package `pm-claude-skills`, then Settings, then Trusted publishing.
2. Choose GitHub Actions and enter: user `mohitagw15856`, repository `pm-claude-skills`, workflow filename `npm-publish.yml`, environment left empty.
3. Repeat for the package `pm-skills-tools` with the same workflow filename, `npm-publish.yml`. Since v91 both packages publish from that one workflow (the old `publish-tools.yml` is gone), so a trusted publisher set up earlier under the old file name must be changed.

To check it worked after the next release: `npm view pm-claude-skills dist.attestations` prints a provenance address when the publish came from the workflow, and the run's log says "Published with npm trusted publishing (OIDC)".

After that, publishing a GitHub release publishes to npm by itself and no two-factor code is needed at release time. Once one release has gone out this way, delete the `NPM_TOKEN` secret.

## One run per release

Publishing a release starts three workflow runs, not fourteen:

- `release.yml` calls eleven publish workflows as jobs: the offline bundle, release verify, MCP Registry, Gitee, four ModelScope targets, the Hugging Face dataset, ClawHub and the newsletter draft.
- `npm-publish.yml` publishes both npm packages. It stays separate because npm ties trusted publishing to the workflow's file name.
- `publish-python.yml` stays separate because PyPI trusted publishing does not accept a called workflow.

Each called workflow can still be started alone from the Actions tab. When one job in the release run fails, rerun only that job with `gh run rerun <run id> --failed`; do not rerun the whole run. The first release cut this way is v91.0.0, so treat it as the test of the arrangement.

## Cutting a release with its files attached

A published release here cannot take new files, so the offline bundle has to be attached while the release is still a draft. `node scripts/release-create.mjs --notes <file>` shows the plan and changes nothing; add `--yes` and it pushes the tag, creates a draft, runs the Release assets workflow against it, checks a file was attached, and only then publishes. If the bundle fails, the release stays a draft and nothing is published. The script was written after v86.0.0 and has not yet been used for a real release.

The script also refuses notes that contain relative links such as `(docs/GUIDE.md)`, because they are dead links on the release page. Add `--fix-links` and it rewrites them to full links at the tag.

For the release notes, `node scripts/build-sponsor-block.mjs --release-line` prints the "supported by" line for the current sponsors.

## The catalogue files, and growing the library

- **Three files, one build.** `web/build-skills.mjs` writes `skills-index.json` (every field except the skill body), `skills-body/<bundle>.json` (the bodies of one bundle) and `skills.json` (everything in one file). Pages and the hosted server read the first two. `skills.json` stays for tools that want the whole library at once (the update and review actions, the Obsidian plugin, older CLI versions).
- **A page that needs skills** loads `skills-data.js` and calls `PMSkillsData.index()`, then `PMSkillsData.body(skill)` for the text of one skill. `tests/checks/skills-split.mjs` fails if a page fetches `skills.json`.
- **Size limits** are in `web-budget.json`, with the reason for each under `_why`. Each skill adds about 53 KB to the site across its page, image, card, ZIP and catalogue entries.
- **What to write next:** `node scripts/gap-report.mjs --issues` lists searches that found nothing and open skill requests by votes.
- **A batch of bundles:** write one spec file per bundle and run `node scripts/bundle-from-spec.mjs <spec> [more]` (a dry run that reports problems, including names already taken), then the same with `--write`, then `npm run regen`. The field list is at the top of the script.

## Sponsors

- **Add or change a sponsor:** edit `sponsors.json`, then run `node scripts/build-sponsor-block.mjs`. It writes the README row, the price tables and the Worker's redirect list.
- **Count clicks for a sponsor:** set `"track": true` on its entry. Its README link then goes through `/go/<id>` on the hosted Worker. Counts are at `/stats/sponsors`.
- **Monthly report:** `node scripts/sponsor-report.mjs --month 2026-12 --sponsor <name> --pdf report.pdf`.
- **Record a tester report:** `node scripts/add-tested-report.mjs` (see its header), then `node scripts/build-agents-page.mjs`.
- **Which skills are run:** `node scripts/usage-summary.mjs`.

## Deleting merged branches

`node scripts/prune-merged-branches.mjs` lists branches whose pull request merged and whose tip has not moved since. It changes nothing unless run with `--apply`. Branches named in a workflow, branches with an open pull request, and `main`, `media` and `exports` are always kept.

## Keeping Actions runs down

The account was flagged once after a day with more than 200 runs. `node scripts/actions-budget.mjs` shows runs per day for the last week, the busiest workflows and the triggers, and exits 1 if any day went over the budget (120 by default; change it with `--budget`). Run it before a day with several pull requests. It is read-only and starts no runs.

Two workflows are parked because they need API spending, which is off: `skill-bot.yml` and `pr-description.yml`. Each used to start a run on every comment or new pull request and then skip. The header of each file says how to switch it back on.

## Reading the Daily Challenge numbers

The Daily Challenge sends anonymous event counts to GoatCounter, with no user identifier: `daily/done` (a challenge completed), `daily/done-returning` (completed on a streak of two days or more), `daily/review-good`, `daily/review-hard`, `daily/share-grid` and `daily/remind-on`. In the GoatCounter dashboard, filter paths by `daily/`. The share of `daily/done-returning` in `daily/done` is the closest honest measure of people coming back. It counts events, not people, so do not report it as a retention rate without saying so.

## Checks on pull requests from forks

Checks do not start on a first-time contributor's pull request until a maintainer approves them: open the pull request, and press **Approve and run** in the banner above the checks. To change the rule, go to **Settings → Actions → General → Fork pull request workflows from outside collaborators**. "Require approval for first-time contributors" is the safer setting and is worth keeping; the cost is one click per new contributor.

## Still to do by hand (from the November batches)

| What | Where | Steps |
|---|---|---|
| Publish the VS Code extension | `integrations/vscode/` | `cd integrations/vscode && npx @vscode/vsce package`, then upload the `.vsix` at https://marketplace.visualstudio.com/manage under publisher `mohitagw15856` |
| OpenSSF Scorecard badge | `.github/workflows/scorecard.yml` | Run the workflow once from the Actions tab. When it passes, the score is at https://scorecard.dev/viewer/?uri=github.com/mohitagw15856/pm-claude-skills and the badge can go in the README |
| OpenSSF Best Practices badge | https://www.bestpractices.dev | Sign in with GitHub, add the repository and answer the questionnaire. Most answers are in `SECURITY.md`, `CONTRIBUTING.md` and the release process |
| Community plugin directory entry | Issue #116 | The directory entry still points at the repository root. The replacement entries are in the issue; only the directory maintainers can change it |
| A DOI for the technical report | https://zenodo.org | Sign in with GitHub, switch this repository on, and the next release is archived with a DOI. Add it to `CITATION.cff` and `docs/papers/` |
| Learning metrics page | `scripts/learning-metrics.mjs` | In GoatCounter: Settings, Export, download the CSV. Then `node scripts/learning-metrics.mjs export.csv` and commit `web/learning-metrics.json`. The export's column names were written from memory; if the script says the file does not look like an export, send me the header line |
| Free overnight measurements | `scripts/measure-local.mjs` | `ollama serve`, then `node scripts/measure-local.mjs --model llama3.1:8b --judge-model gemma3:12b --by mohitagw15856`. It resumes where it stopped. Commit `data/uplift-ledger.json` and `web/uplift.json` |
| Monthly report | `scripts/state-of-library.mjs` | Run on the first of each month and commit `docs/reports/YYYY-MM.md` |
| Contributors page | `scripts/contributors-record.mjs --refresh` | Run after merging a pull request from a fork, and commit the result |

