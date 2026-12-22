# HANDOFF — davevoyles.com

**State (2026-12-22, Rex):** Blog revamp subtitle pass landed on Dave's go (Blog Revamp chat): the 11 abstract titles from the revamp title audit now carry plain subtitles — story title kept, plain-words subtitle after the colon. Titles only; slugs, dates, draft flags and bodies untouched. Series schedule data regenerated (3 of the 11 are Agent production system parts). `make check` passed and a real `hugo --minify` (v0.164.0 extended) verified all 11 new titles render. One wording change from the approved proposal, for claim safety: the one-sleep-per-test subtitle uses the post's own number ("1,800 sleeping programs") instead of "thousands."

**Also current:** the Dec 21 trio (one-sleep-per-test, help-that-spent-money, tested-my-reviewer) is live and verified (Blog chat, Dec 22). "Give Your Agent a Map" remains an unpublished draft on PR #282 (branch `rex/blog-give-your-agent-a-map`), which also carries the Dec 22 image-cap raise to 2 MB — neither is on main yet.

**Next in the revamp (on Dave's go, per item):** the numbered guide page (00 Start Here – 60 Remember Everything), then the missing beginner post (00) and the first Make Things / video post (50). Audit + title/map proposal: `~/workspace/goals/blog-pipeline-and-monday-ideas/files/blog-revamp-audit-2026-12-22.md` and `blog-revamp-title-audit-and-map-2026-12-22.md`.

**Lesson (standing):** `make check` does not parse frontmatter TOML the way Hugo does. A local `hugo --minify` (v0.164.0 extended, pinned in .github/actions/setup-hugo) catches it in seconds. On this VM, Hugo lives at `~/workspace/bin/hugo-0.164.0/hugo`.
