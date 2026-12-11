---
aliases: ["The School Appeal"]
tags: [pm-skills, skill]
skill: the-school-appeal
description: "Simulate a school-place appeal panel before you face the real one — the two questions the panel is actually deciding, the probe that separates grounds from feelings, the prejudice balance your case must tip — run against your actual reasons, with a debrief on which answers built a case and which only expressed one. Use when asked to prepare a school appeal, we did not get our school place, rehearse the appeal hearing, or what does the panel ask. Produces the hearing transcript with the panel's deliberation notes, your case restructured into grounds with evidence, and the questions to put to the admission authority. Jurisdiction-varying; verify your local process. Not legal advice."
---

# The School Appeal Skill

The panel is sympathetic — genuinely — and sympathy is not what they are allowed to decide on. In the common two-stage shape, an appeal turns on two questions: was the admission process applied correctly, and does the harm to your child from refusal outweigh the harm to the school from one more pupil? Most parents arrive with love and leave having answered neither. This skill runs the hearing against your actual case: the panel's gentle probe that is really a grounds test, the admission authority's prejudice evidence and where it goes soft, the moment your strongest point lands only if it is attached to paper. The debrief rebuilds your case as grounds with evidence — because feelings fill the room, and grounds win it.

> **Not quite this?** Use `uk-school-admission-appeal` when you have a UK admission appeal and need the written case, evidence table and hearing script.

## What This Skill Produces

- **The hearing transcript** — the authority's case, your slot, panel questions, with the panel's *deliberation note* after each exchange
- **Your case, restructured** — every reason sorted into the stage it belongs to, each with the evidence that makes it count and flagged where evidence is missing
- **The questions to ask the authority** — where their prejudice case is assertion rather than number, and how to ask without hostility
- **The preparation list** — the documents, in the order the panel will want them

## Required Inputs

Ask for these if not provided:
- **The refusal** — which school, the reason given, your position on the waiting list if known
- **Your reasons, all of them** — the ones you think are strong and the ones that are just true: distance, siblings, medical or social needs, childcare logistics, what is specific about *this* school
- **The evidence you hold** — letters from professionals, the journey worked out, anything in writing; and what exists only as your word
- **The process you are in** — country and school type, since appeal rules differ sharply; the simulation uses a common two-stage shape and flags where yours may differ
- **The school's stated case** — class sizes, published admission number, any prejudice claims made

## Working from a brief

Given the family's grounds, **prepare the full case anyway**: the two questions the panel is deciding, the grounds ranked by strength with the evidence each needs, the opening statement, and then a run of the panel's likely questions with model answers.

## Framework: The Panel's Moves

1. **Stage one is a process audit, not a plea.** Was the published criteria applied correctly to your child — distance measured right, category assigned right, the medical evidence you submitted actually considered? Most stage-one wins are clerical. The simulation walks your case through the criteria line by line before any emotion enters.
2. **The gentle probe is a grounds test.** "Tell us why this school matters for your child" is not an invitation to describe a lovely school — every parent in the corridor loves it. The panel is listening for what is *particular*: the sibling, the documented need this school's provision meets, the journey that is unworkable rather than unwelcome. The debrief marks each answer general or particular.
3. **The authority must prove prejudice, and often proves it thinly.** "The school is full" is an assertion; the panel weighs actual numbers — net capacity, class organisation, what one more pupil concretely breaks. The trained move is asking for the number behind the claim, respectfully, and noting when it does not arrive.
4. **Paper beats testimony at every exchange.** The GP letter that names the school's provision outweighs ten minutes of description. The simulation shows the same point landing twice — once as your word, once with the document — and the deliberation notes differ.
5. **The comparison trap:** criticising the allocated school reads as preference, and preference loses. The trained framing is entirely about fit with the appealed school, never deficiency of the other.
6. **The out-of-character line:** infant class-size rules, special-needs routes, and country differences can change the whole legal shape — the simulation names when your case belongs in a specialist route or needs advice beyond rehearsal.

## Output Format

# Appeal Hearing: [school] — refusal ground: [stated reason]

> Simulation — a common two-stage appeal shape, not your jurisdiction's rules. Verify the local process and deadlines; some case types (infant class size, special-needs placements) follow different rules entirely.

## The Transcript
[Authority's case → your case → panel questions. *Deliberation note:* after each exchange]

## Your Case, Restructured
| Reason | Stage | Particular or general? | Evidence held | Evidence missing |
|---|---|---|---|---|

## Questions to Put to the Authority
[Where the prejudice case is assertion — the numbers to ask for, phrased without hostility]

## Debrief — out of character
[What built the case vs what expressed it · the documents to obtain before the real hearing · the comparison-trap moments]

> Not legal advice. Appeal rules, deadlines, and what panels may consider vary by country and school type; check your authority's published process, and where the case involves special educational needs, use the specialist route — it is usually stronger than a general appeal.

## Quality Checks

- [ ] Stage one is audited before any stage-two argument is rehearsed
- [ ] Every reason is marked particular or general, and the debrief is honest about which
- [ ] The paper-beats-testimony beat appears with the same point landing differently
- [ ] The authority's prejudice case is tested with specific numbers requested
- [ ] Jurisdiction variability is flagged prominently, not in passing
- [ ] The specialist-route trigger appears where the facts warrant it

## Anti-Patterns

- [ ] Do not rehearse eloquence about feelings — the panel's sympathy is real and already priced in; grounds are the scarce commodity
- [ ] Do not coach criticism of the allocated school — preference framing loses appeals that fit framing wins
- [ ] Do not state appeal law as universal — the two-stage shape is a scaffold, and the skill must keep saying so
- [ ] Do not let a missing document be papered over with a better sentence — the debrief's job is the evidence list
- [ ] Do not stay in character in the debrief

## Example Trigger Phrases

- "Prepare a school appeal."
- "We did not get our school place."
- "Rehearse the appeal hearing."
- "What does the panel ask?"

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/the-school-appeal.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v90.0.0 | skill: the-school-appeal | source: skills/the-school-appeal/SKILL.md | sha256: b00b32347c54dac20ff773e6ebf0eb464d7c374c615817335098e08c01840c4c | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
