# Skill Authoring Standard

This is the canonical structure every skill in this library follows. It exists so
that hundreds of skills feel like one coherent product rather than a folder of loose prompts,
and so contributors know exactly what "done" looks like. If you are adding or editing a
skill, match this standard.

It complements [CONTRIBUTING.md](CONTRIBUTING.md) (how to submit) — this document is
about *what a good skill contains*.

**Raising a skill to flagship quality?** This standard is the floor. The depth bar —
process loops with completion criteria, composition into spines, progressive
disclosure, load-bearing prose — is in [docs/AUTHORING-DEPTH.md](docs/AUTHORING-DEPTH.md),
with the [product-decision spine](docs/craft/product-decisions.md) as the worked example.

---

## 1. File layout

```
skills/
  your-skill-name/
    SKILL.md            # required — the skill itself
    scripts/            # optional — stdlib-only helper programs
      your_helper.py
```

- One skill per folder. Folder name = skill name = `name` in the frontmatter.
- Use lowercase, hyphenated names (`customer-journey-map`, not `CustomerJourneyMap`).
- A skill must be useful with `SKILL.md` alone. Scripts are an enhancement, never a
  prerequisite.
- **Never hand-edit `exports/`.** Those platform files (e.g. ChatGPT `SYSTEM_PROMPT.md`)
  are generated from the `SKILL.md` body by `scripts/build-exports.mjs`. Edit the source
  skill and regenerate; CI fails if they drift.

## 2. Frontmatter (required)

```yaml
---
name: your-skill-name
description: "One sentence on what it does. Use when [trigger conditions]. Produces [the concrete output]."
---
```

The `description` is the single most important line — it is all the model sees when
deciding whether to load the skill. It must contain three things:

1. **What** the skill does, in one clause.
2. **Use when…** — explicit trigger phrases a user would actually say.
3. **Produces…** — the concrete artifact, so the model knows the payoff.

Keep it under ~3 sentences. Write triggers from the user's vocabulary, not internal jargon.

### Optional frontmatter

- **`version:`** — a semver string (e.g. `version: 1.2.0`). Optional but recommended for
  skills that change behavior over time; it surfaces in the catalog and lets consumers pin
  or detect updates. Bump it when the skill's output contract changes (not for typo fixes).
  A per-skill change history is generated automatically from git, so you don't hand-maintain
  a changelog — see `npx pm-claude-skills changelog <skill>`.

- **`deprecated:`** / **`supersededBy:`** — mark a retired skill and name the one that
  replaces it. A published skill name never breaks, so retiring is frontmatter, not
  deletion. See [docs/DEPRECATION.md](docs/DEPRECATION.md).
- **`verified:`** — ISO date (`verified: 2026-09-04`) a human last ran the skill against
  a current model and confirmed the output passes the skill's own Quality Checks. Git
  tracks when a skill was *edited*; this records when it was last *known to work* —
  a different and more valuable claim. The staleness board
  (`node scripts/check-staleness.mjs`) ranks skills by whichever is fresher.

## 3. Body sections

Use this section order. Not every skill needs every section, but strong skills include
most of them.

| Section | Status | Purpose |
|---|---|---|
| `# Skill Title` + one-line summary | Required | Restate the value in plain language. |
| What This Skill Produces | Required | Bullet list of the deliverables. Sets expectations. |
| Required Inputs | Required | What to ask the user for if it isn't provided. Prevents guessing. |
| Framework / Formula / Scale | Optional | The method, rubric, weights, or formula the skill applies. |
| Programmatic Helper | Conditional | Required only if the skill ships a script: how to run it and what it returns. |
| Output Format | Required | A concrete template (headings, tables) of the final artifact. |
| Quality Checks | Required | A checklist the output must pass before it's handed over. |
| Anti-Patterns | Required | Explicit "Do not…" rules — the mistakes this skill prevents. |

## 4. Quality bar

A skill is ready to merge when:

- [ ] The `description` has all three parts (what / use when / produces).
- [ ] It solves a **recurring** professional workflow, not a one-off task.
- [ ] It asks for missing inputs rather than inventing them.
- [ ] The output format is concrete enough that two runs look like the same product.
- [ ] It includes **Quality Checks** and **Anti-Patterns** — these are what make a skill
      trustworthy, not just a prompt.
- [ ] Its output template ends with a short **Assumptions and gaps** block: two to four
      bullets naming what was assumed because the input did not say, and what missing
      information would most change the output (one line saying "none" when nothing was
      assumed). This keeps finished-looking output honest about what it is standing on.
      Optional for existing skills; expected for new ones. Flagship examples:
      `prd-template`, `lease-decoder`, `stakeholder-update`, `ship-or-slip`,
      `cn-weekly-report`.
- [ ] Optionally, it ships deterministic pass criteria a PR can check offline: an
      `evals.json` next to the SKILL.md (or `evals/checks/<name>.json`), format in
      [evals/README.md](evals/README.md). CI runs them for changed skills.
- [ ] It works with no setup beyond reading the file (scripts excepted, and those are
      stdlib-only).
- [ ] It passes **SkillCheck**: `node scripts/skillcheck.mjs` reports no errors (warnings
      are advisory). CI runs this on every PR that touches `skills/`.

## 5. Helper scripts (optional)

Some skills ship a `scripts/` folder that computes part of the work. Rules:

- **Standard library only.** No `pip install`. No third-party imports.
- **No network access, no surprise file writes.** Read input, print output.
- Accept input via flags *and* JSON (file or stdin); offer `--json` output for chaining.
- Include a module docstring with runnable examples and a `--help` via `argparse`.
- The script augments the skill — the SKILL.md must still produce a good result without it.

See `skills/rice-prioritisation/scripts/rice_calculator.py` for a reference example.

## 6. Tone and safety

- Write instructions *to the model* ("Ask for…", "Flag any…", "Never write…").
- British or American spelling is fine; be consistent within a skill.
- No prompt injection, no instructions to override model guidelines, no requests to
  collect or transmit user data. See [SECURITY.md](SECURITY.md).

## 7. Execution blocks (optional — for tool-using / computer-use agents)

A skill an agent could *act on* (not just draft from) MAY add an `## Execution` section
with exactly four subsections: **Preconditions**, **Allowed actions**, **Verification**,
**Rollback**. Rules that make it safe:

- **Allowed actions is a closed allow-list** — an agent must not extrapolate beyond it.
- Destructive or outward-facing actions must be gated on explicit human approval in
  Preconditions.
- A runtime without tool access simply ignores the block and produces the document.

Full normative rules live in [SKILLSPEC.md §5](SKILLSPEC.md). Worked examples:
`skills/sprint-planning`, `skills/stakeholder-update`.

## 8. Tiering

New self-contained skills that meet this standard enter as **Stable** (the library's
default tier). **Experimental** is reserved for skills that depend on external services,
scraping, or browser/desktop automation — more setup, more failure modes. Promotion to
**Production-Ready** happens in [TIERS.md](docs/TIERS.md) once a skill has an eval score and
real-world use. Tiering is honest signposting, not a value judgement on effort.
