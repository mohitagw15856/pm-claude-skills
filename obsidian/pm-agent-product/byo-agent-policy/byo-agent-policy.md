---
aliases: ["Byo Agent Policy"]
tags: [pm-skills, skill]
skill: byo-agent-policy
description: "Write a workplace policy for employees who connect a personal AI agent to work accounts: which agents and plans are allowed, what work data they may read, what they may never do, how access is approved and removed, and what happens on leaving. Use when asked to write a bring-your-own-agent policy, can staff use personal AI agents at work, set rules for personal assistants on work email, or respond to shadow AI agents. Produces the policy, the allowed-use table, the approval and removal steps, the staff one-pager and the questions for legal and security. Distinct from agent-access-policy-writer, which is for agents visiting your product."
---

# Byo Agent Policy Skill

Staff are already connecting personal agents to work inboxes and calendars, because it takes two clicks and saves them an hour a day. A ban is ignored; silence means client data sits in accounts the company cannot see or switch off. A short policy that says yes to a few things, clearly, gets followed.

> **Not quite this?** Use `agent-access-policy-writer` for the public policy that tells visiting agents what they may do on your product.

This is a drafting aid, not legal advice; employment, privacy and sector rules differ by country, so have the policy reviewed before it is issued. It is written for any agent product and asserts nothing about how a particular one works; where a product's own setting matters, it tells the reader where to look.

## Working from a brief

Given the company and what staff are doing, produce the full policy and the one-pager. Take the more cautious option where the company has not decided, and list each such choice for a named person to confirm.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The company, sector and countries it operates in
- What staff are doing with personal agents now, if known
- Which work systems an agent could be connected to
- Kinds of data held: client, personal, regulated, confidential
- Who approves tools today, and whether a company-provided agent exists

## Output Format

### Policy in one paragraph

What is allowed, what is not, and who to ask.

### Allowed use

| Use | Personal agent on a personal plan | Agent on a company-managed plan |
|---|---|---|
| Read your own work calendar | allowed after approval | allowed |
| Read work email | not allowed | allowed after approval |
| Send email or messages as you | not allowed | draft only; you send |
| Join or record meetings | not allowed | announced, with consent of those present |
| Client, personal or regulated data | not allowed | only where the data owner has approved the tool |
| Buy or sign for the company | not allowed | not allowed |

### Conditions

The agent's plan does not train on the data; access is read-only unless approved; the employee stays responsible for everything sent in their name; anything an agent drafted for a client is read before it goes.

### Approval and removal

How to request a connection; who approves; where approved connections are recorded; how IT removes access; a review every [six] months.

### On leaving or changing role

Connections removed on the last day at the latest; the employee confirms deletion of work data held by the agent; scheduled tasks touching work accounts are stopped.

### If something goes wrong

Who to tell, within how long, and that reporting early is not punished.

### Staff one-pager

Ten lines an employee will read: what you may do, what you may not, how to ask.

### Questions for legal and security

The decisions this draft could not make.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] The policy says yes to something, not only no
- [ ] Sending as the employee is draft-only at most
- [ ] Client and regulated data have their own row
- [ ] Removal on leaving is covered
- [ ] Choices made for the company are listed for confirmation
- [ ] A legal review is called for before issue

## Anti-Patterns

- [ ] Do not ban all agents and assume compliance
- [ ] Do not allow personal plans to hold client data
- [ ] Do not let an agent send in an employee's name
- [ ] Do not forget meeting recording and consent
- [ ] Do not state what the law requires

## Example Trigger Phrases

- "Write a bring-your-own-agent policy"
- "Can staff connect personal AI agents to work email?"
- "Rules for personal assistants on work accounts"
- "How should we respond to shadow AI agents?"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: byo-agent-policy | source: skills/byo-agent-policy/SKILL.md | sha256: a214edd13c06ef3cf2a936202c544c0dfa9662c647755c1cb20f77d998df1da7 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
