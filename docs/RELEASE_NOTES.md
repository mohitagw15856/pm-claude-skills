# v94.0.0: Proof and a face

**1,876 skills across 236 bundles** (unchanged from v93.0.0).

This release adds no skill. It does two things: it measures the library with no model and publishes what it found, including the parts that are not flattering, and it gives the project a face.

**Honest status:** nine of twenty items are measured on the whole library, three more are built and tested, three are built and waiting for a model run nobody has started, four are partly built and one is a draft. The number that matters most, whether a skill improves an answer, is still not measured.

Start here: **[the ledger](docs/PROOF-AND-A-FACE.md)** · [library facts](docs/LIBRARY-FACTS.md) · [routing](docs/ROUTING.md) · [meet Simo](docs/BRAND.md)

## Meet Simo 司墨

The project has a mascot: a small cartoon lawyer in the black robe and red scarf worn in court in China, with round glasses and a plum blossom in her hair. She reads everything twice, which is what the library is for. Eleven poses, a mark, a site icon and a social image, all generated from one file. [The brand guide](docs/BRAND.md) says who she is and how to use her.

## What measuring found

- **The library does not fit in a context window.** The descriptions of every skill come to about 237,670 tokens, more than a 200,000-token window. Any agent that "loads the library" is loading part of it. A ceiling now stops that number growing.
- **English routing is weak.** On sixty requests phrased the way people ask, the keyword ranker the MCP server uses puts the expected skill first 3.3% of the time. It had been tuned on Chinese requests, where it does well, and had never been scored in English. A new ranker that also reads skill bodies reaches 21.7% first and 56.7% in the first five. It is not yet wired in. [The page](docs/ROUTING.md) lists every miss.
- **Nine in ten skills are instructions only.** 1,711 skill files hold nothing but text, 108 add reference files, 73 bundle scripts that stay local, and none bundles a script that reaches the network or the shell. No skill folder holds an image.
- **Outputs mostly follow their skills, as far as a script can tell.** Of 330 instructions in the 21 published outputs, a script can check 141: 133 were followed, 5 were not, 3 were not reached. The other 189 need a reader.

## Built and waiting for a run

- **Paired tests** (`scripts/paired-bench.mjs`): eight tasks, each run with the skill and without, scored by a verifier that needs no judge.
- **Novelty** (`scripts/novelty.mjs`): give a model only a skill's title, then mark which of the real skill's instructions it did not write.

Both talk only to a model on your own machine and refuse any other address.

## For agents that run for hours

`node scripts/long-run.mjs`: checkpoints read from a skill's own phases, an evidence pack that ties each decision in an output to the paper and line behind it, a review budget sized to risk and to whether an action can be undone, and a signed commitment record that will not sign over its stated authority.

## Also

- A draft report with the measured figures, for the owner: `docs/paper/measuring-a-skill-library.md`.
- `data/skill-compat.json`: which skills declare a predecessor and which are alternatives to choose between.

## Upgrade

```bash
npx pm-claude-skills@94.0.0 --help
```

Nothing changes for existing skills.
