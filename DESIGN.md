---
name: davevoyles.com
description: One light theme, "Daylight Ribbon", on Hugo + PaperMod; ice canvas, navy ink, eight stop colours, three self-hosted typefaces.
colors:
  ink: "#0a2540"
  ink-secondary: "#36496a"
  ink-muted: "#516381"
  canvas: "#f6f9fc"
  surface: "#ffffff"
  line: "#e2e9f3"
  line-strong: "#cfd9e8"
  primary: "#5143e6"
  primary-deep: "#3d31c4"
  link: "#0a2540"
  button: "#0a2540"
  stops: ["#08bdf2", "#2b7cff", "#5a52f2", "#8d47ea", "#cc39c6", "#f33f7c", "#ff6a3a", "#ffa51c"]
  code-bg: "#0a2540"
  plate: "#0a2540"
typography:
  body:
    fontFamily: "Inter Tight, system sans"
    fontSize: "1rem"
  prose:
    fontSize: "clamp(1.0625rem, 1rem + 0.25vw, 1.125rem)"
  display:
    fontFamily: "Schibsted Grotesk, Inter Tight"
    fontWeight: 700
  mono:
    fontFamily: "JetBrains Mono, ui-monospace"
rounded:
  sm: "4px"
  md: "8px"
  box: "12px"
  card: "14px"
  sheet: "16px"
  full: "999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "24px"
  6: "32px"
  7: "48px"
  8: "64px"
components:
  card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.line}"
    rounded: "{rounded.card}"
  pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
---

# Design System: davevoyles.com

The short, agent-facing record. Token tables and components: [docs/DESIGN.md](docs/DESIGN.md). Build contract for plan 0009: [docs/design/0009-brief.md](docs/design/0009-brief.md). Source of truth is `assets/css/extended/00-tokens.css`; if they disagree, the CSS wins.

## Overview

**"Daylight Ribbon"**: a plain-English field guide that reads well on a phone. Ice-gray canvas, deep navy ink, white cards, and eight stop colours running cool to warm. There is one light theme: `hugo.toml` sets `defaultTheme = "light"` and `disableThemeToggle = true`. Do not add a dark theme or a toggle.

- Content first; one centred column, no bio rail.
- The only strong colours on a page are the stops. Links and main buttons are navy.
- Status colours carry a label or pattern, never colour alone (`10-visual-grammar.css`).
- Built so far: tokens, type, header, footer, post and list layouts. The ribbon, map, backdrop and drawn covers are later cards in [plan 0009](docs/design/0009-agent-field-guide.md).

## Colors

Values above are from the single `:root` block in `00-tokens.css` (`color-scheme: light`). Each stop has a fill (`--ds-stop-N`), a text-safe shade (`-text`) and a pale tint (`-tint`); put text in the `-text` shade, never the fill. `--ds-primary` marks focus, hover, link underlines and selection. Text pairs stay at 4.5:1 or better.

**Tokens only.** Raw colours live only in `00-tokens.css`; everything else uses `var(--ds-*)`. `scripts/check-ds-tokens.sh` (run by `make check`) enforces it.

## Typography

Inter Tight for body and interface, Schibsted Grotesk 700 for headings, JetBrains Mono for code and tiny labels only. All three are self-hosted latin subsets in `static/fonts/` with their licences, about 110 kB together. Post prose is 17 to 18px (`--ds-fs-prose`) in a `--ds-column` of 46rem (75 to 90 characters), line height 1.7. Anything read or tapped is 16px or more; tiny tags may be 12.

## Layout

Single centred column. Prose is 46rem (`--ds-column`), visual breakouts (`.stop-scene`, `.fig-breakout`, `.agent-scene`) expand up to 64rem (`--ds-column-wide`), title blocks 56rem (`--ds-column-head`), lists 64rem (`--ds-column-list`), the home page 62rem, the header up to 1440px. A post's contents are a closed fold-out under the title below 1024px and a sticky rail from there. Breakpoints are 640 / 1024 / 1440. Spacing `--ds-space-1..8`.

## Elevation, shapes, motion

Cards and panels are white on the canvas with a border **or** a shadow, never both on a card. Shadows: `--ds-shadow-1` (header pills, top button) and `--ds-shadow-2` (menu sheet, search palette, lightbox). Radii in use: 4px inline code and labels, 8px (`--ds-radius-md`), 12px code boxes and rows, 14px cards, plates and rails, 16px menu and palette, pills for buttons and chips. Motion is 200 / 250 / 500ms on `--ds-ease`, no overshoot, with the reduced-motion floor in `00-tokens.css`. Bigger motion follows [ADR 0014](docs/decisions/0014-showpiece-motion-with-a-step-down.md).

## Legacy figures

Older diagrams were drawn dark. Every in-post figure and post cover sits in a navy plate (`--ds-plate`, 12px padding), so it reads as an inset.

## Shared parts

This repo ships its own `--ds-*` set and uses no visual-kit theme pack or material. Before hand-writing a button, input, card, modal, tabs or table:

1. Reuse a class in `custom.css`, `40-reading.css` or `30-home.css`.
2. Otherwise run `node ${SKILLS_ROOT:-$HOME/REPOS/Dvoyles-Skills/skills}/site/ui/scripts/ui-find.mjs "<need>"` and adapt the part to `--ds-*` tokens.

## Do's and Don'ts

- Do use `var(--ds-*)`; no raw hex or rgb outside `00-tokens.css`.
- Do not edit `themes/PaperMod/`; override in `layouts/` and `assets/`.
- Do pair hover with `:focus-within` or `:focus-visible`; keep the skip link and 44px tap targets.
- Do not load a script, style or font from another site, or add a fourth typeface.
