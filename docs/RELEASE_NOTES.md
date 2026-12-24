# v92.0.0: Trust and horizons

**1,876 skills across 236 bundles** (unchanged from v91.0.0).

This release adds no skill. It builds forty things around the skills that exist: twenty for lawyers and for people working in China, twenty that look further ahead. The aim was to make the library safer to use on confidential work, easier to check, and ready for the tests it has not yet had.

**Honest status:** much of this is built but not run. Thirteen of the forty items are built and covered by their own tests; six are waiting for a run nobody has started or paid for; three hold data marked unverified; six are documents, four of which only the owner can act on. No practising lawyer has reviewed a skill. The comparison of a skill's output with and without the skill has still not been run. Nothing was run on a hosted or mainland model.

Start here: **[the ledger of all forty](docs/TRUST-AND-HORIZONS.md)** · [for a firm's risk committee](docs/law/RISK-COMMITTEE-PACK.md) · [the sealed page](https://mohitagw15856.github.io/pm-claude-skills/sealed.html)

## Confidential work

- **Privileged mode.** `node scripts/run-matter.mjs --privileged` refuses every network address that is not the machine itself, and `node scripts/privileged-check.mjs` reports hosted-model keys and non-local model addresses in the shell before you start. It guards this project's scripts; it is not a sandbox.
- **Redaction before send.** `node scripts/redact.mjs` replaces the names you list, emails, amounts and identifiers, and restores them afterwards from a map kept on your machine. It finds patterns, not meaning.
- **Receipts.** Each new matter output gets a receipt with the hash of the skill text, the model, the papers and the output. `node scripts/check-receipts.mjs` tells you if an output was edited afterwards.
- **A sealed page.** [sealed.html](https://mohitagw15856.github.io/pm-claude-skills/sealed.html) runs five skills on the browser's built-in model under a policy that blocks every network request. Open the browser's network panel and check it. Tried in one desktop Chrome.

## For lawyers

- **No invented authority.** [A script counts](docs/LEGAL-AUTHORITY.md) every case, statute and rule reference in the published outputs. None of the twenty-one states one as fact. Eighteen are marked for a lawyer to verify, and several of those are probably wrong: the mark is a prompt to check, not a check.
- **A second sample matter.** [Maravel Port](examples/matters/maravel-port/README.md): a joint venture with a bilingual shareholders' agreement in which the English threshold is USD 25 million and the Chinese is 2.5 亿美元. Papers and fourteen requests; no outputs yet.
- **Kestrel Ridge in one file.** [The papers and all twenty-one outputs](https://mohitagw15856.github.io/pm-claude-skills/matters/kestrel-ridge.html), made to print.
- **A white paper in English and Chinese.** [law-whitepaper.html](https://mohitagw15856.github.io/pm-claude-skills/law-whitepaper.html), every figure generated from the data. The Chinese half has not been reviewed by a native-speaking lawyer.
- **Working files.** [Tracker templates](integrations/law-trackers/README.md) for Feishu, WPS and Excel, [a skill down a spreadsheet column](integrations/sheets/README.md), [a bilingual glossary](docs/law/GLOSSARY.md) of 76 terms (unreviewed), [a guidance crosswalk](docs/law/BAR-GUIDANCE-CROSSWALK.md) (sources unverified), [a review clinic plan](docs/law/REVIEW-CLINIC.md) and [a moot kit](docs/law/MOOT-KIT.md).

## Further ahead

- **Skills as forms.** [Six skill apps](https://mohitagw15856.github.io/pm-claude-skills/apps/index.html), each generated from the skill's own list of inputs, with no network.
- **An open injection benchmark.** [360 cases](evals/injection-bench/README.md): twelve documents, six ways of hiding an instruction, five languages. No model has been scored on it yet.
- **A fixed task list and a time capsule.** One hundred tasks chosen by hash for [day-one model reports](evals/day-one/tasks.json), and a 2026 capsule that freezes them and the text of the skills they use, to be run again each year. No scores yet.
- **Community scores.** [Send in a score](evals/community-scores/README.md) from your own model; submissions are merged by median and single-source figures are marked. None yet.
- **For agents.** An approval inbox, authority limits (allow, ask or deny), action recipes that queue a draft and never act, skill recalls, per-skill verification against published hashes, forks that follow upstream, and a discovery card beside the skill list.

## For the owner

Drafts only; nothing was published or submitted: [an official account series](docs/china-launch/official-account-series.md), [three screencast scripts](docs/china-launch/bilibili-law-scripts.md), [a Gitee, GVP and OSChina checklist](docs/china-launch/gitee-gvp.md), and [a plan written before the result](docs/papers/legal-uplift-prereg.md) for the with and without comparison.

To produce the missing evidence on your own machine: `node scripts/matter-overnight.mjs` prints the plan (about two and a half hours for Kestrel Ridge on the laptop model used so far) and starts only with `--yes`.

## Upgrade

```bash
npx pm-claude-skills@latest add --tool claude
```

Full list: [CHANGELOG](CHANGELOG.md).
