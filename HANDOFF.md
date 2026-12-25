# HANDOFF — davevoyles.com

**State (2026-12-25, Claude MBP-2):** [Plan 0009](docs/design/0009-agent-field-guide.md) is approved under the standing rule and its cards are the repository's issues labelled `plan:0009`. It turns the site into a field guide to AI agents: one line of eight stops, one look that Dave picks from three live mock-ups, covers drawn in code, and showpiece motion. Read the plan's "What a visitor sees at each stage" table before touching the menu, the home page or the map.

**Cards:** D1 to D33 are done (D22 and D23 are the rebuilt stop 2 and stop 3 guides, live on Dave's go; D24 is the rebuilt stop 5 guide, live since pull request 365; D25 is the rebuilt stop 6 guide, live since pull request 367; D13 is the new stop 1 guide, live since pull request 368; D15 is the new stop 8 guide, live since pull request 371; D14 is the new stop 4 guide, live since pull request 373; D26 is the rebuilt stop 7 guide, live since pull request 376). The Grok Build rename in the stop 2 and stop 5 guides is live (pull request 366). The map, stop pages and reading progress are live: `params.guideMap` in `hugo.toml` is on since 2026-12-25, on Dave's word ("Switch the map on"), and setting it to false turns them off again. The plan is not marked `done`; its Execution Tracking says what is unproven.

**Where the rest stands:**

- Scenes (D18 to D21): merged, one for each of the eight stops, on each guide and stop page. The real-phone check (H5) has not been done, so phones get the lite level.
- Story pictures: D29, D30 and D31 are merged (pull requests 358, 370 and 374). Pull request 375 made the stop 6 and 7 figures show the colours, sides and shapes their words name (issue 369, [sheet](docs/design/0009-369-figures.md)). The live pages were checked at 390 and 1440, all but `green-before-it-started`, which publishes on 2026-12-31; the issue stays open until that page is checked. The sheet lists two captions left for Dave.
- Guides: all eight are published (the five rebuilt ones, D22 to D26, and the three new ones, D13 to D15), each on Dave's go.

**The look:** direction B, "Daylight Ribbon", light theme. Build to [`docs/design/0009-brief.md`](docs/design/0009-brief.md): tokens, approved wording, four changes to try, and the checks every page card runs before review.

**Post fields:** every agent post carries `stop`, `post_kind` and `cover_object` (see `docs/authoring-guide.md`).

**Reader test:** advisory, nothing is gated on it. There is no question file at present; see [`docs/reader-test.md`](docs/reader-test.md).

**December revamp, closed:** the plain-language batches, the Start Here page and "Give Your Agent a Map" are all on main and live (pull requests 282 to 291). Nothing from that work is waiting.

**Scheduled, not live until the date:** `the-brief-that-never-landed` on 2026-12-27 at 00:05 ET and `green-before-it-started` on 2026-12-31 at 00:05 ET. A production build hides future posts.

**Waiting for Dave under plan 0009:** the real-phone check (H5), which no one has done, on a phone or in Safari, and the two captions listed on issue 369. The local clone on MBP-2 also holds branches named `local-0009-…` with early draft wording; they are never pushed, and Dave decides when they go. As before, new or changed guide text is never pushed to this public repository before his go.

**Open small items:**

- The old text of the map page (`content/start-here.md`, including "three posts") is not shown while the map is on; it stays in the file. Do not change it.
- The content gate's claim-safety date scan only matches an unindented lowercase `date`.
- `hugo.IsExtended` is deprecated on newer Hugo.
- Smaller follow-ups from the plan 0009 reviews are collected in issue 363.

**Standing lessons:**

- A pull request's independent reader posts its own review comment, with fleet's `fresh-read-post`, holding only what that reader checked at that head. Whoever runs the work never writes or posts it. Test runs and CI state go in the pull request description.
- `make check` runs in the deploy job, so a new content gate must land in the same pull request as the change that makes every existing and scheduled post pass it. Otherwise publishing stops.
- `make check` requires an internal `/posts/` link to have a real `content/posts/<slug>.md`. An alias is not enough for that gate.
- The site builds on the hosted build's pinned engine (0.164.0) and on the newer local one (0.173). The pin stays; do not use a template field that only one of them has.
- A newer local Hugo can accept a front-matter key that the pinned one refuses (`kind` did this), so the hosted build is the proof.
- `make test` lists test files by name, and both the pull request build and the deploy run it; a new test file runs only once it is added there.
