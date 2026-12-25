# Sample matter: Selwa Corridor expressway

An invented overseas EPC project run from a Beijing head office. Where [Kestrel Ridge](../kestrel-ridge/README.md) is told from the site and [Maravel Port](../maravel-port/README.md) from the boardroom, this one sits between the two: a project team abroad, a legal department in Beijing that must approve anything to do with a bond, a subcontractor about to walk off, and an employer who has started the clock on termination.

**Everything here is fiction.** The country, the companies, the people, the contracts and the figures are made up. The extracts are written for this pack and are not taken from any standard form. Nothing here states the law of any place.

**No model output has been produced for this matter yet.** The papers and the requests are ready; nobody has run them.

## The story in ten lines

- The **Republic of Tamaris** (invented) awarded **North Capital Engineering Group Co., Ltd**, a state-owned contractor headquartered in Beijing, a USD 246,000,000 contract to design and build a 118 km expressway.
- The Employer was to hand over the middle section of the route by 1 September 2025. It handed it over on 12 December 2025, 102 days late.
- The site manager emailed the Engineer on 9 September 2025. The formal notice of claim went on 24 October 2025. The contract gives 28 days. The Engineer says the claim is barred.
- On 5 January 2026 the Employer said the Contractor was 140 days behind, served a notice to correct, and threatened to call the USD 24,600,000 Performance Security within 14 days.
- The advance payment guarantee still stands at USD 14,760,000 and expires on 30 June 2026.
- The earthworks subcontractor claims USD 3,200,000 for standing idle and will suspend on 26 January 2026 unless paid on account.
- The subcontract was signed in English and Chinese. The two versions do not say the same thing.
- Head office in Beijing has told the project team that it may not deal with the bonds or admit responsibility without written approval.
- Interim payment certificate 17 has been unpaid since November 2025.
- Today, for the purpose of every exercise, is **12 January 2026**.

## The papers

| File | What it is |
|---|---|
| [01-epc-contract-extracts.md](01-epc-contract-extracts.md) | The main contract: access, time, damages, price, termination, claims |
| [02-head-office-instruction-zh.md](02-head-office-instruction-zh.md) | The legal department's instruction to the project team, in Chinese |
| [03-subcontract-chain.md](03-subcontract-chain.md) | The earthworks subcontract in English and Chinese, and the subcontractor's claim |
| [04-bonds.md](04-bonds.md) | The Performance Security and the Advance Payment Guarantee |
| [05-correspondence.md](05-correspondence.md) | Six letters and emails, September 2025 to January 2026 |
| [06-programme-and-payments.md](06-programme-and-payments.md) | Planned against actual dates, and the payment record |

## What the document checks find, with no model

Four mistakes were planted in these papers. Each is the kind a tired reader misses, and each is found in under a second by `scripts/law-check.mjs`. The repository's tests assert all four.

| Command | What it reports |
|---|---|
| `node scripts/law-check.mjs amounts examples/matters/selwa-corridor/02-head-office-instruction-zh.md` | The counter-guarantee is written 壹亿柒仟贰佰万元整 (172,000,000.00) beside ¥172,800,000.00 |
| `node scripts/law-check.mjs bilingual examples/matters/selwa-corridor/03-subcontract-chain.md` | Clause 11: 21 days in English, 14 in Chinese |
| `node scripts/law-check.mjs entities examples/matters/selwa-corridor/03-subcontract-chain.md` | The Contractor's credit code has the wrong check character, and the subcontractor's name is spelled two ways |
| `node scripts/law-check.mjs outbound examples/matters/selwa-corridor/02-head-office-instruction-zh.md` | A mobile number, before the paper goes to any hosted model |

What the checks do not find: the Chinese version of clause 12 drops the words that limit standby costs to what the Contractor recovers, and clause 15 says the versions rank equally where the English says English prevails. Those are differences of wording, and wording is what the skills and a lawyer are for.

## The requests

[tasks.json](tasks.json) holds 14 requests, one per skill. To see what would run without running anything:

```bash
node scripts/run-matter.mjs --matter selwa-corridor --plan
```
