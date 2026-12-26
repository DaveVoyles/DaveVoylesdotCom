# Design System — davevoyles.com

> Snapshot of the design **as implemented on `main`**, so a designer or agent can understand it without reading source. Updated 2026-12-24 for the light "Daylight Ribbon" look (plan 0009, card D5). Where the [build brief](design/0009-brief.md) or a mock-up differs, the files in §Source Files win.

## At a Glance
| | |
|---|---|
| Live URL | https://davevoyles.com |
| Stack | Hugo, theme [PaperMod](https://github.com/adityatelange/hugo-PaperMod) (git submodule, never edited), GitHub Pages |
| Styling | `--ds-*` custom properties in `assets/css/extended/00-tokens.css` (loads first by name). `custom.css` aliases PaperMod's variable names onto them |
| Theme | **Light only.** `defaultTheme = "light"`, `disableThemeToggle = true`; no dark theme, no toggle |
| Feel | Ice-gray canvas, navy ink, white cards, eight stop colours cool to warm. Plain and roomy, built for a long read on a phone |

## Color Palette
The single `:root` block in `00-tokens.css` (`color-scheme: light`). No `prefers-color-scheme` overrides.

| Token | Value | Use |
|---|---|---|
| `--ds-ink` | `#0a2540` | Headings, interface text |
| `--ds-ink-secondary` | `#36496a` | Post prose |
| `--ds-ink-muted` | `#516381` | Meta text, excerpts |
| `--ds-canvas` | `#f6f9fc` | Page |
| `--ds-surface` | `#ffffff` | Cards, panels, footer |
| `--ds-line`, `--ds-line-strong` | `#e2e9f3`, `#cfd9e8` | Hairlines, borders |
| `--ds-primary`, `--ds-primary-deep` | `#5143e6`, `#3d31c4` | Focus ring, link underline, hover, active mark |
| `--ds-link`, `--ds-btn` | ink | Links and main buttons are navy; hover goes to primary deep |
| `--ds-code-bg`, `--ds-code-text` | `#0a2540`, `#e6eefb` | Code boxes (plus `--ds-code-dim`, `--ds-code-mark`) |
| `--ds-plate`, `-line`, `-text` | `#0a2540`, `#24405f`, `#c7d5ea` | Dark plate behind figures, covers, About map and film |

Also on `:root`: status (`--ds-success`, `--ds-warn`, `--ds-error`), diagram roles (`--ds-human`, `-verified`, `-review`, `-blocked`, `-infra`, `-agent`), `--ds-overlay`, `--ds-mask`, and `--ds-mesh-1..4` for the home backdrop (defined, not yet drawn).

### Stops
| Stop | Fill | Text-safe (`-text`) | Tint (`-tint`) |
|---|---|---|---|
| 1 Meet | `#08bdf2` | `#00688f` | `#e3f7fe` |
| 2 Brief | `#2b7cff` | `#1c57cf` | `#e8f0ff` |
| 3 Remember | `#5a52f2` | `#453ad0` | `#eeedfe` |
| 4 Equip | `#8d47ea` | `#6f2fc4` | `#f3ebfd` |
| 5 Delegate | `#cc39c6` | `#a31f9e` | `#fbeafa` |
| 6 Check | `#f33f7c` | `#c01c58` | `#feeaf1` |
| 7 Control | `#ff6a3a` | `#b23c0d` | `#ffeee8` |
| 8 Let it run | `#ffa51c` | `#875100` | `#fff3dc` |

No page is themed by its stop yet. Today stop 3 serves as the neutral hover and selected tint and stop 1 as the accent inside dark plates.

## Typography
| Role | Family (token) | Weight | Notes |
|---|---|---|---|
| Body and interface | Inter Tight (`--ds-font-body`) | variable | 16px floor |
| Headings | Schibsted Grotesk (`--ds-font-display`) | 700 only | Tight tracking |
| Code, keys, tiny labels | JetBrains Mono (`--ds-font-mono`) | variable | Never for body or titles |

All three are open typefaces, self-hosted latin subsets in `static/fonts/` with their licence files, about 110 kB together. The first two are preloaded (`layouts/partials/extend_head.html`).

Scale `--ds-fs-1` to `--ds-fs-8` = 12, 14, 16, 18, 21, 26, 32, 48px, plus `--ds-fs-display`. Reading pages use fluid sizes: prose `--ds-fs-prose` 17 to 18px (line height 1.7), titles `--ds-fs-title` 30 to 44px (`-long` 26 to 36), `--ds-fs-h2` 26 to 34.

## Spacing & Layout
- **Columns:** post prose `--ds-column` 46rem (75 to 90 characters), visual breakout stage `--ds-column-wide` 64rem (`.stop-scene`, `.fig-breakout`, `.agent-scene`), title block `--ds-column-head` 56rem, lists `--ds-column-list` 64rem, home 62rem, About 58rem, header and wide pages `--nav-width` 1440px.
- **No sidebar or bio rail.** Every page is one centred column.
- **Posts:** contents are a closed fold-out under the title below 1024px, a sticky rail from 1024px, and from 1440px an empty column on the left balances the rail so the article sits at the centre.
- **Lists:** post cards sit two to a row from 640px.
- **Breakpoints:** 640 / 1024 / 1440. **Spacing:** `--ds-space-1..8` = 4, 8, 12, 16, 24, 32, 48, 64px; `--gap` is 24px.

## Shapes & Elevation
- **Radii in use:** 4px (inline code, role labels, contents links; `--ds-radius-sm`), 8px (`--ds-radius-md`), 12px (code boxes, fold-outs, list rows), 14px (cards, panels, tables, rails, plates), 16px (menu sheet, search palette), pills (`--ds-radius-full`) for buttons, chips and header controls.
- **Cards:** white with a 1px border and no shadow.
- **Shadows:** `--ds-shadow-1` (header menu, menu and search buttons, go-to-top), `--ds-shadow-2` (menu sheet, search palette, lightbox). The About photo and node panel have faint rings.

## Components
- **Header** (`20-chrome.css`): name, guide mark, "The Agent Field Guide", menu. Below 1024px a "Menu" button (menu stays visible without script); search button from 640px.
- **Footer:** sign-off, copyright, credit on a white band.
- **Post** (`40-reading.css`): title block, contents, prose, navy code boxes, tables that scroll sideways, fold-outs, tags, follow line, older and newer cards, series, related and backlink panels.
- **Lists and search:** post cards, term grid, archive panels, search results, 404 ways on.
- **Home** (`30-home.css`, `layouts/index.html`): the "Ledger" (title, photo, two lines, three Start here cards, post index with thumbnails, currently building, topic chips).
- **About** (`custom.css`): hero, stats, agent constellation (SVG, in a dark plate), skills, impact, approach.

## Motion & Interaction
- `--ds-dur-fast/base/slow` 200 / 250 / 500ms, `--ds-ease` `cubic-bezier(.2, .7, .2, 1)`, no overshoot.
- Today: hover rules, home rows and thumbnail fade-in (`assets/js/home.js`), palette pop, cross-page view transitions, contents scroll-spy, constellation highlighting.
- The reduced-motion floor in `00-tokens.css` stops animation and transitions sitewide.
- Scenes and operable figures are later cards; rules in [ADR 0014](decisions/0014-showpiece-motion-with-a-step-down.md).

## Imagery
- **Figures and covers:** most older ones are dark. `.post-figure`, `.motion-figure` and a post's cover sit in a navy plate with 12px padding and a light caption. New ones: [image-playbook.md](image-playbook.md).
- **Files:** committed under `static/images/` ([ADR 0002](decisions/0002-images-committed-to-repo.md)).
- **Mark and icons:** the guide mark (`layouts/partials/guide-mark.html`) is also the favicon set in `static/`. `hugo.toml` lists `socialIcons`, but no page shows them.

## Accessibility Notes
- `:focus-visible` is a 3px `--ds-primary` outline, 3px offset. A skip link leads to `#main-content`.
- Tap targets are 44px or more; read text is 16px or more.
- Links are ink, so the underline is what marks them.
- Text pairs stay at 4.5:1 or better. Stop fills are not text colours.

## Privacy and Loading
No script, style or font loads from another site. Libraries are pinned in `static/vendor/` with licences.

## Known Design Debt
- PaperMod aliases remain in `custom.css` (`ds-alias-allow` blocks); new CSS uses `--ds-*`.
- Some rem paddings are off the 4px grid; About still uses `max-width` queries.
- Stop, mesh and scene styling waits for later plan 0009 cards.
- `docs/figure-kit/kit.css` still names tokens from the old sheet (see the image playbook).

## Source Files
- `hugo.toml`: theme lock, menu, home params
- `assets/css/extended/00-tokens.css`: tokens, fonts, focus and motion floor
- `assets/css/extended/10-visual-grammar.css`: role labels and patterns
- `assets/css/extended/20-chrome.css`: header, menu, footer, search palette
- `assets/css/extended/30-home.css`, `40-reading.css`, `custom.css`: home; posts and lists; aliases, About, figures
- `layouts/_default/baseof.html`, `layouts/single.html`, `layouts/index.html`, `layouts/partials/header.html`, `footer.html`
- `scripts/check-ds-tokens.sh`: token checker (`make check`)
- [`DESIGN.md`](../DESIGN.md) (short record), [`portfolio-surfaces.md`](portfolio-surfaces.md), [`platform-guide.md`](platform-guide.md)
- `~/.claude/skills/web-design-standards/SKILL.md`: shared structural standard
