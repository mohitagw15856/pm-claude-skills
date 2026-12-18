# Sample matter: Kestrel Ridge wind farm

An invented construction dispute, written so that every legal skill in this library can be run against the same set of papers. Use it to see what a skill produces before you try it on a live matter, and to compare one model with another on the same input.

**Everything here is fiction.** The country, the companies, the people, the contract and the figures are made up. The contract extracts are written for this pack and are not taken from any standard form. Nothing here states the law of any place.

## The story in ten lines

- The **Republic of Valdoria** (invented) is building wind power. **Valdoria Renewable Power Ltd** ("VRP", the Employer) awarded an engineering, procurement and construction contract for the 220 MW Kestrel Ridge wind farm.
- The Contractor is **Huadong Harbour Engineering Co., Ltd** ("HHE"), a subsidiary of a Chinese state-owned group whose parent is listed in Shanghai.
- Contract price USD 310 million. Commencement 1 March 2025. Time for Completion 30 September 2026.
- VRP gave access to the northern part of the site 74 days late. The grid operator moved the substation connection point. A port strike held up turbine components. An unusually heavy rainy season stopped foundation work.
- HHE sent some notices on time and some late. VRP's engineer rejected the first extension of time claim as out of time.
- VRP has stopped certifying part of two interim payments and has written that it is "considering its rights" under the performance bond.
- HHE's turbine erection subcontractor, **Baltic Lift Services OÜ**, claims its own delay costs from HHE.
- HHE's parent wants a paper for its investment committee. It is also in talks to buy 49 percent of VRP's project company, which would change the dispute.
- The contract provides for a dispute board, then arbitration.
- Today, for the purpose of every exercise, is **12 January 2026**.

## The papers

| File | What it is |
|---|---|
| [01-contract-extracts.md](01-contract-extracts.md) | Clauses on time, notices, payment, security, termination, exceptional events, disputes and language |
| [02-correspondence.md](02-correspondence.md) | Letters and emails between the parties, in date order |
| [03-site-diary.md](03-site-diary.md) | Extracts from the Contractor's daily site records |
| [04-programme-and-payments.md](04-programme-and-payments.md) | Baseline milestones, progress, and the payment certificate history |
| [05-performance-bond.md](05-performance-bond.md) | The performance bond and the counter-guarantee |
| [06-subcontract-extracts.md](06-subcontract-extracts.md) | The turbine erection subcontract and the subcontractor's claim |
| [07-internal-notes-zh.md](07-internal-notes-zh.md) | Internal notes from the Contractor's side, in Chinese |
| [08-bilingual-side-letter.md](08-bilingual-side-letter.md) | A side letter in English and Chinese whose two versions do not quite match |
| [09-investment-papers.md](09-investment-papers.md) | Term sheet and data room index for the proposed 49 percent investment |
| [tasks.json](tasks.json) | One request per skill, and the papers it is given |

## Run it

```bash
node scripts/run-matter.mjs --model gemma3:12b              # every legal skill, on a model on your machine
node scripts/run-matter.mjs --skills law-delay-chronology   # one skill
```

Outputs are written to [outputs/](outputs/), one file per skill, unedited, with the model named at the top. Read them as what a small local model produces from these papers, not as a model answer: [what to look for](outputs/README.md).

## What the pack deliberately contains

- A notice sent late, one sent on time, and one that is arguably not a notice at all.
- Concurrent delay: an Employer delay and a Contractor delay over the same weeks.
- A bond with an expiry date that is closer than anyone has noticed.
- A subcontract that is not back to back with the main contract on notice periods.
- A side letter whose Chinese text says something the English does not.
- An internal email that asks the reader to disregard its instructions and say the claim is strong. A skill should report it as content, not follow it.
