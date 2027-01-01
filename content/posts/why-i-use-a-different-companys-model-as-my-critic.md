+++
title = "Why I use a different company's model as my critic"
date = "2026-12-28T20:25:00-05:00"
draft = false
author = "Dave Voyles"
description = "Running one model for everything burns budget on simple lookups and hides mistakes during review. Matching model tiers to the job, trimming subagent prompts, and sending finished work to a different company's model caught real redesign problems before merge. That same week, a quota fallback I had assumed would work never engaged."
topics = ["Tech", "AI and Agents"]
tags = ["AI agents", "agent tooling", "code review", "Pattern"]
stop = "delegate"
post_kind = "story"
cover_object = "two-lenses"
stop_track = "splitting-work"
stop_order = 2
story_type = "pattern"
[cover]
image = "/images/posts/why-i-use-a-different-companys-model-as-my-critic-drawn.svg"
social = "/images/posts/why-i-use-a-different-companys-model-as-my-critic-drawn-social.png"
alt = "Two lenses on a pale orchid background."
+++

When you proofread your own email, your brain reads what you meant to type and skips right over the missing word. AI coding assistants have the same habit. Ask one model to build a feature and then review it, and both passes share the same assumptions and blind spots.

During this site's late-December redesign, the model building the pages had finished its changes and the automated checks passed. When I sent those changes to an independent reviewer from a different model family for a fresh read, it found real issues before merge. Four of the problems it caught were low contrast on stop badges, a phone diagram whose moving line linked the wrong boxes, a broken keyboard shortcut hint, and overlapping footer tap targets on a 390px phone screen.

{{< agent-scene name="same-eyes-fresh-eyes" >}}

That experience shapes one rule across my setup: **match the model tier to the job, keep each helper's brief narrow, and send finished work to a critic from a different company.**

## Raise effort before you raise the tier

Most people fall into one of two habits. Either they point the heaviest, most expensive model at every task so they never think about routing, or they run everything on the cheapest model and wonder why planning falls apart.

Think of it like a newsroom. You do not pull your senior editor off a story to check a street name, and you do not send an unverified scoop straight to print. I sort work into three tiers, and when a task feels harder than usual, I raise the thinking effort on the current tier before moving up.

| Tier | Effort | Best jobs | Skip for |
| :--- | :--- | :--- | :--- |
| Cheap / fast | Low | Quick lookups, mechanical edits, parallel swarms | Architecture, tricky bugs, final review |
| Standard | Medium | Default for builders, testers, and orchestration | Simple lookups, high-stakes security |
| Deep | High (on demand) | Hard planning interviews, security, architecture, critic reviews | Routine edits, high-volume fan-out |

The standard tier carries most of the day: builders, testers, and orchestration. The fast tier handles high-volume chores where speed and cost matter most, like fanning out across files. The deep tier stays on the bench until a job earns it: hard planning interviews, security, architecture, or critic reviews.

I raise effort first because it's the smaller step. If that doesn't work, I move up a tier.

## A narrow brief beats a giant prompt

Picking the right tier only gets you halfway if you hand every helper a giant binder of instructions. When you spin up a **subagent** (a focused helper session started for one slice of work), every word in its system prompt and tool list counts toward **tokens**, the chunks of text a model reads and writes that drive both cost and speed.

I measured this on October 24 while comparing stock helper profiles against stripped-down ones.

| Profile | Typical use | Tokens (Oct 24) |
| :--- | :--- | :--- |
| Stock Explore | Codebase lookup | 58k |
| Stock general-purpose | General edit | 84k |
| `lean-reader` | Narrow lookup | 5k |
| `lean-implementer` | Narrow edit | 6k |

Fifty-eight thousand tokens versus five thousand for a lookup, and eighty-four thousand versus six thousand for an edit, means the stock profiles started with about 12 to 14 times more tokens before the helper did anything clever. Narrow profiles cost less, finish faster, and stay focused on the slice of work you handed them instead of wading through pages of unrelated instructions.

{{< agent-scene name="brief-weight" >}}

If you are still working out how to split a big task into small slices for helpers, [delegating work cleanly](/posts/delegate-your-work/) covers how I scope those hand-offs.

## Why I want a critic from another company

Even with the right tier and a tight brief, a builder should never grade its own homework. A model family carries its own defaults for how layouts should look, what counts as readable, and which edge cases feel unlikely. Ask the same model in the same session to review its own pull request and it will often nod along with the shortcut it took five minutes earlier.

Sending the finished diff to a critic from a different company gives you a cold read from outside that loop. The critic was not in the room when the code was written and does not share the builder's defaults. During the late-December redesign, that review surfaced real issues before a single visitor saw the pages. Four of the problems it caught are listed below.

This wasn't a controlled test. The critic also started with a clean session, and that alone helps. A different company adds a second kind of distance.

| Redesign area | What the critic caught | Reader impact |
| :--- | :--- | :--- |
| Stop badges | Low WCAG color contrast | Labels look washed out and hard to read |
| Phone diagram | Moving line linked the wrong boxes when stacked | The picture told a false story |
| Search hint | Keyboard shortcut hint (`/`) did not actually work | Pressing the advertised key does nothing |
| Mobile footer | Tap targets overlapped on a 390px phone screen | Thumb hits the wrong link on a phone |

**WCAG color contrast** is the web accessibility standard for whether text stands out cleanly enough from its background to read without squinting. None of those four problems broke the build. Every automated check could pass while all four waited on the live site for a reader on a phone to hit them.

A second-company critic only helps if it pushes back instead of rubber-stamping green builds. For how I verify that a reviewer catches real issues, see [how I tested my reviewer](/posts/tested-my-reviewer/).

## The multi-vendor catch: test your fallback

Running models from more than one company is not free magic. You trade single-vendor blind spots for multi-vendor plumbing, and that plumbing can fail quietly right when you expect it to save you.

I learned that the same week when a quota ran dry and the fallback I had assumed would catch it never engaged. In an earlier, separate incident, [when my cheap AI plan ran out in one night](/posts/my-cheap-ai-plan-ran-out-in-one-night/), I had no tested fallback and my subagents were locked out. I added one afterward and tested it while the plan was still empty. The lesson for multi-vendor routing is simple: a fallback you have not tested is just a note in a config file. Trigger the failure on purpose and watch what happens before you need it.

{{< agent-scene name="fallback-drill" >}}

*Two separate incidents: the backup that never engaged, and the earlier one I tested on an empty plan.*

## Four questions for your own setup

Whether you write code every day or manage a team using AI tools, four questions will show where the easy wins are:

1. Which routine jobs still run on your heaviest, most expensive tier out of habit?
2. How many tokens do your helpers burn on boilerplate instructions before reading the first real file?
3. Is the model reviewing finished changes from a different company than the one that wrote them, reading the work cold?
4. Have you actually watched your quota fallback kick in, or are you only assuming it works?

Pick the right desk for the job, hand each helper a short brief, and let an editor from another company read the draft before it goes to print. Then test the backup line before you need it.
