# Does a skill improve what a person produces? A small study protocol

A plan for a study that has not been run. It is written so that the result, whatever it is, can be believed. Nothing in this file is a finding.

## Question

When a person uses an AI assistant to write a work document, does loading the relevant skill produce a better document than the same assistant without it?

## Design

- **Within-person, two tasks.** Each participant writes two documents of the same type from two different briefs: one with the skill, one without. Order and brief are counterbalanced, so half do the skill condition first and each brief appears equally in each condition.
- **Document type.** Start with one: a product requirements document, using `prd-template`.
- **Participants.** Eight to twelve people who write such documents at work. This is small. It can show a large effect or the absence of one; it cannot detect a small difference.
- **Time.** Twenty minutes per document.

## What is measured

| Measure | How | Why |
|---|---|---|
| Quality, rated blind | Two raters who do not know the condition score each document with one written rubric | The main outcome |
| Deterministic checks | `pm-claude-skills lint`, counting errors | Cheap, objective, no judgement |
| Invented content | Raters count facts in the document that were not in the brief | Grounding is the known weak point |
| Time to a draft the writer would send | Self-reported, with a timer | Speed matters only if quality holds |
| Writer's own preference | One question after both tasks | Reported separately from quality |

## Rules that keep it honest

1. Write the rubric and the analysis plan before collecting anything, and commit them to this repository with a date.
2. Raters are blind to condition. Remove any text that reveals whether a skill was used.
3. Report every participant and every measure, including the ones that show no difference.
4. State the sample size next to every result. Do not report a percentage improvement from ten people as though it were general.
5. If the skill does not help, say so, and consider retiring or rewriting it.

## Consent and data

Participants are told what is recorded, that documents will be rated, and that results will be published without names. No real company information goes into a brief; briefs are written for the study. A participant can withdraw their data at any time before publication.

## What only the maintainer can do

Recruit the participants, find two raters, and run the sessions. Everything else here can be prepared in advance.

## Reporting

Publish the rubric, the anonymised scores and the analysis script. Add the result to the technical report in `docs/papers/`, including if it is null.
