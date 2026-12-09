# HANDOFF — DaveVoylesdotCom

**State as of 2026-12-08 (Claude MBP-2):** a site-improvement pass landed in ten pull requests (#259 to #265, #268 to #270). Posts were not rewritten; no dates or drafts changed.

**What is live:**
- `robots.txt`, a site RSS link on every post, an RSS icon in the sidebar, and `static/images/site-social.png` as the share image for the homepage and any page without a cover.
- Homepage topic chips follow `params.home.topic_order` in `hugo.toml` (AI and Agents first). Each Start-here card takes a `why` line there too.
- Old posts (2011 to 2015): links to the old site point at the matching post here, recovered images are restored, 84 dead outside links point at Wayback Machine copies, and `/posts/19841-2/` redirects to `/posts/creating-your-first-website-with-azure/`.
- **20 thin old posts are unlisted** on Dave's call. Each carries `[build] list = 'never'` at the end of its front matter: the page still loads, but it is out of the home count, archive, topics, tags, search, feed and sitemap. Delete that block to list a post again. The home count reads 83.
- Hugo still counts unlisted posts in `site.Taxonomies`, so the homepage chips and `layouts/taxonomy.html` count `len .Pages` of the term page instead. Keep that if either template is touched.

**Waiting on Dave:** analytics. PR #266 (GoatCounter, off until `params.analytics.goatcounter` holds a site code) is closed unmerged; branch `claude/goatcounter-analytics` is kept. Dave will sign up from his phone and send the code. His home network blocks `goatcounter.com`, and the code `goat` belongs to someone else, so do not use it.

**Also landed 2026-12-08 (#268 to #270):** older / newer links under each post (`layouts/partials/post_nav_links.html`, unlisted posts skipped); width and height on body, cover and motion-figure images via `layouts/partials/static-image-size.html`; and a who-is-writing line in the homepage hero (`params.home.who_line`, wording from `docs/claim-safe-facts.md`).

**Decided, do not reopen:** no email signup. Animated figures stay animated on phones: the lock post's second figure was checked at 390px, its first frame is nearly empty by design and its labels are about 7px tall there, and Dave chose to keep the animation rather than serve the still.

**Not done:** 44 hotlinked wordpress.com images in 2011-2012 posts have no width or height (remote files). Two covers with `cover.mobile` are unsized on purpose. CI builds with an older Hugo than 0.171; a reviewer reported an error from `series-schedule.html` on 0.171 that nobody has confirmed, so check it before upgrading CI.

**Next scheduled:** Dec 11, 15, 19, 23, 27 and 31 are on main with `draft = false` and future dates; the daily rebuild publishes them. Draft PR #258 ("The timeout that left a sleep behind") is still open and untouched. No action needed unless Dave changes a date.

**November archive:** all seven November posts reviewed against MainVault's blog-creation-process (social covers, internal links, closing CTAs), done Dec 1 by Rex. October and earlier not yet reviewed.

**Rules:** run `make check` before any push; titles in plain language for a curious X/LinkedIn audience (no jargon); every post gets a 1200x630 social cover variant; publish only on Dave's explicit go.
