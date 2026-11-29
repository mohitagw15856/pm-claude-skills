# Talks and writing

Material to pitch, built from what this project has actually measured or shipped. Giving the talk and getting an article accepted are the maintainer's to do; the outlines are here so the pitch is quick to send.

## Talk: "The skill followed the format and invented the facts"

**Length:** 20 to 25 minutes. **Audience:** people building with AI assistants.

**Abstract.** We scored 400 agent skills with a model as judge. The average looked excellent. One dimension did not: outputs followed the requested structure almost perfectly and still contained content the input never supplied. This talk shows the numbers, explains why the flattering average is weak evidence, and describes what we built in response: checks that need no model, and a public ledger for with-and-without comparisons.

**Outline.**
1. What a skill is, in one slide.
2. The measurement, and the result that looks good.
3. The dimension that does not: grounding.
4. Four reasons not to trust our own average.
5. What we changed: a deterministic linter, pinned receipts, a path guard.
6. What to measure in your own project.

**Source:** [`docs/papers/skill-evaluation-2026.md`](../papers/skill-evaluation-2026.md). Every figure in the talk must come from it.

## Article 1: "Your AI wrote a perfect PRD. Three things a linter caught."

A practical piece on deterministic checks for AI-written documents: placeholders left in, success metrics with no number, actions with no owner. Shows the tool on a real draft. About 1,000 words.

## Article 2: "As models get better, which of your prompts should you delete?"

An argument for measuring a skill against the bare model before keeping it, with the method and its costs. Be honest that our own ledger is still empty. About 1,200 words.

## Article 3: "What we learned running an open-source project in one pull request a day"

Process lessons: checks that report everything, generated files and how they drift, a guard for paths search engines have indexed. About 1,000 words.

## Pitching

- Send to one outlet at a time, with a two-sentence pitch and the outline.
- Offer the talk to local meetups first; a recorded meetup talk is evidence too.
- Link the published piece from the README and keep a dated copy.
- Do not submit text written entirely by an assistant under your name where the outlet forbids it. Write the final draft yourself.
