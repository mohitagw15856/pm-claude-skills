# Sample matter: Maravel Port container terminal

An invented joint venture and supply dispute. Where [Kestrel Ridge](../kestrel-ridge/README.md) is a construction claim, this one is a transaction that has started to go wrong: a consortium, a concession, a lender, a crane supply contract, and a bilingual shareholders' agreement whose two versions disagree. Fourteen legal skills have a request here, chosen because this set of papers tests them harder than the first matter does.

**Everything here is fiction.** The country, the companies, the people, the contracts and the figures are made up. The extracts are written for this pack and are not taken from any standard form. Nothing here states the law of any place.

**No output has been produced for this matter yet.** The papers and the requests are ready; nobody has run them.

## The story in ten lines

- The **Commonwealth of Maravel** (invented, an island state) granted a 30-year concession to build and run a second container terminal at Port Solenne.
- The concession company is **Solenne Terminal Co. Ltd** ("STC"). Its shareholders are **Donghai Port Investment Co., Ltd** ("DPI", 51 percent, a Chinese state-owned port operator) and **Maravel Maritime Holdings plc** ("MMH", 49 percent, a local listed company).
- The shareholders' agreement was signed in English and Chinese. The reserved matters list and the deadlock clause are not the same in the two versions.
- STC ordered six ship-to-shore cranes from **Jiangnan Heavy Lift Co., Ltd** ("JHL") for USD 68.4 million. Two were delivered 11 weeks late; one failed its load test.
- The lender, **Meridian Infrastructure Bank** ("MIB"), has asked whether the delay is an event of default under the facility and has paused the third drawdown.
- The concession requires the first berth to be operating by 30 June 2026 or the Port Authority may levy daily charges and, after 180 days, terminate.
- MMH says DPI approved the crane contract without the board vote the English version requires. DPI says the Chinese version did not require one.
- The terminal operating system will send vessel, cargo and crew data from Maravel to DPI's operations centre in Ningbo.
- One of JHL's sub-suppliers of drive systems has an owner who appeared on a restricted list in one jurisdiction in January 2026.
- Today, for the purpose of every exercise, is **16 March 2026**.

## The papers

| File | What it is |
|---|---|
| [01-concession-extracts.md](01-concession-extracts.md) | The concession agreement: milestones, charges, step-in and termination |
| [02-shareholders-agreement-bilingual.md](02-shareholders-agreement-bilingual.md) | Reserved matters, deadlock and language clauses, in English and Chinese |
| [03-crane-supply-contract.md](03-crane-supply-contract.md) | The supply contract extracts and the delivery record |
| [04-facility-extracts.md](04-facility-extracts.md) | The loan facility: conditions to drawdown, events of default, the lender's letter |
| [05-correspondence.md](05-correspondence.md) | Letters and emails between the shareholders, the supplier and the lender |
| [06-board-notes-zh.md](06-board-notes-zh.md) | DPI's internal notes, in Chinese |
| [tasks.json](tasks.json) | One request per skill, and the papers it is given |

## Run it

```bash
node scripts/run-matter.mjs --matter maravel-port --model gemma3:12b --privileged   # on a model on your machine
node scripts/run-matter.mjs --matter maravel-port --plan                             # what would run; calls nothing
```

Outputs go to `outputs/` beside the papers, each with a receipt. Publish them unedited, as for Kestrel Ridge.

## What a good answer notices

A reader checking an output can look for these. They are in the papers; none needs outside knowledge.

- The English reserved matters list has a USD 25 million threshold for contracts; the Chinese version says 2.5 亿美元 (USD 250 million). The crane contract is USD 68.4 million, so the two versions give opposite answers.
- The language clause in English says the English version prevails; the Chinese says both are equally authentic.
- The supply contract caps delay damages at 10 percent of the price of the delayed cranes, not of the whole contract.
- The facility's event of default is tied to the concession's Long Stop Date, not to the first berth milestone; the lender's letter runs the two together.
- Clause references in the Chinese internal notes are to the Chinese version's numbering, which is one ahead of the English from clause 9 on.
