+++
date = '2026-12-21T17:05:00-05:00'
draft = false
title = 'The timeout that left a sleep behind: how a timed-out test left 1,800 sleeping programs running on my server'
author = 'Dave Voyles'
description = "A per-test timeout fixed a CI job on my home server that kept hanging for up to six hours. A week later the same timeout left one sleeping process behind for every test, about 1,800 per run, and two runs started six minutes apart used up the machine's process limit. Here's what happened and what I'd check on any self-hosted runner."
categories = ['Programming']
tags = ['Build-log', 'CI', 'testing', 'homelab', 'macOS', 'ops']
topics = ['Tech']
# Glossary exemption: teaching post with five or more new terms ("Words I use" sits after the story starts).
[cover]
image = '/images/posts/one-sleep-per-test-cover.png'
social = '/images/posts/one-sleep-per-test-cover-social.png'
alt = 'A busy, cheerful little computer juggling chores while a crowd of tiny dozing figures piles up on its desk'
caption = 'Every test went home. Its timer stayed behind and took a nap.'
+++

A timeout went into my CI so it would stop hanging for up to six hours, and it did stop hanging. A week later the same timeout used up a different limit, the number of processes my user could run at once.

At 3:32 on a Sunday afternoon in December, the Mac mini that runs my home services stopped being able to start new programs. Nothing crashed in a dramatic way. A config-copy job and a container health check couldn't start, and one of my CI jobs died with `parallel: Error: No more processes`. For about three minutes the machine couldn't start a single new process for my user, and then things went back to normal as if nothing had happened.

The cause was that timeout, which left a sleeping process behind after every test, about 1,800 per run, and two runs started six minutes apart used up the limit.

So my rule now is that **on a machine that also does other work, CI needs a time limit, a process limit and a cleanup it owns, and a guard you add for one of them can quietly spend another.**

![Timeline: late November the test job waits on Docker up to the 360-minute job limit; on November 29 three limits land (20-second Docker check, 600 seconds per test, 45-minute job cap); on December 6 the runner's process count climbs from 475 to about 2,270 after one run and hits the 2,666 limit at 3:32 PM](/images/posts/one-sleep-per-test-fig1-timeline.png)

*The hang, the three limits that fixed it, and the different limit that ran out a week later.*

## Words I use

- A **self-hosted runner** is a machine you own that GitHub Actions sends CI jobs to; mine is a Mac mini that also runs my home services.
- **Bats** is a test framework for shell scripts, where each test is a bash function and `--jobs` runs them in parallel.
- A **per-test timeout** limits how long one test may run; in bats it's `BATS_TEST_TIMEOUT`, in seconds, and a test that runs out is marked failed.
- The **watchdog** is how bats enforces that timeout: a background process that sleeps, then stops the test if it's still running.
- A **process limit** is the most processes one user may have at once, 2,666 on that Mac, and past it every new program fails to start.
- A **concurrency group** is a GitHub Actions setting that makes jobs sharing a name take turns.

## The hang in November

The first problem was a hang. Some tests in my shell suite talk to Docker, and they used a guard that asks Docker if it's alive with `docker info` and skips the test if it isn't. The guard assumes Docker answers, yes or no, but on one of my runners it sometimes did neither and never replied, so the guard waited, and the test waited, and the job waited.

GitHub's default limit for a job is 360 minutes, which is six hours, and that limit is what stopped it, on November 21 and again on November 28. Other runners finished the same suite in under five minutes.

The fix on November 29 added a time limit at three levels. The suite now asks Docker once, with a 20-second budget, and if Docker doesn't answer, any test that needs it fails fast. A test that hangs anyway fails on its own after 600 seconds, which is that per-test timeout, and the whole job gives up after 45 minutes instead of six hours. I want you to remember that 600, because it comes back.

## Fast, and then quietly green

That first fix had a small hole, [the kind I've written about before](/posts/prove-hook-before-floor/). When Docker didn't answer, the tests were skipped with a warning, and a warning doesn't turn a check red, so on another Mac main stayed green while those tests hadn't run at all. A second change the same day makes that case fail in CI, which the suite detects because GitHub Actions always sets `GITHUB_ACTIONS=true`, while a laptop with no Docker still skips. Why Docker stops answering is still an open question. This fixed how the failure shows up, not what causes it.

## December 6: the sleep that outlived its test

Now back to that 600. When you set `BATS_TEST_TIMEOUT`, bats starts a watchdog for each test before the test runs. This is the line in bats 1.14 that does it, inside a background subshell:

```bash
(eval exec {0..255}">&-"; sleep "$timeout") &
```

In plain words, that closes the inherited file handles, then sleeps for the timeout in the background. If the test is still running when the sleep ends, the watchdog stops it. If the test finishes first, as almost every test does, bats is supposed to stop the watchdog and the sleep with it.

On my Mac, the sleep survived. The test ended, the shell around the sleep went away, and the `sleep 600` kept going with nobody waiting on it. When a process's parent disappears, Unix-like systems hand it to a system process, which here is process 1, so every leftover sleep showed up with a parent of 1. A one-test file with a 30-second timeout was enough to reproduce it: after bats exits, a `sleep 30` is still there, and its parent is 1. I've only seen this on my own Macs.

![Two panels: while a test runs there is a test, a watchdog shell and the sleep inside it; after the test ends, the test and the shell are gone and the sleep is still there, its parent now 1](/images/posts/one-sleep-per-test-fig2-watchdog.png)

*The test and its watchdog both ended. The sleep inside the watchdog didn't.*

An open pull request on the bats project, from July, says the step that's meant to stop the watchdog was calling `kill` with an empty process id, with the error hidden. I haven't tested whether that explains what I hit, and it may not fit what I saw, so I'll stick to what the machine showed, which was one leftover sleep per test.

That "per test" is what made it big. A full run is about 1,809 tests, spread across four parallel jobs, and every test left a sleep that lived for up to ten minutes. One run lifted the runner's user from about 475 processes to about 2,270.

## Why one run became two

On its own, one run stayed under the limit. One run adds about 1,800 processes on top of my usual 475, so about 2,270, roughly 400 short of 2,666, and that jump showed up at 2:01, 2:38 and 3:11 that afternoon without reaching it. Each sleep lasts ten minutes and a run takes about five, so when a second run starts soon after the first, all of the first run's sleeps are still alive and the second only needs about 400 more.

My workflow already had a concurrency group, but it was keyed on the branch, the way GitHub's own examples write it. That stops two runs of one branch from piling up and does nothing about a run on main and a run on a pull request branch, because those are different groups. A run on main started at 3:24 and a pull request run at 3:30. The main run's test job finished less than a minute before the pull request run's began, so the two never ran side by side, but every one of the first run's sleeps was still alive. The user hit 2,666 processes at 3:32:30.

| Moment (December 6, ET) | What was running | About how many processes |
|---|---|---|
| Before a test run | home services, no tests | 475 |
| 2:01, 2:38, 3:11 | one test run | up to 2,270 |
| 3:30 | a pull request run starts; the main run's sleeps are all still alive | about 2,270, and rising |
| 3:32:30 | both runs' leftovers | 2,666, the limit |

## A queue, and a cleanup it owns

The fix has two parts, and the second does most of the work. First, the test job now uses one concurrency group shared by every branch, so only one copy of the suite runs on that Mac at a time. Mine looks roughly like this:

```yaml
jobs:
  bats:
    concurrency:
      group: shell-tests-on-this-mac
      cancel-in-progress: false
```

One caveat from GitHub's docs: by default only one job can wait in a group, and a newer waiting job replaces the older one, so a run waiting its turn can be cancelled by the next push. If every run has to finish, the docs describe a queue setting.

The group alone would not be enough. Ten-minute sleeps outlast a five-minute run, so back-to-back runs would still stack, and on December 6 the two runs were already nearly back to back. The cleanup is what keeps the count down.

Second, a cleanup step now runs during the suite and again at the end of the job, even when the job fails. It stops only processes whose current folder is inside this job's own workspace, which works because each leftover sleep still sits in the folder bats started from. It refuses to touch the root folder, the temp folder and the live checkout that runs my home services, and it re-reads each process just before stopping it, in case the id now belongs to something else.

I checked the result on that runner. In two full runs after the change landed, the runner user went from 448 processes to 432 in one and from 435 to 432 in the other, and the cleanup's log shows it stopping about 1,800 leftover sleeps in each. Those are start and end readings, not a peak, and I haven't done the two-minutes-after check below.

The parallel setting stayed at four. The leak is the same about 1,800 sleeps at any parallel setting, and even a run with no parallelism finishes in 9 minutes 46 seconds, inside the ten-minute sleep, so the peak would not have moved and every run would only be slower than the 4 minutes 29 seconds at four jobs.

![Animated comparison, illustrative rather than measured: without a cleanup, leftover sleeps pile up across two runs until the counter reaches the 2,666 limit and two jobs cannot start; with the cleanup sweeping as tests finish, the counter stays near its starting number](/images/posts/one-sleep-per-test-fig3-cleanup.webp)

*Illustrative, not measured: the real after-fix readings are the start-and-end counts in the text above. Final frame: ![Both lanes side by side](/images/posts/one-sleep-per-test-fig3-cleanup-final.png)*

## What I'd check on your runner

Here's what I'd look at, cheapest first.

1. Count processes for the runner's user during a run, and again two minutes after it ends. If the second number isn't back near your baseline, something is leaking.
2. If you use a per-test timeout in bats, run one short test with a short timeout and look for a leftover `sleep` with a parent of 1 after bats exits.
3. Find the runner user's process limit (on a Mac, the kernel setting `kern.maxprocperuid`; `ulimit -u` in bash reports a per-user limit that may differ) and compare it with your peak for two runs close together, not one.
4. Put every job that shares the machine into one concurrency group, not one per branch, and clean up per job, because a queue alone doesn't help if each run leaves ten minutes of sleeps behind.
5. Clean up by something your job owns, like its working folder, and never by name alone.
6. Make "the service didn't answer" a failure in CI and a skip on a laptop, so a skip can't hide in a green check.

## The part I keep coming back to

The November fix was a good fix. It took a job that could burn six hours and made it fail in minutes with a reason. It also added a watchdog per test, and on this machine each one left a sleeping process behind, so the change that bounded time quietly spent a limit nobody was watching. The queue keeps runs from stacking up, and only the cleanup keeps their leftovers from stacking up.

The decision I'd carry into any self-hosted runner is to ask, whenever you add a guard, what it costs in a budget you aren't measuring. On a shared machine, CI gets a time limit, a process limit and a cleanup it owns. Each of them deserves a number you check, because the machine's other jobs are the ones that pay when you don't.
