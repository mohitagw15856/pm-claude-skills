# Retirement policy: does each skill still earn its place?

Models improve. A skill that once made a clear difference can become instructions the model no longer needs, while still adding its text to every request. This policy says how we find that out and what we do about it.

## The rule

For each skill, and separately for its slim version, look at the measurements in the [uplift ledger](https://mohitagw15856.github.io/pm-claude-skills/uplift.html) that are:

- **current**: the skill has not been edited since it was measured;
- **judged**: a blind judge compared the answers with and without the skill;
- **large enough**: at least six comparisons;
- **the latest for that model.**

Then:

| Result | Verdict | What happens |
|---|---|---|
| Not preferred more often than not, on three or more models | **Under review** | A person reads the comparisons and chooses one of the actions below |
| Preferred more often than not, on three or more models | **Earning its place** | Nothing, until the skill is edited or new models are measured |
| Anything else | **Not enough data** | Nothing. Absence of evidence is not a verdict |

The verdict is computed by `scripts/uplift-ledger.mjs` and tested there. It is a prompt for a person. Nothing is removed automatically.

## What "under review" can lead to

1. **Slim it.** Often the long version loses and a short one does not. Write or revise `SLIM.md` and measure that.
2. **Narrow it.** Keep the part that a model does not do unaided, such as a fixed structure or a hard rule, and cut the general advice.
3. **Label it.** State on the skill's page that current models may not need it, and for which models that was measured.
4. **Retire it.** Mark it deprecated with a pointer to what to use instead. Old links keep working.

## Limits we are honest about

- A judge's preference is an opinion about two texts. It does not show which document a person would have been able to use.
- A skill can lose on quality and still be worth keeping for consistency: the same sections in the same order every time. If that is the reason, say so on the skill's page.
- Small local models and large hosted models behave differently. A verdict names the models it rests on.
- Three models and six comparisons are thresholds we chose. They are deliberately low enough to act on and should be raised as more measurements arrive.

## Adding evidence

Anyone can add a measurement: see "Add a measurement" on the uplift page, or run `node scripts/measure-local.mjs` for a free run on your own machine. The format is specified in [RFC 0004](rfcs/0004-skill-measurement-receipt.md).
