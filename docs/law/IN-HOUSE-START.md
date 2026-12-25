# Starting in a company's legal department

A legal department is not a law firm. It has fewer lawyers, more internal clients, a board that reads Chinese and counterparties that write English, and a rule that nothing confidential leaves the building. This page is the short route in for that team.

## Day one: the checks, because they cannot leak and cannot invent

Nothing in the first step uses a model. Open [law-checker.html](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html), save it to a shared drive, and it works with no connection. Every contract that goes out for signature gets dropped on it first. The four findings it gives are exact; the fifth, "possibly undefined", is a guess and says so. See [CHECKS.md](CHECKS.md).

## Week one: ten skills, on a model the company already allows

Each skill is one text file. Paste it into whichever model your company has approved, as its instructions, then give it the document. None of them states law, and each sends points of law to counsel.

| When this lands on your desk | Skill |
|---|---|
| A new matter | `law-matter-opening-checklist` |
| A Chinese document the foreign side needs to understand | `law-chinese-document-summary` |
| A contract signed in two languages | `law-bilingual-clause-aligner`, then `law-governing-language-check` |
| A contract with notice periods someone must not miss | `law-contract-notice-tracker` |
| A question for lawyers abroad | `law-local-counsel-instruction` |
| A decision that needs group approval | `law-soe-approval-paper` |
| A risk the board must hear about in Chinese | `law-board-risk-memo-zh` |
| A data room | `law-dd-red-flag-report` |
| Data that will cross a border | `law-data-transfer-questions` |

Find them under `skills/`. To take only the legal skills and the checks, with nothing else: `node scripts/export-standalone.mjs legal-agent-skills --out <folder>`.

## Month one: the habits that make it safe

| Habit | How |
|---|---|
| Know what the assistant was told | `scripts/matter-memory.mjs`: one readable file per matter, nothing ever deleted |
| Know what was done | `scripts/matter-replay.mjs <matter>` |
| Nothing leaves without a name on it | `scripts/approval-inbox.mjs`, on a phone with `scripts/inbox-serve.mjs` |
| Write the way the department writes | `scripts/house-style.mjs` counts the habits in your own past documents and writes a private skill |
| The same advice for the board, the business and the phone | [Advice styles](https://mohitagw15856.github.io/pm-claude-skills/advice-styles.html) |

## What to tell the general counsel

- The checks are deterministic and run locally. That part carries no confidentiality risk and no risk of invention.
- The skills are instructions for a model. They are only as safe as the model they are given to, and that choice is the company's.
- No skill here has been reviewed by a qualified lawyer, and none has been measured against asking a model directly. The [warranty cards](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html) say this skill by skill.
- Licence: MIT. Nothing to buy, no account, no telemetry.
