+++
date = "2026-12-03T08:00:00-05:00"
draft = false
title = 'All my checks passed, and the build still broke'
author = 'Dave Voyles'
description = 'Our pull request checks ran only the test steps a stale step map matched to the changed files, so a real break passed review and merge, and the full run on main went red. The push tool stopped taking work for that project until the map entry was regenerated and the failing self-test named its own case.'
categories = ['Programming', 'AI']
tags = ['Pattern', 'CI', 'testing', 'automation', 'AI agents']
topics = ['Tech', 'AI and Agents']
stop = "check"
post_kind = "story"
cover_object = "bookmark"
[cover]
image = "/images/posts/ci-that-only-checked-what-you-touched-drawn.svg"
social = '/images/posts/ci-that-only-checked-what-you-touched-drawn-social.png'
alt = 'Bookmark on a pale pink background.'
caption = 'The pull request check reported exactly what it ran. It just did not know about everything the change could break.'
+++

A change of mine merged with every check green, and the full run on main went red. The push tool that accepts new changes stopped taking work for that project while the branch was red, so none of the agents working in it could land anything until someone fixed the break.

Here is how that happens. A proofreader who only rereads the pages you marked as changed is a sensible shortcut, until your edit on page 12 breaks a reference on page 40, nobody marked page 40, and the proofreader signs off a clean copy. I set the checks up to work like that on purpose: on a busy project with a lot of automated contributors, waiting on every test in every corner adds up fast. The catch is that "the tests this change touches" is a guess, and the guess lives in a list that can go stale. When it does, the check stays green for a broken change, because the one test that would have caught it never ran.

**We fixed it by repairing the list and making the failing self-test name its own case. When the fast check and the full run disagree, the full run is the one I believe.**

![Why the PR was green while main went red: PR #1650 added two library files to test-feed-front without updating its step-map row, so PR --changed skipped both test-feed-front and run-step-selftest-d, while the full run on main caught the stale row and paused pushes; fixed with step-map-gen and the Dec 16 nightly and ci-full split](/images/posts/ci-that-only-checked-what-you-touched-split.png)

*A changed file is looked up in the step map. Because the `test-feed-front` row was stale and `run-step-selftest-d` is not selected on library-only PRs, the PR passed green; the full run on `main` caught the stale row and paused pushes. Regenerating the row with `step-map-gen` fixed selection, and on December 16 the full suite moved to nightly and `ci-full`.*

## Two terms, then the story

The automatic checks that run whenever someone proposes a change are called **CI**, short for continuous integration. Pass them all and you're green. Fail any and you're red. Ours doesn't run every test on every change. It keeps a list, which I'll call the **step map**, that says which files each group of tests depends on, and it only runs the groups that list a file you changed. The diagram says "default branch"; that's the project's main line, where finished work ends up.

You get speed, and in return you trust a list to know what depends on what.

## What happened, in order

First, a reviewed change (`#1650`) wired two library files into the code that the `test-feed-front` step exercises. Both files had existed since 2026-10-17 (`4ac1c026`); the change only made them new to that step's import chain. The new code worked. But the step's row in the map still listed only its old files, so the map didn't know the step now loaded the two files.

Second, CI on the pull request checked the changed files against the map and picked the rows that listed them. `test-feed-front`'s row didn't list the two files, so it wasn't picked, and `run-step-selftest-d` isn't selected for a library change at all. Everything that did run passed. The pull request was green, reviewed and merged.

Third, the default branch didn't use the shortcut. Every landed change got the full set of steps, whatever the map said. That run also started `run-step-selftest-d`, a step that checks the map itself. It found the stale `test-feed-front` row and failed.

Fourth, and this is where it stopped being small, the push tool paused. The rule exists because piling changes on a broken base makes the break harder to find, but it also means one hidden gap in a list can stop every agent on that project.

| | Pull request check | Full run on the default branch |
|---|---|---|
| Which steps run | Only the ones the map links to the changed files | Every step |
| Saw the broken step? | No | Yes |
| Result | Green | Red, and pushes to that project paused |

## Why "flaky" was the wrong first guess

When a test passes on the pull request and fails right after merge, the tempting explanation is that it's flaky, meaning it sometimes fails for no real reason. That guess was on the table.

It points you toward a retry, and here a retry would have made things worse. The pull request check would keep skipping the step and the full run would keep failing it, with every change that touched those files. What settled it was asking why the step hadn't run on the pull request at all. The change had added files the step loads whenever it runs, and the map hadn't been updated to match. Nothing random about it. The list was out of date.

## What we changed

We regenerated `test-feed-front`'s row with the generator that builds the map from the code (`step-map-gen`), instead of editing it by hand. That fixes the stale row. The failing step was `run-step-selftest-d`, which checks the map: it was not selected on the pull request for a library change, so only the full main run saw the stale row. Repairing the row makes `test-feed-front` select correctly again; it does not make pull requests select `selftest-d`.

We also changed how a failing self-test reports itself. Before, the summary said a step had failed and made you dig for the case inside it. Now the failing case prints its own name as a visible annotation, so the next red run tells you where to look.

## Where the full run lives now

On December 16 the full run moved off the merge path. A push to main now runs only the steps its diff selects, and skips the run entirely when the same tree already passed on its pull request. `--changed` also trims widely shared files to a 180-second budget (`ci-modes.md`). The full suite runs once a night, at 4:17 AM ET, dispatched by a scheduled job, and on a pull request carrying the `ci-full` label. A manual dispatch also runs the full suite. A red nightly opens one `ci-red` issue on the repo.

The step map is still what a pull request trusts, so the repair above still matters; what changed is which run catches a stale entry. The push tool still stops at a red main: it reports the red on every push, and from the third unproven push it refuses unless the commit subject names the red run's sha.

## Two more red runs

A red run is a bad time to assume there's one cause. This one had two, and only one was the map.

The first red run (`94d7a34`) had two causes: the stale `test-feed-front` row that `run-step-selftest-d` caught, and a leftover background process. The process check took a single snapshot, caught a process still shutting down, and called it a leak. The check now looks a few times over a short window and reports only what's there every time.

The next red run (`897341b`) was timing. A set of tests that measure how long things take ran late on a machine busy with a lot of agent sessions. We didn't loosen the limits. Those tests now run on their own, and the change says outright that the load itself is not fixed, so they may still wobble.

| Problem | First guess | Cause, and what changed |
|---|---|---|
| The setup's own check failed after merge | Flaky test | A stale map entry. The entry was regenerated, and the failing case names itself. |
| The check for leftover processes failed | Real leak | A process caught while shutting down. Look a few times, and report only what stays. |
| Timing tests failed | Slow code | A very busy machine. Run them on their own. The limits are unchanged. |

## What I'd ask your team

I still like running only what a change touches. It saves a lot of waiting, and most of the time the list is right. What I don't do anymore is read a green check as proof that nothing else broke. It only proves the steps it chose passed, and whether it chose well depends on a list. So here's what I'd ask:

1. Who or what keeps the list of "what depends on what" current, and is it generated or edited by hand?
2. Is there a full run somewhere that can't be skipped, and do we believe it over a green fast check?
3. When something fails, does the message name the broken case, or does it invite a "probably flaky" shrug?
4. When one run goes red for several reasons, does each get its own cause, fix and note about what's still open?

The proofreader's shortcut is fine. It just needs somebody to keep the list of marked pages current, and one final read of the whole book.
