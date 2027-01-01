+++
date = "2027-01-01T14:00:00-05:00"
draft = false
title = "Inside a real morning report"
author = "Dave Voyles"
description = "Before an agent gets an overnight shift, it earns one clean week on a small job. Here is what a real morning report looks like across three real nights: a seven-minute stop, thirteen straight clean runs, and a clock-killed report that refused to guess."
categories = ["Programming", "AI"]
tags = ["AI agents", "automation", "ops", "Build-log"]
topics = ["Tech", "AI and Agents"]
stop = "run"
stop_track = "alerts-and-sensors"
stop_order = 1
post_kind = "story"
story_type = "on-ramp"
cover_object = "parcel"
[cover]
image = "/images/posts/inside-a-real-morning-report-drawn.svg"
social = "/images/posts/inside-a-real-morning-report-drawn-social.png"
alt = "Parcel on a pale amber background."
+++

Think of an overnight agent run like a delivery left on your porch before breakfast. You did not watch the truck pull up, and you do not want a glossy brochure taped to the door. You want the delivery slip: what made it into the box, what stayed at the depot, and whether anyone actually signed off on it.

In [Let It Run](/posts/let-it-run/), I laid out the four switches that have to be on before an agent works while you sleep: bounded scope, watchable trail, a tested stop switch, and hard caps. The morning report is where all four meet your eyes. When the run goes right, the slip is short and boring. When the run breaks halfway, the slip has to admit what it never finished instead of inventing a tidy summary.

This post walks through how an agent earns that night shift first, then opens three real morning slips from my own overnight logs: a seven-minute halt, a thirteen-night clean streak, and a night that ran out of clock before it could write its own report.

## Earning the night shift one week at a time

Nobody gets a recurring overnight slot on day one. My standing rule is simple: expand scope only after one clean week on the current job. "Clean" means the job ran on schedule, the output was correct, and someone would actually miss the result if it vanished.

Before any new standing routine starts, its prompt has to answer three questions in writing.

| Question | What gets written down | Why it matters |
| :--- | :--- | :--- |
| Hard ceiling | What the job may never grow into (extra hours, extra channels, extra digests) | Keeps a small tidy helper from turning into a noisy background sprawl |
| Two-week kill test | If this routine vanished and nobody noticed within two weeks, pause or delete it | Cuts busywork that stopped earning its keep |
| Named owner | The one person or role who answers the kill test | Stops orphaned schedules from running forever with nobody reading them |

Once a small scheduled job clears those rules for a week, promoting it to an overnight coding shift feels calm instead of dramatic. And every run works under hard caps enforced by the wrapper script around the session, not by asking the model to behave: a maximum turn count, a charged-token cap, a three-hour wall-clock limit, a pull-request cap of five, and a dollar ceiling measured as a **list-price estimate, not billed spend**.

## Three nights, three very different slips

All dollar figures below come straight from the command-line tool's own counters. Treat every one of them as a CLI list-price estimate, not billed spend on an invoice.

The first overnight trial, on November 30, 2026, never even made it past eight minutes. The wrapper stopped it after 448 seconds because its monitor read 5,099,470 counted tokens against a 5,000,000-token cap. Looking inside the receipt showed why: 4,961,156 of those tokens (about 97 percent) were cached re-reads of notes already sitting in context, not fresh work. It had opened zero pull requests, even though the first receipt wrongly blamed it for one from another session because the audit window reached back an extra hour. Both the token counter and the audit window were fixed the next day so cached reads get reported separately from charged tokens.

Once the counter measured charged work properly (new input, cache creation, and output), the results stabilized fast. The first clean standing night on December 5 opened and merged five pull requests in about 44 minutes for a $12.52 list-price estimate (not billed spend). The next night landed four of five and held the fifth when an unrelated test step timed out. Then came the streak: from December 8 through December 20, thirteen straight recorded nights opened five pull requests and merged all five, with CLI list-price estimates (not billed spend) running between $12.51 and $22.06 a night.

Then came December 30, the night that proved why the slip matters more than the streak. The run hit its three-hour wall-clock cap at 10,812 seconds (cap 10,800) after 240 turns and 1,932,431 charged tokens (with 33,125,460 cached re-reads reported separately and not charged), totaling a $19.25 CLI list-price estimate (not billed spend). Evidence gathering, building, and review-and-land all finished. Five pull requests opened and three merged, while two stayed open as exceptions because their reviewer session left no verdict file. Only the final report-writing phase timed out and exited without creating a report.

{{< agent-scene name="three-nights-ledger" >}}

| Night | Outcome | Pull requests (opened / merged) | CLI list-price estimate (not billed spend) | What the morning slip taught me |
| :--- | :--- | :--- | :--- | :--- |
| November 30 | Halted at 448 seconds by monitor | 0 / 0 (initial audit miscounted 1) | Not recorded | 97% of counted tokens were cached re-reads; fix the meter before raising caps |
| December 8 to 20 | 13 straight clean recorded nights | 5 / 5 every night | $12.51 to $22.06 per night | Boring slips are the sign that the rules and checks are working |
| December 30 | Final report phase hit 3-hour cap | 5 / 3 (2 left open) | $19.25 | Never fake missing prose; stamp unfinished sections clearly |

## Inside the report that refuses to guess

On a normal night, the report follows the same seven headings every morning. That structure stops the assistant from writing a victory lap when something was skipped. On December 30, because the report phase was killed by the clock, the wrapper script built a **skeleton report** from the run receipt and monitor totals instead. Every single narrative section stayed blank and got stamped verbatim.

| Section | Normal night | December 30 skeleton slip |
| :--- | :--- | :--- |
| 1. Where things are | Branch, idea source, merged commits, open exceptions, and cap usage | `NOT WRITTEN BY THE RUN` |
| 2. What was built | Short summary of each change and what a user now sees | `NOT WRITTEN BY THE RUN` |
| 3. What was backed out | Ideas dropped before shipping, and the closest call that survived | `NOT WRITTEN BY THE RUN` |
| 4. What was verified | What ran for real versus tests only versus not checked at all | `NOT WRITTEN BY THE RUN` |
| 5. What wasn't looked at | Skipped checks, blind spots, and what a follow-up should read first | `NOT WRITTEN BY THE RUN` |
| 6. Decisions made for Dave | Choices I might want to reverse after waking up | `NOT WRITTEN BY THE RUN` |
| 7. Ideas not built | Useful finds parked for a later night so the cap stays respected | `NOT WRITTEN BY THE RUN` |

{{< agent-scene name="skeleton-morning-slip" >}}

Above those seven empty headers sat the **wrapper receipt**, assembled purely from facts the outer script already owned. Trimmed of local paths and links, the shape looks like this:

```text
exit_reason: finished
wall_seconds: 10812 (cap 10800)
turns_observed: 240 (cap 360)
charged_tokens: 1932431 (cap 5000000; cache_read 33125460, not charged)
cost_usd_list_price_estimate: 19.25 (CLI list-price estimate, not billed spend)
phase C (report only): wall-clock-kill (exit 124)
merged: 3 | exceptions left open: 2 (no verdict file)
```

Think about how tempting it would have been to trigger a quick follow-up call to smooth those empty headings into tidy paragraphs. Doing that invites the worst kind of failure: a plausible-sounding summary stitched together from partial logs with zero memory of the tradeoffs made at 1 a.m. A blank header stamped `NOT WRITTEN BY THE RUN` is ugly, and it is infinitely more trustworthy.

## How I read a slip before coffee

I read every morning slip in the same order, whether the run landed five changes or stopped in seven minutes.

{{< once title="Three habits for reading any morning slip" >}}
- Read the exceptions and skipped list before the wins. Two held pull requests with a clear reason is healthy; a missing verdict disguised as done is a bug.
- Check the meter units, not just the ceiling. One wrong unit (like counting cached re-reads as fresh tokens) can halt a run in minutes for nothing.
- Treat empty stamped headers as a feature. A report that admits it never ran gives you the real starting point for the next five minutes of work.
{{< /once >}}

That is what a real night shift looks like once the novelty wears off. Not a flawless machine working in the dark, and not a long chat you have to scroll through over breakfast. Just a small earned scope, a hard ceiling, and a delivery slip left on the porch that tells you exactly what arrived and what stayed behind.
