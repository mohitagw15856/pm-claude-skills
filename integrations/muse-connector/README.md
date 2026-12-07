# Muse connector submission kit

Everything needed to submit this library's hosted MCP server as a connector for Meta Muse, so a Muse user can say "find the right skill for a renewal call and apply it" and get the framework inside the chat.

**Status: not submitted.** Submitting needs an account on Meta's connector platform, which only the maintainer can create. No official requirements page was found on 7 December 2026; the checklist below is built from press coverage and third-party write-ups of the submission form, and each line says how sure it is. Confirm the current list on the platform before filing.

## What is being submitted

| Field | Value |
|---|---|
| Name | PM Skills |
| Connection type | Existing MCP server, Streamable HTTP |
| Endpoint | `https://pm-skills-mcp.pm-claude-skills.workers.dev/` |
| Auth | None. The server reads a public catalogue and holds no user data |
| Documentation | https://github.com/mohitagw15856/pm-claude-skills/blob/main/mcp-remote/README.md |
| Privacy policy | https://mohitagw15856.github.io/pm-claude-skills/privacy.html |
| Terms | https://mohitagw15856.github.io/pm-claude-skills/terms.html |
| Icon, 512 by 512 | [web/assets/icon-512.png](../../web/assets/icon-512.png) |
| Source | https://github.com/mohitagw15856/pm-claude-skills (MIT) |

The same facts are in [connector.json](connector.json) for copying into a form, and `tests/checks/muse-connector.mjs` checks that the tools listed there still exist in `mcp-remote/src/`.

## Tools, by class

Agent platforms sort connector tools into read, act and never. Every tool here is read: none sends, changes or deletes anything, and all carry `readOnlyHint: true`.

| Tool | Class | What it does |
|---|---|---|
| `search_skills` | read | Ranks skills against a task described in plain words |
| `list_skills` | read | Lists skills, optionally for one bundle |
| `get_skill` | read | Returns one skill's instructions |
| `get_skill_contract` | read | Returns a skill's permission manifest and its typed inputs and outputs, where it has them |
| `get_card` | read | Returns a skill as a paste card: pocket size (under 1,500 characters) or full, with optional rules for chat, glance or driving |
| `render_health_scorecard`, `render_rice_matrix`, `render_roadmap` | read | Draw a result from numbers the user gave; nothing is stored |

Never exposed: anything that writes. The write-back relay, the playground proxy and the chat bots are separate deployments and are not part of this endpoint.

## Example prompts

1. "Use PM Skills to find the right skill for prepping a renewal call with an at-risk customer, then apply it to these notes."
2. "Search PM Skills for a PRD template and draft one for a referral programme."
3. "Which PM Skills bundle covers small-business bookkeeping? List what is in it."
4. "Get the purchase-approval-check skill from PM Skills and use it on this basket before you buy anything."
5. "I have six interview transcripts. Find a synthesis skill in PM Skills and tell me what inputs it needs first."

## Checklist

| Item | State | How sure the requirement is |
|---|---|---|
| Public HTTPS endpoint reachable from Meta's cloud | have | reported by several write-ups |
| Tool documentation URL | have | reported by several |
| Privacy policy URL | have | reported by several |
| Terms URL | have (new in this release) | reported by several |
| 512 by 512 icon | have | reported by several |
| Example prompts | have, above | reported by several |
| Test account | not needed; no auth | reported by one write-up |
| Data handling answers | drafted below | reported by one write-up |
| Business verification, work email | owner's step | reported by one write-up |
| Redeploy the Worker from current main before filing | owner's step | this repository's own note |

## Data handling answers

- **What user data does the connector receive?** The text of the tool arguments: a search query, a skill name, or numbers to draw. No account, no identifier.
- **What is stored?** Nothing per user. The catalogue is cached at the edge. Standard request logs exist at the hosting layer and are not used to identify anyone.
- **What leaves the connector?** Skill text from a public MIT-licensed repository.
- **Can a tool result instruct the agent?** Skill text is instructions by design, for the user's stated task. Skills in this library carry a line telling the agent to treat material from emails, pages and documents as data, and no skill authorises an outward action on its own.

## After approval

Add the directory link to [docs/MUSE.md](../../docs/MUSE.md), move the Connector row there from "kit ready" to "listed", and record the date in [docs/duet/proactive-agents.md](../../docs/duet/proactive-agents.md).
