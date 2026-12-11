# v88.0.0: Proof and China

**1,819 skills across 225 bundles** (from 1,794 across 220 in v87.0.0).

This release adds less and checks more. Every skill now shows what stands behind it, the skills with nothing behind them are listed, and the Chinese side gains four packs for people who do not sit at a desk all day.

**Honest status:** no skill has been reviewed by a practitioner in its field. Nothing that talks to an outside service was run against that service: the search and page-reading runner, the provider presets, the sponsor-credit backend, the WeCom sidebar and the store kits are built to public documentation and tested offline. The hosted Worker needs a redeploy before its changes are live.

## Proof

- **[Proof page](https://mohitagw15856.github.io/pm-claude-skills/proof.html):** look up any skill and see what is on file: an eval case, a with-and-without measurement, a tester report, a practitioner review. 968 skills have an eval case, 3 have a measurement, none has a review, and 851 have no check at all.
- **[Verified list](https://mohitagw15856.github.io/pm-claude-skills/verified.html):** empty, on purpose, until a practitioner signs one off.
- **[Retirement candidates](RETIREMENT-CANDIDATES.md):** 806 skills with nothing behind them, grouped by bundle. The usual answer is an eval case, not removal.
- **`npx pm-claude-skills team report`:** your team's agreed skills against the same evidence, read locally.
- **`pm-top-50`:** fifty production-ready skills with eval cases, small enough for plugin directories that cap the file count.

## China

- **Four packs, six skills each:** factory floor (shift handover, supplier chasing, daily report, maintenance log, safety briefing, first-article inspection), small shop (review replies, group-buying offers, rota, takings, opening plan, member messages), public sector (minutes, work summary, rectification report, speech draft, bulletin, field research) and parents (zhongkao planning, screen time, holiday study, the results talk, parent-group etiquette, study habits). Plus a register switch skill.
- **Pages:** a [voice page for older users](https://mohitagw15856.github.io/pm-claude-skills/cn-voice.html), [long-image posters](https://mohitagw15856.github.io/pm-claude-skills/cn-long-image.html) and a WeCom sidebar skill finder.
- **Finding the right skill in Chinese:** on 418 everyday requests, `find` puts the right skill first 82% of the time (72% before) and in the top three 95%. The hosted router is unchanged at 72%. The synonym list was written after reading earlier misses, so this is not a clean measure.
- **Translations:** a ranked queue of two hundred, and two new translations. The other 198 are still to do.
- **Tools:** store kits cut to a platform's limits, weekly post drafts, provider presets (`PM_SKILLS_COMPAT_PRESET=deepseek`), ten demo clips in Chinese.
- **[China edition of the annual report](reports/china-2026.md):** what exists, what was checked, what is not known.

## Learned from the companies that write in

- **Skills that look first:** `integrations/live-data` gives a skill search results or a page's text before it writes, with your own key.
- **Free runs on a sponsor's credits**, named under each answer and counted in public.
- **A free route beside every sponsored skill**, enforced by a check.
- **[Sponsor statistics](https://mohitagw15856.github.io/pm-claude-skills/sponsor-stats.html)** and a **[works-with directory](https://mohitagw15856.github.io/pm-claude-skills/works-with.html)** of 44 tools, none yet marked as run against the live service.

## The long run

- **Learning paths run as chains**, and `--prompt` makes one prompt for any assistant with no key.
- **[Local-first pack](LOCAL-FIRST.md):** sixty short skills for small local models. Chosen by size; none measured locally yet.
- **[Requests board](https://mohitagw15856.github.io/pm-claude-skills/requests.html)**, **[regional maintainers](REGIONAL-MAINTAINERS.md)** (two open seats) and a **[team edition proposal](TEAM-EDITION.md)** (nothing on sale).

## Upgrade

```bash
npx pm-claude-skills@latest update
```

Full list: [CHANGELOG.md](../CHANGELOG.md).
