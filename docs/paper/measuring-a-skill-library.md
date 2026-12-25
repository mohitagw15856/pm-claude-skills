# Measuring a large agent-skill library without a model: a first report

**Status: a draft for the repository's owner.** It has not been submitted anywhere and nobody outside the project has read it. Every figure was produced by a script in this repository on 25 December 2026 and can be reproduced with the command beside it. The generated pages it cites are kept current by the repository's tests; the figures copied into this draft are not, so check them against those pages before using them.

## Abstract

Research in 2026 established that curated agent skills help, that skills models write for themselves do not, that community marketplaces carry real security risk, and that routing degrades as libraries grow. Most of that work studies marketplaces or benchmarks of under two hundred skills. This report takes one large, openly licensed, first-party library and asks what can be measured about it with no model at all. Four results follow. The always-loaded descriptions exceed a 200,000-token context window. Word-matching routers reach the expected skill in the first five results for between 12% and 57% of natural English requests. Nine in ten skills are instructions only, with no executable content. And of 330 instructions in 21 published outputs, a script can verify 141; the other 189 need a reader. The report does not measure whether the skills improve answers. The harness for that is built and has not been run.

## 1. What is measured

| Question | Command | Result |
|---|---|---|
| What do the descriptions cost? | `node scripts/library-facts.mjs` | About 237,670 tokens across 1,892 skill files: 118.8% of a 200,000-token window |
| How risky is the content? | same | 1,711 instruction-only, 108 with reference files, 73 with local scripts, none with scripts that reach the network or shell |
| Does a pattern scan find anything? | same | 10 skill files match one of this repository's own patterns; each is listed |
| Are there images a scanner would miss? | same | None in any skill folder |
| Does a request reach its skill? | `node scripts/routing-eval.mjs` | Table in section 2 |
| Do outputs follow instructions? | `node scripts/instruction-coverage.mjs` | 133 followed, 5 not followed, 3 not reached, 189 not checkable by script |

## 2. Routing

Sixty requests were written in the way people ask, each with one expected skill.

| Router | First | In three | In five |
|---|---|---|---|
| Keyword ranker used by the MCP server | 3.3% | 10.0% | 11.7% |
| Command-line `find` | 13.3% | 15.0% | 16.7% |
| BM25, names and descriptions | 13.3% | 30.0% | 35.0% |
| BM25, names, descriptions and bodies | 21.7% | 50.0% | 56.7% |

Two observations. First, indexing bodies lifts top-five recall from 35.0% to 56.7%, in line with the published finding that hiding skill bodies from a router costs tens of points. Second, the keyword ranker had been tuned on 418 Chinese requests, where it reaches 95% in the first three; it had never been scored in English. A router that looks strong on the test it was built with can be weak elsewhere.

A shortlist of five costs about 570 tokens against roughly 236,000 for every description.

## 3. Instruction coverage

For each of 21 published outputs the skill's instructions were split into those a script can check (a named output section is present, a table was produced where one was specified, a word limit was kept) and those that need judgement (the skill's quality checks and anti-patterns). Of the 141 checkable instructions, 133 were followed. The 189 that need a reader are the larger part, and they are where the library's claims about care actually live.

## 4. Limits

- **No efficacy result.** Nothing here shows that a skill improves an answer. Eight paired tasks with deterministic verifiers exist (`scripts/paired-bench.mjs`) and have not been run.
- **No novelty result.** The tool that measures what a skill says beyond a model's own draft (`scripts/novelty.mjs`) has not been run.
- **The routing set is small and self-written.** Sixty requests, written by the maintainers' assistant, one expected answer each, all for long-standing skills. The body weight in the best router was chosen on the same sixty.
- **The scan is not a published detector.** Its count cannot be compared with any study's.
- **Coverage looks at structure.** A section can be present and wrong.
- **One library, one day.**

## 5. What would make this a paper

1. Run the paired tasks on at least two local models, three trials each, and report with and without.
2. Run the novelty measure on the whole library and report the distribution.
3. Have someone outside the project write a second routing set.
4. Score the site's sentence embeddings on both routing sets.
5. Have a second person label the 189 judgement instructions on the 21 outputs.

## References

Papers read as abstracts through the arXiv API on 25 December 2026: SkillsBench (2602.12670); Agent Skills in the Wild (2601.10338); Agent Skills for Large Language Models (2602.12430); SoK: Agentic Skills (2602.20867); Under the Hood of SKILL.md (2605.11418); SkillGenBench (2605.18693); SkillJuror (2606.11543); Seeing Is Not Screening (2606.18198); Scientific Agent Skills (2609.00065); Can Agents Trust Their Skills? (2609.39065); Coverage-Guided Self-Evolution of Agent Skills (2611.25429); How Feedback-Free Self-Evolution Reshapes Agent Skills (2611.25534); From Conversations to Commitments (2611.33373); Virtual Agent Economies (2509.10147).

Known only from search summaries and not read: SkillRouter (2603.22455), S1Skills (2612.33864), Skill Is Not Document (2606.03565), Evidence-Grounded Oversight for Long-Horizon Agents (2610.06406), Oversight Has a Capacity (2606.08919), the 2026 Singapore Consensus (2608.14611).
