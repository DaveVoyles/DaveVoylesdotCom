# Image playbook

How to make a figure or a cover for davevoyles.com. Both are built
from HTML and SVG on the site's own `--ds-*` colour tokens, which are
light. Covers are one object and no words, drawn by a script.
Voice and claim rules live in [`authoring-guide.md`](authoring-guide.md) and
[`claim-safe-facts.md`](claim-safe-facts.md). Plan:
[`design/0008-blog-voice-and-visuals.md`](design/0008-blog-voice-and-visuals.md)
(card D6).

The post must already exist. Images come from its text, not a mood
board.

## The kit

Everything lives in [`figure-kit/`](figure-kit/).

| File | What it is |
|---|---|
| `figure-kit/kit.css` | The figure styles. Colours are `var(--ds-*)` only, no raw values. |
| `figure-kit/figure-template.html` | The starting file. Copy it, change the text. |
| `figure-kit/render.mjs` | Renders a figure to PNG at 2x with Playwright and Chrome. |
| `figure-kit/posts/` | The sources of the figures that ship, one HTML file per image. |

**Old and new.** Most shipped figures are dark PNGs from before the
light look. Leave them; the site frames each in a navy plate. Most
sources link the live tokens, so rendering one again now gives a light
picture. Two hard-code the old dark values and still render dark:
`green-before-it-started-fig1-three-mistakes.html` and
`green-before-it-started-fig2-queued-then-green.html`. `kit.css` and
several sources also name `--ds-text-muted`, `--ds-content`,
`--ds-border` or `--ds-accent`, which the live tokens no longer define:
check any new render for missing borders, fills or muted text.

Rules for a new figure:

- **Light canvas, navy ink.** The canvas is `--ds-canvas`, text is
  `--ds-ink`, and panels sit on `--ds-surface`.
- **Six role colours, each with a label.** Human is blue, verified
  is teal, review is amber, blocked is coral, infra is gray, agent is
  purple (`--ds-human`, `--ds-verified`, `--ds-review`,
  `--ds-blocked`, `--ds-infra`, `--ds-agent`). Every box carries a
  `.tag` label with the role name, so colour is never the only
  signal. Use only the roles the figure needs.
- **One type family.** The body sans stack from `kit.css`. No second
  font, no web font.
- **Designed at 800 CSS pixels wide, exported at twice that**
  (1600 px). The size check in `make check` (1 MB per file) still
  applies; run a heavy PNG through `sips` or `process_images.py`.
- **Smallest label 14 CSS pixels** (the role `.tag`). Box titles are
  18 to 22, detail lines 16. If a label will not fit at 14, cut
  words, do not shrink type.
- **Few words, one claim.** The figure title states the claim flat.
  Boxes hold two or three words each. Prose belongs in the post.

Render a figure:

```
PW_DIR=<dir whose node_modules has playwright> \
  node docs/figure-kit/render.mjs docs/figure-kit/posts/<slug>-<role>.html static/images/posts/<slug>-<role>.png
```

## The cover rule

An agent post's cover is **drawn in code** ([ADR 0015](decisions/0015-covers-are-drawn-in-code.md)):
one simple object, no words, tinted by the post's stop, or (2027-01-01 amendment) a **realistic editorial studio cover** generated in one locked daylight tabletop style (`<slug>-cover.jpg` or `.webp` at 1600×900 plus `<slug>-cover-social.jpg` or `.png` at 1200×630, zero text/logos/hands, light background so it skips the dark legacy plate). There are no
variants and no pick; the choice is the object, recorded as
`cover_object` in front matter. `make check` fails an agent post that
does not name a matched same-slug pair (`-drawn.svg` + `-drawn-social.png` or `-cover.{jpg,webp}` + `-cover-social.{jpg,png}`), repeats an object, or keeps a
`mobile`, `still` or `mobile_still` picture in `[cover]`.

1. Set `stop` and `cover_object` in the post's front matter.
2. If the object is new, draw it in `scripts/cover-objects.mjs`. An
   object with no drawing stops the generator with an error.
3. Run `node scripts/render-covers.mjs <slug>` (needs Chrome, or set
   `CHROME`). It writes `static/images/posts/<slug>-drawn.svg` (16 by 9)
   and `<slug>-drawn-social.png` (1200 by 630).
4. Put the `[cover]` lines it prints in the front matter. `alt` names
   the object and the stop's tint.

Colours come from `assets/css/extended/00-tokens.css`. After changing a
drawing or a stop colour, render the affected posts again; `make test`
fails on a committed SVG that no longer matches the drawing code (it does
not open the share PNG). A cover never also appears in the body. The series script
(`scripts/new-series-post.sh`) does steps 3 and 4 itself when you pass it
a stop and an object that is already drawn.

## Guide pages and operable figures

A guide is a page with `layout = "guide"` in its front matter. Nothing
else turns it on: `post_kind = "guide"` alone changes nothing. Plan:
[`design/0009-agent-field-guide.md`](design/0009-agent-field-guide.md)
(card D12). Every component is shown on `/guide-demo/`
(`content/guide-demo.md`, a draft: `hugo server -D`), which `make perf`
also measures.

| Front matter | What it does |
|---|---|
| `stop` | Colours the page and prints "Stop N · Guide" above the title. |
| `video = "<YouTube id>"` | Shows the video in the top hero slot right under the header (replacing the stop scene). |
| `video_coming = true` | Shows "Video for this stop: coming" below the body when `video` is unset. With neither, there is no slot. |

The words between shortcodes are the main line, at the reading column.
With `params.guideMap` on, the next-stop button sits at the bottom of
the guide (under the `video_coming` placeholder when shown), the "you
are here" strip sits above the header, and the line above the title
reads "Guide" (the strip names the stop).

### Boxes

```
{{< deeper title="The real file" id="starter-file" >}}
Markdown.
{{< /deeper >}}
```

A "Go deeper" fold-out, closed unless it has `open="true"`, which makes
it start open (the reader can still close it). Any other value of `open`
stops the build. `id` is its address (`#starter-file`);
without it the address is `deeper-` and the title
(`#deeper-the-real-file`), and without either it is numbered by
position, which moves when the page changes. A second fold-out with the
same address gets its number added. A link to it opens it. The reader
test skips it; site search reads it.

No shortcode takes **another shortcode or raw HTML** inside it, or in
`in-your-tool` or `still` text: Hugo would drop it, so the build stops
and says so. Write a placeholder such as `<name>` in backticks. The
figures take nothing but their own shortcodes between their tags.

```
{{< in-your-tool claude="..." codex="..." cursor="..." >}}

{{< try-it >}}
Markdown.
{{< /try-it >}}
```

Code a reader should copy takes `{class="copy"}` after a language (use
`text` if it has none). It gets a header row with a "Copy" button. The
row names the block by its `title`, or else its language.

````
```text {class="copy" title="AGENTS.md"}
the line to copy
```
````

### Figures

Guides use figures the reader works. `toggle`, `stepper`, `scrubber` and
`pinned` each take two or more steps. A change the reader makes arrives
with a short fade; with reduced motion it simply changes.

```
{{< toggle title="Near beats far" ask="Where is the agent working?" >}}
{{< step label="At the project root" >}}
What is true in this state.
{{< /step >}}
{{< step label="In src/legacy" >}}
What is true in this one.
{{< /step >}}
{{< /toggle >}}
```

Inside a step or a `still`, three things are drawn specially, all in
plain markdown:

```
- project/
  - **src/**
    - legacy/

* Project\
  indent with 4 spaces: Wins

> The one sentence that says what happens here.
```

- **Folder list:** list items ending in `/`, nested as the folders are.
  The bold one is the current folder.
- **State row:** an item written `Name: Wins`, `Name: Overridden` or
  `Name: Does not apply`, drawn highlighted, struck through or dashed. A
  trailing backslash puts a rule under the name. Start this list with
  `*` when it follows a folder list, or markdown joins the two.
- **Result bar:** a quote (`>`).

| Shortcode | Controls | Use it for |
|---|---|---|
| `toggle` | One button per step | Choosing between a few named cases |
| `stepper` | "Prev", "Next", the step names, arrow keys | A sequence read in order |
| `scrubber` | A slider and the step names | A range with a direction: less to more, early to late |
| `pinned` | Scrolling | A picture that stays while the words change it |
| `once` | None | Story pages: a list whose rows arrive once, on first sight |

`pinned` steps also need `still`, the picture for that step, usually
`still="![what it shows](/images/posts/x.svg)"`. From 1024px the picture
stays put and scrolling changes it; below that, and with no script, each
step shows its own still above its words. A `still` may run over
several lines inside backticks. `once` takes a `title` and plain
markdown, no steps, and works on any post, not only a guide.

Write every step so it reads on its own. With no script the page shows
all of them, one under the other, and that is also what search reads.
The reader test reads figure text as main line. The voice check's bold
rule counts neither the words nor the bold inside a figure shortcode,
`sorter` and `switches` included; its other rules still read that text.

### Switches

Several on/off switches over one result. All start on. While they are all
on the `all-on` words show; otherwise the words of each switch that is off
show, one under the other, so any mix reads.

```
{{< switches title="..." ask="..." >}}
{{< switch label="First condition" >}}
What happens with it off.
{{< /switch >}}
{{< switch label="Second condition" >}}
What happens with this one off.
{{< /switch >}}
{{< all-on >}}
What is true with every one on.
{{< /all-on >}}
{{< /switches >}}
```

It takes a `title`, two or more switches and exactly one `all-on`. While the
switches work, a line is not headed by its switch's name (the switch says it;
screen readers still get it). With no script the switches and the `ask` are
hidden and every line shows, each off line under its switch's name and the
`all-on` words last. So write each line to stand on its own: nothing adds the
word "off" for you.

### A switch under a stepper

A `stepper` may hold one `mode`: an on/off switch under its steps, with
exactly two `step`s. The first shows while the switch is on, and its label
names the switch; the second shows while it is off. While the switch works,
neither label is printed over the words, so write each to stand on its own.

```
{{< stepper title="..." >}}
{{< step label="One" >}}...{{< /step >}}
{{< step label="Two" >}}...{{< /step >}}
{{< mode >}}
{{< step label="Read-only" >}}
What that means.
{{< /step >}}
{{< step label="Read and write" >}}
What this means.
{{< /step >}}
{{< /mode >}}
{{< /stepper >}}
```

A list of things to tap, each with its own answer and no verdict, is a
`toggle`.

### Sorter

"Safe or not yet": the reader taps a job and sees the verdict and why.

```
{{< sorter title="..." ask="..." >}}
{{< job label="The job" verdict="safe" >}}
Why, in markdown.
{{< /job >}}
{{< job label="Another job" verdict="not-yet" >}}
Why not yet.
{{< /job >}}
{{< /sorter >}}
```

It takes two or more jobs, and `verdict` is `safe` or `not-yet`. Each job is
a native closed fold-out, so it works by keyboard, by tap and with no script.
The reader test reads only the words inside a `job`, not its `label`, so
write each reason to stand on its own.

### Story figures

A redrawn story picture is a `once` figure. Inside it, on a story page,
each top-level list item is a card: a numbered list reads top to bottom,
and a bulleted list of two, or of six or more, sits side by side when
there is room. `**Label**\` starts a card's heading line. `tint="rows"`
colours three labelled rows in each card (coral, gray, teal).
`tint="fix"` colours two (coral, teal); in it, a first row written in
italics is drawn on ink. `tint="roles"` colours the first list's three
cards as human, agent and infra (blue, purple, gray). `tint="bars"` draws a
long bar under a card's first nested row and a shorter one under its second.
`tint="arrows"` boxes a card's nested rows and draws an arrow between the
numbered ones; a bulleted run after them gets none. `tint="score"` puts one
bar, split 13, 4 and 6 of 23, above three cards. `tint="meter"` draws a
meter under each nested row: full, low for a row written in italics, empty
for one in bold italics. The first meter in a card is amber and the second
teal; in a pair of cards with role colours each meter takes its card's colour,
and on one card with a role on its own the meter and its words are red.
`tint="table"` sets a Markdown table with its headings once. Start each cell
with its column's name in italics: below 640px the rows stack and the cells
show those names, above it the headings do. The first row is marked.
`across="true"` puts short cards side by side when there is room.
Number a list only when the old picture had an order. Each option has a
test in `scripts/tests/test_layouts.py`; a new one needs its own.

**Trees and pairs.** `tint="tree"` boxes a card's nested rows (by their
roles), joins the first card's with a line, and draws a struck row
(`~~name~~`) muted with a red strike. `pair="true"` keeps the two cards
of a two-item list equal and side by side from 640px; stacked, two small
squares on each show which is first and which second, so a caption's
"left" and "right" still make sense. With `across="true"` too, three cards
get three squares when stacked, for "left", "middle" and "right".
`abreast="true"` keeps two short cards side by side at every width, each
under an arrow in its colour.

**Direction.** `tint="chain"` draws arrows from each card of a numbered
list to the next, and on to a list after it, with no numbers.
`tint="fork"` is `arrows` whose chain ends in two boxes side by side: a
bulleted list right after the numbered one. Its box colours are those of
`the-budget-everyone-shared`'s merge tool, by position, and a bar there is
a blocked-colour balance with a large bold figure under it. An empty one is
written `{6%}`, the same short stub the `meter` draws for "Used up".

**A bad one and a good one.** `sides="bad-good"` (or `"good-bad"`) gives
the first list's two cards the blocked and verified borders. Write each
card's first line in italics; it becomes the card's label. Below 640px
the cards stack and each keeps its own label. `sides` works with any
`tint`. With `arrows` the labels are sentences, so they are not set in
capitals, and on a phone a step's sentences run on under its name.

**A card with a role.** End a card's first line with `{verified}`,
`{human}`, `{agent}`, `{review}`, `{blocked}` or `{infra}` to border the
card in that colour. A plain first line also becomes its label, in
capitals; a bold one stays a heading. The words must say the role or the
state, so colour is never the only signal. Where a figure or its caption
names a colour, a side or a shape, the drawing shows it. A `{94%}` bar inside takes the
card's colour. Of two such cards side by side,
a second one that holds a list gets the wider column (not with `meter` or
`pair`). On a nested row the role also draws a lightly filled box, and a
bulleted list that holds one drops its bullets. A card
or paragraph that opens with the marker alone (`{review}\`) is bordered
with no label. After **bold** or *italic* words the marker colours those
words only.

**Drawings and dots.** `{art name}` draws a wordless picture from
`layouts/partials/figure-art.html` (folder, sign, lock-tag, sign-named,
phone, clock, clock-item, clock-info, flag, row, graph-observed,
graph-revised, lan-hatch, cubby, map-before, map-after); an unknown name
stops the build. `{12 tokens}` draws that
many dots. Both are hidden from screen readers, so the words beside them
must say what they show.

**Numbers you can see.** In the body, `{94%}` draws a bar that full,
`{62-95%}` a bar filled from 62 to 95, and `{1.8+98.1%}` a bar in two
parts. A list item ending `{at 50%}` sits that far along its list's
track (only the `burst` and `meter` tints draw one). The words beside a
bar must say its number. A paragraph that is only `↓` is a centred arrow.

**One picture each.** These draw one story picture, and read the list
shapes written in that post; copy the post before using one again:
`poster` (two cards, big headlines and pills, `dont-paste-your-github-key-in-chat`),
`lanes` (its token diagram), `parser` and `desk` and `timeline`
(`one-rule-eight-copies`), `wallets` and `drain` (`the-budget-everyone-shared`),
`burst` (`my-cheap-ai-plan-ran-out-in-one-night`), `split` (a source line over
27 ticks and a line to each of two cards, whose last italic line is a passed
badge; `private-repo-not-private-work`).

**No lone words.** Where a wrap leaves one word on a line, join it to its
neighbour with `&nbsp;` in the body. A phrase holding a hyphen also needs
`&#8288;` after the hyphen, or it breaks there.

## One real artifact per post

Every post carries at least one real artifact: a code snippet, a log
line, a redacted screenshot or a measured number. A figure of boxes
and arrows does not count. The artifact goes in the body where the
claim needs it; a figure can sit beside it but not replace it. If a
post has nothing real to show, the post is not ready.

## Who does what

This section carries forward Dave's image rules of 2026-09-14 and
2026-09-20. Plan 0008 changed how figures look, not who makes or
picks them.

The steps below are for figures; covers follow the cover rule above.

- **Blog writes three briefs only.** It does not generate images:
  no Imagine, no session image tool.
- **Engineer builds on the Mini or the Pro.** Figures come from the
  kit, never from Grok Bot Imagine.
- **The pick happens in the Engineering room.** The pick packet goes
  to the Chief of Staff; Engineer and Roberto choose. Dave can
  override.
- **Blog lands only the named winner.**

## Figures: three variants, one winner

1. **Read the post.** Pull the visual beats already on the page.
   Ground each candidate in a sentence that is in the post.
2. **Make three distinct variants** from the kit, not three
   near-copies. Keep them outside the repo (scratch folder) or in
   the pull request description as a table.
3. **Engineer and Roberto pick one and say why.** Name the winner
   in the pull request in one line. Dave can override.
4. **Wire only the winner.** Commit the winner's PNG and its HTML
   source. Rejects stay out of git. Add the
   inline `![]()` with honest alt text.
5. **Put a figure under the H2 it illustrates**, after the paragraph
   that states the beat. Roughly one image, table or code block per
   three paragraphs so the post is not a wall of text.

Naming: `static/images/posts/<slug>-<role>.png`.

Do not change `date` or `draft` when wiring art unless the publish
pass says so. `make check` fails if a file is missing or over 1 MB.

## Proof before the pull request

Open the rendered post at 390 and 1440 pixels (the **ui-proof**
skill, with real device emulation for the narrow shot, not a
narrow headless window). Every label must be legible. At 390 pixels a
figure scales to about 45 percent, so tapping the image opens the
full-size lightbox; keep titles and boxes large enough that the
claim reads without it.

## Hard rules

- Light, on `--ds-*` tokens. No raw colour values.
- Labelled architecture, permission lists and exact numbers are
  HTML or SVG exports, never image-gen with fake readable type.
- No invented metrics, no "N agents" baked into pixels.
- No fake Dave face. No purple SaaS, HUD overlays or logos.
- Unique cover. Rejects never enter git.
