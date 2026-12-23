# HANDOFF — davevoyles.com

**State (2026-12-22, Hermes):** Blog revamp Batch 1 edits are on branch `rex/blog-batch1-revamp` and are **not merged and not live**. A draft pull request is the next step. Do not merge it. Dave approves and merges. Merging to `main` publishes the site.

**On the branch, after the two Rex passes already there:** plain-language passes for the Muse/Grok Bot post, the 27-minute brief, the Xbox deadline post, the two-helpers post, and the homelab post. Four slugs changed, each with a Hugo alias. Series schedule data was regenerated with `make series-schedule` (there is no `make series-data` target). Dates and draft flags were not changed.

**Give Your Agent a Map** is not on this branch. It stays on draft PR #282.

**Not done here:** UI screenshots the Muse post already promised (left in the post, not fabricated). Three-variant Engineering image picks were not run; the new figures are one hand-built SVG each. The Start Here guide (PR #283) still links the old slugs until that branch is updated.

**Checks on this checkout:** `make check`, `make check-voice`, and a real `hugo --minify` with extended 0.164.0 (`~/actions_hugo/bin/hugo`, not the Homebrew 0.173.0). The 27-minute brief is future-dated, so a production build hides it until its date. That is unchanged.

**Lesson (standing):** `make check` requires an internal `/posts/` link to have a real `content/posts/<slug>.md`. An alias is not enough for that gate, so inbound links in posts this batch touched were updated to the new slugs.
