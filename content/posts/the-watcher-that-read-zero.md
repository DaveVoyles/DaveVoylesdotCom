+++
draft = false
date = "2026-12-15T08:00:00-05:00"
title = 'My computer thought I never left my desk'
author = 'Dave Voyles'
description = "A small script meant to hand my laptop to the test machinery when I walked away failed three times in one afternoon. The third time it didn't crash. It just reported that I was always at my desk, and nobody noticed. Here's the check I run on every background job now."
categories = ['Programming', 'AI']
tags = ['automation', 'ops', 'macOS', 'How-to']
topics = ['Tech', 'AI and Agents']
stop = "run"
post_kind = "story"
cover_object = "motion-sensor"
[cover]
image = "/images/posts/the-watcher-that-read-zero-drawn.svg"
social = "/images/posts/the-watcher-that-read-zero-drawn-social.png"
alt = "Motion sensor facing a walking figure on a pale amber background."
caption = "Nobody at the desk. The watcher said I had never left."
+++

Picture a motion sensor over an office door, wired so that when it can't see anything, it assumes someone is in the room. The lights stay on, the log says "occupied," and nothing ever looks broken. Weeks later somebody asks why the building's power bill never drops at night.

I had that sensor in a small script of mine, and I spent a Monday afternoon watching the same small script fail three times before I found it. My agents share a handful of Macs for test runs and reviews, and I wanted the MacBook Pro, the laptop I actually work on, to take on that work only when I'm away. The rule is short. When the laptop has been on power and idle for ten minutes, the test runners start. When I come back, unplug it, or close the lid, they stop once the current job finishes. A little Python script checks those things on a timer, and a macOS service called **launchd**, the built-in program that starts background jobs and keeps them running, runs the script. Think of it as a scheduler that also babysits.

The script worked fine when I ran it myself. Under launchd it failed three different ways, and the third one worried me most, because it didn't look like a failure at all.

**A background job that can't take a measurement has to say so, not report zero.**

{{< once title="Launchd · one afternoon" pair="true" >}}
- ⊘ Attempt 1 {infra}\
  **wrong Python**\
  3.9 from the CLT shim\
  runs `/usr/bin/python3`\
  shared code wants 3.10+
- ⊘ Attempt 2 {infra}\
  **library not found**\
  pinned library off `sys.path`\
  `ModuleNotFoundError`\
  library not on `sys.path`
- ✓ Attempt 3 {verified}\
  **clean exit**\
  exit code 0, no error\
  `idle_seconds=0.0`\
  logged as an idle machine

* What it logged\
  **0.0 s**\
  exit 0 · `idle_seconds`
* The gap → What was true\
  **49 s**\
  real idle, same moment\
  {art clock}\
  Wall clock

Three attempts in one afternoon. The third one didn't look like a failure.
{{< /once >}}

*The third attempt didn't crash. It reported zero idle time while the laptop had really been idle for 49 seconds.*

## Two failures that were honest

The first install died almost immediately. The settings file that tells launchd what to run pointed at the copy of Python that Apple ships with its developer tools, and on this laptop that copy was version 3.9. The watcher shares code that needs 3.10 or newer, so it fell over on the spot. My own terminal never showed the problem, because the Python it found first was a newer one.

The second failure came right behind it. The script relies on a pinned internal library and never told Python where that library lived, so launchd got an error about a missing module instead of a running watcher. Both fixes were small. The job now asks for a newer Python wherever the computer finds it, and the script looks for what it needs by itself. That same round of changes also taught the watcher to treat a missing system tool as "unknown" instead of crashing. That's a sensible thing for a watcher to do. Hold on to it.

Both of those failures were loud, and a loud failure is a gift. You see it, you fix it, you move on.

## The failure that looked like success

After those fixes I installed the watcher for real. Both jobs ran under launchd and finished with a clean exit. The log said the laptop had zero seconds of idle time. At that moment it had actually been idle for 49 seconds, so the watcher believed I had never taken my hands off the keyboard.

The cause was the environment. launchd doesn't give a job your terminal's setup. It gives it what a short settings file says, the file that says what to run and where to look, and very little else, and my file listed a handful of folders to search for programs. The tool the watcher uses to read idle time lives in a system folder that wasn't on that list. In my terminal that folder is on the list, so every time I tried the tool by hand, it worked.

| | In my terminal | Under launchd |
|---|---|---|
| Which Python | A newer one, 3.10 or later | Apple's older 3.9, at first |
| The system folder with the idle tool | On the search list | Not on the search list |
| Idle tool found | Yes | No |
| What the watcher reported | Real idle time | Zero, every time |

So the tool call failed, the "unknown" handling from the earlier fix did exactly what I'd told it to, and the safe defaults filled the gap: no idle time, lid open. With those numbers the watcher will never start a runner. That is the safe direction to fail in, since the test machinery never grabs the laptop while I'm typing. It also meant the watcher never did the one thing it exists to do, and nothing complained. The log had a normal-looking number in it, which I would have read right past.

{{< once title="Two readings" >}}
- What the log showed {blocked}\
  Idle 0 seconds\
  Lid open\
  No runner started

**The safe default filled the gap ↓** {review}

- What was true {verified}\
  Idle 49 seconds\
  Lid open\
  Tool not found
{{< /once >}}

*The log looked calm because the safe default filled in the reading the tool could not take.*

## The check I run now

The third fix calls the system tools by their full locations, the same way the rest of my dispatch code already did. It also added a test that confirms every tool the watcher uses can be found with only the settings file's search list. That test failed on the old code and passes on the new, which is what you want from a test written after a bug.

You can do the same thing for any background job in a couple of minutes, with a few caveats. This is a simplified sketch, not my exact files, so swap in your own job's names. It needs a recent Mac. Everyone else can skip the box.

```bash
# Needs macOS 12 or newer. If your settings file doesn't set a search list
# at all, the first command fails, which is fine: launchd then uses its
# default, so use that instead.
# Ask the job's settings file which folders it searches.
# Run the script with nothing borrowed from your terminal.
JOB_PATH=$(plutil -extract EnvironmentVariables.PATH raw \
  ~/Library/LaunchAgents/com.example.my-job.plist)

env -i HOME="$HOME" PATH="$JOB_PATH" /usr/bin/env python3 my-job.py
```

The trick is the empty environment. Starting the command with nothing from your shell means anything that only worked because of your own setup breaks right there in front of you, not at 2 AM. When I ran the fixed watcher that way on the laptop, it reported 91.1 seconds of idle instead of zero.

{{< once title="The fix, step by step" >}}
1. **Read the plist PATH**\
   `~/.local/bin` · `/opt/homebrew/bin` · `/usr/bin` · `/bin`
2. **Run it with `env -i`**\
   no shell, no inherited PATH
3. **Resolve each tool**\
   pmset · ioreg · pgrep, by full path
4. **Take the real reading** {verified}\
   the same script, the plist's PATH only

> {verified}\
> **Real reading: 91.1 s**\
> `idle_seconds` under `env -i`\
> before the fix: a fail-&#8288;safe&nbsp;0\
> after the fix: 91.1 s, pmset and ioreg

ioreg lives in `/usr/sbin`: a directory the plist PATH never listed.
{{< /once >}}

*Four checks in order. The last one is a real reading: 91.1 seconds of idle instead of zero.*

## Make "unknown" loud

The search list was the bug, but the fallback is what hid it. Quietly assuming safe values kept the laptop safe, and it also turned a broken watcher into one that looked healthy. If I were writing it fresh, a reading the watcher couldn't take would be written in the log as "couldn't read", with the tool's name beside it, and a run where every reading came back unknown would count as a failure. I'd also keep the check in place even with full locations, because the next person to touch the script, quite possibly an agent in my house, won't know why they're there.

## Questions for whoever runs your jobs

You don't need to read any of the script to use this.

1. Has this background job ever been run the way the scheduler runs it, with nothing borrowed from someone's terminal?
2. When it can't read something, does the log say "couldn't read," or does it fill in a number?
3. Could a run where every reading failed still finish looking like it passed?
4. Does a test confirm the job can find every tool it calls?

A job that can't see something should report that it can't, because a confident zero will send you the wrong way.
