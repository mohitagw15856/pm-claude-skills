---
aliases: ["Global Talent Evidence Map"]
tags: [pm-skills, skill]
skill: global-talent-evidence-map
description: "Map a person's achievements to the criteria of a talent-based visa endorsement, such as the UK Global Talent route for digital technology, and show where the evidence is strong, weak or missing. Use when asked to map my evidence to the Global Talent criteria, am I ready to apply for endorsement, which criteria should I choose, what evidence am I missing, or plan my talent visa evidence. Produces a criteria-by-evidence table, a strength rating for each item with the reason, the gaps and how long each would take to close, a suggested set of documents within the limit, and a brief for each recommendation letter. It is general information, not immigration advice."
---

# Global Talent Evidence Map Skill

Talent visa endorsements are decided on documents. Applicants with real achievements are refused because the evidence did not show them: a list of links, a letter that praises without specifics, metrics with no source, or team results with no sign of what the applicant personally did. This skill lays a person's achievements against the published criteria and is blunt about which items an assessor could verify and which they could not. It organises evidence. It does not predict the outcome, and it is not legal advice. For the letters themselves, use `reference-letter`; for the general document list, use `immigration-document-checklist`.

## What This Skill Produces

- **A criteria map**: each criterion the applicant intends to meet, with the evidence offered for it
- **A strength rating** for each item, with the reason
- **Gaps**: criteria with thin evidence, what would fill each, and roughly how long it takes
- **A document set**: which items to submit within the limit, and which to drop
- **Letter briefs**: for each recommender, what only they can attest to
- **Questions for a qualified adviser**

## Required Inputs

Ask for these if not provided:
- **The route and the current official guidance**, pasted or linked by the applicant. Criteria, document limits and rules change, and the published guidance is the only authority
- **Talent or promise**: which level the applicant is aiming for, and their years of experience
- **The achievements**: products built, roles, open source work, revenue or usage, awards, talks, publications, press, mentoring, investment
- **The proof that exists for each**: links, contracts, analytics, letters, screenshots, dated records
- **What the applicant did personally** in each team achievement
- **Possible recommenders** and how each knows the applicant's work

Work from the guidance the applicant supplies. Do not state a criterion, a document limit, a fee or a processing time from memory as though it were current. If the guidance is not supplied, describe the general shape of such routes, say it must be checked, and continue with the mapping.

## Framework: Would an Assessor Believe It

1. **Read the criteria as written.** Copy each criterion's wording from the guidance. Applicants lose by answering the criterion they imagine.
2. **Choose criteria by evidence, not by preference.** List the evidence for each possible criterion first, then pick the ones where it is strongest.
3. **Rate each item on four questions.** Is it verifiable by a third party? Is it recent enough for the route? Does it show the applicant's own contribution? Does it show impact beyond their employer or their own project? Strong items answer yes to all four.
4. **Prefer external proof.** A contract, a published article, an analytics export with a visible source, a letter from someone senior outside the applicant's company. Self-written descriptions are the weakest evidence.
5. **Make personal contribution explicit.** For team work, state what the applicant decided, built or led, and attach something that shows it. Where work was done with AI tools or by a team, say plainly which decisions and outcomes were the applicant's.
6. **Use numbers with sources.** A figure with a dated, named source. An unsourced number invites doubt about everything near it.
7. **One document, one job.** Check whether the guidance allows a document to support more than one criterion, and plan the set so each criterion stands on its own.
8. **Brief the letters.** Each recommender should attest to things they personally saw, with specifics and dates, and explain who they are. Three letters saying the same general praise count as one.
9. **Name the gaps honestly.** For each weak criterion, say what evidence would fix it and whether it can be produced in weeks or needs months of real work.
10. **Recommend professional advice** where the case is borderline, unusual, or a refusal would be costly.

## Output Format

# Evidence Map: [route] · [talent or promise]

*General information to help organise evidence. Not immigration advice. Criteria and rules are taken from the guidance supplied on [date] and must be checked against the current official version.*

**Overall:** [which criteria are well evidenced, which are not, in two sentences]

## Criteria Map
| Criterion (as worded in the guidance) | Evidence offered | Strength | Why |
|---------------------------------------|------------------|----------|-----|

## Each Item, Tested
| Item | Third-party verifiable | Recent | Shows personal contribution | Impact beyond own organisation |
|------|------------------------|--------|-----------------------------|--------------------------------|

## Gaps
| Criterion | What is missing | What would fill it | Time needed |
|-----------|-----------------|--------------------|-------------|

## Suggested Document Set
| # | Document | Supports | Keep or drop |
|---|----------|----------|--------------|

## Letter Briefs
| Recommender | How they know the work | Only they can attest to | Specifics to include |
|-------------|------------------------|-------------------------|----------------------|

## Ask a Qualified Adviser
[Questions where the guidance is unclear or the case is borderline]

## Quality Checks

- [ ] Each criterion is quoted from the guidance the applicant supplied
- [ ] Every evidence item is rated on the four questions, with a reason
- [ ] Personal contribution is stated for every team or AI-assisted achievement
- [ ] Every number has a source and a date
- [ ] Gaps include what would fill them and how long it takes
- [ ] No criterion, limit, fee or timing is asserted from memory as current
- [ ] The output says it is not immigration advice and does not predict the decision

## Anti-Patterns

- [ ] Do not tell the applicant they will or will not be endorsed
- [ ] Do not present a self-written summary as evidence
- [ ] Do not let a team result stand in for a personal one
- [ ] Do not pad the set with weak documents; they dilute the strong ones
- [ ] Do not draft a letter that claims things the recommender did not witness
- [ ] Do not invent or inflate any achievement or figure

## Example Trigger Phrases

- "Map my evidence to the Global Talent criteria."
- "Am I ready to apply for endorsement?"
- "Which optional criteria should I choose?"
- "What evidence am I missing for a talent visa?"

Run this skill in your browser: https://mohitagw15856.github.io/pm-claude-skills/skill/global-talent-evidence-map.html

---
<!-- Run as an AI-plugin prompt. {{selection}} is the Text Generator / Templater
     variable for the highlighted text; replace it with your plugin's equivalent
     (e.g. {} in Copilot for Obsidian), or paste your input there manually. -->
Apply the skill above to the following input:

{{selection}}

<!-- pm-claude-skills v84.2.0 | skill: global-talent-evidence-map | source: skills/global-talent-evidence-map/SKILL.md | sha256: 26fade7939f37118d17416362abaf981b1800c263a00d4677bf4cdc182fa6864 | licence: MIT
     verify: this hash is published at https://mohitagw15856.github.io/pm-claude-skills/.well-known/agent-skills.json -->
