# What we accept

This is how a request for a new skill, or a pull request adding one, is judged. It exists so that a yes or a no comes with a reason anyone can check in advance.

## A skill is accepted when it meets all of these

1. **One job.** It produces one kind of finished work for one kind of reader. If the description needs "and" three times, it is several skills.
2. **Not already here.** Search [SKILLS.md](../SKILLS.md) for the name and for the job under another name. An overlap with an existing skill needs a clear statement of the difference, or it becomes an improvement to that skill instead.
3. **Tool-neutral.** It works in any assistant that reads a skill file. It does not depend on one product, one company's service or an outside reference file.
4. **Not named after a product or project.** The name describes the job. Skills that exist to point at a product belong in the [community list](../COMMUNITY-SKILLS.md), which is the right place for them.
5. **Plain text only.** A `SKILL.md`, with an optional helper script in the Python standard library. No network calls, no secrets, no executable downloads.
6. **Honest about what it cannot know.** It asks for missing inputs or marks gaps. It never tells the model to supply a number, a name, a law or a date that the user did not give.
7. **Follows the standard.** The sections and checks in the [authoring standard](../SKILL-AUTHORING-STANDARD.md), and it passes `npm run check`.
8. **Comes with a case.** One realistic request the skill should handle, added to `evals/cases.json`.

## Extra care for some subjects

Skills about health, law, money, immigration or safety must say what they are not (not advice, not a diagnosis), must tell the reader to check the current official source, and are listed for [expert review](EXPERT-REVIEW-PROGRAM.md).

## Reasons a request is declined

| Reason | What to do instead |
|---|---|
| It covers several unrelated jobs | Propose the one that matters most, alone |
| It is tied to a named product or repository | Add the product to the community list, or propose a neutral skill for the job |
| An existing skill already does it | Open a pull request improving that skill |
| It needs a network call or a key to work | Describe it as an integration under `integrations/`, or keep it in your own repository |
| It asks the model to state facts that change (rates, limits, deadlines) from memory | Rewrite it to take those facts as input |

A decline is about the request as written. A narrower or neutral version is welcome, and the reply will usually say what that version would be.

## How long it takes

Requests are read within about a week. Pull requests from first-time contributors need a maintainer to approve the automated checks before they run, so the first result can take a day or two.
