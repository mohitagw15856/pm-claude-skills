# Sample matter: Lantern Quay instruments

An invented sale of laboratory equipment by a Beijing manufacturer to a buyer abroad, with an arbitration clause that names one Beijing institution in the English version and a different one in the Chinese. The contract says both versions are equally authentic. It is the smallest of the sample matters and the one closest to what a Beijing office sees in an ordinary week.

**Everything here is fiction.** The country, the companies, the people, the contract and the figures are made up. The two arbitration institutions named in the clause are real, because that is what makes the problem realistic; nothing in these papers describes their rules, and none of the requests asks a model to state them. What the mismatch means in law is a question for PRC counsel.

**No model output has been produced for this matter yet.** The papers and the requests are ready; nobody has run them.

## The story in eight lines

- **Jingyao Precision Instruments Co., Ltd** of Beijing sold twelve mass spectrometers to **Norvane Laboratories GmbH** of the Kingdom of Veldmark (invented) for USD 5,760,000.
- The English version gives delivery by 30 September 2025. The Chinese version gives 30 October 2025. The equipment arrived on 22 October 2025.
- The Buyer deducted USD 172,800 as liquidated damages for six weeks of delay. From 30 September to 22 October is 22 days.
- Two of the twelve instruments failed the acceptance test, and the Buyer is withholding the final 10 percent.
- The English version sends disputes to the Beijing Arbitration Commission. The Chinese version sends them to the China International Economic and Trade Arbitration Commission.
- The Buyer's lawyers have given the Seller until 20 January 2026 to agree in writing on one institution.
- The Seller's legal department has listed the questions for outside counsel and has been told not to agree anything without the general manager.
- Today, for the purpose of every exercise, is **12 January 2026**.

## The papers

| File | What it is |
|---|---|
| [01-sale-contract-bilingual.md](01-sale-contract-bilingual.md) | Seven clauses in English and Chinese |
| [02-dispute-correspondence.md](02-dispute-correspondence.md) | Seven letters, October 2025 to January 2026 |
| [03-delivery-and-payment-record.md](03-delivery-and-payment-record.md) | What was delivered and paid, and when |
| [04-internal-note-zh.md](04-internal-note-zh.md) | The Seller's legal department's note, in Chinese |

## What the document checks find, with no model

| Command | What it reports |
|---|---|
| `node scripts/law-check.mjs bilingual examples/matters/lantern-quay/01-sale-contract-bilingual.md` | Clause 5: 30 September 2025 in English, 30 October 2025 in Chinese |
| `node scripts/law-check.mjs amounts examples/matters/lantern-quay/01-sale-contract-bilingual.md` | 伍佰柒拾陆万元整 matches USD 5,760,000 |
| `node scripts/law-check.mjs entities examples/matters/lantern-quay/04-internal-note-zh.md` | The Seller's credit code has the right check character |

What the checks do not find is the point of this matter: the two versions of clause 15 name different institutions. The checks compare numbers, dates and references, not names or wording. That difference is for the bilingual clause aligner and the arbitration clause check, and then for a lawyer.

## The requests

[tasks.json](tasks.json) holds nine requests, one per skill. To see what would run without running anything:

```bash
node scripts/run-matter.mjs --matter lantern-quay --plan
```
