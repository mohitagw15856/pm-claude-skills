---
aliases: ["Muse Connector Brief"]
tags: [pm-skills, skill]
skill: muse-connector-brief
description: "Plan your product's connector for a consumer agent platform, written for Meta Muse connectors: the three jobs users will ask for, every tool classed as read, act or never, the auth and data answers a review will want, example prompts, and the submission checklist. Use when asked how do we get our product inside Muse, write a brief for a Muse connector, which of our API actions should an agent be allowed to call, or prepare our MCP server for a connector review. Produces a one-page brief with a tool table, the submission pack and open questions. Distinct from mcp-server-spec, which designs the server; this decides what to expose and prepares the listing."
---

# Muse Connector Brief Skill

When a personal agent can act for its users, a product is either callable by it or invisible to it. Product managers are being asked how to get inside Muse; the useful answer is a short brief that decides what the agent may read, what it may do, and what stays off the table, before anyone writes a server. The hard decisions are the act tools: each one is something a stranger's agent can do to a customer's account on the strength of a sentence.

Platform rules change. This skill names what reviews of this kind ask for (a public HTTPS endpoint, documentation, a privacy policy and terms, an icon, example prompts, a test account, answers on data handling) and tells the reader to confirm the current list on the platform's own developer page. It does not assert Meta's requirements, fees or review times.

## Working from a brief

Given a product and its API or MCP server, even loosely described, produce the full brief. Infer and label the tool list from what the product does. Never refuse for missing context. When in doubt about a tool, class it one step more cautious.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The product, its users, and the API or MCP tools that exist today
- The three things a user would most plausibly ask an agent to do with it
- How users authenticate, and what data a call returns
- Anything that costs the user money or cannot be undone

## Output Format

### Connector brief: [product] for [platform]

**Why now:** one sentence on the user demand, with the evidence or "assumed".
**The three jobs:** each as a sentence a user would say to the agent, with the tools it needs.

### Tools: read, act or never

| Tool | What it does | Class | Reversible? | Confirmation the agent must show | Reason |
|---|---|---|---|---|---|
| [search_orders] | [lists a user's orders] | read | n/a | none | [low risk, needed for job 1] |
| [cancel_order] | [cancels an order] | act | until dispatch | order, amount, refund, "cancel this?" | [job 2; bounded] |
| [delete_account] | [removes the account] | never | no | not exposed | [irreversible; no user job needs it] |

Rules applied: read tools return the least data that does the job; act tools are few, idempotent where possible, and state their effect in the description; never means not present in the connector at all, not present and discouraged.

### Auth and data

- Auth: [OAuth with scopes per class, or API key], and which scopes map to read and to act
- Data returned: fields per tool, with personal data marked and trimmed
- What the platform will hold: what leaves your systems in a tool result
- Abuse cases: three ways an injected instruction on a page could misuse an act tool, and the control for each

### Submission pack

| Item | Status | Owner |
|---|---|---|
| Public HTTPS endpoint (MCP or API) | have / need | |
| Tool documentation URL | | |
| Privacy policy and terms URLs | | |
| Icon at the size the platform asks for | | |
| Five example prompts, one per job plus two edge cases | | |
| Test account with safe sample data | | |
| Data handling answers | | |

**Example prompts:** five, written as a user would say them.
**Launch measure:** the one number that says the connector is working, and the one that says it is causing harm.
**Open questions:** what to confirm on the platform's developer page before building (review criteria, fees, regions, rate limits).

**Assumptions and gaps:** two to four bullets (or one line saying none).

## Quality Checks

- [ ] Every tool has exactly one class and a reason tied to a named job
- [ ] Every act tool states what the agent must show the user before calling it
- [ ] At least one tool is classed never, or the brief says why none qualifies
- [ ] Platform requirements are listed as items to confirm, not as facts
- [ ] The abuse cases name a control, not a hope

## Anti-Patterns

- [ ] Do not expose the whole API because the server already has it
- [ ] Do not class a tool as read if it sends a notification, starts a trial or writes a log the user sees
- [ ] Do not rely on the agent's own approval prompt as the only control on an act tool
- [ ] Do not quote review times, fees or revenue share without a link to the platform's page

## Example Trigger Phrases

- "How do we get our product inside Muse?"
- "Write a brief for a Muse connector for our app"
- "Which of our API actions should an agent be allowed to call?"
- "Prepare our MCP server for a connector review"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: muse-connector-brief | source: skills/muse-connector-brief/SKILL.md | sha256: 0b35b14977f354ec135df0a26e3d2794da0b9adabc3ea7fcead8e6fab81d1086 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
