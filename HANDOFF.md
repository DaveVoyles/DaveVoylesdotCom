# HANDOFF: davevoyles.com

**State (2026-12-29, Hermes Blog; 2026-12-28 work by Gemini Neon):** The Daylight Ribbon visual redesign, all eight stop explainer videos, and the curriculum gap-fill for The Agent Field Guide are live on `main` (PRs #398 to #411, plus the Stop 5 scenes and cleanup PR).

## What is live

- **Visual redesign:** All 8 stop pages (`/stops/*`), `/stories/`, interactive `agent-scene` story visuals across stops, and secondary surfaces (`/earlier-work/`, `/search/`, `/topics/`) match the Daylight Ribbon light theme (`#398` to `#408`).
- **8 Stop explainer videos:** All 8 HyperFrames + ElevenLabs explainer videos are uploaded Public on YouTube and embedded in the top hero slot right under `<header>` on all 8 guide pages (`layouts/_default/guide.html`, PR `#410`).
  - Stop 1 (`meet-your-agent`): `MN_9btvHNzI`
  - Stop 2 (`give-your-agent-a-map`): `m6gM3AQPyA4`
  - Stop 3 (`the-second-brain-i-own`): `CJf6p73L_AE`
  - Stop 4 (`equip-your-agent`): `t-jXzFHi6eQ`
  - Stop 5 (`delegate-your-work`): `VYe-nI0qR10` (rebuilt guide + 3 interactive `agent-scene` diagrams)
  - Stop 6 (`eval-gates-not-theater`): `cDB_W8win7Y`
  - Stop 7 (`what-i-will-not-automate`): `oQBX_HRrvpY`
  - Stop 8 (`let-it-run`): `HaXbxcuS1jI`
- **Curriculum gap-fills:** Added `i-checked-2234-written-commands.md`, `i-cleaned-up-my-notes-and-the-count-fell-nearly-in-half.md`, `delegate-your-work.md` (now the sole Stop 5 guide; `agent-production-system.md` is a story), and 5 beginner on-ramp stories across Stops 1 to 5 (`when-an-agent-goes-off-the-rails`, `when-to-plan-before-an-agent-codes`, `why-a-long-chat-gets-foggy`, `start-read-only-two-small-tools-that-paid-off`, `why-i-use-a-different-companys-model-as-my-critic`).
- **Scenes on the seven newest stories (2026-12-29):** 15 self-playing `agent-scene` drawings, two or three per post. Their styles live in `assets/css/scenes/<wave>.css` and load only on the posts that use them (`docs/scenes.md`). Figures are centred on phones and tablets (PR `#413`).
- **Retired posts:** Removed `dont-paste-your-github-key-in-chat.md` and draft `the-brief-that-never-landed.md`, their image assets, and all internal links; regenerated `data/series/agent-production-system.yaml` (8 parts).

## Scheduled, not live until date

- `i-cleaned-up-my-notes-and-the-count-fell-nearly-in-half.md`: `2026-12-30T00:05:00-05:00`
- `green-before-it-started.md`: `2026-12-31T00:05:00-05:00`

## Open

- From 1440px up, a scene on a post with a contents list slides over that list while scrolling.
- The older scene styles (`63` and `66` to `68` in `assets/css/extended/`) still load on every page. Moving them to `assets/css/scenes/` would cut the shared stylesheet.

## Browser and testing notes

- **Browser target:** Dave confirmed Chromium is sufficient (Safari testing is not required).
- **Cross-company review:** PRs use independent fresh-read reviews from Claude Opus (`claude-opus-5-6`) via `~/REPOS/fleet/bin/fresh-read-post` before landing via `~/REPOS/fleet/bin/land`.
- **Series schedule:** Regenerate `data/series/agent-production-system.yaml` with `python3 scripts/sync-series-schedule.py` whenever a series post is added, renamed, or removed.

## Standing lessons

- Every internal `/posts/<slug>/` link must resolve to a non-draft `content/posts/<slug>.md` file (`check-content.sh` enforces this; aliases do not satisfy it).
- Every agent post requires `stop`, `post_kind`, and a unique `cover_object` drawn by `node scripts/render-covers.mjs <slug>`.
- Keep the site compatible with both the hosted CI Hugo pin (`0.164.0`) and local Hugo (`0.173+`).
- `make check` (`scripts/check-ds-tokens.sh`) can be slow locally on bash regex scans; `./scripts/check-content.sh`, `make check-voice`, `make test`, and `hugo --minify` cover the fast local pass while CI runs the full token check.
