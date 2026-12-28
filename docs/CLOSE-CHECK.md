# Month-end checks with no model

`scripts/close-check.mjs` runs six checks on month-end papers. Each one reports where a set of figures disagrees with itself. None states an accounting rule, and none says how anything should be treated: a person decides what each finding means.

It is built the way the [legal checks](SHARP-TOOLS.md) were. A model is good at explaining a variance and poor at adding a column, so the adding is done by a script that cannot be talked out of the answer.

| Check | Reads | Reports |
|---|---|---|
| `balance` | A trial balance | Debits against credits, a line with both, and two hints: a difference that divides by 9, and a line that is exactly half the difference |
| `journal --period 2027-01` | A journal | Entries that do not balance, entries with one line, entries with lines on two dates, lines outside the month, repeated lines |
| `reconcile` | A ledger and a bank statement | What matched, what is in one and not the other, and items that cleared more than `--days` apart |
| `rollforward` | Opening balances, movements, closing balances | Accounts where opening plus movements is not closing, and accounts missing from the closing list |
| `duplicates` | An invoice list | The same number twice, one number written two ways, and two numbers for the same supplier, day and amount |
| `foots` | A report in Markdown | Table totals that are not the sum of their rows |

```bash
node scripts/close-check.mjs reconcile ledger.csv bank.csv --days 3
node scripts/close-check.mjs foots month-end-pack.md --strict     # exit 1 when anything is found
```

Files are CSV with a header row. Column names are matched loosely (`Debit`, `debit`, `DR`; `Amount`, `value`). Money is held in pence, so tenths add up. A figure or date the script cannot read is reported as unreadable, not skipped.

## Try it on planted mistakes

[tests/fixtures/close/](../tests/fixtures/close/) holds a small set of invented papers with at least one mistake planted in each. Every check finds its mistake; the batch test fails if one stops.

## What it does not do

- It does not know any accounting standard, tax rule or company policy.
- It does not read spreadsheets or PDFs. Export to CSV first.
- "Nothing found" means the figures agree with each other, not that they are right. Two wrong figures that agree pass every check.
- It has been run on invented papers only. Nobody has yet run it on a real month-end.

No new skill was added for this. The existing finance skills (`budget-variance-analysis`, `financial-due-diligence`, `financial-model-narrative`) are unchanged; use `foots` on what they write.
