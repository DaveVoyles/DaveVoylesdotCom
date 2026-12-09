# 🧭 Platform Guide — How davevoyles.com Actually Works

A plain-English explainer for the person who owns this site (Dave), not
another agent picking up a ticket. If you've ever wondered "can I just
change the color myself?" or "will my YouTube link show up as a video?" —
this is the doc.

Writing an actual post? See [`authoring-guide.md`](authoring-guide.md)
instead — this doc is about the platform underneath it. Who does what
(you vs the agent vs Pages): [`post-pipeline.md`](post-pipeline.md).

## 🗣️ Ask the agent to... (quick reference)

The three things you'll actually ask for, in plain language, and what
happens when you do:

| You say something like... | What actually happens |
|---|---|
| "Draft a post about X" | Agent writes `content/posts/<slug>.md`, pushes to a **branch** (not `main`), opens it for your review. Nothing is live until you approve and it's merged. Detail: [`authoring-guide.md`](authoring-guide.md). |
| "Propose some blog ideas" | Agent follows [`idea-playbook.md`](idea-playbook.md): Chat-Agents mission dashboard → recent `docs/` → existing series slugs. You get a title + one-line-angle list. **No full posts** in that pass. |
| "Add an image to this post" / "give it a cover image" | Agent follows [`image-playbook.md`](image-playbook.md): Blog posts **3 design variants** in **Engineering**; Engineer+Roberto pick; Blog wires the winner (you can override). Compress under 1MB into `static/images/posts/`. Unique cover — never also a body image. Labeled architecture stays Archify/HTML/SVG, not image-gen. |
| "Make a video for this post" | **Opt-in, never automatic.** Agent runs a preview step that drafts narration + renders an MP4, then **stops** — you watch it before anything uploads. Detail: [`video-guide.md`](video-guide.md). |

## 🏗️ What this actually is

There's no server, no database, and no admin dashboard. The whole site is:

- **Content** — plain Markdown files in `content/posts/`, one file per post.
- **A theme** — [Hugo PaperMod](https://github.com/adityatelange/hugo-PaperMod),
  which turns those Markdown files into HTML + CSS.
- **A build step** — every time something is pushed to `main`, GitHub Actions
  runs Hugo, which generates the finished site as plain HTML/CSS files.
- **Hosting** — GitHub Pages serves those finished files at
  `https://davevoyles.com`.

That's it. No CMS login, no "publish" button in a browser — publishing a
post means committing a file and pushing it. The [`authoring-guide.md`](authoring-guide.md)
walks through that step by step.

## 🚧 Limitations — what this platform genuinely can't do

Worth knowing up front, since some of these surprise people coming from
WordPress/Squarespace/Wix:

- **🚫 No comments.** PaperMod has a hook for a comments widget, but nothing
  is plugged into it. Adding one (e.g. [Giscus](https://giscus.app/), which
  uses GitHub Discussions and is free) is a real but small task.
- **🚫 No contact forms.** A static site can't run form-submission logic
  itself — you'd need a third-party form handler (like
  [Formspree](https://formspree.io/)) that the form just POSTs to.
- **📊 Analytics is opt-in.** The site ships a GoatCounter snippet (no cookies,
  no personal data) that stays off until `params.analytics.goatcounter` in
  `hugo.toml` holds the site code. It only loads in production builds.
- **🚫 No live preview / WYSIWYG editor.** Every edit is a Markdown file. You
  (or an agent) edit the file, then `hugo server` locally shows you what it
  looks like before it goes live.
- **⏱️ Every change needs a build.** Nothing updates instantly — pushing to
  `main` kicks off a ~1 minute GitHub Actions build + deploy. A **daily**
  cron rebuild also runs so future-dated posts can go live without a
  push. There's no way to "just tweak something in the browser" and have
  it stick; the repo is always the source of truth.
- **📝 Drafts never go live.** Any post with `draft = true` in its front
  matter is completely excluded from what gets deployed — not password
  protected, not hidden-but-reachable, just absent.
- **📅 Future dates stay hidden until their day.** With `draft = false`
  and a `date` still in the future, Hugo omits the post from the build.
  The daily rebuild publishes it after that timestamp.
- **📦 Images live in the repo itself**, not a separate media library — more
  on that below, including why that's actually deliberate.

None of these are bugs — they're the tradeoff for a site with no ongoing
hosting bill, no plugin security patching, and a full backup that's just
`git clone`.

## 🎨 Changing colors and styling

The site is **light-first** (warm off-white canvas, near-navy ink) with a
console-green accent and monospace chrome. Shared `--ds-*` tokens live in
`assets/css/extended/00-tokens.css` (loads first — Hugo concatenates
`extended/*.css` alphabetically). Visual grammar labels/patterns:
`assets/css/extended/10-visual-grammar.css`. Component overrides live in
`assets/css/extended/custom.css`, which loads *after* PaperMod's CSS — edit
those files rather than the theme submodule. See [`DESIGN.md`](DESIGN.md)
and the shared standard at `~/.claude/skills/web-design-standards/SKILL.md`.

### Do you need to ask an agent?

| Change | Who can do it | Why |
|---|---|---|
| Swap accent / background / text via CSS variables | 🙋 You or an agent | One file, fully reversible |
| Homepage projects, status line, recent counts | 🙋 You or an agent | `hugo.toml` → `[params.home]` / `[[params.home.projects]]` |
| About skills, stats, constellation nodes | 🙋 You or an agent | `content/about.md` front matter — see [`portfolio-surfaces.md`](portfolio-surfaces.md) |
| New homepage sections or WebGL behavior | 🤖 Agent (discuss first) | Custom layouts + JS |

### How the color system actually works

Canonical roles are `--ds-*` tokens in `00-tokens.css` (light on `:root`,
optional dark via the theme toggle: `:root[data-theme="dark"]`). First paint
is light (`defaultTheme = "light"`). PaperMod legacy names (`--theme`,
`--entry`, `--accent`, …) still appear in `custom.css` during migration;
new CSS should use `var(--ds-accent)` / `var(--ds-ink)` (etc.).

| Token | What it controls |
|---|---|
| `--ds-canvas` / `--ds-bg` | Page background (warm off-white) |
| `--ds-surface` / `--ds-bg-elevated` | Card / panel background |
| `--ds-ink` / `--ds-text` | Near-navy headings / strong text |
| `--ds-text-muted` | Muted meta text |
| `--ds-content` | Body copy |
| `--ds-border` | Dividers |
| `--ds-accent` / `--ds-link` | Console green — links, chips, CTAs |
| `--ds-human` / `--ds-verified` / `--ds-review` / `--ds-blocked` / `--ds-infra` / `--ds-agent` | Post Standard v1.1 role colors (use with labels + patterns, not color alone) |
| `--ds-tertiary` | Soft fill behind badges |
| `--ds-code-bg` / `--ds-code-block-bg` | Inline / fenced code |

### Portfolio pages (home + About)

These are **not** stock PaperMod list pages:

- **Home** — dashboard + magazine desk; does *not* list all posts ([ADR 0010](decisions/0010-home-dashboard-not-full-archive.md))
- **About** — portfolio layout + optional WebGL agent system map

Full agent map: [`portfolio-surfaces.md`](portfolio-surfaces.md).

## 🖼️ Images — where they live and how to add one

**Yes, stored locally — directly inside the git repo**, not an external
image host or CDN. That was a deliberate call
([ADR 0002](decisions/0002-images-committed-to-repo.md)): the whole site —
posts *and* images — backs up as a single unit via one `git clone`. The
tradeoff is the repo is bigger than a text-only repo (currently a modest
~150MB total, images included) — not a concern at this scale, but worth
knowing if the site becomes much more image-heavy someday.

**For historical posts recovered from the old WordPress blog**, a one-time
migration script resized and compressed everything into `static/images/`
automatically — that already happened and doesn't need repeating.

**For a brand-new post going forward**, there's no special tool required:

1. Drop the image file into `static/images/` (a subfolder is fine, e.g.
   `static/images/2026/my-photo.jpg`).
2. Reference it in the post's Markdown like any other image:
   `![description of the photo](/images/2026/my-photo.jpg)`, or as the
   post's `[cover]` in front matter.
3. That's it — Hugo serves whatever's in `static/` as-is.

One thing worth doing yourself (or asking an agent to do) before adding a
large photo: resize/compress it first. Nothing automatically shrinks images
for new posts the way the migration script did for old ones — an
un-optimized multi-megabyte photo will just sit there at full size and slow
the page down.

**"Can the agent just create the image for me?"** If the session has an
image-generation tool (Grok Imagine, or whatever is wired that day), yes —
but as **3 design variants in Engineering**, not an auto-wired cover. Follow
[`image-playbook.md`](image-playbook.md): three options grounded in the post, then stop. Engineer+Roberto pick in-room (Dave can override); Blog wires only the
winner. If this session has no generator, the agent says so. You still can
hand it a file from ChatGPT, Gemini, a camera, or an older cover, and it
will place, optimize, and wire it.

Labeled diagrams (architecture, permissions, exact numbers) are still
**not** an image-gen job. Export those. Image models invent arrows and
garble type.

## 🎥 Video — YouTube links do *not* auto-embed

This one's worth being precise about, because it's easy to assume otherwise:

- **Pasting a bare YouTube URL** (e.g. `https://www.youtube.com/watch?v=...`)
  renders as a **plain clickable text link** — nothing more. Confirmed by
  testing it directly: it comes out as `<a href="...">` in the built page,
  same as any other link.
- **To get an actual inline video player**, use Hugo's built-in shortcode
  instead:

  ```
  {{< youtube VIDEO_ID >}}
  ```

  where `VIDEO_ID` is the part after `v=` in the YouTube URL. This is a
  feature Hugo ships with directly (not something custom-built for this
  site), and it renders a real responsive embedded player — also confirmed
  by testing it. No extra configuration needed; it works out of the box.

So: if you want a video visible on the page, use the shortcode. If a plain
link is fine (visitor clicks through to YouTube), either works.

**Generating a video from a post** (not just embedding an existing one) is
opt-in — never automatic just from asking for a post. Ask for it separately
("make a video for this post") and it runs in two steps, never one shot to
upload:

1. **Preview.** The agent drafts narration from the post's own text and
   renders an MP4 locally — then **stops**. You watch it. No YouTube
   account, upload, or quota touched at this stage.
2. **Publish** — only once you've said the render is good. Uploads to
   YouTube as **private** and inserts the `{{< youtube VIDEO_ID >}}` embed
   into the post. You still flip it to Public in
   [YouTube Studio](https://studio.youtube.com/) yourself and review the
   post diff before it's committed — the API can't do either of those,
   deliberately (see [`video-guide.md`](video-guide.md), ADR 0011).

Full pipeline detail, the scenes-file schema, and the current polish
backlog: [`video-guide.md`](video-guide.md).
