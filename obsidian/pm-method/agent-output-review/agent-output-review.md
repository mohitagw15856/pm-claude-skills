---
aliases: ["Agent Output Review"]
tags: [pm-skills, skill]
skill: agent-output-review
description: "Review work that another AI agent produced, the way a careful supervisor would: check it against the task, verify its claims instead of trusting its summary, and decide whether to accept, send back or escalate. Use when asked to review what the agent did, check this subagent's work, can I trust this agent's report, verify these findings, or act as the reviewer for another model's output. Produces a verdict, a claim-by-claim verification table, the gaps between what was asked and what was delivered, specific corrections to send back, and anything a person must decide."
---

# Agent Output Review Skill

An agent's report reads the same whether the work was done or only described. It arrives fluent, confident and summarised, and a second agent asked to review it tends to agree with it. Supervising well means reading the report as a set of claims, and checking the ones that matter against the files, the output or the source. This skill does that review. It is for one agent checking another, or a person checking an agent. To design how work is split in the first place, use `subagent-orchestration`.

> **Not quite this?** Use `agent-design-review` to review how an agent is set up (its tools, permissions and autonomy) before it runs. This skill checks the work an agent has already produced. Use `agent-fleet-cost-review` to judge what a company's agents cost and return.

## What This Skill Produces

- **A verdict**: accept, accept with corrections, send back, or escalate to a person
- **A verification table**: each claim, how it was checked, and the result
- **Task gaps**: what was asked for and not delivered, and what was delivered and not asked for
- **Corrections**, specific enough for the agent to act on without another question
- **Decisions for a person**: anything that is not the reviewer's to settle

## Required Inputs

Ask for these if not provided:
- **The original task**, exactly as given to the agent
- **The agent's output and its report**
- **Access to the evidence**: the files, diffs, logs, sources or data it worked with
- **The stakes**: what happens if this is accepted and wrong
- **What the agent was allowed to do**

If the evidence is not available, say that the review covered the report only, and that this is weaker than a real check.

## Framework: Claims, Not Summaries

1. **Re-read the task first, not the report.** Write down what "done" meant before looking at what came back, so the report does not redefine it.
2. **List the claims.** "Tests pass", "all files updated", "no other references found", "the figure is 42". Each is a statement that could be false.
3. **Rank by consequence.** Verify first the claims that would cause the most damage if wrong, and any claim of completeness ("all", "none", "every").
4. **Check against the evidence, independently.** Run the command, open the file, count the items, follow the citation. Do not ask the same agent whether its claim is true.
5. **Treat absence claims with suspicion.** "Nothing else needs changing" is the hardest kind to verify and the easiest to assert. Search for yourself.
6. **Compare delivery with the task.** What is missing? What was added that nobody asked for? Did it change scope, weaken a test, or work around a constraint?
7. **Look for the quiet failures.** A step skipped, an error swallowed, a placeholder left in, a check disabled so that it passes, a result described but not produced.
8. **Separate verified from unverified.** A reviewer who could not check something says so, and does not let it pass as confirmed.
9. **Send back corrections that stand alone.** What is wrong, where, what a fix must satisfy, and how it will be checked.
10. **Escalate what is not yours.** Scope changes, irreversible actions, anything touching permissions, money or other people go to a person.

## Output Format

# Review: [task]

**Verdict:** [accept / accept with corrections / send back / escalate] because [one sentence]
**Reviewed against:** [the evidence examined, or "the report only"]

## What Was Asked
[The task's own definition of done]

## Claims Checked
| # | Claim in the report | How it was checked | Result |
|---|---------------------|--------------------|--------|

## Not Verified
[Claims that could not be checked, and why]

## Task Gaps
| Asked for, not delivered | Delivered, not asked for |
|--------------------------|--------------------------|

## Corrections to Send Back
1. [what is wrong · where · what the fix must satisfy · how it will be checked]

## For a Person to Decide
[Scope, irreversible steps, permissions]

## Quality Checks

- [ ] The task was restated before the report was read
- [ ] Every high-consequence and every completeness claim was checked against evidence
- [ ] Checks were independent of the agent that made the claim
- [ ] Unverified claims are listed, not passed
- [ ] Additions and scope changes are reported as well as omissions
- [ ] Corrections can be acted on without a follow-up question

## Anti-Patterns

- [ ] Do not accept a report because it is detailed and confident
- [ ] Do not verify by asking the agent to confirm itself
- [ ] Do not let "all tests pass" stand without running them
- [ ] Do not fix the work silently in the review; send it back or say what was changed
- [ ] Do not approve an irreversible step on the agent's behalf

## Example Trigger Phrases

- "Review what the agent did."
- "Can I trust this subagent's report?"
- "Verify these findings before I act on them."
- "Act as the reviewer for this other model's output."

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/agent-output-review.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: agent-output-review | source: skills/agent-output-review/SKILL.md | sha256: 5bc37ea2de58fbea917d63345d1dda16bddc03623595d6848cfa4837f9a1faca | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
