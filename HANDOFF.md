# HANDOFF: davevoyles.com

**State (2027-01-01, Claude Pro — local branch `feat/stop-sub-stories`, NOT pushed to `main`):** Sub-story UX upgrade, validator/tooling self-improvements, and MainVault backlog roadmap are built and verified locally. Live `main` remains at `1868d8e`.

## What is on `feat/stop-sub-stories`

- **Per-stop sub-tracks & curated reading order (D1–D3, D10):** Added 20 plain-English `tracks:` across the 8 fixed stops in `data/stops.yaml`. Tagged all 46 posts dated 2026+ with `stop_track`, `stop_order`, and `story_type` (`on-ramp` | `pattern` | `field-note` | `deep-dive`), plus `stop_hidden: true` on `we-re-back.md` (URL stays live).
- **Stop-scoped navigation (D5):**
  - Shared `layouts/partials/stop-story-groups.html` renders grouped sub-tracks + `.story-type` pills on `/stops/<id>/`, `/stories/`, and below `.guide-next` (`data-guide-end`) on every guide. Empty tracks are omitted.
  - `/start-here/` now shows story counts inside `<summary>Stories from this stop (N)</summary>`.
  - `layouts/partials/post_nav_links.html` switches 2026+ posts to curated prev/next within the same stop (`← Earlier in <Stop>` / `Next in <Stop> →`). Pre-2026 posts keep chronological navigation.
  - `layouts/partials/extend_post_content.html` retires `.stop-link` and `topics`-based `Related Posts` on 2026+ posts (pre-2026 untouched).
- **Outliers & housekeeping (D7):** `we-re-back.md` excluded from Stop 1 grid; `merging-one-change-closed-the-next.md` moved from `run` → `control` with coral cover re-rendered; removed stale `{{< series-schedule >}}` in `agent-production-system.md`, stale "Next in this series" footer in `give-your-agent-a-map.md`, and dangling keys line in `what-i-will-not-automate.md`; refreshed `docs/design/0009-stops.md`, `docs/series/agent-production-system.md`, `docs/series/README.md`, `docs/authoring-guide.md`, and `archetypes/default.md`.
- **Self-improvement tooling:**
  - Added `scripts/stop-map.py` (`make list-stops`) for one-command stop/track/order/guide-link coverage.
  - Extended `scripts/check-stop-fields.py` with `--stops data/stops.yaml --tokens assets/css/extended/00-tokens.css` (optional sub-story fields, `stop_order` collision check, `post_kind = "guide"` ↔ `layout = "guide"`, drawn SVG tint color match).

## MainVault updates (pushed to `main`, `d33826be`)

- `10-Projects/Blog/BACKLOG-BY-STOP.md`: 3-wave roadmap (16 prioritized posts, 44% non-code/PM/creative/sports), bonus unused candidates, and the 5-item net-new red-list.
- `10-Projects/Blog/USED-LIST.md` and `10-Projects/Blog/README.md`: synced through 2027-01-01, including retired posts and off-limits/noise folder boundaries.
- `99-System/agent-memory/repos/blog-map-and-backlog-ergonomics.md`: 6 friction points + fixes (auto-committed by Pro's `agent-memory-autocommit.sh`).

## Live corpus counts

- **45 visible posts** (8 guides + 37 stories) + **1 hidden** (`we-re-back.md`): `meet` 3 (+1 hidden) · `brief` 3 · `remember` 3 · `equip` 3 · `delegate` 7 · `check` 11 · `control` 8 · `run` 7.

## Open / next

- Review & open a PR for `feat/stop-sub-stories` (do not push straight to `main`).
- Pick Wave 1 posts from `MainVault/10-Projects/Blog/BACKLOG-BY-STOP.md` (6 posts covering `meet`, `brief`, `equip`, `check`, `control`, `run`).
- Older scene styles (`63` and `66` to `68` in `assets/css/extended/`) still load on every page.

## Standing lessons

- Run `make list-stops` before planning or auditing blog coverage.
- Always pass `node scripts/render-covers.mjs <slug>` after changing a post's `stop`; `make check` now fails on a tint mismatch.
- Keep the site compatible with both the hosted CI Hugo pin (`0.164.0`) and local Hugo (`0.173+`).
