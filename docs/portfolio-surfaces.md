# Portfolio surfaces — home, About, WebGL

Agent-oriented map of the interactive portfolio layer on davevoyles.com.
For writing posts, see [`authoring-guide.md`](authoring-guide.md). For
platform basics (static hosting, images), see [`platform-guide.md`](platform-guide.md).

**Read this before changing** `/`, `/about/`, constellation topology,
homepage projects, or anything under `assets/js/about-constellation*`.

---

## Mental model

The site is still **Hugo + PaperMod + GitHub Pages**. On top of that, these
**first-party surfaces** diverge from stock PaperMod:

| Surface | URL | Role |
|---------|-----|------|
| **Home dashboard** | `/` | Ops + magazine front door — *not* a dump of all posts |
| **About portfolio** | `/about/` | Builder/TPM identity, skills, impact, agent system map |
| **Stories** | `/stories/` | Posts dated 2026 or later, grouped by stop (`layouts/stories.html`, `data/stops.yaml`) |
| **Earlier work** | `/earlier-work/` | Every post dated before 2026 (`layouts/earlier-work.html`) |

The menu is The Guide (`/start-here/`), Stories, About, Earlier work and Search.
`/graph/`, `/vault/` and the vault's notes are redirects to `/start-here/`
(`aliases` in `content/start-here.md`).

**Design rule:** home = command center; About = deep identity + system map;
posts = calm reading. Don’t put About-level WebGL noise on every post page.

---

## File map (what to touch)

| Path | Owns |
|------|------|
| [`hugo.toml`](../hugo.toml) → `[params.home]` / `[[params.home.projects]]` | Home counts, toggles, "Who is writing" words, **projects cards** |
| [`hugo.toml`](../hugo.toml) → `[params.homeInfoParams]` | Home photo |
| [`content/about.md`](../content/about.md) | About copy + structured data under `[about]` front matter |
| [`layouts/index.html`](../layouts/index.html) | Home (hero, ribbon, latest posts, who is writing, building, topics) |
| [`layouts/about.html`](../layouts/about.html) | About portfolio layout |
| [`layouts/partials/about-constellation.html`](../layouts/partials/about-constellation.html) | SVG constellation + JSON blob for the detail panel |
| [`assets/css/extended/00-tokens.css`](../assets/css/extended/00-tokens.css) | Shared `--ds-*` color/type/space/motion tokens |
| [`assets/css/extended/40-reading.css`](../assets/css/extended/40-reading.css) | Post, Stories and list layouts |
| [`assets/css/extended/custom.css`](../assets/css/extended/custom.css) | Type, About and post figures (PaperMod aliases) |
| [`assets/js/home.js`](../assets/js/home.js) | Home thumbnail fade-in |
| [`assets/js/about-constellation.js`](../assets/js/about-constellation.js) | About cluster highlight and node detail |

Theme files live in `themes/PaperMod` (**git submodule**). Prefer site-level
overrides under `layouts/` and `assets/` — don’t edit the submodule for
features.

### Fresh checkout (required)

```bash
git submodule update --init --recursive
hugo server -D
```

Without the submodule, builds fail looking for PaperMod partials (upstream
layout dir is `_partials/` on current PaperMod).

---

## Home (`/`)

### Behavior

Home **does not paginate the full post archive**. It shows:

1. **Hero** — the promise line, the sub line and one button to the map page (`/start-here/`), over the `backdrop` scene ([`scenes.md`](scenes.md)). The words are the approved ones ([`design/0009-brief.md`](design/0009-brief.md)) and live in `layouts/index.html`  
2. **Ribbon** — the eight stop colours, stop 1 tagged Start and stop 8 End; a click or tap anywhere on it opens the map page, and it is not a tab stop (`layouts/partials/home-ribbon.html`)  
3. **Latest** — newest `featured_count` post with summary, then `recent_count` posts as a dated index, then a link to `/stories/`. Only posts dated 2026 or later appear. Each row has a 16 by 9 WebP thumbnail (480 by 270, centre crop of the cover). A post can set `thumb = "/images/posts/<file>"` in front matter to override a cover that crops badly; a post with no image gets a token-coloured tile (`layouts/partials/home-thumb.html`)  
4. **Who is writing** — `params.home.who_line` and the avatar from `[params.homeInfoParams]`  
5. **Currently building** — `[[params.home.building]]`  
6. **Topics** — chips from the `topics` taxonomy, counting posts dated 2026 or later  

Post shortcodes: `{{< summary >}}…{{< /summary >}}` (callout of three lines at most, for posts over 1,200 words) and `{{< define term="x" >}}meaning{{< /define >}}` (a term defined inline where first used).

Config: `[params.home]` in `hugo.toml`.

### The guide's map (on since 2026-12-25)

`params.guideMap` in `hugo.toml` (plan 0009 D16 and D17) is `true`. Setting it to `false` turns the map, the stop pages, the strip and the next-stop button off again; `HUGO_PARAMS_GUIDEMAP=false hugo server` shows the site that way. With it on:

- The hero is the map: "Start at stop 1", "See the whole map", and eight stops that are links (`layouts/partials/home-ribbon.html`; on a phone `map-line.html`).
- "Start at stop 1" goes to the published guide at stop 1, or to the stop 1 page while there is none (`layouts/partials/guide-start-url.html`).
- `/start-here/` is the drawn map in place of its text (`layouts/partials/guide-map.html`, `assets/js/guide-map.js`), with the title and description from the brief (`layouts/partials/map-words.html`) and no structured data.
- Each stop has a page at `/stops/<id>/` (`content/stops/`, `layouts/stops/single.html`). Stop pages and the map list published posts only (`layouts/partials/stop-posts.html`). They mark "The Guide" as current in the menu and carry no structured data.
- Every agent post has a "you are here" strip above it (`layouts/partials/here-strip.html`) and, after its words, a next-stop button (`layouts/partials/next-stop.html`); stop pages have the button too. The button goes to the next stop's published guide, or to that stop's page (`layouts/partials/guide-stop-url.html`). At stop 8 it leads to the map.
- A stop counts as read when the reader reaches the end of its guide. The map and the home page mark it, and the map page has the count, "Clear my progress" and an undo (`assets/js/guide-progress.js`). The marks stay in the browser's local storage; where that is refused there are no marks and no panel.
- Its styles are `assets/css/guide-map.css`, outside the site bundle, so the setting off changes no page.

`make check` refuses the setting while any stop lacks a published guide (`scripts/check-guide-map.py`), refuses a `config/` folder, which it does not read, and, with the setting on, fails an agent post or stop page with no next-stop link (`scripts/check-next-stop.py`). The pull-request build also has a step that forces the setting on and runs that last check; it dates from when the map was off, and its comment in `.github/workflows/site-build.yml` still says so (issue 363).

### Common edits

| Task | Where |
|------|--------|
| Change the "Who is writing" words | `params.home.who_line` |
| Currently building strip | `[[params.home.building]]` — `label`, `note`, optional `url`; toggle `show_building` |
| Add/edit a project card | `[[params.home.projects]]` — `title`, `badge`, `blurb`, `url`, `url_label`, optional `secondary_url` / `secondary_label` |
| Show more/fewer recent posts | `params.home.recent_count` |
| Turn off projects section | `params.home.show_projects = false` |
| Case study post | `content/posts/agent-production-system.md` (feeds Featured/Recent as newest) |
| Agent production **series** | `docs/series/agent-production-system.md` + 6 draft posts; release with `./scripts/release-series-post.sh <slug>` |

### Projects (current intent)

Featured external work, not blog posts. As of 2026-07:

- Resume Builder (GitHub)
- Philly Lax Viz (GitHub + live)
- CFB 26 Playbooks (GitHub + live site / WebGL)
- Harriton Lacrosse (team site; Dave is **head coach**, Lower Merion, PA)

Keep blurbs accurate; don’t invent metrics.

---

## About (`/about/`)

### Behavior

Custom layout (`layout = "about"`). Body markdown is intentionally empty —
**all structure comes from front matter** under `[about]` in
`content/about.md`.

Sections (in order): hero (photo + looking-for / building) → stats →
constellation (map + **node detail panel**) → skills → impact → approach →
footer CTAs.

### Hero identity fields

| Field | Purpose |
|-------|---------|
| `photo` / `photo_alt` | Headshot (reuses the home avatar path unless overridden) |
| `focus` | “Looking for” target line |
| `building` | “Currently building” one-liner |

### Constellation interaction

- **Click a node** → detail panel (`detail` text on each node in front matter)
- **Hover pills** → cluster highlight (unchanged)
- **Deep links:** `/about/?cluster=agents`, `/about/?node=eval`
- **Keyboard:** `1` agents · `2` web · `3` program · `4` production · `Esc` clears
- URL updates via `history.replaceState` when selection changes

### Identity framing (important)

Dave is a **former** Senior Technical Program Manager at Xbox/Microsoft.
Hero lede and `description` must stay past-tense on that role. Prefer
verified impact from Xbox + personal agent/homelab work.

### Skills hierarchy (deliberate)

1. **Primary:** AI Agents & Orchestration (full block)  
2. **Supporting strip:** Web (not a peer column)  
3. **Secondary cards:** Program & Platform · Production Systems  

**In:** Azure, Docker, agent-driven container ops, WebGL/data viz as Web pills.  
**Out:** Terraform, Kubernetes as confidence claims / logo soup.

### Constellation = agent production system

The graph is a **map of how Dave’s personal agent/container stack is wired**
(orchestrator, agents, eval gates, Docker, Azure, dashboards, human approval).

It is **not** a career timeline, org chart, or generic skills mind-map.
Copy/title/caption must keep that clear.

### Data contract (SVG)

- Nodes: `id`, `label`, `cluster` (`agents` \| `web` \| `program` \| `production`), `x`, `y` (0–100 layout space)  
- Edges: `from`, `to` (node ids)  
- DOM: `data-node-id`, `data-cluster` on SVG nodes; pills and impact cards use `data-cluster`  
- JSON: partial embeds graph via `data-constellation-data` for the detail panel  
- JS: `assets/js/about-constellation.js` — cluster highlight and node detail  

**Progressive enhancement:** the SVG is the map; the script adds highlighting
and the detail panel.

### Claim safety

**In-repo source of truth:** [`claim-safe-facts.md`](claim-safe-facts.md)
(allowed metrics, banned claims, constellation node ids).

Also align with (when available on disk):

- `~/REPOS/resume-builder-Dave/docs/candidate-profile.md`
- `docs/accuracy-and-claims.md` in that repo when present  

Hard rules that have already bitten agents:

- Do **not** claim original authorship of OpenClaw / Hermes / firstmate  
- Do **not** invent metrics (use verified figures only)  
- Prefer “extended and operates” / “integrated and operates” language  

---

## Scripts and libraries

| Page | Script | Library | Purpose |
|------|--------|---------|---------|
| About | `about-constellation.js` | none | SVG system map and detail panel |

**Patterns we use:**

- Libraries are pinned and kept in the repository with their licences; no page
  loads a script, style or font from another host
- Fingerprint + minify site JS through Hugo `resources.Get`
- Read colours from the CSS tokens for palette alignment
- No React/bundler — keep the static Hugo pipeline

**Do not** add a webpack/Vite app for these surfaces unless Dave
explicitly wants a stack change (would be an ADR).

---

## Theme / CSS

One light theme ("Daylight Ribbon", [`design/0009-brief.md`](design/0009-brief.md)).

- Tokens and fonts: `assets/css/extended/00-tokens.css` (colours live only there)
- Header, menu, footer, search palette: `assets/css/extended/20-chrome.css`
- Post and list layouts: `40-reading.css`; About and figures: `custom.css`; home: `30-home.css`
- Home classes: `.home-*` and `.ribbon-*` (hero and ribbon), `.ledger-*` (the rest)
- About classes: `.about-*`
- Post and list pages are one centred column; a post's table of contents is a
  closed fold-out under the title, and a rail from 1024px

---

## How to extend (recipes)

### Add a homepage project

1. Append a `[[params.home.projects]]` block in `hugo.toml`  
2. Fields: `title`, `badge`, `blurb`, `url`, `url_label`  
3. Optional: `secondary_url`, `secondary_label`  
4. `hugo server` → check `/`  

No layout change required unless you need a new field rendered — then
edit the projects loop in `layouts/index.html`.

### Change About skills or stats

1. Edit arrays under `[about]` in `content/about.md`  
2. Keep cluster names consistent with constellation nodes if you want
   pill↔graph highlighting to work  
3. Re-verify claim safety for any number/title  

### Add a constellation node

1. Add `[[about.constellation.nodes]]` with unique `id`, `label`, `cluster`, `x`, `y`, and **`detail`** (plain-English panel copy)  
2. Add edges with `[[about.constellation.edges]]`  
3. Preview About — SVG updates at build; the detail panel reads the same JSON  

### Deep-link a cluster or node

- `/about/?cluster=agents` (or `web` / `program` / `production`)  
- `/about/?node=eval` (any node `id`)  
- Prefer linking these from posts or LinkedIn instead of screenshots alone.

### New custom page with interaction

1. Prefer a dedicated `layout = "..."` + `layouts/<name>.html` (see About)  
2. Put page-only JS in `assets/js/` and load it only from that layout  
3. Document progressive enhancement + reduced-motion  
4. Don’t load page-only libraries site-wide from `baseof`  

---

## What I wish earlier agents had documented

These slowed the 2026-07 portfolio work; keep them in mind:

1. **Home was still a full paginated archive** until the dashboard rewrite —
   don’t reintroduce “list all 76 posts on `/`”. Older posts are under `/earlier-work/`.  
2. **`custom.css` already exists** — platform-guide used to say it didn’t.  
3. **About is data-driven front matter**, not long markdown — editing body
   prose alone does nothing useful.  
4. **Constellation meaning** must stay “agent production system,” not résumé
   graph — visitors misread vague titles.  
5. **Skills positioning ≠ full tech inventory** — omit soft claims
   (Terraform/K8s) even if they appear on a mock resume.  
6. **Claim source of truth is the resume-builder profile**, not inventing
   from LinkedIn memory.  
7. **PaperMod submodule + `_partials`** — empty `themes/PaperMod` = broken
   builds; init submodule first.  
8. **No CDNs** — vendor the pinned file with its licence under `static/vendor/`.  

---

## Related decisions & plans

| Doc | Relevance |
|-----|-----------|
| [ADR 0013](decisions/0013-one-line-of-stops-is-the-way-in.md) | One line of stops; graph and vault retired |
| [ADR 0006](decisions/0006-sidebar-based-page-shell.md) | Persistent sidebar shell (superseded by plan 0009: no rail) |
| [plan 0004](design/0004-ssp-inspired-sidebar-toc-vault.md) | Sidebar, TOC, vault |
| [ADR 0010](decisions/0010-home-dashboard-not-full-archive.md) | Home is dashboard, not full archive |

---

## Quick verification checklist

```bash
git submodule update --init --recursive
hugo --gc
hugo server -D
```

- [ ] `/` — Featured + Projects + short Recent; no multi-page archive dump  
- [ ] `/about/` — former TPM framing; constellation labels make sense  
- [ ] Pills/nodes highlight clusters; reduced-motion still usable  
- [ ] Project links open correctly  
- [ ] Readable in the one light theme  

Ship via branch + PR (or repo’s usual land path); never force-push `main`.
