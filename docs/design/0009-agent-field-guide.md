# 0009 - The agent field guide: one line, one look, showpiece motion

Status: approved 2026-12-24 by Dave (standing rule, plan 0077; the publishing steps are held for his go under Held for Dave; he has not reviewed this plan). Built and live on 2026-12-25 with the map on; not `done`, see Execution Tracking.
Supersedes: none   Superseded by: none   (amends plan 0008's motion and script limits; see ADR 0014)
Model roster (proposed on the plan page 2026-12-24): cheap, standard, deep; caps: builders<=4 concurrent, deep=orchestrator+critic only
Sources: a grilling session with Dave on 2026-12-24 (thirty decisions, archived as the [decision trail](trails/0009-agent-field-guide.html)); a content inventory and a visuals inventory of this repository on the same day; screenshots of the live site at 390 and 1440 pixels; a prior-art scan of learning maps and interactive explainers ([roadmap.sh](https://roadmap.sh/ai-agents), [Linear Method](https://linear.app/method), [samwho.dev](https://samwho.dev/load-balancing/), [The Pudding on scrollytelling](https://pudding.cool/process/how-to-implement-scrollytelling/), [web.dev on reduced motion](https://web.dev/articles/prefers-reduced-motion) and [Core Web Vitals](https://web.dev/articles/vitals)); [plan 0008](0008-blog-voice-and-visuals.md); the blog revamp hand-off note of 2026-12-23 in MainVault `10-Projects/Blog/`; a five-lens review and a critic premortem of this draft on 2026-12-24.

## Executive Summary

Dave's blog has 37 posts about working with AI agents, yet a newcomer cannot tell where to begin, because the reading map that shipped on December 22 is a long text page with one small still picture that the home page does not link to, and the posts cluster at the far end of the journey. This plan turns the site into a plain-English field guide: one line of eight stops runs from meeting an agent to letting it run unattended, each stop opens with a guide that explains how something works, and the stories about things that broke sit beneath it as proof. The site gets one visual identity that Dave chooses from three live mock-ups, covers drawn in code so they cannot drift, figures a reader can operate, and a signature moving scene for every stop. The work ships in stages on the live site in two phases, first a guide that works and looks uniform, ending when the map goes live, and then the full show of scenes, rebuilt guides and redrawn story pictures. Dave picks the look, sees every sentence written in his voice before it ships, and reads every guide on a private preview before it is pushed; everything else is reversible and builds without waiting.

## Visuals

- [Decision trail](trails/0009-agent-field-guide.html): the questions from the grilling session, each with its answer and the verified fact behind it.
- Plan page: the progress page with the slug `2026-12-24-agent-field-guide` on the fleet's private page server. Its link is given in chat and left out here because this repository is public. The same page becomes the build tracker.
- [Build brief](0009-brief.md): the picked look (direction B, "Daylight Ribbon", light), its tokens, the approved wording and the rules from the critic rounds.
- Audit screenshots of the live site at both widths sit in a scratch folder on the machine that ran the audit. They are not committed.

## Goals

- The site reads as a plain-English field guide to getting more out of AI agents.
- A newcomer sees where to start and where the path ends, on one line of eight stops.
- The whole site shares one premium visual identity, with showpiece motion and figures a reader can operate.
- A reader who is not an engineer can follow every guide, and an engineer still finds the real files and commands.

## Success criteria

"The phone profile" below is defined once, in the visual brief.

| Signal | How it is checked | Sample / not-yet-measurable branch |
|---|---|---|
| A newcomer can tell where to start. | A fresh AI reader, shown only the first phone screen of the home page, is asked where to start and where the path ends, and answers both correctly. Run on each mock-up in D2, on the home page in D7 and again in D16. | Wiring check, three points in the plan. |
| A reader with no background understands each guide. | The reader test (D3): a fresh model at the cheap tier reads only the guide's main-line text and answers five plain questions. Three runs; the guide passes when at least two runs score four of five. The model's name is recorded. A run that cannot reach the model counts as "not run", never as a pass, and the guide waits. | Eight guides. The test is calibrated first on a known pair of pages. If it cannot tell them apart, it is reported as advice and gates nothing, and this row then rests on the independent human-style read that the December rewrites used. Calibration on 2026-12-24 could not tell the plain lock post from its technical version and the first question set passed with no article and was withdrawn, so the test is advice and gates nothing. |
| Every page leads onward. | Once the map is switched on, the content gate fails a build in which any agent post or stop page lacks a link to its next stop. | Wiring check. |
| Covers are uniform. | Every agent post has a code-drawn cover and a 1200 by 630 share image, and no two posts share a cover object; all three are checked by the content gate. | All agent posts (37 today). |
| The eight guides carry no leftover picture styles. | No light-canvas card and no looping GIF remains in a guide: checked in D13 to D15 for the three new guides and in D22 to D26 for the five rebuilt ones. | Eight guides. |
| The show never blocks reading. | The speed gate (D6) on the phone profile, median of five runs, attached to each pull request that adds motion: text visible within 2.5 seconds, layout shift at most 0.1, and no main-thread task longer than 50 milliseconds during a scripted scroll. | Wiring check per pull request. |
| The full show is smooth on a real phone. | One check by hand on a real recent phone, per scene, including the LinkedIn and X in-app browsers. | Until a scene has passed it, phones get that scene's lite level. |
| Reduced motion and data-saver are honoured. | The speed gate run with each setting on shows the lighter or still version and no autoplaying scene. | Wiring check per pull request. |
| The map never shows a hole. | The content gate refuses the switch that makes the map live while any stop lacks a published guide. | Wiring check. |
| Newcomers use the map. | Not measured. Dave decided on 2026-12-24 not to add visitor counting to the site, so this plan has no usage number. | The ten-second check in the first row and the next-stop check stand in for it. If counting is ever added, the measure is the share of home-page visits that go on to open a stop over thirty days, with a floor of 200 visits. |

## In Scope

- Quick fixes on today's site: the phone-width bug (issue 286), a home-page link to the map, and the map page's stale lines.
- Three live mock-ups of the home page, the map and one guide, steered by Stripe and Mercury, with at least one dark and one light direction, three name options for the guide, and one sheet of every new sentence written in Dave's voice.
- A new design system and page layouts on the same site engine, replacing the stock theme's look.
- A home page whose first screen is the promise and, once it is live, the map.
- The eight-stop map: a line that draws as the reader scrolls, a page per stop, reading progress kept only in the reader's browser, and a "you are here" strip on every agent post.
- A stop and a kind (guide or story) recorded on every agent post.
- A cover system drawn in code, and new covers and share images for all agent posts.
- A guide page template with fold-out depth, a kit of operable figures, and a slot for a video.
- One signature scene per stop, shared by the stop page and its guide.
- Outlines for the three missing guides (stops 1, 4 and 8), handed to the blog's drafting pipeline, and the five existing guides rebuilt in the guide template with their facts and addresses unchanged.
- A Stories page and an "Earlier work" section for the 2011 to 2024 posts; the graph and vault sections retired with redirects; the nine-part series folded into the stops; a short fixed list of tags shown on agent posts.
- A next-stop button and one follow line at the end of every agent post.
- The design, product and glossary documents, the image playbook, the authoring guide and the new-post scaffold rewritten wherever the new look or the stops replace a rule.

## Out of Scope

- Making videos. Guide pages only reserve the slot.
- An email newsletter, or any new service that costs money.
- Paid typefaces. The feel of the reference sites is matched with open ones.
- A change of site engine or host, or a move to a newer version of the site engine than the one the build pins.
- Deleting or unlisting old posts, or removing any tag page.
- Publishing any post without Dave's go.
- A light and dark switch. The site keeps one theme.
- Bespoke scenes for the story posts, which inherit their stop's backdrop.
- Posting to LinkedIn or X.

## Anti-goals

- **Pretty but still lost.** The site looks stunning and a newcomer still cannot tell where to start within ten seconds of landing.
- **Dumbed down.** A guide is so simplified that an engineer learns nothing, or the real files and commands were removed instead of folded away.
- **Reads like a vendor pitch.** The guide turns into a tutorial for one product or an advert for any company, including an employer.

## Problem Statement

Three things are true today, each measured on 2026-12-24.

The map exists but does not work as a map. It went live two days earlier as seven themed areas on a text page; its one picture is about 360 pixels wide and cannot be tapped, the home page's "Start here" row points at three posts instead of at it, no post says where it sits, and the page still describes one published guide as "in the works".

The writing is lopsided. Of the 37 agent posts, 21 are failure stories, 11 explain how something works and 5 are opinion or welcome pieces. Laid along a start-to-end journey, the first four stops hold three posts, one of them an 87-word welcome note, and the last four hold thirty-four. Nothing explains what an agent is, or how skills and tools work.

The pictures look random because they are. The 37 covers come in nine different styles, from photoreal rooms to a cartoon robot to a movie poster. The 128 body pictures come from at least five different production routes with three font stacks; 25 of them are light cards on a dark site, and only five posts use the official figure kit.

## Locked Decisions

1. The reader is a curious person who is not an engineer: an executive, a product manager, someone new to agents. Depth stays, in optional boxes. (source: Dave 2026-12-01 and 2026-12-08, `history.md`)
2. The site engine and host stay as they are. (source: ADR 0001)
3. The site promises a plain-English field guide to getting more out of AI agents. Each stop opens with a how-it-works guide, and the failure stories sit under it as proof. (source: grilling 2026-12-24)
4. The map is one line with a start and an end. (source: grilling 2026-12-24; ADR 0013)
5. The eight stops, in order: Meet, Brief (instruction files), Remember (the second brain), Equip (skills and tools), Delegate, Check, Control (approvals, privacy, keys and cost), Let it run. Stop 1 includes one safe first job. (source: grilling 2026-12-24)
6. Posts from 2011 to 2024 move to an "Earlier work" section. Every address keeps working; they leave the home page, the topic chips and the map; the About page tells the Xbox and games story. (source: grilling 2026-12-24)
7. Guides teach an idea in a way that holds for any agent, show it in Dave's real setup, and add a small "in your tool" box naming the equivalent in Claude Code, Codex and Cursor. (source: grilling 2026-12-24)
8. A guide has one plain main line that reads in about six minutes, with marked "Go deeper" fold-outs for the real file, the command and the edge case. It is one page with one address. (source: grilling 2026-12-24)
9. The map goes live with no empty stop. (source: grilling 2026-12-24)
10. The look is chosen from three live mock-ups; one grows out of today's look and two are new. Dave picks or mixes, with two revision rounds at most. (source: grilling 2026-12-24)
11. The site has one theme. The mock-ups include at least one light and one dark direction so the choice is made by looking. (source: grilling 2026-12-24)
12. Reference sites for the look are Stripe and Mercury. Dave passed over Linear and the explainer sites as looks; their patterns are still borrowed (see the brief). (source: grilling 2026-12-24)
13. Every cover is one simple object drawn in code from the figure kit, tinted by its stop, with subtle motion. No image generator. (source: grilling 2026-12-24; ADR 0015)
14. All agent-post covers are redone in the covers stage, and the eight guides get operable figures. The other agent posts are re-skinned stop by stop afterwards. (source: grilling 2026-12-24)
15. The map draws as the reader scrolls, each stop opens to its guide and stories, and the browser remembers which stops have been read, with no account and nothing sent anywhere. A small version rides on every agent post. (source: grilling 2026-12-24)
16. Each guide gets two or three figures the reader can operate. Stories get simpler figures that animate once on scroll. Looping GIFs are retired. (source: grilling 2026-12-24)
17. The map is the home page's hero, and the particle field goes. (source: grilling 2026-12-24)
18. Motion is showpiece level: 3D scenes, pinned scroll sequences and shader backdrops. Dave chose this over the calmer option that was recommended. (source: grilling 2026-12-24; ADR 0014)
19. Desktop and recent phones get the full show. Older phones, data-saver mode and reduced-motion get a lighter animated version of the same scene. Text is readable within about 2.5 seconds everywhere, and the show loads after it. (source: grilling 2026-12-24; ADR 0014)
20. The big scenes are the home page, the map, and one signature scene per stop shared by its stop page and its guide. Story posts inherit their stop's backdrop. (source: grilling 2026-12-24)
21. The work ships stage by stage on the live site. Dave chose this over one switch from a preview address. (source: grilling 2026-12-24)
22. Stage order: the mock-ups; then the new look, the home page and the quick fixes; then the covers; then the map, on the day the guides for stops 1, 4 and 8 are published; then one stop's scene and figures at a time; then the stories. On the day the map goes live, stops 2, 3, 5, 6 and 7 open with their existing guides as they are; their rebuilt versions follow in the second phase. (source: grilling 2026-12-24)
23. The site stays "Dave Voyles". The eight-stop path gets its own short name and mark, chosen from three options shown with the mock-ups. (source: grilling 2026-12-24)
24. The main button at the end of every agent post is the next stop. Under it sits one line inviting the reader to follow Dave. No new service. (source: grilling 2026-12-24)
25. The menu becomes The Guide, Stories, About, Earlier work, Search. The graph and the vault leave with their addresses redirected, the series folds into the stops, and agent posts show tags from a short fixed list. (source: grilling 2026-12-24; ADR 0013)
26. Guide pages carry a slot for a short video, shown only when one exists. Making the videos is a separate, later project. (source: grilling 2026-12-24)
27. Proof is automated: the ten-second check, the next-stop check and the reader test (advice only until it is recalibrated). The site gets no visitor counting. (source: grilling 2026-12-24; Dave 2026-12-24, "No goat", in answer to the request to sign up for the counting service)
28. The three missing guides are outlined in this plan, drafted by the blog's pipeline from Dave's real files and notes, and approved by Dave. No interviews. (source: grilling 2026-12-24)
29. There is no date. Each stage ships when it passes its checks. (source: grilling 2026-12-24)
30. This plan's orchestrator runs the design and build, with every piece reviewed by someone other than its author. Rex keeps the writing pipeline and the blog board. (source: grilling 2026-12-24)
31. Nothing in Dave's voice reaches the public before he has seen it. New interface wording is on the wording sheet he sees with the mock-ups, and guide text is read on a private preview before it is pushed, because this repository is public and a pushed branch can be read by anyone. (source: lens review and critic premortem 2026-12-24, applying the standing rule that only Dave publishes)
32. The look is direction B, "Daylight Ribbon", and the site's one theme is light. The guide is called The Agent Field Guide. Dave delegated the pick and the six answers to the planner's recommendation; the [build brief](0009-brief.md) records it. (source: Dave 2026-12-24, "Use your recommendation for all")

## Decision Trail

The full tree is in the archived [decision trail](trails/0009-agent-field-guide.html). The table below keeps the decisions that others hang from, numbered as in Locked Decisions, and the findings that reshaped them.

| Node | What it says | Hangs from |
|---|---|---|
| Decision 3 | Promise: a field guide; guides first, stories as proof. | root |
| Decision 4 | One line with a start and an end. | Decision 3 |
| Decision 5 | Eight stops, Meet to Let it run. | Decision 4 |
| Decision 9 | No empty stop when the map goes live. | Decision 5 |
| Decision 10 | Three live mock-ups; Dave picks. | Decision 3 |
| Decision 13 | Covers drawn in code, tinted by stop. | Decision 10 |
| Decision 18 | Showpiece motion. | Decision 10 |
| Decision 19 | Full show with a graceful step-down on weaker devices. | Decision 18 |
| Decision 21 | Stage by stage on the live site. | Decision 10 |
| Decision 22 | Stage order: look, covers, map, stops, stories. | Decision 21, Decision 9 |
| F1 | The map did ship on 2026-12-22, as text with one still picture, and the home page does not link to it (`content/start-here.md`, `layouts/index.html`). Changed Decision 4 from "build a map" to "redraw the one that exists". | Decision 4 |
| F2 | Posts per stop today are 1, 1, 1, 0, 8, 11, 8, 7, which is 37 (front matter of `content/posts/`, counted 2026-12-24). Stop 1's one post is the welcome note, not a guide. The grilling questions said 0 at stop 1 and "2 and 34"; the right split is 3 and 34. This is why Decision 9 needs three new guides. | Decision 9 |
| F3 | 37 covers in nine styles and 128 body pictures from at least five routes (`static/images/posts/`, `docs/figure-kit/`). Led to Decision 13. | Decision 13 |
| F4 | The current design rules ban autoplay motion and new fonts, and plan 0008 capped new script at 5 kB (`DESIGN.md:117`, `docs/design/0008-blog-voice-and-visuals.md:229`). Decision 18 replaces those rules; ADR 0014 records it. | Decision 18 |
| F5 | The 37 agent posts are 5 existing guides and 32 other posts; with 3 new guides that makes 8 guides and 32 others. The grilling questions said "29 story posts", which was a miscount. | Decision 20 |
| F6 | The deploy job runs the content gate (`.github/workflows/hugo.yml:45`), so a new gate that existing or scheduled posts cannot pass stops all publishing. Every gate in this plan lands in the same pull request as the change that makes every post pass it. | Decision 21 |
| F7 | The site has 155 tag pages, 30 of them for tags only agent posts use, and a static site on this host can redirect a page but not a feed (`hugo list`, counted by the critic). Tags therefore stay in front matter and their pages stay; the fixed list governs what is shown and what new posts add. | Decision 25 |
| F8 | The build pins one version of the site engine and a newer local version fails on two templates (`.github/workflows/hugo.yml`, critic's local build). Builders use the pinned version. | Decision 2 |

## Unconfirmed defaults

Each of these is my call, unconfirmed. Dave has seen the first six in chat and has not yet answered them.

- The stock theme's look is replaced by the site's own layouts. Whether the theme stays underneath as a base is decided in D5 by what is least work to keep the daily publish job running.
- Only open typefaces and open libraries are used, each pinned to a version and kept in the repository with its licence, and none loaded from another site.
- The five existing guides are: Give Your Agent a Map (stop 2), The second brain I own (stop 3), How I run an agent production system (stop 5), the eval gates post (stop 6) and What I will not automate (stop 7).
- The About, project and utility pages get their polish late (D32), with their content unchanged apart from a link to Earlier work.
- Budget numbers in the brief below.
- Reading progress lives in the browser's local storage and nowhere else.
- The exact stop and cover object for each post are proposed in D8 and read there by a reviewer; the counts in F2 are a first sort.
- New covers replace the old ones on live posts without a separate read by Dave. He chooses the cover style in the mock-ups and is sent the full contact sheet as news.
- Guide drafts are read by Dave on a private preview and pushed only after his go (Locked Decision 31). This is stricter than December's practice, in which drafts were reviewed as pull requests on this public repository.
- If a draft from Rex has not arrived a week after the hand-off is acknowledged, the planner raises it with Dave rather than waiting or writing it.

## Web / visual brief

- **Reference sites.**
  - Stripe: a slow-moving gradient backdrop drawn by a shader, confident colour per section, crisp line diagrams. This is the model for the scene backdrops and the per-stop colour.
  - Mercury: warm, generous spacing and type that make a long read feel expensive. This is the model for the reading column.
  - Linear's Method pages: numbered sections (1.1 to 3.6) that always show where the reader is. Pattern only, for the stop numbering and the "you are here" strip.
  - roadmap.sh: one canonical, clickable map with progress. Pattern only, for the map.
  - samwho.dev: figures with play, pause, step and drag controls, one visual grammar per topic. Pattern only, for the operable figures.
  - The Pudding: a picture that stays pinned while text steps change it, without hijacking the scroll. Pattern only, for the pinned sequences in guides.
- **Motion brief.** The map's line is drawn in step with scroll position, and each stop marks itself once as the line reaches it. Guides use pinned sequences in which the page scrolls normally and steps of text change a pinned figure. Moving between pages uses the browser's built-in page transitions, already switched on. Interface motion runs 200 to 600 milliseconds on an ease-out curve with no bounce or overshoot. Scenes move slowly, loop, and pause when off screen. Any scene that would run longer than five seconds has a visible, labelled pause control that the keyboard can reach.
- **Shader and 3D brief.** The backdrop is a single full-screen shader in plain WebGL, the same technique as today's home hero, recoloured per stop. Each stop's signature scene is a small 3D composition of that stop's object. A scene has three levels: full (shader and 3D), lite (the same composition animated with CSS and SVG), and still (a poster image). The level is chosen from the reduced-motion setting, a frame-rate probe in the first second, the core count, and the data-saver and memory hints in browsers that expose them (iPhone browsers expose neither). It only ever steps down, and a failed WebGL start falls to lite.
- **Phones.** On a narrow screen the line runs top to bottom with one stop per row. Pinned sequences become stacked steps, each with its own still of the figure. Operable figures use taps and a slider in place of free dragging, so a drag never fights the page's scroll.
- **States.** A first-time visitor sees the line with no marks and one clear "Start at stop 1" button. A stop counts as read when the reader reaches the end of its guide. The map carries a small "clear my progress" control and one line saying the marks stay in this browser. When a browser blocks or clears storage, the map works the same without marks and shows no error. A visitor who lands on a 2011 to 2024 post from a search engine sees a short Earlier work banner with the post's year and a link to the guide.
- **Words.** Each stop name is always shown with a plain one-line subtitle, on the map, the strip and the button, because "Brief", "Equip" and "Control" mean little alone.
- **Access.** Scenes are decoration and hidden from screen readers. Under its drawing the map is an ordered list of eight links. The text steps of a pinned sequence are in reading order in the page. Fold-outs are native disclosure boxes that work without script; each has a stable anchor that opens it when linked, and the site's search indexes the text inside them.
- **The phone profile.** One profile is used wherever this plan says "on the phone profile": iPhone 13 emulation in a headless browser, four times CPU slow-down, and the slow-4G network throttle that Lighthouse's mobile test uses. Results are the median of five runs. CPU slow-down does not slow the graphics chip, so this profile gates loading and main-thread work, and smoothness of the full show is confirmed by hand on a real phone.
- **Budget.** On the phone profile: text visible within 2.5 seconds, layout shift at most 0.1, response to a tap within 200 milliseconds, and no main-thread task longer than 50 milliseconds during a scripted scroll. On a real recent phone: 60 frames a second for a scene at the full level, or the scene stays at lite on phones. Script needed before first interaction is at most 60 kB compressed on any page. A scene's script, including any 3D library, is at most 300 kB compressed and always loaded after the text. At most two typeface families and 120 kB of font files (the picked [brief](0009-brief.md) uses three families, about 110 kB, so it stays under the byte budget). Covers at most 30 kB each as drawings; poster stills at most 150 kB.
- **Review.** A screenshot set at 390 and 1440 pixels, taken with real phone emulation after scrolling the page, plus the speed gate's output, both read before each card closes. Design cards pass the separate design critic at 32 of 40 or better.
- **Route.** `site` builds, `impeccable` audits design, `motion-kit` builds motion, `perf-pass` measures, `ui-proof` gathers the evidence.

## What a visitor sees at each stage

A menu item appears only once the page behind it exists.

| After | Menu | Home page | End of an agent post | The map |
|---|---|---|---|---|
| D1 | As today. | As today, with its "Start here" heading linked to the map page. | As today. | Today's text page, stale lines corrected. |
| D5 and D7 | Today's items in the new look. | Promise line and one button to the map page, new look. | Follow line, then older and newer links. | Today's text page in the new look. |
| D9 | The Guide (today's map page), Stories, About, Earlier work, Search. | Agent posts only. | The same. | The same. Graph and vault addresses land here. |
| D11 | The same. | New covers. | The same. | The same. |
| The map goes live (H3) | The Guide opens the new map. | The map is the hero. | Next-stop button, follow line, and the strip above the post. | Eight stops, each with a published guide. |

## Deliverables

Phase A runs from D1 to D17 and ends when the map goes live. Phase B runs from D18 to D32. By Locked Decision 22: D2 is stage 0; D1 and D5 to D9 are stage 1; D10 and D11 are stage 2; D12 to D17 lead to stage 3; D18 to D26 are stage 4; D27 to D31 are stage 5; D32 closes.

| ID | Deliverable | Size | Acceptance criteria | Dependencies | Status |
|---|---|---|---|---|---|
| D1 | Quick fixes on today's site | S | Issue 286 is fixed at 390 pixels. The home page's "Start here" heading links to the map page. The map page lists the published instruction-file guide as a link and marks each scheduled post as a link on the day it publishes. No other wording changes. done=the three fixes are live; check=screenshots at both widths and `make check` | | |
| D2 | Three live mock-ups, the wording sheet and Dave's pick | L | A phone-first brief page on the private page server, never on the public site or in this repository, holds three clickable directions. Each has a home page, the eight-stop map and the stop 2 guide built from real content, covers in the code-drawn style and one operable figure. At least one is dark and one light; one grows out of today's look. Three name-and-mark options for the guide are shown. One wording sheet lists every new sentence in Dave's voice: the promise line, the main button, the eight stop names with their subtitles, the follow line, the Earlier work banner and the progress note. Each direction passes the ten-second check and is viewed at 390 and 1440 pixels before Dave sees it. Dave's pick, his notes and the approved wording are recorded in the taste file and written up as the build brief. done=the pick is recorded and the brief exists; check=the taste file entry and `docs/design/0009-brief.md` |  Done 2026-12-24 - actual L, estimated L. Three directions, three critic rounds each; the pick was delegated to the planner. |
| D3 | Reader test | M | A script gives a fresh model at the cheap tier only a guide's main-line text and a file of five plain questions, and scores the answers over three runs. It records the model's name, and reports "not run" when the model cannot be reached. It is calibrated on the plain-language lock post and the version before its rewrite: if it cannot tell them apart, the pull request says so and the test is marked advisory. Question files are written by someone other than the guide's drafter and are not shown to the drafter. Only scores are pasted into public pull requests, never the model's answers. done=the calibration result is recorded, either way; check=`scripts/reader-test.py` with `scripts/tests/test_reader_test.py` added to `make test`, and the calibration scores in the pull request | | |
| D4 | Outlines for the three missing guides, and the hand-off to Rex | S | One page each for stops 1, 4 and 8: what the guide teaches, the plain picture that carries it, two or three figure ideas, the try-it step, the Go deeper items, and which of Dave's real files to draw on. The outlines also give Rex the new front-matter fields and the rule that drafts stay off the public repository until Dave's go. They sit in MainVault `10-Projects/Blog/` and reach Rex, with this plan, through the feed, with a request for a date. done=Rex has acknowledged the hand-off; check=the three notes and the feed receipt | | |
| D5 | Design tokens, type and the page shell in the picked look | L | Tokens, typefaces, the header, menu and footer, and the post and list layouts are rebuilt to the brief. Today's menu items stay. Every post ends with the follow line above the older and newer links. `DESIGN.md`, `docs/DESIGN.md`, `PRODUCT.md`, the theme row in `CONTEXT.md` and the superseded rules in `docs/image-playbook.md` and `AGENTS.md` are rewritten to match. Libraries and fonts are pinned, kept in the repository with their licences, and nothing loads from another site. done=every page type on the live site wears the new look and the deploy run after the merge is green; check=screenshot set at both widths, `make check`, and a build with its clock set forward that shows a future-dated test post | D2 | |
| D6 | Motion runtime and the phone speed gate | M | One small loader starts a scene only after the text is visible, picks the full, lite or still level by the rules in the brief, pauses scenes off screen and adds the pause control to long ones. A script measures the budget on the phone profile, as the median of five runs, and fails when a number is missed. done=one demo scene passes at all three levels; check=`scripts/perf-check.mjs` run by `make perf`, with the level-picking rules tested in `scripts/tests/scene-level.test.mjs` and added to `make test` | D5 | |
| D7 | Home page, first version | M | The first screen is the approved promise line and one main button that leads to the map page, over a shader backdrop that uses D6's loader and its three levels. Latest posts and the short bio follow. The old "Start here" row of three posts is gone. done=a newcomer reaches the map page in one tap and the ten-second check passes; check=screenshot set and speed gate output | D5, D6 | |
| D8 | A stop and a kind on every agent post | M | One table proposes a stop, a kind and a cover object for each of the 37 agent posts and the 3 planned guides, with no object used twice, and a reviewer who is not the author reads it. The fields are added to every post, including the two scheduled ones, in the same pull request that turns on the content gate for them. The new-post scaffold and `docs/authoring-guide.md` are updated, and Rex is told through the feed. done=the gate is on and every existing and scheduled post passes it; check=`scripts/check-content.sh` with `scripts/tests/test_stop_fields.py` added to `make test` | | |
| D9 | Stories page, Earlier work, the final menu, and the old wayfinding retired | L | A Stories page lists agent posts by stop. Posts dated before 2026 appear only under Earlier work, each with the banner from the brief; none appears on the home page. The menu becomes the final one, with The Guide opening today's map page. The graph, the vault and its four notes are replaced by redirect pages to the map page, and the command palette and the deploy smoke test stop pointing at them. The series navigation is replaced by the stop. Agent posts show tags from a fixed list of at most twelve; no tag is removed from front matter and every tag page still answers. done=every page address from the build before this card still answers; check=a crawl of every HTML page in the previous build, with every lost non-page file named in the pull request (expected: the vault's feed and the graph's data file) | D7, D8 | |
| D10 | Cover system | M | A generator draws a cover from the figure kit and one small description: one object, tinted by the post's stop, in the picked look, as a 16 by 9 cover and a 1200 by 630 share image. It is proved on six posts. The new-post scaffold calls it, so a new post never lacks a cover. done=six posts show generated covers on the live site; check=`scripts/render-covers.mjs` with `scripts/tests/render-covers.test.mjs` added to `make test`, and the six covers in the pull request | D5, D8 | |
| D11 | Covers for every agent post | L | Every agent post uses its generated cover on the home page, in lists and on the post, with the object from D8's table. The content gate, turned on in this pull request, fails an agent post that lacks either file or repeats an object. Old cover files stay in the repository. Dave is sent the contact sheet as news. done=all agent posts show code-drawn covers; check=the content gate and a contact sheet of every cover in the pull request | D9, D10 | |
| D12 | Guide page template and the operable figure kit | L | A guide layout provides the plain main line, the Go deeper fold-outs, the in-your-tool box, a try-it box, the video slot and room for the next-stop button, with the states and access rules from the brief. The figure kit provides a stepper, a toggle and a scrubber for guides and an animate-once figure for stories, all keyboard-operable and still when reduced motion is on. A demo page that is left out of the production build shows each one. `docs/image-playbook.md` documents how to author them. done=the demo page shows every component working at both widths; check=screenshot set, keyboard walk-through notes and speed gate output | D5, D6 | |
| D13 | The stop 1 guide: what an agent is, with a safe first job | L | Rex's draft is set in the guide template with two or three operable figures, a generated cover and no leftover picture styles. It passes a redaction check for host names, private paths, addresses, keys and personal details, the claim-safety and voice gates run locally, and the reader test. A private preview is sent to Dave. Nothing is pushed. done=the private preview is ready for Dave's read; check=reader-test scores, redaction notes, screenshot set and speed gate output, kept with the preview | D3, D4, D8, D10, D12 | |
| D14 | The stop 4 guide: skills, tools and connectors | L | As D13, for stop 4. done=the private preview is ready for Dave's read; check=reader-test scores, redaction notes, screenshot set and speed gate output, kept with the preview | D3, D4, D8, D10, D12 | |
| D15 | The stop 8 guide: letting it run without you | L | As D13, for stop 8. done=the private preview is ready for Dave's read; check=reader-test scores, redaction notes, screenshot set and speed gate output, kept with the preview | D3, D4, D8, D10, D12 | |
| D16 | The map page, stop pages and the home hero, behind a switch | L | The map page draws its line with scroll and opens each stop to its guide and stories; each stop has a page; the home hero becomes the map and The Guide opens it. Phone layout, states, words and access follow the brief. All of it sits behind one site setting that is off on the live site. The pull-request build also builds once with the setting on, so the hidden pages cannot rot. The content gate refuses the setting while any stop lacks a published guide. done=with the setting on in a local build, the ten-second check passes and every stop page lists its guide and stories; check=screenshot set, speed gate output and the second build in `.github/workflows/site-build.yml` | D6, D9, D11 | |
| D17 | Reading progress, the you-are-here strip and the next-stop button | M | Behind the same setting: the map marks stops the reader has finished, with the clear control and the storage-blocked case from the brief. Every agent post shows a strip naming its stop and a next-stop button. The content gate, when the setting is on, fails an agent post or stop page with no next-stop link. done=with the setting on in a local build, a reader goes from the home page to stop 8 using only next-stop buttons; check=`assets/js/guide-progress.js` with `scripts/tests/guide-progress.test.mjs` added to `make test`, including the storage-blocked case | D16 | |
| D18 | Signature scenes for stops 1 and 2 | L | Each stop's scene runs on its stop page and its guide at all three levels, within budget, drawn by the template from the post's stop so no post's words change. Each ships at lite on phones until its real-phone check passes. done=both scenes are live at desktop full level; check=screenshot set and speed gate output per scene | D6, D16 | |
| D19 | Signature scenes for stops 3 and 4 | L | As D18, for stops 3 and 4. done=both scenes are live at desktop full level; check=screenshot set and speed gate output per scene | D18 | |
| D20 | Signature scenes for stops 5 and 6 | L | As D18, for stops 5 and 6. done=both scenes are live at desktop full level; check=screenshot set and speed gate output per scene | D19 | |
| D21 | Signature scenes for stops 7 and 8 | L | As D18, for stops 7 and 8. done=all eight stops have a scene; check=screenshot set and speed gate output per scene | D20 | |
| D22 | Stop 2: the instruction-file guide rebuilt | L | The existing guide is rebuilt in the guide template with two or three operable figures and no leftover picture styles. An independent reader confirms every fact, figure and caveat matches the published text; the address, title, date and draft state do not change. It passes the redaction check and the reader test. A private preview is sent to Dave. Nothing is pushed. done=the private preview is ready for Dave's read; check=fact-check notes, reader-test scores, screenshot set and speed gate output, kept with the preview | D3, D12 | |
| D23 | Stop 3: the second-brain guide rebuilt | L | As D22, for stop 3. done=the private preview is ready for Dave's read; check=fact-check notes, reader-test scores, screenshot set and speed gate output, kept with the preview | D3, D12 | |
| D24 | Stop 5: the delegation guide rebuilt | L | As D22, for stop 5. done=the private preview is ready for Dave's read; check=fact-check notes, reader-test scores, screenshot set and speed gate output, kept with the preview | D3, D12 | |
| D25 | Stop 6: the checking guide rebuilt | L | As D22, for stop 6. done=the private preview is ready for Dave's read; check=fact-check notes, reader-test scores, screenshot set and speed gate output, kept with the preview | D3, D12 | |
| D26 | Stop 7: the control guide rebuilt | L | As D22, for stop 7. done=the private preview is ready for Dave's read; check=fact-check notes, reader-test scores, screenshot set and speed gate output, kept with the preview | D3, D12 | |
| D27 | Story pictures redrawn: stops 1 to 5 | L | Every body picture in these stops' story posts is redrawn in the figure kit as an animate-once figure; light cards and looping GIFs are gone; captions and prose are untouched. For each picture, a list of every label and number in the old version is compared with the same list from the new one, and an independent reader checks the pairs. The card first counts its pictures, and splits if there are more than thirty. done=no story at these stops carries an old picture style; check=the label-and-number comparison, a before-and-after sheet and the content gate | D8, D12 | |
| D28 | Story pictures redrawn: stop 6, first half | L | As D27, for the first five stories at stop 6 by date. done=those stories carry no old picture style; check=the label-and-number comparison, a before-and-after sheet and the content gate | D27 | |
| D29 | Story pictures redrawn: stop 6, second half | L | As D27, for the remaining stories at stop 6. done=no story at stop 6 carries an old picture style; check=the label-and-number comparison, a before-and-after sheet and the content gate | D28 | |
| D30 | Story pictures redrawn: stop 7 | L | As D27, for stop 7. done=no story at stop 7 carries an old picture style; check=the label-and-number comparison, a before-and-after sheet and the content gate | D29 | |
| D31 | Story pictures redrawn: stop 8 | L | As D27, for stop 8. done=no story at stop 8 carries an old picture style; check=the label-and-number comparison, a before-and-after sheet and the content gate | D30 | |
| D32 | About, project and utility pages polished | M | The About page, its agent map, the project cards, search, the archive list, the not-found page and the command palette are polished in the new look. Content and claims are unchanged apart from a link from About to Earlier work, using wording from the sheet. done=no page on the site looks unfinished beside the rest; check=screenshot set and `make check` | D5 | |

## Held for Dave

These steps make words public under Dave's name, or need something only he can do. Each is raised when its piece is ready. None has a card until he answers; on his go, the step becomes a small card of its own.

| ID | Step | Why it is held | When it is raised |
|---|---|---|---|
| H1 | Push and publish each of the three new guides (from D13, D14 and D15). | A post published as Dave, and a push to this public repository is already public. | As each private preview is ready, no more than two at a time. Stop 1 (D13): approved by Dave 2026-12-25, his words: "Publish stop 1, dated today." Stop 8 (D15): approved by Dave 2026-12-25, his words: "Publish stop 4 and stop 8." Stop 4 (D14): approved by Dave 2026-12-25, the same words; on the voice check, the same day: "Keep "Your move" as the closing heading on stop 4, and exempt it from the repeated-heading check. Write down the reason." |
| H2 | Push and publish each of the five rebuilt guides (from D22 to D26). | Changed words on live posts published as Dave. | As each private preview is ready, no more than two at a time. Stop 2 (D22): approved by Dave 2026-12-24, his words: "Publish stop 2". Stop 3 (D23): approved by Dave 2026-12-24, his words: "Publish stop 3". Stop 5 (D24): approved by Dave 2026-12-25, his words: "Publish stop 5". Stop 6 (D25): approved by Dave 2026-12-25, his words: "Publish stop 6". Stop 7 (D26): approved by Dave 2026-12-25, his words: "Publish stop 7. The Try-it line is approved. Remove the whole "This is part 6" line. Change the link text "part 2" to "human approval" and "part 5" to "claim safety". Keep the original August date." |
| H3 | Switch the map live (the setting built in D16 and D17). | It depends on H1, and it changes the public front door. | With the go for the last of the three new guides. Approved by Dave 2026-12-25, his words: "Switch the map on". |
| H4 | Withdrawn 2026-12-24. Visitor counting is not being added, on Dave's word, so there is nothing to sign up for. | n/a | n/a |
| H5 | Real-phone check of each scene, in a phone browser and in the LinkedIn and X in-app browsers. | It needs a real phone in hand. | When Dave opens a stage on his phone. Until then the scene runs at lite on phones, so nothing waits on it. |

## Testing Decisions

- **Every gate lands with its fix.** The deploy job runs the content gate, so each new gate is turned on in the pull request that makes every existing and scheduled post pass it (D8, D11, D17).
- **Every new test is added by name.** `make test` and the hosted build list tests one by one; each card that adds a test file adds it to both.
- **The site builds on both site engines.** It builds on the hosted build's pinned version (0.164.0) and on the newer local one (0.173). The pin stays; moving it is out of scope.
- **D3.** `scripts/reader-test.py` with `scripts/tests/test_reader_test.py`, which scores recorded answers so the test suite needs no model. Question files live in `data/reader-tests/`. A live run needs a model login, so it happens on a fleet machine through the fleet's launcher, and only the scores go into a pull request.
- **D6.** `scripts/perf-check.mjs` drives a headless browser on the phone profile; `make perf` runs it. The author and the reviewer both run it, and the output is attached to the pull request, because the hosted build cannot give steady timings. `scripts/tests/scene-level.test.mjs` tests the level-picking rules without a browser.
- **D8.** The stop, kind and object gate is in `scripts/check-content.sh`, tested by `scripts/tests/test_stop_fields.py`. The kind field is `post_kind`, because the site engine (Hugo 0.164.0) refuses `kind`.
- **D9.** The address crawl lists every HTML page in the build before the card and requests each from the build after it. Feeds and data files are compared by name, and every loss is written into the pull request.
- **D10 and D11.** `scripts/render-covers.mjs` builds on the figure kit's renderer, with `scripts/tests/render-covers.test.mjs`. The both-files and no-repeated-object gate is in `scripts/check-content.sh`.
- **D16 and D17.** The hosted build runs a second time with the map's setting on. The progress logic is plain script with a unit test, `scripts/tests/guide-progress.test.mjs`, including a browser that refuses storage.
- **Guides and story pictures.** The seam is the independent read used for the December rewrites: a reader who did not make the change compares old and new and lists every difference in fact, number or caveat. For pictures, the comparison is mechanical first (the list of labels and numbers), then read.

## Irreversible Steps

- **Pushing and publishing the three new guides and the five rebuilt guides** (H1, H2). This repository is public, so a pushed branch is readable at once, and a published post is indexed and cached. Neither is taken back by a revert. These wait for Dave's go, one read each, on a private preview.
- **New wording in Dave's voice on the live site.** The promise line, the guide's name, the stop names and subtitles, the follow line and the banners ship only as approved on the wording sheet in D2. A later sentence of that kind is shown to Dave on a private preview first.
- Everything else is undone by reverting its pull requests: the look, the home page, the covers, the retired sections and their redirects, the map and its setting. Old cover and picture files stay in the repository; no post is deleted, unlisted or moved to a new address; no tag page is removed. Two small files stop existing when the vault and graph retire, the vault's feed and the graph's data file, and a revert brings them back.

## Parallel execution

- **Start at once, in parallel:** D1 (quick fixes), D2 (mock-ups), D3 (reader test), D4 (outlines) and D8 (stops on posts). They share no files.
- **After the pick:** D5 runs alone, because it owns the tokens, the base layouts and the site settings file that everything else builds on.
- **After D5:** two lanes. The motion lane takes D6, then D7 and D12. The content lane takes D10. D9 follows D7 because both change the home page's layout, and D11 follows D9 for the same reason. D32 fits in any lane that is free.
- **One owner at a time for the content gate.** D8, D11 and D17 each change `scripts/check-content.sh`; their dependencies already put them in order.
- **Toward the map:** D16 follows D9 and D11, then D17. D13, D14 and D15 start as Rex's drafts arrive. Phase A ends when Dave has given his go for the three guides and the switch.
- **Checkpoint.** When the map is live, the planner reports what shipped and what Phase B holds. Phase B continues unless Dave says to stop there.
- **Phase B:** three lanes that share no files: scenes (D18 to D21, in order), rebuilt guides (D22 to D26, two at a time so Dave is never handed more than two reads), and story pictures (D27 to D31, in order, so the first card's lessons carry). The guide and picture lanes do not wait for the map and may start as soon as D12 is done.
- At most four builders work at once, each in its own worktree, with one reviewer per pull request who is not its author. A pull request that changes templates, styles or script needs that recorded independent read before it lands.

## Execution Tracking

The cards are this repository's issues carrying the label `plan:0009`: [open and closed cards for plan 0009](https://github.com/DaveVoyles/DaveVoylesdotCom/issues?q=label%3Aplan%3A0009). Each is titled `[0009/Dn]` and carries its blockers as native links, so the open, unblocked, unassigned cards are the work that can start. D2 (the mock-ups) and D4 (the outlines for Rex) belong to the planner; a single orchestrator works the rest.

**State on 2026-12-25.** All 33 cards are closed (D1 to D32 in the table above, and D33, figure kit polish, added during the build as issue 343), all eight guides are live, and the map is on (H3). The planner walked the live site after the switch at 390 and 1440 wide: the home page, the map, the eight stop pages, the eight guides in order, a story, the count of stops read and the two retired addresses, with no failed check. The plan is not marked `done`, because these are unproven or unfinished:

- The real-phone check (H5) has not been done. No scene has passed it, so phones get the lite level, and the success row "The full show is smooth on a real phone" is unproven. Nothing has been tried in Safari or with a screen reader either; every check so far ran in a headless Chromium.
- [Issue 369](https://github.com/DaveVoyles/DaveVoylesdotCom/issues/369) stays open until `green-before-it-started` publishes on 2026-12-31 and its changed figures are checked on the live page. Two captions on it are Dave's to decide.
- [Issue 330](https://github.com/DaveVoyles/DaveVoylesdotCom/issues/330): the reader test is still advisory.
- [Issue 363](https://github.com/DaveVoyles/DaveVoylesdotCom/issues/363): small follow-ups from the reviews.

Review comments, a correction for the record: on the night of 2026-12-24, the verdict comments on this plan's pull requests from 325 to 357 were posted by the orchestrator from independent readers' reports, not by the readers themselves. The reads were done; the comments are not the readers' own words, and some add the orchestrator's test runs and CI state. Pull request 292's verdict was posted by the planner the same way. From pull request 359 on, the independent reader posts its own comment, holding only what it checked itself. The merged pull requests are left as they are.
