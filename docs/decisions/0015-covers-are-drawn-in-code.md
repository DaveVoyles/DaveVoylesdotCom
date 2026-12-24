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
