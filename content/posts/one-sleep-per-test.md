+++
date = '2026-12-21T17:05:00-05:00'
draft = false
title = 'The timeout that left a sleep behind: how a timed-out test left 1,800 sleeping programs running on my server'
author = 'Dave Voyles'
description = "A per-test timeout fixed an automatic-check job on my home server that kept hanging for up to six hours. A week later the same timeout left one sleeping process behind for every test, about 1,800 per run, and two runs started six minutes apart used up the machine's process limit. Here's what happened and what I'd check on any machine I own that runs those checks."
categories = ['Programming']
tags = ['Build-log', 'CI', 'testing', 'homelab', 'macOS', 'ops']
topics = ['Tech']
stop = "run"
post_kind = "story"
cover_object = "alarm-clock"
[cover]
image = "/images/posts/one-sleep-per-test-drawn.svg"
social = "/images/posts/one-sleep-per-test-drawn-social.png"
alt = "Alarm clock on a pale amber background."
caption = 'Every test went home. Its timer stayed behind and took a nap.'
+++

A timeout went into my automatic checks so a test run would stop hanging for up to six hours, and it did stop hanging. A week later the same timeout used up a different limit, the number of programs my user could run at once.

At 3:32 on a Sunday afternoon in December, on the Mac mini that runs my home services, a job that copies settings and a health check for a container couldn't start, and one of my jobs died saying it had run out of processes. For about three minutes the machine couldn't start a single new process for my user, and then things went back to normal as if nothing had happened. The timeout had left a sleeping program behind after every test, about 1,800 per run, and two runs started six minutes apart used up the limit.

**On a machine that also does other work, the automatic checks need a time limit, a process limit and a cleanup they own, and a guard you add for one of them can quietly spend another.**

{{< once title="From a six-hour hang to a full process table" tint="chain" >}}
One spine: the November hang, the November 29 limits, and December 6

1. Late November: the hang {blocked}\
   waiting for Docker\
   *job limit 360 min* {blocked} {100%}\
   The guard asked Docker if it was alive. Docker never answered, so the job waited out the full six hours, twice.
2. Nov 29: three time limits {verified}\
   Docker check: **20 s**\
   per test: **600 s**\
   whole job: **45 min**\
   The hang now fails in minutes, with a reason.
3. Dec 6: a different limit {review}\
   processes: 475 → about 2,270 after one run {85%}\
   *limit 2,666: hit 3:32 PM* {blocked}
{{< /once >}}

A **self-hosted runner** is a machine you own that runs those checks. A **per-test timeout** caps one test and marks it failed. A **process limit** is the most programs one user may have at once: 2,666 on that Mac, and past it every new program fails to start.

## The hang in November

Some tests ask Docker, the program that runs small containers, if it is alive, and skip when it isn't. On one of my runners it sometimes never answered, so the guard waited, the test waited, and the job waited until GitHub's default limit, 360 minutes, stopped the hang on November 21 and again on November 28. Other runners finished the same suite in under five minutes.

On November 29 I added three limits. The suite asks Docker once, with a 20-second budget, and if Docker doesn't answer, any test that needs it fails fast. A test that hangs anyway fails after 600 seconds, and the job gives up after 45 minutes instead of six hours. That 600 is the per-test timeout.

## A passing run that had not tested

That first fix had a small hole, [the kind I've written about before](/posts/prove-hook-before-floor/). When Docker didn't answer, the tests were skipped with a warning, and a warning doesn't fail the check, so on another Mac the main line showed a passing run while those tests hadn't run at all. A second change the same day makes that case fail in the automatic checks. The suite can tell it is running there, while a laptop with no Docker still skips. Why Docker stops answering is still an open question. This fixed how the failure shows up, not what causes it.

## The sleep that outlived its test

In bats, each test is a shell function and several run at once. A per-test timeout starts a watchdog: it sleeps, then stops a test that is still running. This is the bats 1.14 line. Engineers can read the box.

```bash
(eval exec {0..255}>&-; sleep "$timeout") &
```

That closes the connections it inherited, then sleeps for the timeout in the background. If the test finishes first, as almost every test does, bats is supposed to stop the watchdog and the sleep with it.

On my Mac, the sleep survived. The test and its shell ended, and the ten-minute sleep kept going with nobody waiting on it. A missing parent is handed to a starter process numbered 1, so every leftover sleep showed a parent of 1. One test and a 30-second timeout reproduced it: after bats exits, that sleep is still there, and its parent is 1. I've only seen this on my own Macs.

{{< once title="The sleep that outlived its test" tint="tree" pair="true" >}}
What bats starts for every test, and what was still there&nbsp;afterwards

- Test running {human}
    - **test** {human}: running
    - **watchdog shell** {agent}: started by bats
    - **sleep 600** {review}: inside the&nbsp;watchdog
- Test ended {blocked}
    - ~~test~~: gone
    - ~~watchdog shell~~: gone
    - **sleep 600: still&nbsp;running** {review}\
      parent: 1 (handed to the system)
{{< /once >}}

An open proposed change on the bats project, from July, says the step meant to stop the watchdog was stopping a process without an id, with the error hidden. I haven't tested whether that explains what I hit, and it may not fit what I saw, so I'll stick to what the machine showed, which was one leftover sleep per test.

A full run is about 1,809 tests, in four parallel jobs, and every test left a sleep for up to ten minutes. One run lifted the runner's user from about 475 processes to about 2,270.

## Why one run became two

One run stayed roughly 400 short of 2,666, and the same jump showed up at 2:01, 2:38 and 3:11 without reaching the limit. A sleep lasts ten minutes and a run takes about five, so a second run soon after finds those sleeps still alive and only needs about 400 more.

{{< once title="Two limits, one run" >}}
- Processes {verified}\
  Usual: 475 {18%}\
  After one run: about 2,270 {85%}\
  The limit: **2,666** {blocked}\
  about 400 short of the limit
- Time {review}\
  Sleeps last 10 minutes\
  A run takes about 5 minutes

↓

> {review}\
> One run was fine. The second run met the first run's leftovers.
{{< /once >}}

*One run was fine. The second run met the first run's leftovers.*

The turn-taking group was keyed on one line of work, the way GitHub's own examples write it, so a run on the main line and a run on a proposed change did not share a group. They started at 3:24 and 3:30. The main line's test job finished less than a minute before the proposed-change run began, so the two never ran side by side, but the first run's sleeps were still alive, about 2,270 and rising. The user hit 2,666 processes at 3:32:30.

## A queue, and a cleanup it owns

One shared group now covers every line of work: one copy at a time, and a newer run does not cancel the one already going. By default only one job can wait in a group, and a newer waiting job replaces the older one, so the next change sent can cancel a run that is waiting. If every run has to finish, GitHub's docs describe a queue setting.

The group alone would not be enough. Ten-minute sleeps outlast a five-minute run, and on December 6 the two runs were already nearly back to back. Cleanup runs during the suite and again at the end, even when the job fails. It stops only programs inside this job's own working folder, refuses the system folder, the scratch folder and the copy that runs my home services, and it re-reads each process just before stopping it, in case the id now belongs to something else.

After the change was merged, two full runs went from 448 processes to 432 and from 435 to 432, and the log stopped about 1,800 leftover sleeps in each. Those are start and end readings, not a peak, and I haven't done the two-minutes-after check below. The parallel setting stayed at four. A run with no parallelism still finishes in 9 minutes 46 seconds, inside the ten-minute sleep, so the peak would not have moved, and it would only have been slower than the 4 minutes 29 seconds at four jobs. The leak is the same about 1,800 sleeps either way.

{{< once title="Two runs, with and without the cleanup" tint="arrows" across="true" >}}
illustrative, not measured

- No cleanup {blocked}\
  processes for runner user
    1. 475 {10 tokens}
    2. 1,600 {38 tokens}
    3. 2,270 {56 tokens}
    4. **2,666** {72 tokens}\
       *limit 2,666* {blocked}\
       **two jobs: could not start** {blocked}
- With the cleanup {verified}\
  processes for runner user
    1. 475 {10 tokens}
    2. 1,600 {38 tokens}
    3. 610 {14 tokens}
    4. **640** {16 tokens}\
       *the cleanup stops about 1,800 leftover sleeps per run: the count stays near its start* {verified}

Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes.
{{< /once >}}

*Illustrative, not measured: the real after-fix readings are the start-and-end counts in the text above. Final frame:*

{{< once title="Two runs, with and without the cleanup" across="true" >}}
illustrative, not measured

- No cleanup {blocked}\
  processes for runner user: **2,666** {72 tokens}\
  *limit 2,666* {blocked}\
  **two jobs: could not start** {blocked}
- With the cleanup {verified}\
  processes for runner user: **640** {16 tokens}\
  *the cleanup stops about 1,800 leftover sleeps per run: the count stays near its start* {verified}

Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes.
{{< /once >}}

## What I'd check on a shared machine

1. If the count is still high two minutes later, something leaked.
2. One short test should leave no sleep parented by the starter process.
3. Compare two close runs with the limit, not one. On a Mac, where you ask can change the number.
4. One turn-taking group for the whole machine, and a cleanup after each job.
5. Clean up by the job's folder, not the program's name.
6. An unanswered service fails the automatic checks, and a laptop skip must not look like a pass.

The November fix was a good fix. It took a job that could burn six hours and made it fail in minutes with a reason, and it spent a limit nobody was watching. Whenever I add a guard, I ask what it costs in a budget I am not measuring.
