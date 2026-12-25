# Teaching kit: four sessions on legal work with AI

For a teacher of legal technology, legal writing or cross-border practice. Four sessions of ninety minutes, each built on an invented matter in this repository, each ending in something a student hands in. It needs a laptop per pair and a browser; sessions 1 and 2 need no model at all.

The kit does not teach law. Every matter is invented, set in invented countries, and no exercise asks a student or a model to state a rule.

No class has been taught from this kit. If you teach from it, an issue saying what worked would be the most useful contribution the project could receive.

## Session 1: what a script can find that a tired reader misses

**Material.** [Selwa Corridor](../../examples/matters/selwa-corridor/README.md), papers 02 and 03. Do not show students the README.

**In class.** Give each pair the two papers on paper and twenty minutes to find every inconsistency. Collect the lists. Then open the [contract checker](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html) and run both papers.

**Discussion.** Which did the pairs find that the page did not? (The Chinese clause 12 drops a limit; clause 15 ranks the languages differently.) Which did the page find that the pairs did not? What does that say about which work to give a machine?

**Hand in.** One page: a rule for your own future practice about what you will always check by script and what you will always read yourself.

| Mark | For |
|---|---|
| 4 | Lists all four planted errors and both wording differences |
| 3 | Explains why the script cannot find the wording differences |
| 3 | The rule is specific enough that someone else could follow it |

## Session 2: two languages, one contract

**Material.** [Lantern Quay](../../examples/matters/lantern-quay/README.md), paper 01.

**In class.** Pairs align the two versions by hand and list the differences. Then discuss: the contract says both versions are equally authentic. What are the questions a client would need answered, and who is qualified to answer each?

**Hand in.** Instructions to counsel: numbered questions only, no answers, with the date an answer is needed.

| Mark | For |
|---|---|
| 4 | Finds the delivery date and the arbitration institution |
| 3 | Questions are ones a lawyer could answer, not requests to "advise generally" |
| 3 | States no rule of law as fact anywhere in the document |

## Session 3: a skill, a model and a sceptical reader

**Material.** Any three published outputs from [Kestrel Ridge](../../examples/matters/kestrel-ridge/README.md), with the papers they were given.

**In class.** Each pair marks one output against the papers: every date, figure and clause reference traced to its source, or marked as unsupported. Then swap and mark another pair's marking.

**Hand in.** The marked output, and three sentences on what you would tell a supervising partner about relying on it.

| Mark | For |
|---|---|
| 5 | Every figure and date traced or flagged |
| 3 | Distinguishes "wrong" from "not in the papers" |
| 2 | The three sentences are ones a partner could act on |

## Session 4: supervision

**Material.** `node scripts/matter-replay.mjs examples/matters/kestrel-ridge`, the [warranty cards](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html), and [RISK-COMMITTEE-PACK.md](RISK-COMMITTEE-PACK.md).

**In class.** The class is a firm's risk committee. A junior wants to use one of these skills on a live matter. What would the committee need to see first? Use the warranty card for that skill.

**Hand in.** A one-page decision: allowed, allowed with conditions, or refused, with reasons.

| Mark | For |
|---|---|
| 4 | Uses what the card says has not been tested |
| 3 | Conditions can be checked by someone other than the junior |
| 3 | Says who is responsible for the output |

## For the teacher

- The planted errors and what the checks report are listed in each matter's README. Keep those from students until after session 1.
- Students with no model access can do sessions 1, 2 and 4 in full.
- A pair that finishes early can run `node scripts/law-check.mjs deadlines examples/deadlines/plan.example.json --today 2026-01-12` and say which deadline has passed.
