# Proposing our skill specification work to the Agent Skills standard

A cover note to submit upstream, with the material it points to. It is not yet submitted: that step is the maintainer's, on the standard's own repository or mailing list.

## Where to send it

Agent Skills is an open standard now governed by a foundation. Find its current contribution process on the standard's own site (agentskills.io) before sending anything, and follow the format it asks for. Do not assume the process described in older blog posts is still current.

## What we can offer

Three pieces of work in this repository address gaps a shared standard has to close. Each is implemented and tested here, so the proposal comes with running code.

| Proposal | What it is | Where |
|---|---|---|
| Skill interchange | A way to carry one skill between tools without rewriting it | [`docs/rfcs/0001-skill-interchange.md`](../rfcs/0001-skill-interchange.md) |
| Agent handoff file | A fixed note an agent writes so another session can continue | [`docs/rfcs/0002-agent-handoff-file.md`](../rfcs/0002-agent-handoff-file.md) |
| Conformance levels and a validator | Checkable levels for a skill file, with a linter | [`SKILLSPEC.md`](../../SKILLSPEC.md) and `bin/skillcheck.mjs` |

## Draft cover note

**Subject:** Proposal: conformance levels and interchange for Agent Skills, with a reference implementation

Hello,

I maintain PM Skills, an open-source library of agent skills with a published validator. In building it we wrote three things that I think belong in a shared standard and not in one project:

1. Conformance levels for a skill file, each one checkable by a tool, with a reference validator.
2. An interchange format for carrying a skill between tools.
3. A handoff file format for agents that work across sessions.

Each is specified in a short document and implemented in our repository. I would like to propose them for consideration, in whatever form your process prefers: an issue, a draft, or a discussion. I am happy to cut them down, split them, or adapt them to existing work I may have missed.

Links: [the three documents above]

Thank you,
Mohit Aggarwal

## Before sending

- [ ] Read the standard's current specification and check which of these it already covers.
- [ ] Follow its contribution guide exactly.
- [ ] Remove anything specific to this library from the proposal text.
- [ ] Keep a dated copy of what was sent and any reply, whatever the outcome.
