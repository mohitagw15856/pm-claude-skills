---
aliases: ["AI Assistance Statement"]
tags: [pm-skills, skill]
skill: ai-assistance-statement
description: "Write an honest statement of how AI was used in a piece of work, for a job application, a visa or grant application, a publication, a client deliverable or a portfolio. Use when asked to write an AI disclosure for my work, how do I say I used AI on this, state my own contribution, add an AI assistance note, or was it me or the AI. Produces a short statement that separates what the person decided and did from what the AI produced, sized to the reader's rules, with the evidence that backs each claim and the wording to avoid."
---

# AI Assistance Statement Skill

More and more work is made with an AI assistant, and more and more readers ask how much. Hiring managers, visa assessors, editors and clients are not asking whether a tool was used. They are asking what the person contributed and whether they will stand behind the result. People tend to answer badly in one of two ways: they hide the assistance, which fails the moment anyone looks at the history, or they apologise for it and undersell real judgement. This skill writes the plain version: what you decided, what the tool produced, how you checked it, and what you are accountable for. For an organisation's policy on disclosure, use `ai-disclosure-policy`.

> **Not quite this?** Use `ai-disclosure-policy` to write the rules a company or publication applies to everyone. This skill writes one person's statement about one piece of work.

## What This Skill Produces

- **The statement**, in the length the reader needs: one line, one paragraph, or a short section
- **A contribution table**: each part of the work, who did what, and how it was checked
- **Evidence**: what could be shown to back each claim about the person's own contribution
- **Wording to avoid**, with what to say instead
- **Questions to expect**, with honest answers

## Required Inputs

Ask for these if not provided:
- **The work**: what it is and what it is being submitted for
- **The reader and their rules**: an employer, an assessor, a journal, a client, and any stated policy on AI use. If a policy exists, it is the authority; ask for its wording
- **What the AI did**: drafting, code, analysis, images, translation, editing, and roughly how much
- **What the person did**: the decisions, the direction, the checking, the parts written unaided
- **How it was checked**: tests, review, sources verified, facts confirmed
- **What exists as proof**: version history, notes, drafts, reviews, results

Use only what the person tells you about their own contribution. Do not enlarge it, and do not shrink the AI's part to make the statement more comfortable. If the person cannot say how something was checked, the statement says it was not checked.

## Framework: Decided, Produced, Checked, Accountable

1. **Find the reader's rule first.** Some settings forbid AI-written text, some require disclosure, some do not care. The statement must fit the rule, and the skill does not help work around one.
2. **Split the work into parts.** For each part, say who decided what it should be, who produced the first version, and who checked it.
3. **Name decisions specifically.** "I directed the project" is a claim anyone can make. "I chose to measure every skill against the bare model and publish the results that went against us" can be checked.
4. **Say what the AI produced, plainly.** If it wrote most of the code or the first draft of the text, say so. Vague phrases such as "AI-assisted" invite the reader to assume the worst.
5. **State how it was verified.** Tests run, sources read, figures traced to their origin, an expert's review. This is where the person's judgement shows.
6. **Claim accountability.** The person is responsible for the result whoever typed it. Say that directly.
7. **Match the length to the setting.** A footnote for a document, a paragraph for an application, a section for a portfolio or a technical submission.
8. **Point to evidence.** Version history, dated notes, review comments and published results back a statement better than adjectives do.
9. **Do not apologise and do not boast.** Using a tool well is a skill. It is also not authorship of everything the tool produced.

## Output Format

# AI Assistance Statement: [the work]

**For:** [reader] · **Their rule on AI use:** [quoted, or "none stated"]

## Statement
**One line:** [for a footnote or a form field]

**One paragraph:** [for a cover letter or application]

**Full:** [a short section, if the setting calls for it]

## Who Did What
| Part of the work | Decided by | First version by | Checked by, and how |
|------------------|------------|------------------|---------------------|

## Evidence
| Claim about my contribution | What shows it |
|-----------------------------|---------------|

## Wording
| Avoid | Why | Say instead |
|-------|-----|-------------|

## Questions to Expect
| Question | Honest answer |
|----------|---------------|

## Not Checked
[Anything in the work that was not verified, stated plainly]

## Quality Checks

- [ ] The reader's own rule is quoted, or the statement says none was given
- [ ] Each part of the work says who decided, who produced and who checked
- [ ] The person's decisions are specific enough to be checked
- [ ] The AI's part is stated plainly, with no softening phrase standing in for it
- [ ] Verification is described, and anything unverified is listed
- [ ] The person takes responsibility for the result
- [ ] Nothing about the person's contribution was added that they did not say

## Anti-Patterns

- [ ] Do not hide or minimise the AI's part
- [ ] Do not claim authorship of text or code the AI produced unedited
- [ ] Do not help word a statement to get around a rule that forbids AI use
- [ ] Do not write "AI-assisted" and leave it there
- [ ] Do not apologise for using a tool
- [ ] Do not invent a review, a test or a check that did not happen

## Example Trigger Phrases

- "Write an AI disclosure for my portfolio project."
- "How do I say I used AI on this in a job application?"
- "State my own contribution to work I built with an assistant."
- "Add an AI assistance note to this report."

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/ai-assistance-statement.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: ai-assistance-statement | source: skills/ai-assistance-statement/SKILL.md | sha256: 183f3a3c506e12848fa0b596ccec02c68d484193bca5a464a8573191514b5e22 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
