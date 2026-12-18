# Ten creator flows for Muse and agents like it

Ten things a creator can ask an agent with access to their account to do, each tied to a skill in this library. Seven use skills that already existed; three use skills new with this page.

Two things to know first. These ten were chosen by the maintainer from what creators are reported to use Muse for (reviewing Insights, sorting saved posts, finding which hooks worked); they are not taken from one published list. And none has been run on Muse: each prompt is written from the skill, so say what happened if you try one, in a [tester report](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=tested-on-duet.yml).

To give the agent a skill, paste its card: `npx pm-claude-skills muse card creator-weekly-review --chat`. The `--chat` option adds rules for short answers in a messaging app.

| # | Flow | Skill | Ask the agent |
|---|---|---|---|
| 1 | Sunday review | [creator-weekly-review](../../skills/creator-weekly-review/SKILL.md) | "Do my Sunday review from the last seven days of posts. Rank by saves and shares per 1,000 reached. Do not post anything." |
| 2 | Check the numbers | [instagram-insights-verifier](../../skills/instagram-insights-verifier/SKILL.md) | "Before I act on that, show each figure with its date range and where in Insights you read it." |
| 3 | Pillar audit | [content-pillar-audit](../../skills/content-pillar-audit/SKILL.md) | "Sort my last 50 posts into my pillars. Show share of posts against share of saves and shares, and list the ones that fit none." |
| 4 | Idea sprint | [idea-storm](../../skills/idea-storm/SKILL.md) | "Give me 30 ideas for my batch cooking pillar across five different angles, then pick the six I could make this week." |
| 5 | Idea bank | the idea-bank Space (`npx pm-claude-skills muse space idea-bank`) | "Set up this space and add my saved posts from this month as raw ideas, with the source linked." |
| 6 | Hooks | [hook-writer](../../skills/hook-writer/SKILL.md) | "Write eight first lines for this post across different angles. Mark the two closest to my best-performing hooks and say why." |
| 7 | Make it usable | [save-worthiness-scorer](../../skills/save-worthiness-scorer/SKILL.md) | "Score this caption on whether someone could act on it, and rewrite it in my voice. Put anything only I know in brackets." |
| 8 | Script a short video | [short-form-script](../../skills/short-form-script/SKILL.md) | "Script this as a 30-second video with the hook in the first two seconds." |
| 9 | One piece, many posts | [content-repurposer](../../skills/content-repurposer/SKILL.md) | "Turn this newsletter into a carousel, a short video outline and three text posts. Drafts only." |
| 10 | Read a brand deal | [creator-deal-decoder](../../skills/creator-deal-decoder/SKILL.md) | "Read this brand brief and contract. What am I agreeing to, what is missing, and what should I ask before replying? Do not reply for me." |

## Rules worth keeping for all ten

- **Drafts only.** Posting, replying to a brand and messaging a follower are approvals of their own. Say so in the prompt each time until you trust the agent's settings.
- **Numbers from an agent are a summary of a screen.** Run flow 2 before any change of direction.
- **A saved post is someone else's work.** An idea row records where it came from; it is a starting point, not text to reuse.
- **Start with flows 1 and 2 for a month.** The rest are worth more once you know which numbers to trust.
