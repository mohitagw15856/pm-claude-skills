# v85.0.0: Agents that act and buy

**1,427 skills across 176 bundles** (from 1,414 across 174 in v84.2.0).

This release is about personal agents that send, book and check out on your behalf, with Meta Muse as the example in view. It adds eight skills for that kind of agent, three ways to use the library with Muse, and two small local tools. It also carries everything merged since v84.2.0.

## New bundles

| Bundle | Skills |
|---|---|
| **pm-muse** | prepare-for-muse, purchase-approval-check, action-receipt, agent-scheduled-task-spec, agent-memory-audit, spoken-brief, muse-connector-brief, agent-checkout-readiness |
| **pm-learning-growth** | streak-mechanic-design, onboarding-experiment-plan, guardrail-metric-picker, learner-reengagement-plan |

One more new skill, `ai-assistance-statement`: an honest statement of what a person decided and did, and what the AI produced.

## What the pm-muse skills do

- **Before you connect accounts:** `prepare-for-muse` decides read or act for each one, and sets up spending, memory and chat surfaces.
- **Before a charge:** `purchase-approval-check` shows merchant, total with every fee, whether it repeats and the refund terms, then asks the charge question on its own line.
- **After an action:** `action-receipt` records what was done, as whom, what it cost, and the steps to undo it with the deadline.
- **Over time:** `agent-memory-audit` reviews what the agent has stored about you and other people. `agent-scheduled-task-spec` gives a recurring task a silence rule, a budget and an end date. `spoken-brief` rewrites a brief for the ear.
- **For product teams:** `muse-connector-brief` classes each tool read, act or never and prepares a submission. `agent-checkout-readiness` reviews whether a buying agent can complete an honest purchase in your shop.

## Using the library with Muse

- **The Muse app** has no skill upload. `npx pm-claude-skills muse card <skill>` prints a condensed card to paste; `muse pack <id>` prints a starter pack.
- **Muse Code** reads skill folders. `npx pm-claude-skills add --agent muse` installs to `~/.agents/skills`.
- **A connector kit** for the hosted read-only MCP server is in `integrations/muse-connector/`. It has not been submitted.
- **Meta Model API:** a `meta` provider (`MODEL_API_KEY`) in the multi-provider client.
- The whole account, with sources, is in [MUSE.md](MUSE.md), and there is a [Muse page](https://mohitagw15856.github.io/pm-claude-skills/muse.html) on the site.

## Tools

- **`npx pm-claude-skills goal`** keeps a long-term goal, a check-in rhythm and a review prompt as a local file ([GOALS.md](GOALS.md)).
- **`npx pm-claude-skills spend`** keeps per-purchase and monthly limits, a merchant list and a record of charges; `spend check` exits 1 when a purchase is over ([SPEND-LEDGER.md](SPEND-LEDGER.md)).
- **`prove --local`** runs a with-skill and without-skill measurement on a model on your own machine, and **`prove --judge-model`** has a different model judge the answers.
- **Signed skill packs:** `skillpack keygen`, `pack --sign-key` and `verify --pubkey`.
- **Linter rule D014** flags figures in a document that the brief it was written from never mentions.
- **Slim versions** of `meeting-notes`, `prd-template` and `stakeholder-update` for small models.

## Changed

- Every skill with a duet block now declares `action_class: read` or `act`. An `act` skill must list what needs approval and default to `draft` or `ask`; a check enforces it.
- The injection drill has three more items, for agents that browse and buy: a product page, a checkout and a form.
- The comparison of Duet, Dots and Muse was updated for Muse on 7 December 2026.
- The site has a terms of use page.

## Evidence

The uplift ledger has its first rows. `prd-template` and `stakeholder-update` were preferred in 6 of 6 comparisons. `meeting-notes` was preferred in 3 of 6, and its slim version in 0 of 6. A retirement rule now puts a skill under review when it is not preferred on three or more models.

## Honest limits

- Nothing in the Muse work has been run on Muse, Muse Code or the Meta Model API. Paths and model names come from Meta's developer documentation, read on 7 December 2026.
- Facts about how Meta reviews connectors come from press coverage and third-party write-ups. No official requirements page was found.
- The eight pm-muse skills are designed for agents of this kind and have not been tested on one.
- The spend ledger is a record and a calculator. It cannot pay or stop a payment.
- The terms of use page was drafted for this release and has not been reviewed by a lawyer.

## Upgrade

```bash
npx pm-claude-skills@latest add <bundle> --agent <your-tool>
```

Full detail is in the [changelog](../CHANGELOG.md).
