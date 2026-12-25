+++
date = "2026-10-19T10:00:00-04:00"
draft = false
title = 'Tests that never ran now run'
author = 'Dave Voyles'
description = 'A test failed on my main branch for about six hours while every check stayed green, because the file holding it had never been on the list of things the checks run.'
categories = ['Programming', 'AI']
tags = ['Build-log', 'CI', 'testing', 'film', 'ops', 'AI agents']
topics = ['Tech', 'AI and Agents']
stop = "check"
post_kind = "story"
cover_object = "clipboard"
[cover]
image = '/images/posts/tests-that-never-ran-drawn.svg'
social = '/images/posts/tests-that-never-ran-drawn-social.png'
alt = 'Clipboard on a pale pink background.'
caption = 'Green means the checks you scheduled passed. It does not mean every test you wrote ran.'
+++

A test in one of my projects failed on the main branch, the shared copy of the code that everyone's work feeds into, and it stayed failed for about six hours, until someone ran it by hand. The automatic checks stayed green the whole time, because the file that held that test had been off their list for a long time.

Picture a building inspector who walks the halls with a clipboard, ticks every room on it, and signs off that the building is safe. Now picture a flooded basement that was never written on the clipboard. The sign-off was honest. Nobody had asked the inspector to go downstairs.

**Green only tells you about the checks somebody put on the list.**

<!-- figure: primary (D1), scheduled green path vs unscheduled failing case trapped off the board; comparison fork; Field Notes lane -->

{{< once title="The board can be quiet while a case fails off it." >}}
Listed checks pass. The unscheduled ticket never joins them.

- **CI board** {verified}\
  **All green** {verified}
    - lint: pass
    - types: pass
    - unit: pass
    - build: pass
- **Unscheduled** {blocked}\
  **Red inside** {blocked}
    - {blocked}\
      **test**\
      failing, unseen
    - sealed

**Not on the list**

> The board showed every scheduled check passing. The failing case sat in a file that was not on the list. (CI is the automatic check that runs when you propose a change.)
{{< /once >}}

## The file nobody had put on the clipboard

Whenever someone proposes a change to my code, a set of automatic checks starts up. Engineers call this **continuous integration**, or CI for short. The board shows green when every check the setup was told to start has passed. Most of us read that as "safe to ship." A test that isn't on that list doesn't get a vote.

The project in question is the toolkit I use to make short product films and page kits. Several of its groups of tests had never been connected to the checks at all. One of them was a mixed bag: a few heavy tests that open a real web browser and encode video, and a few light ones that only check what the tool prints and compare it with the name it expects. The heavy ones are expensive to run, so the whole file was left out. That quietly took the cheap ones with it.

That's a sensible trade right up until the day one of the cheap ones starts failing and the checks have no opinion about it.

## What actually broke

The failing test checks how a scene render names its output file. A change in how renders name those files meant the name now follows the frame shape the film's settings pick. The sample project the tests use, a small stand-in for a real film, produces a tall, portrait-shaped frame. The test still expected the older, wide landscape shape. The sample project hadn't changed in a long time. The test was the stale part.

When someone ran it by hand, it failed for a plain reason: it expected one shape in the file name and got the other. On the main branch, the checks never started that file, so everything looked fine.

That same afternoon, the groups of tests that had never been on the list were connected. The mixed file stayed off, and a change a few hours later broke a test inside it while the light stayed green.

| Piece | What I assumed | What was true |
|---|---|---|
| Green light | The important tests passed | The important tests on the list passed |
| Mixed test file | Too heavy to run, so skip the file | The light tests inside got skipped too |
| The file-name test | Quiet, so fine | Failing on the main branch against the sample project |
| Unconnected groups of tests | "We'll add them later" | Later came that afternoon, and the mixed file was still left out |

<!-- figure: cadence (D2), break shape: mixed file → whole file omitted → stale aspect red unseen; fix spine: pure case alone on schedule → expectation reads fixture → CI sees red then green; Field Notes lane -->

{{< once title="The omit hid a stale aspect. A pure case made CI see it." >}}
Skip the mixed file. Schedule the case that can read its fixture.

- **Broken path**
    1. Mixed file
    2. Omit whole
    3. Stale aspect
- **Fix path**
    1. Pure alone
    2. Read fixture
    3. CI sees it

> The fix pulled the light test out of the mixed file, pointed it at the real sample project, and put it on the list where the checks can see it. (A fixture is the small stand-in project the tests use.)
{{< /once >}}

## Put the cheap test on the list by itself

The fix was to stop treating the file as all or nothing. The light test doesn't need a browser, so it now runs alone as part of the cheap checks. The heavy tests stay out until there's a job built to host them. I didn't loosen anything to make it pass. The test now asks the sample project which frame shape to expect, and a second check covers the case where someone asks for landscape on purpose.

The afternoon's wiring had its own details. Each newly connected group of tests runs only when files in its own area change, so an untouched corner of the project doesn't pay for tests it can't have broken. Among them were checks on the "make me a new starter project" paths, and if those never run, a broken starter can ship looking fine. Renders also stopped depending on one personal copy of the code on one machine, and a couple of voice-related guard tests joined the checks, with the video tool they need installed on the machine that runs them.

None of that touched the mixed file. As far as the checks were concerned, that file read "we meant to look someday" until the test went on the list, and then it read "we looked."

| Way this goes wrong | What it looks like | What to do |
|---|---|---|
| Never put on the list | Green while a known test is red on the main branch | Compare the files that exist with the files the checks start |
| Mixed file left out whole | One heavy test costs you the cheap ones | Split it and schedule the light tests alone |
| Stale expectation | The test assumes something the project no longer does | Make it ask the project, not memory |
| A filter that never matches | The step exists but never runs on real changes | Prove it with one deliberate change |

## How to find the next basement

{{< once title="The clipboard" >}}
Ticked rooms were written down.

- **On the list**
    - *✓ Tick:* {verified} Room
    - *✓ Tick:* {verified} Room
    - *✓ Tick:* {verified} Room
    - Written down.
- **Off the list**
    - Mixed file
    - Unlisted
{{< /once >}}

*Rooms on the clipboard get a tick. The mixed file was never written down.*

You can do this in any project that trusts its green light. List the test files, then compare that list with everything the checks actually start. Whatever is missing isn't covered, no matter what color the light is. Look especially for mixed files, because the light tests inside one are usually a short step from running on their own.

When you decide to skip something for now, write down what you skipped, in the file that tells the checks what to run. A note there outlasts anyone's memory of the plan by a week. And when you add a test to the list, run it once and confirm it fails for the reason you think it does before you fix it. Otherwise you've only scheduled a green that still means nothing.

## What green is willing to miss

Not every test belongs in the quick, cheap run. Leaving something out is a decision, and ours was to leave the mixed file off, which also left out a light test nobody was watching when it broke.

If green is going to mean "this branch is safe to ship," the list has to include the tests that would have stopped you, or you have to say out loud which failures you're willing not to see. A fair question for any team is: what's on the clipboard, and who checks the rooms that aren't?
