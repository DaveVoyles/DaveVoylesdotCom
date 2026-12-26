+++
date = "2026-12-15T08:00:00-05:00"
draft = false
title = 'My computer thought I never left my desk'
author = 'Dave Voyles'
description = "A small Python script meant to hand my laptop to the test machinery when I walked away failed three times in one afternoon under launchd. The third time it didn't crash. The plist's PATH left out /usr/sbin, the tool that reads idle time was never found, and the script logged idle_seconds=0.0 while the laptop had been idle for 49 seconds. What the plist PATH hid, and the env -i check I run on every background job now."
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

I spent a Monday afternoon watching a small script of mine fail three
times before I found it. My agents share a handful of Macs for test runs
and reviews, and I wanted the laptop I actually work on to take on that
work only when I'm away. The rule is short. When the laptop has been on
power and idle for ten minutes, the test runners start. When I come back,
unplug it, or close the lid, they stop once the current job finishes. A
little Python script checks those things on a timer, and a macOS service
called **launchd** runs the script from a launch agent plist, the
property-list file that says what launchd starts and with what
environment.

The script worked fine when I ran it myself. Under launchd it failed
three different ways, and the third one worried me most, because it
didn't look like a failure at all.

**A background job that can't take a measurement has to say so, not
report zero.**

![Missing /usr/sbin on the launchd plist PATH turned 49 seconds of real idle time into idle_seconds=0.0 while exiting cleanly](/images/posts/the-watcher-that-read-zero-path-v2.png)

*The third attempt didn't crash. It reported zero idle time while the
laptop had really been idle for 49 seconds.*

## Two failures that were loud

The first install died almost immediately. The plist that tells launchd
what to run pointed at the copy of Python that Apple ships with its
developer tools, and on this laptop that copy was version 3.9. The
watcher shares code that needs 3.10 or newer, so it fell over on the
spot. My own terminal never showed the problem, because the Python it
found first was a newer one.

The second failure came right behind it. The script relies on a pinned
internal library and never told Python where that library lived, so
launchd got an error about a missing module instead of a running watcher.
Both fixes were small. The job now asks for whichever Python comes first
on its search path, a list that puts the user's own bin folder first and
Homebrew ahead of `/usr/bin`, and the script finds its library on its
own. That same round of changes also taught the watcher to
treat a missing system tool as "unknown" instead of crashing. That's a
sensible thing for a watcher to do. Hold on to it.

Both of those failures were loud, and a loud failure is a gift. You see
it, you fix it, you move on.

## The failure that looked like success

After those fixes I installed the watcher for real. Both jobs ran under
launchd and finished with a clean exit. The log said the laptop had zero
seconds of idle time. At that moment it had actually been idle for 49
seconds, so the watcher believed I had never taken my hands off the
keyboard.

The cause was the environment. launchd doesn't give a job your terminal's
setup. It gives it what the plist says and very little else, and my plist
listed a handful of folders to search for programs. The tool the watcher
uses to read idle time, `ioreg`, lives in `/usr/sbin`, a folder that
wasn't on that list. In my terminal that folder is on the list, so every
time I tried the tool by hand, it worked.

| | In my terminal | Under launchd |
|---|---|---|
| Which Python | A newer one, 3.10 or later | Apple's older 3.9, at first |
| `/usr/sbin`, the folder with `ioreg` | On the PATH | Not on the PATH |
| Idle tool found | Yes | No |
| What the watcher reported | Real idle time | Zero, every time |

So the tool call failed, the "unknown" handling from the earlier fix did
exactly what I'd told it to, and the safe defaults filled the gap: no
idle time, lid open. With those numbers the watcher will never start a
runner. That is the safe direction to fail in, since the test machinery
never grabs the laptop while I'm typing. It also meant the watcher never
did the one thing it exists to do, and nothing complained. The log had a
normal-looking number in it, which I would have read right past.

## The check I run now

The third fix calls the system tools by their full locations, the same
way the rest of my dispatch code already did. It also added a test that
checks each name the watcher looks up by bare name is found with only the
plist's PATH; a tool it calls by a `/`-prefixed path passes that check
without testing anything. The test failed on the old code and passes on
the new, which is what you want from a test written after a bug.

You can do the same thing for any background job in a couple of minutes,
with a few caveats. This is a simplified sketch, not my exact files, so
swap in your own job's names. It needs macOS 12 or newer, and if your
plist doesn't set a PATH at all, the first command fails, which is fine:
launchd then uses its default, so use that instead. Everyone else can
skip the box.

```bash
# Pull the PATH the job will really get from its plist,
# then run the script with only that environment.
JOB_PATH=$(plutil -extract EnvironmentVariables.PATH raw \
  "$HOME/Library/LaunchAgents/com.example.my-job.plist")

env -i HOME="$HOME" PATH="$JOB_PATH" /usr/bin/env python3 my-job.py
```

The trick is the empty environment. Starting the command with nothing
from your shell means anything that only worked because of your own setup
breaks right there in front of you, not at 2 AM. When I ran the fixed
watcher that way on the laptop, it reported 91.1 seconds of idle instead
of zero.

![Full tool paths, plus an env -i check against the plist PATH and a bare-name guard test, returning a real 91.1-second idle reading](/images/posts/the-watcher-that-read-zero-guard-v2.png)

*Four checks in order. The last one is a real reading: 91.1 seconds of
idle instead of zero.*

## Make "unknown" loud

The PATH was the bug, but the fallback is what hid it. Quietly assuming
safe values kept the laptop safe, and it also turned a broken watcher
into one that looked healthy. If I were writing it fresh, a reading the
watcher couldn't take would show up in the log as its own thing, with the
tool's name attached, and a run where every reading came back unknown
would count as a failure. I'd also keep the check in place even with full
locations, because the next person to touch the script, quite possibly an
agent in my house, won't know why they're there.

## Questions for whoever runs your jobs

You don't need to read any of the script to use this.

1. Has this background job ever been run the way the scheduler runs it,
   with nothing borrowed from someone's terminal?
2. When it can't read something, does the log say "couldn't read," or
   does it fill in a number?
3. Could a run where every reading failed still finish green?
4. Does a test confirm the job can find every tool it calls?

A job that can't see something should report that it can't, because a
confident zero will send you the wrong way.
