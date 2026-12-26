+++
date = "2026-10-19T10:00:00-04:00"
draft = false
title = 'Tests that never ran now run'
author = 'Dave Voyles'
description = 'A test failed on the main branch for about six hours while every check stayed green, because the test file that held it had never been wired into the suite the checks start. What a green board actually proves, why a mixed file cost the cheap tests, and how to find the tests your suite never runs.'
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

A test in one of my projects failed on `main`, the shared branch every change
feeds into, and stayed red for about six hours until someone ran it by hand.
The CI board stayed green the whole time, because the file that held the test
had never been wired into the suite the checks start.

Green means the checks you scheduled passed. It does not mean every test you
wrote ran. That gap is the whole post.

## The file that was never on the list

When someone opens a pull request, GitHub starts the checks the workflow tells
it to run. The board turns green when every job the setup was told to start
has passed. Most of us read that as "safe to ship." A test file that is not on
the list gets no vote, and nothing on the board says so.

The project is Studio, the toolkit I use to make short product films and page
kits. On 2026-10-14 several of its test suites had never been connected to the
checks at all. One file was a mixed bag: a few heavy tests that launch a real
Chromium browser through Playwright and encode video with ffmpeg, and a few
light ones that only call a function and compare the output string. The heavy
ones are slow, so the whole file had been left off the list. That quietly took
the cheap ones with it.

That is a defensible trade until the day one of the cheap tests starts failing
and the checks have no opinion about it.

![A green CI board labeled All green beside a sealed Unscheduled folder with a failing, unseen test ticket inside, marked Not on the list](/images/posts/tests-that-never-ran-scheduled-vs-not.png "The board showed every scheduled check passing. The failing case sat in a file that was not on the list. (CI is the automatic check that runs when you propose a change.)")

## What broke

The failing test is `film.mjs render --scene`, in
`skills/film/scripts/render.test.mjs`. It checks that a scene render names its
output file after the shape the film's settings pick. A change in how renders
name their files made the name follow that shape. The fixture, the small
stand-in film the tests run against, is `skills/film/fixtures/demo`, and its
`film.yaml` declares `aspects: ["9:16"]` only. (Those paths lived in Studio at
the time; they moved to the skills repo on November 1.) The test still expected
the old `16x9` name. The demo fixture was unchanged and the test was stale.

Run by hand, it fails for a simple reason: it expected one shape in the file
name and got the other. On `main`, the checks never started that file, so
everything looked fine.

That same afternoon the unconnected suites were wired in. The mixed file stayed
off, and a change a few hours later broke a test inside it while the light
stayed green.

| Piece | What I assumed | What was true |
|---|---|---|
| Green board | The important tests passed | The important tests on the list passed |
| Mixed test file | Too heavy to run, so skip the file | The light tests inside got skipped too |
| The file-name test | Quiet, so fine | Failing on `main` against the demo fixture |
| Unconnected suites | "We'll add them later" | Later came that afternoon, and the mixed file was still left out |

![Broken path: Mixed file, Omit whole, Stale aspect. Fix path: Pure alone, Read fixture, CI sees it](/images/posts/tests-that-never-ran-fix-spine.png "The fix pulled the light test out of the mixed file, pointed it at the real fixture, and put it on the list where the checks can see it. (A fixture is the small stand-in project the tests use.)")

## Put the cheap test on the list by itself

The fix stopped treating the file as all or nothing. The light test does not
need a browser, so it now runs alone in the film logic-only CI step. The heavy
tests stay out until there is a job built to host them. I did not loosen the
assertion to make it pass. The test now asks the fixture which shape to expect
through `renderAspect`, and a second assertion covers an explicit
`--aspect 16:9`.

The afternoon's wiring had its own details. Each newly connected suite runs
only when files in its own area change, so an untouched corner of the project
does not pay for tests it cannot have broken. Among the wired suites were the
starter-project paths and the voice tests, with the video tool they need
installed on the runner that runs them.

None of that touched the mixed file. As far as the checks were concerned, that
file read "we meant to look someday" until the test went on the list, and then
it read "we looked."

| Way this goes wrong | What it looks like | What to do |
|---|---|---|
| Never put on the list | Green while a known test is red on `main` | Compare the files that exist with the files the checks start |
| Mixed file left out whole | One heavy test costs you the cheap ones | Split it and schedule the light tests alone |
| Stale expectation | The test assumes something the project no longer does | Make it ask the fixture, not memory |
| A filter that never matches | The step exists but never runs on real changes | Prove it with one deliberate change |

## How to find the next one

You can do this in any project that trusts its green board. List the test
files, then compare that list with everything the checks actually start.
Whatever is missing is not covered, no matter what color the board is. Look
especially for mixed files, because the light tests inside one are usually a
short step from running on their own.

When you decide to skip something for now, write down what you skipped, in the
setup itself, next to the step that skips it. A note there outlasts anyone's
memory of the plan by a week. And when you add a test to the list, run it once
and confirm it fails for the reason you think it does before you fix it.
Otherwise you have only scheduled a green that still means nothing.

## What green is willing to miss

Not every test belongs on the cheapest runner. Leaving something out is a
decision, and ours was to leave the mixed file off, which also left out a light
test nobody was watching when it broke.

If green is going to mean "this branch is safe to ship," the list has to
include the tests that would have stopped you, or you have to say out loud
which failures you are willing not to see. A fair question for any team is:
what is on the list, and who checks the files that are not?
