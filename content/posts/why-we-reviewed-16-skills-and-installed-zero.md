+++
date = "2027-01-01T18:00:00-05:00"
draft = false
title = "Why we reviewed 16 popular skills and installed zero"
author = "Dave Voyles"
description = "A popular 16-skill pack had 13,048 stars and zero bundled scripts. Three reviewers audited it against our 100-plus skill library, installed zero whole packages, and repeated the same narrow-keep rule in a 10-URL fetch test."
categories = ["Programming", "AI"]
tags = ["AI agents", "agent tooling", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "equip"
post_kind = "story"
stop_track = "safe-starts"
stop_order = 2
story_type = "deep-dive"
cover_object = "sorting-tray"
[cover]
image = "/images/posts/why-we-reviewed-16-skills-and-installed-zero-drawn.svg"
social = "/images/posts/why-we-reviewed-16-skills-and-installed-zero-drawn-social.png"
alt = "Sorting tray on a pale violet background."
+++

Picture standing in a kitchen store holding a shiny 16-piece gadget box while your drawer at home already holds more than a hundred tools. Most pieces look handy. Two duplicate your best knives, another ships a fat manual for four measurements, and shoving the whole tray inside means the drawer stops shutting. You copy four numbers onto an index card and leave the bulky box on the shelf.

That is the call we made on November 29, 2026, on a widely shared AI skill pack. In Stop 4 ([Equip Your Agent](/posts/equip-your-agent/)), adding tools is easy while keeping context lean and predictable is hard. This post applies one rule, inspect and measure before wiring it in, to two popular add-ons: a 16-skill community pack (mined for four numbers, zero installed) and a local browser-backed web scraper raced across 10 live URLs against simple HTTP fetch. **Most popular add-on packs are worth mining for exact numbers and leaving on the shelf, so your drawer still shuts.**

## The strongest case for taking the whole box

The repo, `jakubkrehel/skills`, earned its buzz fairly. On November 29 it carried 13,048 stars along with 520 forks and 176 commits across 16 skills at version 1.23.0, maintained by one author since July 10, 2026. Every card contained readable instructions with zero bundled scripts and zero hidden telemetry. Only two named optional connectors, both with built-in fallbacks. Starting from an empty drawer, grabbing that pack beats starting from zero.

## What three reviewers caught inside the drawer

In AI tooling, a **skill** is a compact instruction card for one repeatable job, and its **routing trigger** is the opening cue telling an assistant when to pull it and which sibling to skip. Auditing those 16 cards on November 29 against our library (97 skills counted on disk in November; 105 counted December 24, 2026, over a hundred today), three reviewers found four concrete snags.

First, early notes go stale fast. One earlier review summary invented phantom skill rows absent from the repo and cited version 1.10.2 when version 1.23.0 was already live. Reading all 16 bodies cleared the bad rows immediately.

Second, descriptions lacked routing fences. All 16 ran 93 to 180 characters (under a 220-character cap), yet none opened with a "use when" trigger or named a "not this" sibling. Missing fences make assistants guess and occasionally stack two competing playbooks at once.

Third, the biggest cards collided with existing doors. One umbrella design card overlapped our existing design review skill, called by 12 other skills. Another collided with our existing UI stress-test skill, which already runs 13 test scenarios plus accessibility checks.

Fourth, byte weight dwarfed useful payload. One visual-polish card weighed 5,250 bytes yet offered only four concrete numbers worth keeping. Installing the whole card meant paying context overhead forever for four lines of math.

{{< agent-scene name="skill-pack-sieve" >}}

| Pack piece | Decision | Why it beat a whole install |
|---|---|---|
| Umbrella design & stress-test cards | Skipped | Collided with 12 callers and 13 scenarios |
| Layout, type & focus numbers | Copied to one sheet | Spacing scale, type ramp, 2px focus, radius math |
| Audit & design-loop procedures | Adapted 4 into existing homes | Zero new top-level doors |
| Overnight loop contract | Drafted, still gated | Caps: 1 run/night, 3h, 180 turns, 5 draft PRs |

Our verdict was **zero wholesale installs**. We rewrote the exact numbers (spacing scale, numeric type ramp, 2-pixel focus perimeter, and border-radius stacking) into one compact reference sheet inside our UI standards skill. Four procedures moved into existing homes with privacy rules intact, and the unattended contract waits behind our own stop switch.

## The same rule in a ten-page web race

Ten days earlier, on November 19, 2026, we ran the same test on `firecrawl-local` 0.1.0, a keyless local browser scraper with cloud features turned off. Our signed-in browser route was disconnected that day, giving it a real shot to beat simple fetch-to-markdown across 10 live URLs (90-second limit each).

The race cooled off the hype. Mean quality **tied at 3.3 out of 5** (simple fetch over the 9 pages it read; local renderer across all 10). Success went 10 of 10 versus 9 of 10, yet bulk time climbed from 3.12 seconds to 4.61 seconds, running **48% slower**. GitHub Docs hit 2.32 seconds versus 0.29 seconds (8x slower) while dragging extra sidebar links along.

{{< agent-scene name="ten-url-fetch-race" >}}

| Metric (10 live URLs) | Simple fetch | Local renderer (cloud off) |
|---|---|---|
| Pages read | 9 of 10 | 10 of 10 |
| Mean quality (1 to 5) | 3.3 (across 9) | 3.3 (across 10) |
| Bulk wall-clock time | 3.12s | 4.61s (48% slower) |
| GitHub Docs speed | 0.29s | 2.32s (8x slower) |
| Reddit login wall | Failed (0 bytes) | Passed (3.83s, 317 MB peak) |
| Tailwind shell blocks | Flattened 12 blocks | Kept all 12 intact |

Disk weight counted too. With no prebuilt binary, compiling took 3 minutes and 19 seconds at 4.06 GB peak memory and left an 805 MB compiler toolchain plus a 19 MB binary (824 MB together, beside a 54 MB simple-fetch test setup inside an audit directory reported at 864 MB total). A static page scrape peaked at 24.3 MB; Chrome rendering Reddit peaked at 317 MB.

We kept the tool **narrowly**, strictly for Reddit's JavaScript login wall and Tailwind's documentation where simple fetch flattened 12 shell blocks. Even on a social post preview, simple fetch grabbed the text in 0.48 seconds.

## Gaps we have not closed yet

Skeptical sorting still leaves blind spots. Nobody has confirmed with trigger tests that assistants actually load tucked-away reference sheets on the right asks. We also lack a per-skill usage ledger showing real call counts, so overlap calls lean on dependency graphs and edit history. Finally, the overnight contract stays parked until stop-switch enforcement covers every runner, and its proposed caps remain unmeasured guesses.

{{< once title="Before you put a new box in the drawer" >}}
- **Read the live source.** Check real versions and card bodies before trusting summary tables.
- **Check door collisions.** Count how many existing tools depend on the card you already have.
- **Strip numbers from prose.** Four lines of math belong on an index card, not a 5 KB import.
- **Race ten real URLs.** Weigh speed and disk cost against the simple tool already on disk.
- **Keep fallbacks narrow.** Send only proven failure cases to the heavier path.
{{< /once >}}

A shiny box looks tempting until the drawer jams shut. Copy the four numbers that pull their weight, race the heavy tool against what already works, and leave the rest on the shelf.
