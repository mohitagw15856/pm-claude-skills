# A pack for a firm's risk committee

For the partner, general counsel or IT security lead who has been asked whether lawyers at the firm may use these skills. It is written to be read in ten minutes and checked in an afternoon. Every statement below names the file or command that lets you check it.

This is not legal advice, and it is not a statement that use of these skills meets any professional rule. Your regulator's rules and your firm's policies decide that; [the guidance crosswalk](BAR-GUIDANCE-CROSSWALK.md) lists published guidance to read, none of which the maintainers have verified against the current texts.

## 1. What is being approved

A set of plain text files. Each `skills/law-*/SKILL.md` is an instruction to a language model for one task: build a delay chronology, compare two language versions of a clause, draft an instruction to local counsel. There is no service, no account and no server operated by the project that your documents pass through. A skill does nothing until someone gives it, and their papers, to a model.

**So the decision is mostly about the model, not the skill.** A skill run on a hosted model sends the papers to that model's provider under your contract with that provider. A skill run on a model on the firm's own machine sends them nowhere.

## 2. Ten questions a committee asks

| # | Question | Answer | Check it |
|---|---|---|---|
| 1 | Does the project receive our documents? | No. There is no project server in the path of a skill run from the command line or from your own model | Read `scripts/run-matter.mjs`; it calls only the address you give it |
| 2 | Does installing it send anything? | The npm package has no runtime dependencies. After install it prints a short welcome message in an interactive terminal and does nothing in CI | `bin/postinstall.mjs` (about forty lines); `package.json` |
| 3 | Can we stop a run from reaching the internet at all? | Yes. `--privileged` refuses every address that is not the machine itself, and fails loudly | `node scripts/run-matter.mjs --selftest`; `scripts/lib/net-guard.mjs` |
| 4 | What does privileged mode not cover? | Raw sockets and child processes. It is a guard against mistakes in this project's own scripts, not a sandbox. Use your firewall as well | Header of `scripts/lib/net-guard.mjs` |
| 5 | Is this shell set up safely before I start? | One command lists hosted-model keys present in the environment and any non-local model address | `node scripts/privileged-check.mjs --strict` |
| 6 | Can names and figures be removed before a hosted model sees them? | Yes, with a local map to put them back. It catches patterns (names you list, emails, amounts, identifiers), not meaning: a fact can still identify a client | `node scripts/redact.mjs --selftest` |
| 7 | Can we prove later what produced a document? | Each output gets a receipt: the hash of the skill text, the model, the papers and the output. A changed output no longer matches | `node scripts/check-receipts.mjs --selftest` |
| 8 | Will a skill invent a case or a statute? | A model can. The skills tell it to state no rule as fact and to mark each for verification, and a script counts what the published outputs did | [docs/LEGAL-AUTHORITY.md](../LEGAL-AUTHORITY.md) |
| 9 | What if a document contains hidden instructions to the model? | Each skill tells the model to report such text and not act on it. An open set of test cases exists. No model has been scored on the larger set yet | `evals/injection-bench/README.md` |
| 10 | What if a skill is later found to be wrong? | A recall list names the skill and the versions affected, and one command checks an installed copy against it. The list is empty today | `node scripts/recalls.mjs check` |

## 3. What has been tested, and what has not

- Tested: the four safety lines are present in every legal skill (script, every change). Twenty-one skills have a published output on an invented matter, from one small model.
- Not tested: whether a skill's output is better than the same model without it. Whether any output is good enough to rely on. Any model other than the one named in [the measurement report](../LEGAL-MEASUREMENT.md). No practising lawyer has reviewed the outputs.

Treat the skills as you would a precedent bank written by someone outside the firm: useful structure, to be read and adapted before use, with every reference checked.

## 4. Conditions a committee might attach

These are suggestions for your own policy, not requirements of the project.

1. Client material only on models the firm has approved for it; otherwise redact first or use invented facts.
2. Privileged mode on for any run that touches a live matter.
3. The responsible lawyer reads the whole output and verifies every item the skill marked. The mark is a prompt to check, not a check.
4. Keep the receipt with the document on the matter file.
5. Name one person who reads the recall list and the changelog when the library is updated.
6. Tell the client where the engagement terms or the rules that apply to you require it.

## 5. Fork it, and keep your changes

A firm will want its own wording. `node scripts/skill-fork.mjs start <skill> --to <your folder>` copies a skill and records the version it came from; `update` later merges upstream changes into your edited copy and stops, without touching your file, if the two conflict.

## 6. What to ask the project

Open an issue, or for a security matter follow [SECURITY.md](../../SECURITY.md). Reasonable things to ask for: a run on the model your firm uses, a skill for a task that is missing, a review of one skill by one of your lawyers recorded in the open.
