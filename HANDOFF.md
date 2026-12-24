# HANDOFF — davevoyles.com

**State (2026-12-24, Claude MBP-2):** [Plan 0009](docs/design/0009-agent-field-guide.md) is approved under the standing rule and its cards are the repository's issues labelled `plan:0009`. It turns the site into a field guide to AI agents: one line of eight stops, one look that Dave picks from three live mock-ups, covers drawn in code, and showpiece motion. Read the plan's "What a visitor sees at each stage" table before touching the menu, the home page or the map.

**December revamp, closed:** the plain-language batches, the Start Here page and "Give Your Agent a Map" are all on main and live (pull requests 282 to 291). Nothing from that work is waiting.

**Scheduled, not live until the date:** `the-brief-that-never-landed` on 2026-12-27 at 00:05 ET and `green-before-it-started` on 2026-12-31 at 00:05 ET. A production build hides future posts.

**Waiting for Dave under plan 0009:** his pick among the three mock-ups (D2), and his read of each guide on a private preview before it is pushed (the plan's Held for Dave table). Guide text is never pushed to this public repository before his go.

**Standing lessons:**

- `make check` runs in the deploy job, so a new content gate must land in the same pull request as the change that makes every existing and scheduled post pass it. Otherwise publishing stops.
- `make check` requires an internal `/posts/` link to have a real `content/posts/<slug>.md`. An alias is not enough for that gate.
- The site builds on the hosted build's pinned engine (0.164.0) and on the newer local one (0.173). The pin stays; do not use a template field that only one of them has.
- `make test` and the hosted build list test files by name; a new test file runs only once it is added to both.
