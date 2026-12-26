+++
date = "2026-11-13T08:00:00-05:00"
draft = false
title = 'One render in 25 just stopped talking'
author = 'Dave Voyles'
description = "One render in about 25 hung under a loop test with no error and no output. The trigger was an ffmpeg audio pad with no length; giving it the video's length stopped the stalls. I still cannot say why the unlimited form stalled only sometimes. The fix that outlasted the guess was a deadline on every call to an outside tool."
categories = ['Programming', 'AI']
tags = ['Build-log', 'ffmpeg', 'timeouts', 'ops', 'AI agents']
topics = ['Tech', 'AI and Agents']
stop = "run"
post_kind = "story"
cover_object = "hourglass"
[cover]
image = '/images/posts/the-silence-that-never-ended-drawn.svg'
social = '/images/posts/the-silence-that-never-ended-drawn-social.png'
alt = 'Hourglass on a pale amber background.'
caption = 'No error and no finish. The render just stopped.'
+++

One render in about 25 hung during a loop test (running the same job over
and over to catch a rare failure), with no error, no message and nothing
moving on the screen. It just sat there, and I could not tell whether it
was working or had died. A render is the step where the finished video is
built from its parts: pictures, narration, music.

That was October, under the loop test. I use a small video toolchain to
make short product videos, and my AI coding assistants do most of the work
on it. About one in 25 of those builds went quiet and stayed that way. The
trigger turned out to be one audio step that had been given no length.
Give it a length and the stalls stopped. I still do not know why the
unlimited version stalled only some of the time. **Every call to an
outside tool needs a deadline, and when the call crosses it, it should say
why.**

![A render starts and branches three ways: finished; stopped at a deadline with the tool and wait time named; and the old way, marked with an X, hanging forever with no message.](/images/posts/the-silence-that-never-ended-d1.png)

*A render should end one of two ways: it finishes, or it stops and says
why. The old third way was hanging forever with nothing said.*

That is the shape of it: a call that can sit silent indefinitely looks the
same in the logs whether it is still working or already gone.

## The audio step with no end

The tool doing the heavy lifting is ffmpeg. Picture the job. The video is
five seconds long and the narration is three, so you ask for two seconds
of silence on the end of the narration and both finish together. Padding
with silence is a normal, sensible thing to ask for.

The catch is in ffmpeg's own manual. If you do not say how long the padded
track should be, it keeps adding silence to the end indefinitely. That is
what my mixer did. It padded the narration, music and sound-effect tracks
with `apad` and no length set, then trimmed each one back to the video's
length a step later with `atrim`, in the same chain of steps. On paper,
the trim is the finish line. In practice, it stalled about 3 or 4 times in
100 under the loop test.

Swapping in padding that asks for a total length equal to the video's gave
the same audio and 0 stalls in 150 runs. That is `apad=whole_dur=T,atrim=0:T`
in `sound-render.mjs:72`: `apad` pads with silence, `whole_dur` sets the
total length the track ends at, and `atrim` still cuts it to the video's
length in the same chain. That is what I actually know: the trigger and
the fix. What I can't tell you is what ffmpeg was doing inside that chain
of steps when it froze. Nobody traced it, so I'm not going to make up a
story. I don't know.

![Before: unbounded apad followed by atrim stalled 4% of runs with no deadline. After: apad=whole_dur=T,atrim=0:T in sound-render.mjs:72 plus a 15-minute ffspawn deadline gave 0 stalls in 150 runs with the same decoded audio.](/images/posts/the-silence-that-never-ended-filter-v2.png)

*One change to the audio step. Padding with no length stalled about 3 or 4
times in 100. Bounding the pad with `apad=whole_dur=T,atrim=0:T` and
running ffmpeg through `ffspawn` with a 15-minute deadline gave 0 stalls
in 150 runs, with the same decoded audio.*

## My first guess was wrong

The stall showed up as a test that hung, not as a broken video somebody
watched. The first theory was that the tool was waiting for someone to
type. Many command-line programs listen for keyboard input by default,
and a program waiting for a keypress inside an automated job will wait a
very long time. It was a fair suspect.

It was a real trap, but it was not the one biting us. I tested that
instead of assuming it: with the keyboard input closed, the render still
stalled. Forcing the tool down to a single thread of work still stalled
too. Only giving the padding a length made the stalls stop. When something
fails one time in 25, loop the exact call until it fails again and narrow
it down before you fix the thing you assumed. A guess that sounds right
gets you a fix that also sounds right, and the stall keeps happening.

| Theory | What it predicted | What the loop showed |
|---|---|---|
| Waiting on keyboard input | Hangs whenever input is left open | Ruled out as the cause: with input closed, and with one thread forced, it still stalled. Still worth closing |
| Padding with no length | Stalls go away once the padding gets a length | Confirmed: same audio, 0 stalls in 150 runs. Inner cause still unknown |

## Giving every call a deadline

The fix went in over two changes, and none of it is clever.

1. **Give the silence a length.** The padding now asks for a total that
   matches the video, so the track ends on its own.
2. **Stop listening for a keyboard.** Every call in the render scripts
   starts with keyboard input closed, so nothing can sit waiting for a
   keypress.
3. **Put a deadline on every call.** Each call runs through one small
   helper with a time limit. The default is generous, measured in minutes,
   and you can change it.
4. **Say why.** When the deadline hits, the call is stopped and the error
   names the tool and how long it waited.
5. **Keep it from coming back.** One test now fails if anyone adds the
   unlimited padding again, and another fakes a frozen tool to prove the
   stall message really shows up.

Then the proof. A follow-up change put the same limit on the padding in
the other render scripts and ran each of them 50 times in a loop, with 0
stalls. It also ran the old step and the new one side by side on short and
long tracks and got the same decoded audio, hash for hash. I care about
the "same audio" part as much as the "zero stalls" part, because a fix
that changes how the films sound is just a new bug with better manners.

One footnote: the calls in two scripts that never pad audio (`vo.mjs`,
`variants.mjs`) were left out of that change. Both have a deadline now:
`vo.mjs` bounds every spawn at 900 s, and `variants.mjs` sends its ffmpeg
call through `ff()` in `ffspawn.mjs`.

## Why this matters more with agents

This matters more when AI is writing the code. "Pad, then trim" reads as
correct, and the audio comes out right, so nothing in a review flags it.
It passed almost every run, and then roughly one in 25 just stopped
talking, for reasons nobody has pinned down. That is why the guard is a
test that fails on the unlimited form, not a hope that the next author
knows.

A hang is worse than a crash, because a crash at least tells you where to
look. When a job that is still running and a job that is dead look the
same from outside, you can't choose between waiting and acting.

## Signs a call has no deadline

- Any setting that is unlimited unless someone sets it. Ask who set it on
  purpose.
- Anything that runs fine when a person watches it and freezes when nobody
  does.
- Outside tools called without a deadline, so "still running" and "dead"
  look the same.
- Failures that stop quietly. A stop should name the tool and how long it
  waited.
- A fix with proof of only one half. Ask whether the hang is gone and
  whether the output stayed the same.

If you have a script that calls anything outside itself, pick its flakiest
call this week, loop it until it misbehaves, and tell me what you find.
The same idea of proving a guard works before you lean on it is in
[Prove the guard before it becomes the floor](/posts/prove-hook-before-floor/).
