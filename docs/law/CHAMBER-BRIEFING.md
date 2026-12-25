# A twenty-minute briefing for a chamber's legal committee

A talk and a one-page handout for the legal or compliance committee of a foreign chamber of commerce in Beijing. The audience is general counsel and partners. They have heard a great deal about AI and seen very little that they could check for themselves in the room.

This is a draft for the repository's owner to give. Nobody has been approached and no talk has been given.

## The one idea

Do not ask the room to trust a model. Show them four mistakes in a contract, found in a second by something that has no model in it, on a page that cannot send the contract anywhere. Then say what the models add, and what nobody has yet proved.

## Running order

| Minutes | What happens |
|---|---|
| 0 to 2 | "I am going to show you a contract with four mistakes in it. I would like you to find them." Hand out papers 02 and 03 of [Selwa Corridor](../../examples/matters/selwa-corridor/README.md) |
| 2 to 6 | The room reads. Ask for a show of hands at one, two, three and four found |
| 6 to 9 | Open the [contract checker](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html), drop both papers on it. All four appear. Then open the browser's network tab: nothing was sent |
| 9 to 12 | What it did not find: the Chinese clause that drops a limit, and the language clause that says something different in each version. "That is the part that needs a lawyer, and it is where the skills come in" |
| 12 to 15 | One skill, one published output, and its [warranty card](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html): what it has been tested on and what it has not |
| 15 to 18 | The three questions every committee member should ask of any legal AI tool, below |
| 18 to 20 | The ask: one lawyer in the room to review one skill and be named for it. See [REVIEWERS.md](REVIEWERS.md) |

## Three questions to ask of any tool

1. **Where does the document go?** If the answer is not "nowhere", who holds it, where, and for how long?
2. **What has it been tested on, and who checked?** Ask for the output, not the demonstration.
3. **What does it do when it does not know?** A tool that never says "I cannot tell from these papers" is not being careful.

## The handout (one page)

**What you saw.** Five document checks running in a browser with no model and no network. Free, open source, MIT licence.

**Try it.** https://mohitagw15856.github.io/pm-claude-skills/law-checker.html

**What it is.** A library of instructions ("skills") that tell an AI model how a careful practitioner organises a piece of cross-border legal work, with ten document checks that need no model.

**What it is not.** Legal advice, or a source of law. No skill states a rule; points of law go to qualified counsel. No skill has yet been reviewed by a qualified lawyer, and none has been measured against asking a model directly. The library says this on every card.

**What we are asking.** One hour from one qualified lawyer to review one skill and one of its outputs, and to be named for it.

**Source.** https://github.com/mohitagw15856/pm-claude-skills

## Before the day

- Rehearse on the venue's network. The checker works with no connection once the page is saved; save it.
- Print the two papers. The exercise does not work on a shared screen.
- Do not name any firm or client, and do not use a real contract.
