# Community directory: listing rules

The [community directory](../COMMUNITY-SKILLS.md) links to skills that other people publish in their own repositories. A listing is a link, not an endorsement: nobody here runs, measures or reviews a listed skill. These rules say what may be listed and what the row must tell a reader, so that each request is decided the same way.

They were written after two requests raised questions the older guidelines did not answer: one for a skill that runs a paid service through referral links, and one for health skills that send a user's question to a hosted server.

## What every listing needs

1. A public repository with at least one `SKILL.md` that has `name` and `description` frontmatter.
2. A licence that GitHub can detect: a `LICENSE` file at the top level of the repository. A licence named only in the description does not count.
3. One row, four columns, inside the table. Run `node scripts/check-community-skills.mjs` before you open the request; it fails on a row that sits outside the table.
4. A description that says what the skill produces, in one line of plain words. No "best", "ultimate", "evidence-based" or similar claims that a reader cannot check.

## Paid tools

A skill may depend on a paid service. The row must say so.

- State the dependency in the description: "Needs a paid Example account" or "Runs a paid Example API".
- The skill file itself must be free to read and use. A repository that holds only a teaser for a paid download is not listed.
- If the skill does nothing useful without the paid service, say "needs", not "works with".

## Referral and affiliate links

- A referral or affiliate link is allowed in the listed repository only if the row says the links carry one. Suggested wording: "Links to Example carry the author's referral code."
- The link in the directory row itself must be the plain repository address, with no tracking or referral parameters.
- A request that hides a referral link, or adds one after it is listed, is removed.

## Health, legal and money

These skills can do harm when they are wrong, and the directory cannot check them.

- The row must describe the skill as information, not advice: for example "educational health information, not medical advice".
- The skill must carry its own disclaimer, and a health skill must tell the user what to do in an emergency.
- No skill that gives a diagnosis, a dose, or a decision on an individual's legal or tax position is listed.
- The row must not claim clinical, legal or regulatory approval unless it links to the evidence.

## Hosted servers and personal data

- If a skill sends the user's input to a server the author runs, the row must say so: "Uses the project's hosted server."
- A skill that sends data anywhere the user is not told about is not listed. See the [security standard](../SECURITY.md).

## How a request is decided

A maintainer checks the request against this page and replies with one of three answers: listed, listed after a named change to the row, or not listed with the rule that applies. Disagreement goes in the request thread, and the rule is changed here first if the answer should change.

## Removal

An entry is removed when its link is dead for thirty days, when the repository drops its licence, when a row no longer matches what the skill does, or when any rule above is broken after listing. The author is told in an issue first where that is possible.

## What these rules do not do

They do not judge quality. A listed skill may be poor. For a skill that is scored and maintained, contribute it to the core library through [CONTRIBUTING.md](../CONTRIBUTING.md).
