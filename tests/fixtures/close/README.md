# Month-end papers with mistakes planted in them

Invented figures for `scripts/close-check.mjs`. Every file has at least one mistake put there on purpose, so a check that finds nothing here is broken.

| File | Check | What is planted |
|---|---|---|
| `trial-balance.csv` | `balance` | Two digits swapped in one figure, so debits and credits differ by 9.00 |
| `journal.csv` | `journal --period 2027-01` | One entry that does not balance and is dated in February, one entry with a single line |
| `ledger.csv`, `bank.csv` | `reconcile` | A receipt that cleared ten days late, a receipt never banked, a bank charge never entered |
| `opening.csv`, `movements.csv`, `closing.csv` | `rollforward` | One account whose closing balance is not opening plus movements, one account missing from the closing list |
| `invoices.csv` | `duplicates` | The same invoice number twice, one number written two ways, two numbers for the same supplier, day and amount |
| `report.md` | `foots` | An "Actual" total that is not the sum of its rows |

No company, person or account here is real.
