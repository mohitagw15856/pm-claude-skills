# v98.1.0: Sixty-five widget prompts

**1,882 skills across 237 bundles** (the same as v98.0.0: no skill was added, changed or removed).

Claude can make a Home Screen widget on iPhone, iPad and Android, and a widget cannot be shared. So this release shares prompts: fifty more, which makes 65, each one ready to paste into a Claude chat.

**Honest status:** one of the 65 has been run on a real phone. The other sixty-four are marked `ready`, which means written to the seven lines and passing the check, and not yet on a phone. No picture in the track is drawn or generated; both are captures from the maintainer's iPhone.

Start here: **[all 65 prompts](docs/widgets/README.md)** · [the gallery](https://mohitagw15856.github.io/pm-claude-skills/widgets.html) · [the limits, in one file](docs/widgets/LIMITS.md)

![A word of the day widget made by Claude from one of these prompts](docs/widgets/briefs/word-of-the-day.jpg)

## The fifty, by theme

| Theme | How many | For example |
|---|---:|---|
| An agent that works while you are away | 10 | [Overnight report](docs/widgets/briefs/agent/overnight-report.md), [Who is waiting on me](docs/widgets/briefs/agent/waiting-on-me.md), [Quiet widget](docs/widgets/briefs/agent/quiet-widget.md) |
| Time, seen differently | 10 | [Life in weeks](docs/widgets/briefs/time/life-in-weeks.md), [Deep work left today](docs/widgets/briefs/time/deep-work-left.md), [Time capsule](docs/widgets/briefs/time/time-capsule.md) |
| Learning that adapts | 5 | [One flashcard](docs/widgets/briefs/learn/one-flashcard.md), [Phrase for the trip](docs/widgets/briefs/learn/phrase-for-the-trip.md) |
| The world, as one verdict | 7 | [Go outside?](docs/widgets/briefs/world/go-outside.md), [Look up tonight](docs/widgets/briefs/world/look-up-tonight.md), [Is my site up](docs/widgets/briefs/world/is-my-site-up.md) |
| For a repository and its maintainers | 6 | [Star velocity](docs/widgets/briefs/maker/star-velocity.md), [New contributor waiting](docs/widgets/briefs/maker/new-contributor-waiting.md) |
| One tap | 5 | [Log one thing](docs/widgets/briefs/tap/log-one-thing.md), [Focus block](docs/widgets/briefs/tap/focus-block.md) |
| China, and Simo | 5 | [Is this weekend a working day?](docs/widgets/briefs/china/working-saturday.md), [Simo's slip of the day](docs/widgets/briefs/china/simo-puzzle.md) |
| Getting round "no sharing" | 2 | [Whose turn](docs/widgets/briefs/shared/whose-turn.md), [Team mood dot](docs/widgets/briefs/shared/team-mood-dot.md) |

## What else changed

- **A page for each prompt** on the site, a gallery grouped by theme, and all of them in the sitemap.
- **`untested` became `ready`.** The rule behind it is unchanged: `tested` needs a device and a real screenshot, and `node scripts/check-widgets.mjs` refuses anything else.
- **A second capture** of the word-of-the-day widget, at a larger size.
- **Data for the briefs that read this site**: make-up working days, solar terms, exam dates, sponsor places and Simo's puzzles, in `widgets.json`.
- **The README's widgets section** is now one line of counts and a real picture.

## Not tested

- Sixty-four of the 65 prompts on a phone.
- Any scheduled task that the "agent" prompts describe.
- The public sources from inside a widget; they answered from a laptop on 2026-12-29.
- No model was called.

## Help wanted

Run one prompt, then [send the device and a screenshot](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=widget-brief.yml). That is what turns `ready` into `tested`.

## Install

```bash
npx pm-claude-skills add pm-widgets
```
