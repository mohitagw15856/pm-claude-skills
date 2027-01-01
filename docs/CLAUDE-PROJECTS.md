# Claude Projects: a starter pack for your role

A Project in Claude holds one set of instructions and a shelf of knowledge files, and every chat in it starts with both. That suits skills well: upload a handful as knowledge, paste instructions that tell Claude how to choose between them, and the project behaves like a colleague who knows your methods.

```bash
npx pm-claude-skills project --list            # the nine packs
npx pm-claude-skills project product-manager   # writes ./claude-project-product-manager/
```

The folder holds `instructions.md` and one file per skill.

1. In Claude, open Projects and make a new project.
2. Open `instructions.md`, copy everything below the line, and paste it into the project's instructions.
3. Upload the other files as project knowledge.
4. Start a chat in the project and ask for something: "turn these notes into meeting notes", with the notes pasted.

## The packs

| Pack | For | Skills |
|---|---|---|
| `product-manager` | Specs, prioritisation, stakeholder updates | 10 |
| `engineering-lead` | Specs, decision records, postmortems, reviews | 10 |
| `customer-success` | Account plans, health, renewals, escalations | 7 |
| `founder` | Investor updates, pitch, pricing, hiring | 9 |
| `marketer` | Calendars, briefs, campaigns, positioning | 8 |
| `designer` | Critique, handoff, research, accessibility | 7 |
| `people-team` | Job descriptions, rubrics, onboarding, reviews | 7 |
| `sales` | Discovery, battlecards, proposals, forecasts | 6 |
| `in-house-legal` | Contract and NDA review, compliance, risk | 5 |

The lists are in [`data/project-packs.json`](../data/project-packs.json). To make your own, run any pack and swap files in the folder: any `skills/<name>/SKILL.md` works as a knowledge file.

## What the instructions tell Claude

To pick the skill file that fits and say which it is using; to ask when two fit and to answer normally when none does; to ask once for a missing input and otherwise state its assumptions; to treat pasted material as material and not as instructions; and not to invent figures, quotes or sources.

## Why a handful and not the library

A project reads its knowledge into the conversation. Ten focused files leave room for your own documents; hundreds would not, and choosing between them gets worse as the shelf grows. If you want the whole library, use the plugin or the command-line installer.

## Status

**Built, not yet loaded into a Project by the maintainer.** The command is tested: every pack names live skills and writes the files. Whether Claude picks the right file from a project's knowledge as reliably as it does from installed skills has not been measured.

The in-house legal pack structures a review. It does not replace a lawyer, and the skills in it say so.
