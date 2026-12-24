# Matter trackers for Feishu, WPS and Excel

Three blank tables whose columns match what three legal skills produce, so a tracker a model drafted can be pasted into a table a team keeps.

| File | Pairs with | What it tracks |
|---|---|---|
| [notice-tracker.csv](notice-tracker.csv) | `law-contract-notice-tracker` | Every notice the contract requires: who, how, by when, and what follows if it is late |
| [variation-log.csv](variation-log.csv) | `law-variation-log` | Each variation: who instructed it, in what form, and where it stands |
| [payment-tracker.csv](payment-tracker.csv) | `law-payment-certificate-tracker` | Each application: applied, certified, paid, and what was held back |

Each file has two header rows: the English column names exactly as the skill writes them, then the Chinese. Delete whichever row your team does not need.

## Import

- **Feishu Base (飞书多维表格):** New table > Import > CSV. Set "Period, as worded" and "Wording (quoted)" to text, not date: they hold the contract's own words.
- **WPS and Excel:** open the file. The files start with a byte-order mark so Chinese shows correctly.

## Fill it from a skill

Ask the skill for its table, then paste the rows under the headers. The columns are in the same order; the notice tracker adds four of its own at the end (sent on, sent how, evidence, status) for the team to fill in. To run a skill over a whole column of an existing sheet, see [the spreadsheet route](../sheets/README.md).

## What these are not

The trackers record what the papers say. They do not compute a deadline: "Period, as worded" is copied from the contract, and the date it produces is for the responsible lawyer to work out and verify. The Chinese headers were written by an AI assistant and have not been reviewed by a legal translator.
