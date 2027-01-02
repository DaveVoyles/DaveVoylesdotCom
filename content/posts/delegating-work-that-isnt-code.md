+++
date = "2027-01-01T20:30:00-05:00"
draft = false
title = "Delegating research and short videos to AI agents, and two parallel-work traps"
author = "Dave Voyles"
description = "Most advice on AI agents assumes every task looks like a code change. Research notes and short video clips need shorter approval gates, one clear record per topic, and a few hard rules about when not to run jobs side by side."
categories = ["Programming", "AI"]
tags = ["AI agents", "automation", "agent tooling", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "delegate"
post_kind = "story"
stop_track = "splitting-work"
stop_order = 3
story_type = "pattern"
cover_object = "clapboard"
[cover]
image = "/images/posts/delegating-work-that-isnt-code-cover.jpg"
social = "/images/posts/delegating-work-that-isnt-code-cover-social.jpg"
alt = "Studio still life of a blank matte-charcoal cinema clapperboard resting slightly open between two brushed-aluminum status lamps, one glowing soft orchid and one dimmed, beside two stacked cream panels with orchid linen edges."
+++

A colleague asked me why delegating a thirty-second video clip to AI assistants felt heavier than handing off a software fix. Watching the workflow from outside, the answer stood out right away: I had dragged a feature-film binder onto a desk that only needed a notepad and a clapboard.

In Stop 5 ([Delegate Your Work](/posts/delegate-your-work/)), most advice assumes every handoff is a code change backed by compilers, tests, and pull requests. Research notes and short videos lack that built-in safety net, so teams pile on extra approvals, split simple jobs across too many desks, and then run jobs side by side to claw back time. This post walks through three fixes from my own setup: a five-part research record that stops duplicate work, cutting short-video approvals from five sign-offs down to two, and two shared-resource traps (`git stash` and shared render slots) that punish parallel runs.

**Size the approval gate to the piece, keep one record per topic, and never let parallel desks share a scratch shelf or a waiting clock.**

## A five-part note that ends duplicate research

Research is where teams first lose track of what they already checked. One week an assistant flags a paper, the next week another reads a summary of the same idea, and soon a shared folder holds three half-finished notes that disagree about whether anyone tested it.

On October 31, 2026, I switched to one five-part structure so any reader can scan the whole lifecycle on a single page without digging back through chat history. Before creating a new file, assistants check a canonical topic key across both active and archived notes so duplicates never sneak back in.

| Note section | What goes in it | Rule |
|---|---|---|
| Source | Link, author, capture date | Immutable; never rewritten |
| Why it matters | Real problem it touches | Tied to active work |
| What to investigate | Specific claims or steps | Answerable, not vague |
| Dated investigation | Test or reading notes | Tailored to tool vs. technique/paper |
| Verdict | One dated closing line | Drives the status field |

Each note carries one **status** field that moves in order from flagged to investigating, then settles on watch, implemented, or not-a-fit. That field is the single record of progress. We never copy it into tags, because two places tracking status eventually drift apart and argue with each other.

On November 30, 2026, we removed another snag. Earlier, one desk flagged promising links while a second desk picked them up to investigate. Every handoff leaked a bit of context and added wait time. Merging the flagger and investigator into one seat cut that friction right away, while one saved commit stayed the clear signal that the note was actually finished.

## Right-sizing approvals for a thirty-second clip

Video taught the same lesson in reverse. Our earlier checklist demanded five full sign-offs from start to finish, even when the whole piece was a thirty-second clip meant to explain one small idea. By round three of reviews, a quick explainer felt more like a commercial shoot than a status update.

On December 21, 2026, we rebuilt that flow into five modular steps that scale with the job. Short clips now ask for a human yes only twice: first on the brief and script together (which clears the render), and second on the final human cut. Flagship pieces running longer than roughly two minutes keep the extra mock-up and render gates, where getting a story wrong costs real studio hours.

{{< agent-scene name="two-approval-short-film" >}}

We also stopped stalling on thin prompts. Earlier, if a short request arrived missing a detail, assistants froze and sent back a quiz before drafting anything useful. Now they write a working brief right away and list their assumptions out loud right beside it. Editing three stated assumptions takes seconds; answering a blank questionnaire eats half an afternoon.

| Piece length | Human approvals | Middle steps |
|---|---|---|
| Short clip (~30 seconds) | 2 (brief + script, then final cut) | Modular steps run without extra pauses |
| Flagship (> ~2 minutes) | Extra mock-up and render gates | Same 5 modular steps, more checkpoints |

Nothing important got skipped. A person still clears the script before rendering begins, and a person still approves the final cut before anything leaves the desk. We trimmed repeat check-ins, not human judgment.

## Two traps that punished parallel work

Once non-code work looks tidy, running two desks at once sounds like free speed. Both failures below follow one rule: separate every shared scratch shelf and every shared waiting clock before opening a second desk. Two real incidents in late December 2026 showed me exactly where to draw that line.

{{< agent-scene name="parallel-traps-stash-and-slots" >}}

First, on December 31, 2026, two builders worked in separate folders of the same project, a setup that normally keeps edits neatly apart. Both leaned on the temporary scratch shelf called `git stash` to park half-finished work for a moment. That shelf turned out to be shared across the whole repository, not tied to each folder. One builder briefly pulled in the other's unfinished screen-recording edit before catching the stray work and stripping it out. The rule since that afternoon is blunt: never use `git stash` while parallel desks are active. Put unfinished work on its own branch instead, or leave it untouched until the other desk clears.

Second, on December 28, 2026, a test gave each video render 120 seconds total, including the time spent waiting in line for one of the machine's two **render slots** to open up. When other work kept both slots busy, a perfectly healthy render ran out the clock and raised a false alarm calling it a "stall."

We fixed it by separating waiting from working. Waiting for an open slot now has its own ten-minute budget, and whenever a wait stretches past one second, the log names which job is holding the slot. Actual rendering keeps the strict 120-second timer. To prove the fix worked, we intentionally held both slots for 130 seconds; the test waited 128.8 seconds, took the first free slot, and passed.

## What is still unproven

Two gaps remain open as of this writing. No finished short film has shipped end to end under the new two-approval flow yet, so the lighter checklist still needs its first real broadcast test. And in the December 28 failure, we inferred which job held both slots rather than proving it directly from the logs, which is exactly why longer waits now print the holder's name.

## Three checks before delegating non-code work

Before handing off research or a short clip to your assistants, walk through three quick checks:

1. Are you still pushing a thirty-second piece through a feature-length approval binder?
2. Does every topic have one living record, one status field, and one owner from capture through verdict?
3. When two jobs run side by side, could either one touch a shared scratch shelf or burn its work timer waiting in line?

Match the gate to the piece, keep one owner on the loop, and separate every shared drawer and clock before opening a second desk.
