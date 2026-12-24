---
title: "Showpiece motion, with a step-down that protects reading"
status: accepted
date: 2026-12-24
---

# 0014 — Showpiece motion, with a step-down that protects reading

## Status

Accepted (Dave, grilling session of 2026-12-24). Replaces the "no autoplay motion" and "no new web font" lines in `DESIGN.md`, principle 4 in `PRODUCT.md`, and the 5 kB script cap that [plan 0008](../design/0008-blog-voice-and-visuals.md) set for its home refresh. Those documents are rewritten by plan 0009's design-system card.

## Context and Problem Statement

The site's rules kept motion small: no autoplay, one hero effect, a few kilobytes of new script. Dave asked for the opposite, in his words "NICE visuals. Animations. Motion. Interactivity", and when offered three levels he chose the boldest: 3D scenes, pinned scroll sequences and shader backdrops.

Most readers arrive from X and LinkedIn, which open links in a phone's in-app browser. A show that stutters or delays the text there costs the first impression exactly where the readers are.

## Decision Drivers

- Motion should make the site memorable and help explain how things work.
- Text must be readable quickly on a phone, whatever else is loading.
- A reader who asks for reduced motion, or is saving data, gets a page that respects that.
- Motion that plays by itself for more than five seconds beside text needs a way to pause it.

## Considered Options

1. **Confident in three places**: the map, the figures and page transitions, with still reading in between. This was the recommended option.
2. **Showpiece everywhere**, with a step-down on weaker devices.
3. **Showpiece everywhere, the same on every device.**
4. **Showpiece on desktop, still pictures on phones.**

## Decision Outcome

Option 2. Showpiece scenes run on the home page, the map, and once per stop, shared by the stop page and its guide. Story posts inherit their stop's backdrop.

Every scene has three levels: full (shader and 3D), lite (the same composition animated with CSS and SVG) and still (a poster image). The level is chosen from the reduced-motion setting, a frame-rate probe in the first second, the core count, and the data-saver and memory hints in browsers that expose them (iPhone browsers expose neither). It only ever steps down, and a scene whose 3D fails to start falls to lite.

A scene's script loads after the text is visible and never blocks it. The numbers that bind this are defined once, in plan 0009's visual brief, and are not repeated here so they cannot drift. In short: loading and main-thread work are gated on one emulated phone profile, and smoothness of the full show is confirmed by hand on a real phone, because emulation slows the processor and not the graphics chip. Until a scene has passed its real-phone check, phones get its lite level.

## Consequences

- The site takes on a 3D library and a shader runtime, pinned to a version and kept in the repository with their licences, never loaded from another site, and with them a real performance budget that every motion pull request has to prove with the speed gate's output.
- Each scene is built three times. That cost is the price of choosing showpiece over the calmer option.
- "No bouncy motion" stays: interface motion eases out with no overshoot.
- If the budget cannot be met for a scene, the scene ships at the lite level for everyone until it can.
