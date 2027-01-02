---
title: "Covers are drawn in code from the figure kit"
status: accepted
date: 2026-12-24
---

# 0015 — Covers are drawn in code from the figure kit

## Status

Accepted (Dave, grilling session of 2026-12-24). Replaces the cover rules in `docs/image-playbook.md` (three generated variants and a pick) for agent posts, when [plan 0009](../design/0009-agent-field-guide.md)'s cover card lands. ADR 0002, which keeps images in the repository, still holds.

## Context and Problem Statement

The 37 agent posts have covers in nine different styles: dark photoreal rooms, bright photoreal scenes, a cartoon robot, isometric wireframes, flat vectors, infographics and a movie poster. Each cover was made with care, one post at a time, from a written prompt and a pick among three variants. The home page shows them side by side, and the result looks random. Sizes differ too, and 16 posts have no share image.

## Decision Drivers

- Covers must look like one family, now and after a hundred more posts.
- A cover should tell the reader which stop the post belongs to.
- The style must not depend on an image model behaving the same way next year.

## Considered Options

1. **Drawn in code**: one simple object per post, in the figure kit's line style and colours, tinted by its stop, with subtle motion.
2. **One recurring character** on every cover. Warm and memorable; hard to keep consistent, and it risks reading as cute more than premium.
3. **One locked photoreal recipe.** The richest single images, and the style most likely to drift again.

## Decision Outcome

Option 1. A generator renders each cover as a 16 by 9 image and a 1200 by 630 share image from one small description of the object. The content gate fails an agent post that lacks either. Old cover files stay in the repository and are no longer referenced.

## Consequences

- Covers and diagrams share one visual language, so a post's cover and its figures look related.
- A new post's cover costs minutes and needs no pick among variants; the pick moves to choosing the object.
- Photoreal and illustrated covers end for agent posts. Earlier-work posts keep the images they have.
- The generator becomes part of the publishing path and needs the same care as the content gate.

## Amendment (2027-01-01)

Dave approved a cohesive realistic editorial studio cover option alongside drawn SVG covers so agent posts are not limited to minimal flat drawings. An agent post may now pair either:

- `<slug>-drawn.svg` + `<slug>-drawn-social.png` (generated from `scripts/cover-objects.mjs`, tint-checked against `--ds-stop-N-tint`), or
- `<slug>-cover.jpg` / `<slug>-cover.webp` (1600×900) + `<slug>-cover-social.jpg` / `<slug>-cover-social.png` (1200×630), bright daylight industrial-design still-life photography with zero text, zero logos, and no dark legacy frame.

`cover_object` remains required and unique on every post dated 2026 or later. Mixed pairs and missing files still fail `make check`.
