# Listing drafts for Muse skill directories

Copy for submitting this library to places that list skills and connectors for Meta Muse. **Nothing here has been submitted.** Submissions to third-party sites are the maintainer's step, and each site should be read before filing: several of the directories that appeared after the Muse launch are run by vendors.

## Where it could go

| Place | What it takes | Note |
|---|---|---|
| Meta's connector directory | A reviewed connector | Kit in [integrations/muse-connector](../../integrations/muse-connector/) |
| Community lists of Muse skills | A link, a description and a category | Check who runs the list and whether listing is free |
| Agent Skills directories that already list this library | An added line saying Muse Code reads the same `SKILL.md` folders | Edit the existing entry; do not file a second one |

## Short description (under 160 characters)

Open library of professional skills. Paste a card into Muse, install for Muse Code, or add the read-only connector. MIT licence.

## Long description

PM Skills is an open-source library of professional skills in the Agent Skills format: PRDs, stakeholder updates, renewals, contract reviews, and a set written for agents that act on your behalf (a purchase approval gate, an action receipt, a memory audit, a scheduled task spec).

Three ways to use it with Meta's agents. In the Muse app, which has no skill upload, `npx pm-claude-skills muse card <skill>` prints a condensed card to paste into a chat. In Muse Code, `npx pm-claude-skills add --agent muse` installs the folders it reads. As a connector, the hosted MCP server exposes search and read tools only.

Stated plainly: these routes are built from Meta's developer documentation and have not been run on Muse by the maintainer. Reports from people who have are linked from the repository.

## Category and tags

Productivity or Work. Tags: product management, writing, approvals, agent safety, open source.

## Links to give

- Repository: https://github.com/mohitagw15856/pm-claude-skills
- Muse page: https://mohitagw15856.github.io/pm-claude-skills/muse.html
- How it works with Muse: https://github.com/mohitagw15856/pm-claude-skills/blob/main/docs/MUSE.md
