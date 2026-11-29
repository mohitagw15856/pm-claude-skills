# v84.2.0: Learning, teams and evidence

**1,414 skills across 174 bundles** (from 1,390 across 171 in v84.1.0).

This release adds twenty-four skills, a way to set up a whole team, more ways to install, and public records of what has and has not been measured. The npm package is also much smaller.

## New bundles

| Bundle | Skills |
|---|---|
| **pm-learning-product** | learning-outcome-spec, placement-test-design, lesson-difficulty-calibration, spaced-review-schedule-spec, ethical-notification-strategy |
| **pm-video** | youtube-title-and-description, podcast-show-notes, sponsor-read-script, video-release-plan, with six existing video skills |
| **pm-team-setup** | team-context-interview, team-ai-rollout-plan, template-to-skill |

## More new skills

- **For learners:** flashcard-deck-builder (with an export script for Anki), past-paper-marker, essay-feedback-coach, speaking-practice-coach.
- **For working with agents:** long-running-task-plan, agent-output-review, voice-note-to-document.
- **For product and business:** analytics-event-taxonomy, kpi-tree-builder, customer-kickoff-plan, fundraising-memo.
- **For people organising their own evidence:** global-talent-evidence-map. General information, not immigration advice.

## Tools

- **`npx pm-claude-skills team init`** writes a team skill list, a shared context file and an onboarding checklist. **`team check`** reports whether they are still in order.
- **Document linter:** new types for OKRs, meeting notes, roadmaps and team context files, and a `--format github` output that annotates the line in a pull request. The linter is also an MCP tool, `lint_document`.
- **Write-back relay:** Jira and Confluence destinations. The Atlassian site comes from configuration only.
- **`scripts/evidence-pack.mjs`** writes a dated snapshot of the project's public figures, each with the address where it can be checked.
- **`scripts/uplift-ledger.mjs`** collects receipts from `pm-claude-skills prove`, pinned to the exact text of the skill they measured.

## More ways to install

A Claude Desktop bundle (`downloads/pm-skills.mcpb` on the site), a VS Code extension in `integrations/vscode/`, a Homebrew formula in `Formula/` and a Windows PowerShell installer (`scripts/install.ps1`).

## On the site

- [Uplift ledger](https://mohitagw15856.github.io/pm-claude-skills/uplift.html) and [experiment log](https://mohitagw15856.github.io/pm-claude-skills/experiments.html).
- [Demo videos](https://mohitagw15856.github.io/pm-claude-skills/demos.html), also shown on the page of each skill that has one.
- A "last scored" line on skill pages that have evaluation results.

## Translations

Ten skills in Korean in `skills-i18n/ko/`, including the four Korea-specific ones. Machine translated and awaiting native review.

## Changed

- **The npm package no longer ships pre-built rule files for every tool.** The CLI builds the files for the one tool you install for, on first use.
- A guard now fails a pull request that would move an existing skill's home bundle, so published paths stay stable.

## Honest limits

- The uplift ledger and the experiment log are empty. No with-and-without measurement has been submitted and no A/B test has been decided.
- The technical report in `docs/papers/` is an unreviewed draft. Its judge was the same model that wrote most of the outputs.
- The VS Code extension and the Homebrew formula are in the repository but not published to a store or a tap.
- The learning-product skills were written without access to any learning product's data.

## Upgrade

```bash
npx pm-claude-skills@latest add <bundle> --agent <your-tool>
```

Full detail is in the [changelog](../CHANGELOG.md).
