# A skill in a spreadsheet

Two ways to run a skill down a column of clauses, tickets, reviews or rows of any kind.

## Any spreadsheet: WPS, Feishu, Excel, Google Sheets

Export the sheet as CSV, run one command, open the result. This is the route that works everywhere, including mainland China, and the only one that can keep the text on your own machine.

```bash
# See what would be sent, without calling anything
node scripts/sheet-skill.mjs --in clauses.csv --column Clause --skill law-governing-language-check --dry-run

# On a model on your own machine; --privileged refuses any other address
node scripts/sheet-skill.mjs --in clauses.csv --column Clause --skill law-governing-language-check \
  --model qwen2.5:7b --privileged --out clauses.checked.csv

# On a hosted, OpenAI-compatible model (it costs the caller money and each cell leaves the machine)
node scripts/sheet-skill.mjs --in clauses.csv --column B --skill law-governing-language-check \
  --model deepseek-chat --openai-base https://api.deepseek.com --key-env DEEPSEEK_API_KEY --out clauses.checked.csv
```

The output is the same sheet with one new column. `--names "Party A,Party B"` hides those names, and any amounts and identifiers, in each cell before it is sent and puts them back in the answer. `--limit 5` tries it on the first five rows.

Tested: the CSV handling (quotes, commas and line breaks inside cells, Chinese text, Windows line endings) and the row logic, by `node scripts/sheet-skill.mjs --selftest`. Not tested by the maintainers: a full run against a live model, or opening the result in WPS and Feishu.

## Inside Google Sheets: `=SKILL("name", A2)`

[`skill.gs`](skill.gs) is an Apps Script custom function. Paste it into Extensions > Apps Script, set three script properties (the endpoint, the model, the key), and use `=SKILL("meeting-notes", A2)` in a cell.

It has not been run inside a Google Sheet by the maintainers. Read the notes at the top of the file first: every recalculation is a paid call to the endpoint you set, a slow answer times out at 30 seconds, and the cell's text leaves the sheet. Google Sheets is not reachable from mainland China without a proxy; use the CSV route there.

WPS and Feishu have no equivalent of a custom formula that can call a model, which is why the CSV route exists.

## A skill picker for Google Docs

[`docs-picker.gs`](docs-picker.gs) adds a "PM Skills" menu to a Google Doc. Type what you need, pick a skill, and it copies a ready prompt (the skill, then the text you have selected) for you to paste into Claude. It calls no model and needs no key. The words you search for go to the library's public search address; the selected text stays in your browser.

To try it: in a document open Extensions, then Apps Script, paste the file, save and reload the document.

**Untested.** Written in v98.2.0 and not yet run inside Google Docs by the maintainers. The Word add-in under `integrations/office-addin/` is in the same state.
