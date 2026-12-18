# Spend ledger: limits and a record for an agent that can buy

When an agent can check out, the limits you gave it should live somewhere you can read, and each charge should be written down. The spend ledger is one JSON file that holds both. Skills such as [purchase-approval-check](../skills/purchase-approval-check/SKILL.md) and [agent-spending-mandate](../skills/agent-spending-mandate/SKILL.md) can read it; `pm-claude-skills spend` checks a purchase against it.

It is a record and a calculator. It cannot pay, stop a card, or talk to a shop, and a "within limits" result is not approval: the charge still needs your yes.

```bash
npx pm-claude-skills spend init --currency GBP --per-purchase 100 --per-month 300 --allow "Acme Paper,Royal Mail"
npx pm-claude-skills spend check --amount 42.50 --merchant "Acme Paper"    # exit 0 within limits, 1 over
npx pm-claude-skills spend log --amount 42.50 --merchant "Acme Paper" --note "A4 paper" --approved-by me
npx pm-claude-skills spend status                                          # this month, with every entry
```

## The file

`./.pm-skills/spend-ledger.json`, or `~/.pm-skills/spend-ledger.json` with `--global`. The shape is fixed by [schemas/spend-ledger.schema.json](../schemas/spend-ledger.schema.json):

```json
{
  "version": 1,
  "currency": "GBP",
  "limits": { "per_purchase": "100.00", "per_month": "300.00" },
  "merchants": { "allow": ["Acme Paper", "Royal Mail"], "deny": [] },
  "entries": [
    { "date": "2026-12-07", "merchant": "Acme Paper", "amount": "42.50", "note": "A4 paper", "approved_by": "me", "within_limits": true }
  ]
}
```

Amounts are strings with two decimal places and are summed in minor units, so totals do not drift. Merchant names are compared without regard to case or extra spaces.

## The rules `check` applies

A purchase is over limits if any of these is true, and `check` lists every one that applies:

1. The amount is more than the per-purchase limit.
2. The amount plus what is already logged this calendar month is more than the monthly limit.
3. The merchant is on the deny list.
4. There is an allow list and the merchant is not on it. An empty allow list means any merchant that is not denied.

`log` records a purchase whether or not it was within limits, and marks it, because a ledger that refuses to record an over-limit charge hides the thing you most need to see.

## Using it with an agent

- Paste the limits into the agent's standing instructions, and keep the file as the record you trust.
- Before a charge, run `spend check` yourself or have the skill quote the limits it checked against.
- After a charge, `spend log` it and keep the [action receipt](../skills/action-receipt/SKILL.md) with it.
- The file never holds card numbers. Do not add them.
