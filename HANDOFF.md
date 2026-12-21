# HANDOFF — davevoyles.com

**State (2026-12-21, Rex):** Three posts published on Dave's go today: one-sleep-per-test (live), help-that-spent-money and tested-my-reviewer (merged; deploy was blocked by a TOML error in the reviewer cover caption — escaped apostrophes inside a single-quoted literal string; fixed on branch rex/fix-reviewer-caption). Once that fix merges, the Pages build carries all three.

**Watch:** confirm https://davevoyles.com/posts/help-that-spent-money/ and https://davevoyles.com/posts/tested-my-reviewer/ return 200 after the fix deploys.

**Lesson:** `make check` does not parse frontmatter TOML the way Hugo does. A local `hugo --minify` (v0.164.0 extended, pinned in .github/actions/setup-hugo) catches it in seconds.
