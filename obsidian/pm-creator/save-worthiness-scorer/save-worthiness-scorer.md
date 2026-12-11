---
aliases: ["Save Worthiness Scorer"]
tags: [pm-skills, skill]
skill: save-worthiness-scorer
description: "Score a post, caption or article on whether a reader, or a reader's AI agent, could act on it: explicit steps, quantities, names, links, and a clear result. Use when asked is this post save-worthy, score this caption for usefulness, make this post something people will save, or could an agent follow this. Produces a score out of 10 across five criteria with the line that earned or lost each point, and a rewritten version that keeps the voice. Distinct from hook-writer, which works on the first line, and viral-content-framework, which works on reach."
---

# Save Worthiness Scorer Skill

People save a post when they expect to use it later, and increasingly they hand saved posts to an agent: turn these into a shopping list, a trip plan, a workout. A post full of feeling and short on specifics cannot be used by either. This skill scores a draft on whether it can be acted on and rewrites it so it can, without turning it into a manual.

It makes no claim about how any platform ranks posts. It measures usefulness, which is in the writer's control.

## Working from a brief

Given any draft, score it and rewrite it. Infer the intended action if it is not stated and label it. Never refuse for missing context, and never add a fact, quantity or link the draft does not support; mark the gap for the author to fill.

## Required Inputs

Ask for (if not already provided), else infer and label:
- The draft post or caption, and the format (carousel, Reel caption, thread, article)
- What you want the reader to be able to do afterwards
- Any facts you have and left out (amounts, names, links, times)

## Output Format

### Score: [n]/10

| Criterion (0 to 2) | Score | The line that earned or lost it |
|---|---|---|
| Steps: could someone follow it in order? | | |
| Quantities: amounts, times, sizes, prices stated? | | |
| Names: specific products, places, tools, not categories? | | |
| Links or findability: can the reader get to the thing? | | |
| Result: is it clear what they will have at the end? | | |

### What an agent could do with it

One line: the task an assistant could complete from this post alone, or "none yet" and what is missing.

### Rewrite

The same post, same voice, with the gaps closed. Anything the author must supply is in square brackets, never guessed.

### Left for the author

The facts only the author has, as a short list.

**Assumptions and gaps:** two to four bullets naming what could not be verified (or one line saying none).

## Quality Checks

- [ ] Each score quotes a line from the draft
- [ ] The rewrite adds no fact the draft did not contain
- [ ] Missing facts are bracketed for the author
- [ ] The voice of the original survives
- [ ] The agent line names a concrete task or says none

## Anti-Patterns

- [ ] Do not invent quantities or links to raise the score
- [ ] Do not turn a personal post into a numbered procedure when it was never meant to instruct
- [ ] Do not promise that a higher score means more reach
- [ ] Do not pad the post with steps that add length and no use

## Example Trigger Phrases

- "Is this post save-worthy?"
- "Score this caption for usefulness and fix it"
- "Could someone's AI agent act on this post?"
- "Make this carousel something people will actually use"

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: save-worthiness-scorer | source: skills/save-worthiness-scorer/SKILL.md | sha256: 55107a527bb27fd7c955177e86f86b10e1a4b291950510049b18f4ead238184c | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
