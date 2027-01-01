+++
title = "When to plan before an agent writes a line (and when to skip it)"
date = "2026-12-28T20:10:00-05:00"
draft = false
author = "Dave Voyles"
description = "Asking an AI agent for a plan on every small fix slows you down, while skipping the plan on a big change lets wrong assumptions turn into bad code. Use the cost of undoing the work to decide when to build, when to sketch a short plan, and when to run an interview first."
topics = ["Tech", "AI and Agents"]
tags = ["AI agents", "Pattern", "How-to"]
stop = "brief"
post_kind = "story"
cover_object = "blueprint"
stop_track = "scoping"
stop_order = 1
story_type = "pattern"
[cover]
image = "/images/posts/when-to-plan-before-an-agent-codes-drawn.svg"
social = "/images/posts/when-to-plan-before-an-agent-codes-drawn-social.png"
alt = "Blueprint on a pale blue background."
+++

If you hire someone to hang a picture frame, you don't ask for blueprints. You point at the wall, they put in a nail, and if it's crooked you pull it out and try again. If you hire someone to remodel your kitchen, you don't hand them a sledgehammer on morning one and hope they guess where the plumbing runs.

People working with AI coding agents get those two jobs backwards all the time. Half the time they ask for a formal plan on a ten-line fix, turning a quick errand into a slow approval loop. The other half, they drop a fuzzy request into chat and watch the agent sprint off on assumptions nobody checked.

In [Give Your Agent a Map](/posts/give-your-agent-a-map/), I wrote about the instruction file that orients an agent to a folder. A map tells your agent how the building works, not how much planning a single job deserves.

**Match the planning to the cost of undoing the work, not the size of the prompt.**

## The undo threshold: when to skip planning

The fastest way to ruin an agent workflow is to make the agent ask permission for work you could undo in a click.

My cut line is simple. If a change can be undone by reverting one **pull request** (a proposed bundle of changes waiting to join the main codebase) or by pulling a file back out of the Trash, it gets no plan and no approval step. The agent builds it, runs the checks, and reports back.

Asking for approval on one-revert work slows everything down, and it trains you to skim and wave things through out of boredom. There's a second shortcut too: a fix you name yourself is already the go for that fix only. The agent doesn't need to pause and ask if you really meant the change you just asked for.

{{< agent-scene name="undo-threshold" >}}

| Job size | Undo cost | What the agent does first | Starts building |
| :--- | :--- | :--- | :--- |
| Small | One reverted pull request or a Trash restore | Reads what it needs, skips the plan | Right away |
| Medium | More than one revert | Read-only look, then a 6-part short plan | After you say go |
| Big or fuzzy | Three or more deliverables, or a new subsystem | Parallel read-only scans and a short interview | After the plan is written and reviewed |

That table is the whole rulebook for briefing an agent on one job. Everything else is how you run the middle and bottom rows without wasting an afternoon.

## Medium work: the six-part short plan

Once a job takes more than one revert to unwind, the agent slows down. Before writing code, opening a branch, or committing, it does read-only exploration over the relevant files. Read-only matters: an agent that starts editing "just to test an idea" has already skipped the plan.

From that pass comes a six-part short plan, and nothing longer.

| Part | What goes in it | Why it helps |
| :--- | :--- | :--- |
| Goal | One sentence on what changes | Confirms you mean the same thing |
| Steps | Up to 7 checkable items | More than seven means it's not medium |
| Files touched | Exact files to create or edit | Catches surprise edits early |
| Risks | 1 to 3 things that could break | Surfaces rough edges while cheap |
| Done | What finished looks like | Stops vague "looks good" handoffs |
| Effort | Time estimate plus the kind of cost (review, coordination, or cleanup) | Flags favors that grew into projects |

You can read those six parts in a minute. If the files touched look wrong or the risks miss something obvious, you fix it while zero code exists. Once you say go, the agent builds against the plan you just approved.

## Big or ambiguous work: interview before you plan

The worst plans are written while big questions stay open. When a change spans three or more deliverables or a new subsystem, planning on turn one just dresses guesses in tidy bullets.

Instead, the agent runs a short interview first. It kicks off two or three parallel read-only scans of the repo so it isn't asking what it could look up itself, then asks up to three independent questions per round with a recommended answer first.

If about five rounds pass and the answers aren't converging, stop. More talking won't settle it. Build a **throwaway spike**, a quick test build you delete once it answers the question.

{{< agent-scene name="interview-rounds" >}}

| Signal during the interview | What it means | Next move |
| :--- | :--- | :--- |
| A premise can be checked in the repo | Guessing will bend the plan | Run a read-only check first |
| Each round still settles decisions | The interview is earning its keep | Keep going until the choices lock |
| Round five passes with murky answers | Talking won't resolve the unknown | Stop and build a throwaway spike |

## Two premises I should have checked first

This sounds neat in a table, so here is what happens when you skip the cheap checks, and what happens when you run them.

In August, two false assumptions survived a planning interview. The first was that my notes folder had no version history. It did, and one quick look would have shown it, but a recovery plan had already been drafted around the mistake. The second was that one piece of work had to wait for another plan to settle a shared file format. An earlier plan had already settled it. Each check takes seconds. Skipping them meant reworking the plan.

The other end of the scale happened on December 24, during the redesign of this very site. Because it touched structure, layout, and dozens of moving pieces, we didn't jump straight to build cards. We ran an eight-round grilling interview that locked thirty decisions up front. It ran past five rounds because each round was still settling decisions. After the interview, we ran a multi-lens review and a **premortem**, an exercise where you imagine the launch already failed and list the most likely reasons why. Only after that did we break the work into cards.

## What this doesn't fix

A planning gate won't rescue a vague goal. If you can't say what "done" looks like in one sentence, the agent will either interview you in circles or write a confident plan for the wrong job.

It also doesn't replace checking the finished work. Even a locked decision can be built badly, and a six-part short plan is only as good as the read-only pass behind it. If an agent guesses which files it will touch instead of looking, you get a tidy table built on fiction.

## Three questions before you hit go

Next time you hand a single task to an agent, run through these three checks before it starts typing:

1. Can one revert or the Trash undo this? If yes, skip the plan and let it build.
2. If undoing it hurts, did the agent explore read-only first, with no edits or branches yet?
3. If the work spans three or more pieces, did you check the shaky premises before locking the plan?

Let the undo button decide how much planning a job earns. Skip the ceremony on the picture frame, sketch the measurements before you move a wall, and check behind the drywall before you tear out the kitchen.
