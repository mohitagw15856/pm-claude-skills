# Simo 司墨

<p align="center"><img src="brand/simo-poses.svg" width="100%" alt="Simo, the PM Skills mascot, in eleven poses: waving, pointing, with an idea, reading through a magnifying glass, holding a tick, thinking, asleep, cheering, pressing a red seal, holding the scales of justice and holding a calligraphy brush"></p>

Simo is the face of PM Skills: a small cartoon lawyer in a black robe and a red scarf, with round glasses and a plum blossom in her hair. She is an original character drawn for this project.

## Why a lawyer, and why these details

The most useful thing in this library is a careful second read: the figure that does not match, the clause that differs between two languages, the name spelled two ways. That is a lawyer's habit, so the mascot is one.

- **The black robe and red scarf** are what lawyers wear in court in China. The library's legal skills were written for teams working between English and Chinese.
- **The red seal reading 技** ("skill") on her robe is the chop that makes a document binding. It is the project's stamp.
- **Her name**, 司墨 (Sīmò), means "keeper of the ink": the person trusted with what gets written down.
- **The plum blossom** in her hair flowers in winter and stands for integrity and staying power.
- **The round glasses** are for reading things twice.
- **The brush and the scales** appear as poses: one for writing, one for weighing.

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
| idea | `brand/simo-idea.svg` | Tips |
| read | `brand/simo-read.svg` | Checking, reviewing, searching |
| tick | `brand/simo-tick.svg` | Something was verified, and you can say how |
| think | `brand/simo-think.svg` | Not known, not tested, not sure |
| sleep | `brand/simo-sleep.svg` | Nothing to do, empty states, offline |
| cheer | `brand/simo-cheer.svg` | A release, a merged contribution |
| seal | `brand/simo-seal.svg` | Signing off, approvals, receipts |
| law | `brand/simo-law.svg` | The legal skills, weighing two options |
| brush | `brand/simo-brush.svg` | Writing, drafting, Chinese-language pages |

Each has a `-dark` twin for dark pages. `brand/simo.svg` is the mark on a sage square (app icons, avatars); `brand/simo-mark.svg` is the mark alone. The site icon is `web/simo.svg`, and the 1280 by 640 social image is `web/docs-assets/social-simo.png`.

Use the tick and the seal only where something really was checked or approved. A mascot holding a tick next to an untested claim is the opposite of what this project is for.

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

- **One Simo.** Every image is generated from `scripts/lib/mascot.mjs` by `node scripts/build-mascot.mjs`. Do not redraw her by hand; add a pose to that file.
- Keep the robe black, the scarf red and the blossom in her hair. Those three make her recognisable at any size.
- Do not stretch or recolour her, change her clothes, or put words in her mouth longer than one short line.
- She is a cartoon. Do not make her realistic, and do not base new drawings on any real person.
- Do not show Simo giving legal advice. She checks documents; she does not state the law, and neither does this library.
- Leave clear space around her of at least a quarter of her width.
- Every animated Simo stops moving for people who ask their system for less motion.

## Using Simo yourself

Simo is part of this repository and is under the same MIT licence. You may use her when you write or talk about PM Skills. Please do not use her in a way that suggests the project endorses a product, or as the logo of something else.

## What is not done

- Setting the social image is a repository setting only the owner can change: Settings, General, Social preview, upload `web/docs-assets/social-simo.png`.
- Simo has not been shown to anyone outside the project, and nobody from China's legal profession has commented on how the robe is drawn. If a detail is wrong, an issue would be welcome.
- A mascot becomes one by being used in the same way for a long time, so the work from here is consistency.
- There is no sticker sheet, and no 3D or video Simo.
