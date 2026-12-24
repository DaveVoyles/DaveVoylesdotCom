+++
date = "2026-12-03T08:00:00-05:00"
draft = false
title = 'All my checks passed, and the build still broke'
author = 'Dave Voyles'
description = 'Our pull request checks ran only the tests a change seemed to touch, and a stale list of which test cares about which file let a real break through. Nobody saw it until the main branch went red and every push to that project stopped.'
categories = ['Programming', 'AI']
tags = ['Pattern', 'CI', 'testing', 'automation', 'AI agents']
topics = ['Tech', 'AI and Agents']
stop = "check"
post_kind = "story"
cover_object = "bookmark"
[cover]
image = "/images/posts/ci-that-only-checked-what-you-touched-cover.png"
social = '/images/posts/ci-that-only-checked-what-you-touched-cover-social.png'
mobile = '/images/posts/ci-that-only-checked-what-you-touched-cover-portrait.png'
alt = 'A changed file goes into a test map. One entry is missing a file, so its dashed arrow never reaches the step it should select. The pull request check runs only the selected steps and ends Green, with that step skipped. The full run on the default branch runs every step, and that same step fails, ending Red.'
caption = 'The pull request check was honest about what it ran. It just did not know about everything the change could break.'
+++

A change of mine merged with every check green. Then the next full run on our main branch went red, and the tool that accepts new changes refuses any new work while that branch is failing, so none of the AI agents on that project could send anything in until someone fixed it.

Here's how that happens. Imagine a proofreader who, to save time, only rereads the pages you marked as changed. It's a sensible shortcut. Now imagine your edit on page 12 quietly breaks a reference on page 40. Nobody marked page 40, so the proofreader signs off a clean copy, and the first reader to reach page 40 finds out.

I set our checks up to work like that proofreader on purpose, because on a busy project with a lot of AI helpers making changes, waiting on every test in every corner adds up fast. The catch is that "the tests this change touches" is a guess, and the guess lives in a list that can go stale. When it does, the check stays green for a broken change, because the one test that would have caught it never ran.

**We fixed it by repairing the list and making the failing test name itself. When the fast check and the full run on the main branch disagree, the full run is the one I believe.**

{{< motion-figure gif="/images/posts/ci-that-only-checked-what-you-touched-fig1-stale-map-skipped-the-step.gif" still="/images/posts/ci-that-only-checked-what-you-touched-fig1-stale-map-skipped-the-step-final.png" width="1280" height="2780" alt="A changed file is looked up in the test map. Two steps that list it are selected and run; the step whose entry does not list it is not selected and skipped. After the merge, the full run on the default branch runs every step, the skipped step goes red, and new work to this project pauses." >}}

*A changed file is looked up in the list. The tests that list it run, and the one that doesn't is skipped. After the merge, the full run runs everything, and the skipped test fails.*

## Two terms, then the story

The automatic checks that run whenever someone proposes a change are called **CI**, short for continuous integration. Pass them all and you're green. Fail any and you're red. Ours doesn't run every test on every change. It keeps a list, which I'll call the **step map**, that says which files each group of tests depends on, and it only runs the groups that list a file you changed. The pictures below say "default branch"; that's the project's main line, where finished work ends up.

You get speed, and in return you trust a list to know what depends on what.

## What happened, in order

![Six steps. Two new files are added. The list still names only the old files. The fast check skips the step that loads the new files and shows green. The change is merged. The full run on the main line fails that skipped step. New changes pause while that branch is failing.](/images/posts/ci-that-only-checked-what-you-touched-timeline.svg)

*The fast check showed green because the list was stale. The full run is the one that failed.*

A reviewed change added two new library files and wired them into the code that one of our test steps exercises. The new code worked. But the step's entry in the map still listed only its old files, so the map didn't know the step now cared about the new ones.

The automatic checks on the proposed change looked at the changed files and picked the steps that listed them. The step that now depended on those files wasn't picked, so it didn't run. Everything that did run passed. The change was reviewed and merged.

The main line doesn't use the shortcut. Every merged change gets the full set of steps, whatever the map says. That run executed the skipped step, and it failed.

That is where it stopped being small. The tool that accepts new changes refuses any new work while that branch is failing. The rule exists because piling changes on a broken base makes the break harder to find, but it also means one hidden gap in a list can stop every agent on that project.

| | Pull request check | Full run on the default branch |
|---|---|---|
| Which steps run | Only the ones the map links to the changed files | Every step |
| Saw the broken step? | No | Yes |
| Result | Green | Red, and new work to that project paused |

## Why a random failure was the wrong guess

When a test passes on the pull request and fails right after merge, the tempting explanation is that it's flaky, meaning it sometimes fails for no real reason. That guess was on the table.

It points you toward a retry, and here a retry would have made things worse. The pull request check would keep skipping the step and the full run would keep failing it, with every change that touched those files. What settled it was asking why the step hadn't run on the pull request at all. The change had added files the step loads whenever it runs, and the map hadn't been updated to match. Nothing random about it. The list was out of date.

## What we changed

We regenerated that step's entry with the same tool that builds the map from the code, instead of editing it by hand. That's the real repair, and the pull request check now picks that step when those files change.

{{< motion-figure gif="/images/posts/ci-that-only-checked-what-you-touched-fig2-map-entry-before-after.gif" still="/images/posts/ci-that-only-checked-what-you-touched-fig2-map-entry-before-after-final.png" width="1280" height="2000" alt="The map entry for one step, before and after. Before, the entry lists only its old files, so the changed file is not matched and the step is skipped. After, the entry also lists the two new files the step loads, and the same change now selects the step." >}}

*The map entry for one step, before and after. Before, it lists only the old files, so the change doesn't select the step. After, it also lists the two new files, and the same change does.*

We also changed how the check that tests the setup itself reports a failure. Before, the summary said a step had failed and made you dig for the case inside it. Now the failing case prints its own name as a visible annotation, so the next red run tells you where to look.

## The other problems in the same red run

A red run is a bad time to assume there's one cause. This one had three, and only one was the map.

A check that watches for leftover background processes took a single snapshot, caught a process still shutting down, and called it a leak. The check now looks a few times over a short window and reports only what's there every time. And a set of tests that measure how long things take ran late on a machine busy with a lot of agent sessions. We didn't loosen the limits. Those tests now run on their own, and the change says plainly that the load itself isn't fixed, so they may still wobble.

| Problem | First guess | Cause, and what changed |
|---|---|---|
| The setup's own check failed after merge | Fails for no real reason | A stale map entry. The entry was regenerated, and the failing case names itself. |
| The check for leftover processes failed | Real leak | A process caught while shutting down. Look a few times, and report only what stays. |
| Timing tests failed | Slow code | A very busy machine. Run them on their own. The limits are unchanged. |

## What I'd ask your team

I still like running only what a change touches. It saves a lot of waiting, and most of the time the list is right. What I don't do anymore is read a green check as proof that nothing else broke. It only proves the steps it chose passed, and whether it chose well depends on a list. So here's what I'd ask:

1. Who or what keeps the list of "what depends on what" current, and is it generated or edited by hand?
2. Is there a full run somewhere that can't be skipped, and do we believe it over a green fast check?
3. When something fails, does the message name the broken case, or does it invite a shrug that it fails for no real reason?
4. When one run goes red for several reasons, does each get its own cause, fix and note about what's still open?

The proofreader's shortcut is fine. It just needs somebody to keep the list of marked pages honest, and one final read of the whole book.
