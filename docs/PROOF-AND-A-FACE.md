# Proof and a face: twenty features, six gaps and a mascot

This batch came from two questions. What does the 2026 research on agent skills say a library like this one should be able to show? And why are much smaller skill repositories far better known?

The honest summary: the measuring tools are built, three real numbers now exist, two of them are unflattering, and the number that matters most (does a skill improve an answer) is still not measured. No skill was added and no model was run.

**How to read the status column**

- **Measured**: built, tested, and run on the whole library; the result is in a generated file the tests keep current.
- **Built and tested**: the tool exists and its own checks pass.
- **Built, not run with a model**: tested with scripted answers; the run needs a model on a laptop.
- **Partly built**: the stated part exists; the last column says what does not.
- **Draft for the owner**: needs the owner's own hand, name or account.

## What the research says a library should prove

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 1 | Paired tests, with and without the skill | Built, not run with a model | `scripts/paired-bench.mjs`, eight tasks with verifiers that need no judge in `evals/paired/tasks.json`. It only talks to a model on this machine | No run, so still no efficacy number. Eight legal tasks are a start, not a benchmark |
| 2 | Novelty: what a skill says that a model would not | Built, not run with a model | `scripts/novelty.mjs`: a baseline written from the title alone, then each instruction marked novel or not | No run. Similarity is word overlap, so the same idea in other words counts as novel |
| 3 | Mark the expert knowledge in place | Built, not run with a model | `novelty.mjs score --marks`: a sidecar file of the novel lines, tied to the skill's hash. The skill is not edited | Nothing reads the marks yet. The paper's gain came from showing them to the model; that step is not built |
| 4 | Instruction coverage | Measured | `scripts/instruction-coverage.mjs`, `evals/instruction-coverage.json`: 330 instructions across 21 published outputs | A script can check 141 of them (133 followed). The other 189 need a reader and have not had one |
| 5 | Retire by evidence | Partly built | `novelty.mjs candidates` lists skills that add little | It depends on item 2, which has not been run, so there is no list. Nothing is retired automatically, by design |

## Making a large library findable

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 6 | A router that returns a shortlist | Measured | `scripts/lib/bm25.mjs`, `routing-eval.mjs shortlist "<request>"`: five candidates for about 570 tokens | Not wired into the MCP server or the CLI. The right skill was in its first five only 56.7% of the time at v94. At v97, after seventeen descriptions gained everyday words chosen with these requests in view, it is 71.7% |
| 7 | Description budget | Measured | `scripts/library-facts.mjs --check`, `data/description-budget.json`: descriptions total about 237,670 tokens, over a 200,000-token window | The ceiling is set at today's size. It stops growth; it does not shrink anything |
| 8 | Routing benchmark | Measured | [ROUTING.md](ROUTING.md), `evals/routing/en.json`: sixty English requests, three routers scored | Sixty, not a thousand. Written by the maintainers' assistant, not collected, not reviewed by anyone else |
| 9 | Focused skills | Partly built | [LIBRARY-FACTS.md](LIBRARY-FACTS.md): sections and words per skill, the largest ten listed | It measures and flags. Nothing splits a large skill into a root file and resources |
| 10 | Compatibility sets | Partly built | `scripts/build-compat.mjs`, `data/skill-compat.json`: 268 declared predecessors and 73 choose-one pairs | Declarations only. No pair was run together, and the router does not read the file yet |

## Making it safe to pick up

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 11 | Trust tiers | Measured | Four tiers read from what each skill folder holds: 1,711 instructions only, 108 with reference files, 73 with local scripts, none whose scripts reach the network or shell | A tier describes content. It does not sandbox anything; what a skill can cause depends on the agent |
| 12 | Instruction-only figure | Measured | Nine in ten skills cannot run anything by themselves, published in LIBRARY-FACTS.md | No badge image, and no per-skill badge on the skill pages |
| 13 | Scan the library itself | Measured | Ten skill files match one of this repository's own patterns; every match is listed | These are our patterns, a few per category. The figure cannot be set beside any published study's |
| 14 | Image scan | Measured | No skill folder bundles or embeds an image | It lists image files. It does not read what an image says |
| 15 | Description honesty | Measured | One description uses wording that sells; it is listed | Six patterns. It cannot tell an accurate description from a subtly biased one |

## For agents that run for hours

| # | Item | Status | What exists | What does not |
|---|---|---|---|---|
| 16 | Checkpoints | Partly built | `long-run.mjs checkpoints <skill>`: a checkpoint for each phase from the skill's own "Done when" lines, and when to stop and ask | A generator, not new skills (the library is at its page-weight ceiling). No checkpoint is verified by a script |
| 17 | Evidence pack per decision | Built and tested | `long-run.mjs decisions`: each sentence that recommends or decides, with its dates and figures and the paper and line of each | It finds decisions by wording, and "not in the papers" means the figure is absent, not that the decision is wrong |
| 18 | Review budget | Built and tested | `long-run.mjs budget`: must review, sampled or logged, by risk and reversibility; overflow is held, never waved through | Risk labels are yours. Not connected to the approval inbox |
| 19 | Commitment record | Built and tested | `long-run.mjs commit` and `verify`: Ed25519 over the terms' hash, the principal, the agent and its limit. Over the limit or after expiry, nothing is signed | Evidence, not a contract. It does not show who holds the key, and follows no published protocol |
| 20 | A citable report | Draft for the owner | [paper/measuring-a-skill-library.md](paper/measuring-a-skill-library.md) with the real figures | Not submitted. It lists five things that would make it a paper; the first is running item 1 |

## What better-known repositories have that this one lacked

| Gap | Status | What exists | What does not |
|---|---|---|---|
| A hero | Built | The README opens with Simo and the contract checker | It is still one line among many in a long README |
| A demo you can watch | Built | `docs/readme-assets/simo-checker.svg`: Simo reads a contract and four findings appear in turn | An animated picture, not a recording of the real page |
| A measured claim | Partly built | Three measured results (routing, tiers, coverage) | None is the claim that matters: with the skill against without |
| Small standalone repositories | Draft for the owner | `scripts/export-standalone.mjs` from v93 writes two | Nothing published. Names and repositories are the owner's decision |
| A personal voice | Draft for the owner | [START-WITH-TWELVE.md](START-WITH-TWELVE.md): a page with twelve slots and what to write in each | Empty on purpose. Only the owner knows which twelve they use |
| Skills that make something you can see | Not built | Nothing | New skills would push `web/skills.json` over its weight limit. That file has to be split first |

## The mascot

Built. [BRAND.md](BRAND.md) introduces Simo (思墨, "thought and ink"): a small cartoon lawyer in the black robe and red scarf worn in court in China, with round glasses and a plum blossom in her hair. Eleven poses, a mark, a site icon and a social image, all generated from one file. She replaces the small page character that sat far down the README. Uploading the social image is a repository setting only the owner can change.

## The two unflattering numbers

- **The library does not fit.** Its descriptions alone are larger than a 200,000-token context window. Any agent that "loads the library" is loading part of it.
- **Its routers are weak in English.** The ranker the MCP server uses today put the expected skill first for 3.3% of sixty natural requests at v94, and the best word-based ranker built here reached 21.7%. At v97 those figures are 18.3% and 43.3%, after seventeen descriptions were edited with the sixty requests in view, so the rise is not a fair test. A router that understands meaning is the next piece of work.

Both were unknown before this batch. That is what measuring is for.

## References

Read as abstracts through the arXiv API: SkillsBench (2602.12670), Agent Skills in the Wild (2601.10338), Agent Skills for Large Language Models (2602.12430), SoK: Agentic Skills (2602.20867), Under the Hood of SKILL.md (2605.11418), SkillGenBench (2605.18693), SkillJuror (2606.11543), Seeing Is Not Screening (2606.18198), Scientific Agent Skills (2609.00065), Can Agents Trust Their Skills? (2609.39065), Coverage-Guided Self-Evolution of Agent Skills (2611.25429), How Feedback-Free Self-Evolution Reshapes Agent Skills (2611.25534), From Conversations to Commitments (2611.33373), Virtual Agent Economies (2509.10147).

Known from search summaries only: the routing papers (2603.22455, 2612.33864, 2606.03565) and the oversight papers (2610.06406, 2606.08919, 2608.14611).
