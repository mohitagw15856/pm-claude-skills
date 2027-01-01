# The public-document gallery

Most example outputs in this library were written on invented inputs, which means you have to take the example's word for it. Here a skill is run on a document anyone can open, and the source is linked, so you can hold the output against it and judge for yourself.

| Skill | Run on | Where the source is |
|---|---|---|
| [`contract-review`](../examples/public/contract-review-apache-2.md) | The Apache License 2.0 | apache.org |
| [`changelog-generator`](../examples/public/changelog-generator-express.md) | Fourteen recent commits of a public project | GitHub |
| [`incident-postmortem`](../examples/public/incident-postmortem-gitlab-2017.md) | The timeline from a published outage report, with the rest held back | The company's own article |

## What these are, and are not

- **Written by Claude in a Claude Code session on 2027-01-01**, following each skill's file. No API credit was spent. One run each: no second try, no picking the best of several.
- **Not reviewed by a person.** Nobody with the relevant expertise has read them. The contract review is not legal advice.
- **Three, not twenty.** The idea was twenty. Each needs a source that is public, short enough to give to a skill whole, and checkable, and each should be read by someone before it is called a good example. Three were done to set the pattern.
- **The third one holds material back on purpose.** The skill was given the timeline and not the company's own conclusions, so that "not in the extract" shows what a skill cannot know, and the company's article shows what it missed.

## Adding one

Pick a public document with a stable address and a licence that allows quoting. Run one skill on it, once. Save the output under `examples/public/` with the same five lines at the top: the skill, the source and the date you fetched it, what the skill was given, who or what wrote the output, and how to check it. Do not tidy the output afterwards; if it is wrong, that is worth seeing.
