# Handoff

**2026-12-01 — Blog ownership moved to Rex; December queue retitled.** Dave handed the blog from Grok Bot to Rex (MainVault `20-Areas/Personal/blog-section-plan-2026-12-01.md`). "I gave my agents a phone system" published 2026-11-30 and was shared to X and LinkedIn on Dave's go. The six scheduled December posts were retitled in plain language for a broader X/LinkedIn audience (titles only; slugs, dates, draft flags, bodies untouched — mapping in `history.md`, 2026-12-01 line). One draft is stalled: "If I can't watch it, it didn't run" has a pushed branch (`rex/blog-if-i-cant-watch-it-it-didnt-run`) but no PR was ever opened; it needs Dave's go.

## What is different now

- **Writing:** the story-first standard is in [`docs/authoring-guide.md`](docs/authoring-guide.md). `advisory-pr-triage` and `per-checkout-isolation` are the approved examples of the voice.
- **Voice check:** a pull request that touches a post dated 2026-11-01 or later fails on a finding (`make check-voice` locally). A post opts out with `voice_exempt` plus `voice_exempt_reason`. It is not part of `make check` and cannot stop the daily publish.
- **Site build check:** every pull request runs `make check` and `make test` and builds the site, so invalid front matter or a failing content gate (oversized image, banned claim) fails before merge. This required `build` check replaced the old Cursor Cloud setup job on 2026-12-01.
- **Figures and covers:** dark, from [`docs/figure-kit/`](docs/figure-kit/); covers are one object, no words, 16 by 9. Rules and who does what are in [`docs/image-playbook.md`](docs/image-playbook.md).
- **Home page:** one-line hero with avatar, a Start here row and a thumbnail on each recent post.
- **Auto-publish:** scheduled posts use `draft = false` + future `date`; the daily CI rebuild ships them.

## Open items (none blocks anything)

- The home hero line and the three Start here picks shipped as proposals; Dave has not confirmed them.
- The `summary` and `define` shortcodes are unused so far.

## Live

https://davevoyles.com/

## Do not

- Do not change `date` / `draft` on any post for art/layout nits.
- Do not put private hosts / Tailscale / creds in the post.
- Do not reuse cover as a body image.
- Do not add the voice check to `make check`: the daily publish build runs it.
- Dispatch reviewers for Guarded pull requests from the top-level session (see `docs/learnings.md`).
