# 0009 build brief: Daylight Ribbon

The look every card in [plan 0009](0009-agent-field-guide.md) builds to. It records the pick from card D2, the answers to the six questions, the tokens, the approved wording and the rules the three critic rounds taught us.

## The pick

**Direction B, "Daylight Ribbon".** A light site: ice-gray canvas, deep navy ink, and one ribbon of colour that carries the reader from stop 1 (cool) to stop 8 (warm).

**How it was picked.** Dave was shown three live mock-ups on a private pick page on 2026-12-24: A "Night Line" (the dark direction that grows out of the old look), B "Daylight Ribbon" and C "Night Broadsheet" (dark, serif). His answer was "Use your recommendation for all", so the planner made the pick and took the recommended answer on each of the six questions. This is a delegated pick, not Dave's own choice among the three, and it is recorded that way in the taste file.

**Why B.** The readers this site is for are executives and product managers arriving from LinkedIn and X on a phone, and a light page is the most approachable of the three for a long read. B is also the biggest break from the old developer-terminal look, which is what "a clear identity" asked for, and its ribbon is the one device of the three that shows the start and the end at a glance in colour alone. It follows one of the two reference sites Dave named.

**The six answers.**

| Question | Answer |
|---|---|
| Name of the guide | The Agent Field Guide |
| First line on the home page | Get more out of your AI agents. |
| The eight stop names | Keep them as shown, each always with its subtitle |
| Theme | Light. The site has one theme, and the dark direction C was not picked. |
| Motion | About right as mocked: a moving backdrop, a line that draws itself, a scene at the top of each guide, figures the reader can operate. Each stop gets its own scene in the plan's second phase. |
| Covers | Yes: one simple object per post, drawn in code, tinted by its stop |

## What the identity is made of

- **The ribbon.** One continuous band of colour through the eight stops. On the home page at desktop width it climbs from lower left to upper right; from 620 to 1099 pixels it folds into two rows; on a phone it runs top to bottom. On the map page it winds down the page and fills with colour as the reader scrolls. Stop 1 is tagged "Start" and stop 8 "End".
- **Eight stop colours**, cool to warm. Each has a fill, a text-safe shade and a pale tint. These are the only strong colours on a page: covers, the "you are here" strip and each stop's scene take their colour from the stop.
- **The backdrop.** A slow diagonal mesh of light, cut off on a clean angled edge behind the hero, white below. It is atmosphere; the ribbon is the hero.
- **Type.** Schibsted Grotesk at weight 700 for the big headings, Inter Tight for body and interface, JetBrains Mono only for tiny labels and code. All three are open typefaces; they are kept in the repository with their licences and never loaded from another site.
- **Cards and panels.** White on the ice canvas, a border or one soft shadow, never both.

## Tokens

These are the mock-up's values and the starting point for the site's `--ds-*` tokens. D5 names them properly and may tune them, keeping every text pair at 4.5:1 or better.

| Role | Value |
|---|---|
| Ink, secondary ink, muted ink | `#0a2540` · `#36496a` · `#516381` |
| Canvas, surface | `#f6f9fc` · `#ffffff` |
| Hairlines | `#e2e9f3` · `#cfd9e8` |
| Primary (buttons, links) | `#5143e6`, deep `#3d31c4` |
| Stop fills 1 to 8 | `#08bdf2` `#2b7cff` `#5a52f2` `#8d47ea` `#cc39c6` `#f33f7c` `#ff6a3a` `#ffa51c` |
| Stop text-safe shades 1 to 8 | `#00688f` `#1c57cf` `#453ad0` `#6f2fc4` `#a31f9e` `#c01c58` `#b23c0d` `#875100` |
| Stop tints 1 to 8 | `#e3f7fe` `#e8f0ff` `#eeedfe` `#f3ebfd` `#fbeafa` `#feeaf1` `#ffeee8` `#fff3dc` |
| Code box | background `#0a2540`, text `#e6eefb` |
| Easing | `cubic-bezier(.2, .7, .2, 1)`, 200 to 600 ms, no overshoot |

## Changes the planner asks for in the build

These were not in the mock-up Dave was shown. Each is judged at D5's own design gate with a before and after, and dropped if it scores worse.

1. **Let the ribbon own the colour.** The mock-up's violet-blue button is close to the reference site's signature colour. Try the main button and links in the navy ink, so the only strong colour on a page is the ribbon and the stop it belongs to. Keep whichever reads as more clearly this site's own.
2. **Borrow the reading column from direction C.** Guide prose at 17 to 18 pixels with generous leading and a line of 60 to 75 characters.
3. **Borrow two things from direction A's critic notes.** "Clear my progress" gets an undo, and on a short phone screen the home page still shows all eight stops without a swipe.
4. **Frame the old pictures.** Until the story pictures are redrawn (plan cards D27 to D31), about a hundred dark diagrams sit on light pages. D5 gives every legacy figure a deliberate dark plate with a small margin, so they read as inset plates and not as leftovers.

## Approved wording

Approved with the pick on 2026-12-24, by Dave's delegation. A sentence in his voice that is not on this list is shown to him on a private preview before it ships (plan 0009, Locked Decision 31).

| Where | Words |
|---|---|
| Guide name | The Agent Field Guide |
| Promise line | Get more out of your AI agents. |
| Sub line | A plain-English field guide in eight stops, from someone who works with agents every day. |
| Main button, secondary link | Start at stop 1 · See the whole map |
| Map line | Eight stops. Start anywhere, or start at the beginning. |
| Reading progress | 0 of 8 stops read · Clear my progress · Your place is saved in this browser only. |
| You are here | Stop 2 of 8 · Brief |
| Guide labels | Go deeper · In your tool · Try it today · Stories from this stop · Next stop |
| Try it today (stop 2) | Start with the folder your agent touches most. Add the starter file, fill in three lines, and run your next task there. |
| Try it today (stop 3) | Pick one thing that should still be true next month. Give it its own page in a file you own, then point your agent at that page. |
| Try it today (stop 5) | Pick one small job and hand it to your agent. Say what it must not do without your yes, then check the work yourself before you count it. |
| Try it today (stop 6) | Pick one job you give your agent. Write down the check it has to pass and the actions it must stop and ask you about, then run the job. |
| Product name (approved by Dave 2026-12-25) | Grok Build (formerly Cursor) as the tool box label; Grok Build in sentences. Cursor was renamed on 2026-11-30; folder names such as `.cursor/` keep the old name. |
| Closing section of the new guides (approved by Dave 2026-12-25) | Your move. Shared by the new guides and kept on purpose (stop 8 reads "Your move, and the end of the line"). On Dave's word the stop 4 guide is exempt from the voice check's repeated-final-heading rule. |
| Follow line | New guides land here first. Follow along on LinkedIn or X. |
| Kinds | Guide · Story |
| Who is writing | Former senior TPM at Xbox and Microsoft, now an evangelist at Salesforce. I write about what happens when AI agents do real work, and what I changed so they do it well. |
| A stop with no stories yet | Stories land here as they are written. |
| Video slot | Video for this stop: coming |
| Tags on stops 1 and 8 | Start · End |
| Section headings | Latest · Who is writing |
| Small controls | Menu · Read · Pause motion · Play motion · Copy · Copied · Undo |
| The stop 2 figure | Near beats far · Where is the agent working? · Wins · Overridden · Does not apply |
| The figure's three results | At the project root, Project beats Global: indent with 4 spaces. · In the src folder, Project still wins: indent with 4 spaces. · In src/legacy, the Nested file is closest, so it wins: indent with tabs. |

| # | Stop | Subtitle |
|---|---|---|
| 1 | Meet | What an agent is, and a safe first job |
| 2 | Brief | The instruction file that stops it guessing |
| 3 | Remember | Give it a memory you own |
| 4 | Equip | Skills, tools and the keys to your accounts |
| 5 | Delegate | Hand off real work, to one agent or several |
| 6 | Check | How to know the work is right |
| 7 | Control | Approvals, privacy, keys and cost |
| 8 | Let it run | Overnight and on a schedule, safely |

## Rules the critic rounds taught us

Nine independent critic reads across the three mock-ups kept finding the same faults. Every card that builds a page checks these before it asks for a review.

- **Measure motion; do not trust the code.** A backdrop can animate and still look frozen. Capture two frames three seconds apart, average out any grain in 8-pixel blocks, and expect a mean change of about 4 of 255 in the moving area. Then sample the worst pixel behind any text over the backdrop for a full minute; it stays above 4.5:1.
- **A picture is finished at rest.** A cover or figure looks complete with no pointer near it. Hover and focus add something; touch readers never see them.
- **Design the widths in between.** 620 to 1100 pixels gets its own layout, never a stretched phone column.
- **No stranded words.** Run a last-line check in the browser on headings, subtitles and titles at 390, 768, 1024 and 1440; the review screenshots miss them.
- **16 pixels for anything read or tapped, in every view**, including text inside fold-outs and code that is read as sentences. Tiny tags may be 12 or more.
- **Back, Forward and reload keep the view and the place.**
- **Decoration never swallows a tap.** Test with real clicks, not screenshots.
- **The design checker exits clean**, and a font weight that is requested is used.
- **Reduced motion and no WebGL each read complete.**

## What is not proven

- No direction passed the 90% design gate cleanly. B scored 69%, 81% and 87.5% on three independent reads; the five small items from the last read were fixed and checked by the planner from screenshots, with no fourth critic.
- Nothing was tried on a real phone or in Safari. The plan's real-phone check (held step H5) still stands.
- The four changes above have not been seen by anyone as pictures yet.

## Where the mock-up is

The picked mock-up is one self-contained file on the fleet's private page server, under the slug `2026-12-24-field-guide-mocks`, in the folder `b`. It is kept out of this repository by the plan. A builder on another machine asks the planner for a copy. The other two directions stay beside it for reference and are not built.
