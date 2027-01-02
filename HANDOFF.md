# HANDOFF: davevoyles.com

**State (2027-01-01, Claude MBP-2 — branch `feat/year-of-agents` off `d1df719`):** Built the animated `stat` and `chart` shortcodes, synced the cleared Year of Agents 2026 dataset into `docs/claim-safe-facts.md`, rendered three new drawn covers, and published the three Year of Agents posts.

## What changed on `feat/year-of-agents`

- **Shortcodes:** `layouts/shortcodes/stat.html` and `layouts/shortcodes/chart.html` (`type="line"` and `type="bar"`, SVG animation on scroll via `assets/js/data-charts.js`, token-only CSS in `assets/css/extended/74-data-charts.css`, `sr-only` data tables, reduced-motion safe, unit tests in `DataChartShortcodeTest` inside `scripts/tests/test_layouts.py`).
- **Covers:** Added `bar-chart`, `stopwatch`, and `plan-scroll` to `scripts/cover-objects.mjs` and generated SVG + 1200x630 social PNGs via `scripts/render-covers.mjs`.
- **Claim safety:** Added the approved 2026 Year of Agents REST pull (role descriptors only) to `docs/claim-safe-facts.md`.
- **Published posts:**
  - `year-of-agents-2026` (`stop = "run"`, `alerts-and-sensors`, `stop_order = 4`, `deep-dive`)
  - `review-is-not-the-bottleneck` (`stop = "check"`, `reviewers-and-bots`, `stop_order = 3`, `pattern`)
  - `the-vault-plans-the-fleet-ships` (`stop = "remember"`, `vault-hygiene`, `stop_order = 3`, `pattern`)

## Open / next

- Rex was messaged via fleet bus (`AGENT_INBOX:547`) with three non-blocking addendum questions: exact REST API query snippets for Post 1, whether the 572-PR authorship sample overlaps the `280 + 292` speed samples, and whether to clear a vault direct-commit count.
- Wave 2 Field Guide sub-stories remain `draft = true` from `#420`.
