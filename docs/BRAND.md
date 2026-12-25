# Nib

<p align="center"><img src="brand/nib-poses.svg" width="100%" alt="Nib in eight poses: waving, pointing, with an idea, reading through a magnifying glass, holding a tick, thinking, asleep and cheering"></p>

Nib is the face of PM Skills: a small page with a folded corner.

## Why a page

Every skill in this library is one Markdown file. So is Nib. That is the whole idea of the project in one picture: expertise you can read, copy and change, in a file.

The name is the tip of a pen, the part that touches the paper.

## Who Nib is

- **Careful.** Nib reads things twice. The magnifying glass is the pose you will see most, because the library's best trick is finding the mistake a tired person missed.
- **Honest.** Nib says "I do not know" (the thinking pose) and never claims a thing was checked when it was not.
- **Small and friendly.** Nib is not a robot, a brain or a spark. Nib is a piece of paper that wants to help.
- **Quiet.** Nib does not shout, sell or use exclamation marks.

## The poses and when to use each

| Pose | File | Use it for |
|---|---|---|
| wave | `brand/nib-wave.svg` | Hello, first screens, the social image |
| point | `brand/nib-point.svg` | "Start here", the next step |
| idea | `brand/nib-idea.svg` | Tips |
| read | `brand/nib-read.svg` | Checking, reviewing, searching |
| tick | `brand/nib-tick.svg` | Something was verified, and you can say how |
| think | `brand/nib-think.svg` | Not known, not tested, not sure |
| sleep | `brand/nib-sleep.svg` | Nothing to do, empty states, offline |
| cheer | `brand/nib-cheer.svg` | A release, a merged contribution |

Each has a `-dark` twin for dark pages. `brand/nib.svg` is the mark on a sage square (app icons, avatars); `brand/nib-mark.svg` is the mark alone. The site icon is `web/nib.svg`, and the 1280 by 640 social image is `web/docs-assets/social-nib.png`.

Use the tick only where something really was checked. A mascot holding a tick next to an untested claim is the opposite of what this project is for.

## Colours

| Name | Hex | Where |
|---|---|---|
| Cream | `#fbf7ef` | Nib's body, light backgrounds |
| Ink | `#2b2f36` | Outline, eyes, text |
| Sage | `#a8c3a0` | The folded corner. This is Nib's signature colour |
| Dusty pink | `#e8b4b8` | Cheeks, a finding |
| Pale blue | `#b8d0e8` | The lens, accents |
| Soft yellow | `#f2d27a` | Ideas |

## Rules

- **One Nib.** Every image is generated from `scripts/lib/nib.mjs` by `node scripts/build-mascot.mjs`. Do not redraw Nib by hand; add a pose to that file.
- Keep the folded corner top right and sage green. Without it Nib is just a rectangle.
- Do not stretch, rotate, recolour the body, or add a mouth that talks in a speech bubble longer than one short line.
- Leave clear space around Nib of at least a quarter of Nib's width.
- Every animated Nib stops moving for people who ask their system for less motion.

## Using Nib yourself

Nib is part of this repository and is under the same MIT licence. You may use Nib when you write or talk about PM Skills. Please do not use Nib in a way that suggests the project endorses a product, or as the logo of something else.

## What is not done

- Setting the social image is a repository setting only the owner can change: Settings, General, Social preview, upload `web/docs-assets/social-nib.png`.
- Nib has not been shown to anyone outside the project. A mascot becomes one by being used in the same way for a long time, so the work from here is consistency.
- There is no sticker sheet, no animation beyond the small loops in the SVG files, and no 3D or video Nib.
