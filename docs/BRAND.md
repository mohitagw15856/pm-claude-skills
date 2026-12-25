# Simo 思墨

<p align="center"><img src="brand/simo-poses.svg" width="100%" alt="Simo, the PM Skills mascot, in seventeen poses: waving, pointing, with an idea, reading through a magnifying glass, holding a tick, thinking, asleep, cheering, pressing a red seal, holding the scales of justice, holding a calligraphy brush, looking worried, holding tea, and four for festivals with a lantern, a mooncake, a rice dumpling and a red envelope"></p>

Simo is the face of PM Skills: a small cartoon lawyer in a black robe and a red scarf, with round glasses and a plum blossom in her hair. She is an original character drawn for this project. **[Meet her on the site](https://mohitagw15856.github.io/pm-claude-skills/simo.html).**

## Why a lawyer, and why these details

The most useful thing in this library is a careful second read: the figure that does not match, the clause that differs between two languages, the name spelled two ways. That is a lawyer's habit, so the mascot is one.

- **The black robe and red scarf** are what lawyers wear in court in China. The library's legal skills were written for teams working between English and Chinese.
- **The red seal reading 技** ("skill") on her robe is the chop that makes a document binding. It is the project's stamp.
- **Her name**, 思墨 (Sīmò), means "thought and ink": think first, then write it down.
- **The plum blossom** in her hair flowers in winter and stands for integrity and staying power.
- **The round glasses** are for reading things twice.

## Who Simo is

- **Careful.** She reads things twice. The magnifying glass is the pose you will see most.
- **Honest.** She says "I do not know" (the thinking pose) and never claims a thing was checked when it was not.
- **Warm.** She is on your side, and she is not a robot, a brain or a spark.
- **Quiet.** She does not shout, sell or use exclamation marks.

## The poses and when to use each

| Pose | File | Use it for |
|---|---|---|
| wave | `brand/simo-wave.svg` | Hello, first screens, the social image |
| point | `brand/simo-point.svg` | "Start here", the next step |
| idea | `brand/simo-idea.svg` | Tips, explanations |
| read | `brand/simo-read.svg` | Checking, reviewing, searching |
| tick | `brand/simo-tick.svg` | Something was verified, and you can say how |
| think | `brand/simo-think.svg` | Not known, not tested, not sure, page not found |
| worry | `brand/simo-worry.svg` | A check found something |
| sleep | `brand/simo-sleep.svg` | Nothing to do, empty states, offline |
| cheer | `brand/simo-cheer.svg` | A release, a merged contribution |
| seal | `brand/simo-seal.svg` | Signing off, approvals, receipts |
| law | `brand/simo-law.svg` | The legal skills, weighing two options |
| brush | `brand/simo-brush.svg` | Writing, drafting, Chinese-language pages |
| tea | `brand/simo-tea.svg` | A pause, a long read |

Each has a `-dark` twin for dark pages. `brand/simo.svg` is the mark on a sage square (app icons); `brand/simo-mark.svg` is the mark alone; `brand/simo-avatar.png` is a 460 pixel square for a profile picture. The site icon is `web/simo.svg`, and the 1280 by 640 social image is `web/docs-assets/social-simo.png`.

Use the tick and the seal only where something really was checked or approved. A mascot holding a tick next to an untested claim is the opposite of what this project is for. On the [warranty cards](https://mohitagw15856.github.io/pm-claude-skills/law-warranty.html) the seal goes only on a card that a named, qualified person has reviewed, and no card carries it yet.

## For festivals

| Festival | Pose | Greeting |
|---|---|---|
| Spring Festival 春节 | `brand/simo-envelope.svg` | 恭喜发财 |
| Lantern Festival 元宵节 | `brand/simo-lantern.svg` | 元宵快乐 |
| Dragon Boat Festival 端午节 | `brand/simo-zongzi.svg` | 端午安康 |
| Mid-Autumn Festival 中秋节 | `brand/simo-mooncake.svg` | 中秋快乐 |

For Spring Festival there is also [a red envelope page](https://mohitagw15856.github.io/pm-claude-skills/hongbao.html): open it for one skill.

## What is made with her

<p align="center"><img src="brand/simo-stickers.svg" width="70%" alt="Sixteen Simo stickers with Chinese captions such as 你好, 收到, 再看一遍 and 已盖章"></p>

| Thing | Where | Notes |
|---|---|---|
| Sixteen stickers | `brand/stickers/` (SVG) and `brand/stickers/png/` (240 pixel PNG, clear background) | Sized for a WeChat sticker pack. Submitting a pack needs the owner's account |
| Emoji | `brand/emoji/simo_<pose>.png` (128 pixels) | For Slack, Telegram, WhatsApp and Discord custom emoji |
| Comics | `brand/comics/` | Four strips, one drafting mistake each, in English and Chinese |
| Simo's rules | `brand/rules/` | Twelve cards on careful drafting. None states the law |
| Release pictures | `brand/release/` | One per release, the same layout every time. `node scripts/simo.mjs release-art` makes the next |
| A paper Simo | `brand/simo-papercraft.svg` | Print on A4, cut, fold on the dashed line, stand it up |
| A desk card | [the page](https://mohitagw15856.github.io/pm-claude-skills/simo-desk-card.html) | A5, the five checks and a QR code |
| The studio | [the page](https://mohitagw15856.github.io/pm-claude-skills/simo-studio.html) | Pick a pose, add a line, save a picture |
| The mistake museum | [the page](https://mohitagw15856.github.io/pm-claude-skills/simo-museum.html) | Ten kinds of drafting mistake a script can catch |
| Posts in Chinese | [zh/simo-series](zh/simo-series/README.md) | Six short posts, written and not yet published |
| In a terminal | `node scripts/simo.mjs say tick "Done."` | She also sums up after `law-check` on a terminal |

## Put the badge on your own paper

![Checked by Simo: a script check, not legal advice](../web/badge/checked-by-simo.svg) ![思墨查过：脚本检查，非法律意见](../web/badge/checked-by-simo-zh.svg)

```markdown
[![Checked by Simo: a script check, not legal advice](https://mohitagw15856.github.io/pm-claude-skills/badge/checked-by-simo.svg)](https://mohitagw15856.github.io/pm-claude-skills/law-checker.html)
```

Use it only on a paper or repository that the document checks were actually run on. It says a script ran. It does not say a lawyer read anything, and the badge says so itself.

## Colours

| Name | Hex | Where |
|---|---|---|
| Robe black | `#22252c` | The robe |
| Vermilion | `#c8452f` | The scarf and the seal, and nothing else |
| Blossom pink | `#f2b3bf` | The plum blossom, a finding |
| Cream | `#fbf7ef` | Light backgrounds |
| Sage | `#a8c3a0` | Backgrounds behind Simo |
| Pale blue | `#b8d0e8` | The lens, accents |
| Soft yellow | `#f2d27a` | Ideas, the scales |

## Rules

- **One Simo.** Every image is generated from `scripts/lib/mascot.mjs` by `node scripts/build-mascot.mjs`, `node scripts/build-simo-kit.mjs` and `node scripts/build-simo-pages.mjs`. Do not redraw her by hand; add a pose to that file.
- Keep the robe black, the scarf red and the blossom in her hair. Those three make her recognisable at any size.
- Do not stretch or recolour her, change her clothes, or put words in her mouth longer than one short line.
- She is a cartoon. Do not make her realistic, and do not base new drawings on any real person.
- Do not show Simo giving legal advice. She checks documents; she does not state the law, and neither does this library.
- Leave clear space around her of at least a quarter of her width.
- Every animated Simo stops moving for people who ask their system for less motion.

## Propose a pose

Anyone can [propose a new pose](https://github.com/mohitagw15856/pm-claude-skills/issues/new?template=simo-pose.yml): Simo on a train with a laptop, Simo with an umbrella. An accepted pose is drawn into `scripts/lib/mascot.mjs` and its proposer is named here.

| Pose | Proposed by |
|---|---|
| None yet | Be the first |

## Using Simo yourself

Simo is part of this repository and is under the same MIT licence. You may use her when you write or talk about PM Skills. Please do not use her in a way that suggests the project endorses a product, or as the logo of something else.

## What is not done

- Setting the social image and a profile picture are settings only the owner can change: Settings, General, Social preview, upload `web/docs-assets/social-simo.png`; and `docs/brand/simo-avatar.png` for a profile.
- The sticker pack has not been submitted to WeChat, and the Chinese posts have not been published. Both need the owner's accounts.
- Thank-you cards and pull request comments are printed by `node scripts/simo.mjs` for a person to post. Nothing posts them automatically.
- Simo has not been shown to anyone outside the project, and nobody from China's legal profession has commented on how the robe is drawn. If a detail is wrong, an issue would be welcome.
- There is no 3D or video Simo.
