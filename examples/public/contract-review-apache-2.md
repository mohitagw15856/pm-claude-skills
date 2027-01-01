# contract-review, run on the Apache License 2.0

- **Skill:** [`contract-review`](../../skills/contract-review/SKILL.md)
- **Source:** the Apache License, Version 2.0, at <https://www.apache.org/licenses/LICENSE-2.0.txt> (1,581 words), fetched 2027-01-01
- **What the skill was given:** the full text; reviewer role "a company deciding whether to build a commercial product on a library under this licence"; key concern "patents and what we must do when we ship"
- **Who wrote the output:** Claude, following the skill in a Claude Code session on 2027-01-01. No API credit was spent. Nobody has reviewed it, and it is not legal advice.
- **How to check it:** every clause number below is the licence's own. Open the source and read the clause.

---

## Summary

A permissive licence. You may use, change and sell software built on the work, in source or binary form, without paying and without publishing your own code. In return you must keep notices intact and say what you changed. It carries an express patent licence, which ends for anyone who sues over patents in the work. There is no warranty and no liability from the licensor.

## Key terms

| Clause | What it says | Effect for you |
|---|---|---|
| 2 | Perpetual, worldwide, no-charge, royalty-free, irrevocable copyright licence to reproduce, modify, sublicense and distribute | You can ship it inside a commercial product |
| 3 | The same for patents, limited to contributors' claims "necessarily infringed" by their contribution | Protection against patent claims from contributors, for what they contributed |
| 3 | Patent licence ends if you bring patent litigation alleging the work infringes | Suing over the work costs you the patent grant |
| 4(a) | Give recipients a copy of the licence | A shipping obligation |
| 4(b) | Modified files must carry "prominent notices" that you changed them | A process obligation for your engineers |
| 4(c) | Keep copyright, patent, trademark and attribution notices in source you distribute | Do not strip headers |
| 4(d) | If the work has a NOTICE file, include its attribution notices in what you distribute | Easy to miss in a binary or an app |
| 5 | Contributions you send back are under this licence unless you say otherwise | Matters if your staff contribute upstream |
| 6 | No right to use the licensor's trade marks | You cannot name your product after the project |
| 7, 8 | "AS IS", no warranties; no liability for damages | All risk of using the work is yours |
| 9 | You may offer your own warranty or support, on your own behalf only, and must indemnify contributors for it | Your promises to customers are yours alone |

## Risks and points to watch

1. **The NOTICE file (4(d)).** The obligation most often missed. It applies to binaries, and an app store build counts. Check each dependency for a NOTICE file and carry its text into your product's notices screen or documentation.
2. **Marking changes (4(b)).** If you patch the library, each changed file needs a notice. A fork with no such notices is out of compliance.
3. **Patent termination (3).** The clause is triggered by litigation "against any entity", including a counterclaim. If your company holds patents in this area, your patent counsel should know this dependency exists.
4. **Scope of the patent grant (3).** It covers contributors' own claims that their contribution necessarily infringes. It is not a promise that the work infringes nobody's patents.
5. **No warranty (7, 8).** If the library fails in your product, you have no claim against its authors. Your contracts with customers should not promise more than you can stand behind yourself.

## Unusual or missing, compared with a commercial licence

- No governing law or jurisdiction clause. Which law applies would depend on where a dispute arose.
- No term or termination for breach in general; only the patent licence has a stated ending.
- No obligation to publish your own source, unlike copyleft licences.

## Questions to put to a lawyer

- Do our products' notices screens carry the NOTICE text of every dependency under this licence?
- Does clause 3 interact with any patent assertion our company is making or planning?
- Our customer contracts give a warranty. Are we comfortable that clause 9 leaves that entirely with us?

## Assumptions

- The work is used unmodified or lightly patched, and is distributed as part of a product.
- No separate commercial agreement with the licensor exists.
