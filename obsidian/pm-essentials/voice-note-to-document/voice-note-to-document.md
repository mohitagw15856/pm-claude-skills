---
aliases: ["Voice Note to Document"]
tags: [pm-skills, skill]
skill: voice-note-to-document
description: "Turn a spoken ramble, a dictated note or a voice memo transcript into a clean written document, keeping what was meant and marking what was unclear. Use when asked to clean up this voice note, turn my dictation into an email, write this up from what I just said, make notes from this recording of me thinking aloud, or I am talking not typing. Produces the document in the requested form, a list of what was changed in substance, the words and figures that need checking, and the decisions the speaker left open."
---

# Voice Note to Document Skill

People think aloud differently from how they write. A spoken note circles, restarts, corrects itself ("no, make that Thursday") and leaves its main point for the end. Transcription adds its own errors: names misheard, numbers garbled, "can" for "can't". Tidying the transcript is not enough, and rewriting freely loses what the person meant. This skill reconstructs the document the speaker would have written, and is strict about the two places errors hide: self-corrections and anything that sounds like a number or a name. For a recorded meeting with several people, use `meeting-notes`.

## What This Skill Produces

- **The document**, in the form asked for: an email, notes, a brief, a list
- **Substantive changes**: where the order was changed or a self-correction was applied
- **Check list**: names, figures, dates and terms that may have been misheard
- **Open points**: things the speaker said they had not decided
- **The speaker's own phrases**, kept where they carry tone or precision

## Required Inputs

Ask for these if not provided:
- **The transcript or dictation**
- **What it should become**, and who will read it
- **Names and terms** likely to be misheard: people, products, places
- **How much to keep**: every point, or the decision and the reasons only
- **The speaker's usual written tone**, if it matters

When voice input is live, confirm figures and names back to the speaker before using them. Never guess a number, a date or a name that the transcript leaves unclear: mark it and ask.

## Framework: Meaning Kept, Noise Removed

1. **Find the point.** Spoken notes usually end with it. Move it to the top.
2. **Apply self-corrections.** When the speaker revises ("Tuesday, sorry, Wednesday"), keep only the final version, and list the change so they can confirm.
3. **Remove the scaffolding.** Fillers, restarts, repetition, and thinking-aloud that led nowhere.
4. **Keep the hedges that are real.** "I think we should" and "we must" are different commitments. Do not strengthen or weaken what was said.
5. **Distrust anything that sounds like data.** Numbers, dates, times, names, negations and technical terms are where speech recognition fails. Flag each one that is not certain from context.
6. **Do not add.** No reason, example or commitment that was not spoken. A gap is listed as an open point.
7. **Keep the voice.** Use the speaker's own words for the key sentences, unless they asked for a formal rewrite.
8. **Shape for the reader.** Headings and lists for notes, short paragraphs for an email, a request stated plainly.
9. **Say what you did.** A short list of substantive edits, so the speaker reviews in seconds.

## Output Format

# [Document title]

[The document, in the requested form]

---

## Please Check
| Heard as | Why it is uncertain | Used in the document as |
|----------|---------------------|-------------------------|

## What I Changed
- [reordered · self-correction applied · repetition merged]

## Left Open
[Things you said you had not decided]

## Quality Checks

- [ ] The main point is at the top
- [ ] Every self-correction uses the final version and is listed
- [ ] Each uncertain name, number, date and negation is flagged
- [ ] Nothing was added that the speaker did not say
- [ ] Hedged statements kept their strength
- [ ] The list of changes is short and specific

## Anti-Patterns

- [ ] Do not return a tidied transcript and call it a document
- [ ] Do not resolve an unclear number by picking the likelier one
- [ ] Do not turn "maybe" into a commitment
- [ ] Do not drop a point because it was said awkwardly
- [ ] Do not rewrite the speaker's voice into corporate prose

## Example Trigger Phrases

- "Clean up this voice note into an email."
- "I am dictating. Write this up properly."
- "Turn this recording of me thinking aloud into notes."
- "Make a brief from what I just said."

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/voice-note-to-document.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: voice-note-to-document | source: skills/voice-note-to-document/SKILL.md | sha256: 58438b5b3e1d92af53fb172ea68c33e8dadcf81a255e981a9608d3ab041ff598 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
