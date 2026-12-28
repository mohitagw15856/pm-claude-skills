# Skill listing disclosure standard, version 1

A short rule set for any directory that lists other people's agent skills, and for any repository that wants to be listed. It asks one thing: that a reader is told, in the row, what they could not see from the title.

It grew out of this library's own [listing rules](COMMUNITY-LISTING-RULES.md) after four repositories were read by hand in December 2026. It is offered for anyone to copy, change or ignore. It is not an approval scheme and nobody certifies anything.

## The ten disclosures

Each has a key, which is what `scripts/check-listing.mjs` prints.

| Key | A repository has this when | What the listing must do |
|---|---|---|
| `no_licence` | There is no licence file at the top level | Not list it until there is one |
| `no_skill` | No `SKILL.md` carries a name and a description | Not list it: there is nothing to link to |
| `referral` | A link carries a referral, affiliate or partner code | Say that links carry a referral code |
| `tracking` | A link carries a campaign tag | Say that links carry campaign tags |
| `piped_installer` | An installer is fetched and piped straight into a shell | Tell the author; ask for download, check, then run |
| `repoints_agent` | A setting sends the agent's requests to another server | Say that prompts and code go to that server |
| `hosted_server` | A skill or plugin calls the project's own hosted server | Say that it uses the project's hosted server |
| `sponsor_default` | Agent instructions recommend a sponsor unless told otherwise | Say that sponsors are recommended by default |
| `asks_secret` | A skill asks for a key or password in the conversation | Have a person read it before listing |
| `health_legal_money` | A skill is about health, law or money | Say "information, not advice"; the skill needs its own disclaimer |

## Three rules for the directory itself

1. **Pin what was read.** Record the commit that was read when the row was added. A listed repository can change the next day.
2. **Read again.** Re-read pinned repositories on a schedule and say what changed. A change is a reason to look, not a fault.
3. **Say who checked.** A row found clean by a script has been checked by a script. Say so, and say when a person read it.

## Checking your own repository

```bash
git clone https://github.com/mohitagw15856/pm-claude-skills
node pm-claude-skills/scripts/check-listing.mjs --dir /path/to/your/repo --strict
```

Or in GitHub Actions, with the wrapper in [action/listing](../action/listing/):

```yaml
- uses: mohitagw15856/pm-claude-skills/action/listing@main
```

The script reads files and never runs them. It uses no model and no network once the repository is on disk.

## Saying that you follow it

If you want to say so, say it in words in your README: "This repository discloses what the skill listing disclosure standard, version 1, asks for", with a link here. There is no badge on purpose. A badge reads as someone else's approval, and nobody has given any.

## What this standard does not do

- It does not judge whether a skill is good, safe or correct.
- It does not forbid any of the ten things. Most are proper when the reader is told.
- Its patterns are heuristics. They miss things and they match things that are harmless. [A count over public repositories](reports/listing-census.md) says how often each one fires, and what that count cannot show.

Changes to the ten keys will be a new version, so a row that says "version 1" keeps its meaning.
