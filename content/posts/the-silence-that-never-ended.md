+++
date = "2026-11-13T08:00:00-05:00"
draft = false
title = 'One render in 25 just stopped talking'
author = 'Dave Voyles'
description = "About one render in 25 just stopped talking: no error, no finish. Giving one audio step a length made the stalls stop, though I still can't say why. The real fix was giving every outside tool a deadline."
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

One render in about 25 hung during a loop test (running the same job over and over to catch a rare failure), with no error, no message and nothing moving on the screen. It just sat there, and I couldn't tell whether it was thinking hard or had quietly died. A "render" is just the step where the finished video gets built from its parts: pictures, narration, music.

It felt like a phone call where the other end goes silent. You say "hello?" and get nothing back. Maybe they're looking something up, maybe the line dropped, maybe they went to make a sandwich. All three sound identical, so you wait, and the longer you wait the less sure you are. What you want is a rule: if I hear nothing for a while, I say so, hang up, and tell you why I hung up.

{{< once title="Silence or a finish line" >}}
A call that nobody answers.

- {blocked}\
  {art phone} hello? hello?\
  The clock keeps running.\
  **No finish line** {blocked}
- {verified}\
  {art phone} No answer.\
  Hang up and say why.\
  **The clock stops** {verified}
{{< /once >}}

*A silent call can run on. A call with a finish line hangs up and says why.*

That was my situation. I use a small film and design toolchain to make short product videos, and my AI coding assistants do most of the work on it. Under a loop test, about one in 25 of those builds went quiet and stayed that way. The trigger turned out to be one audio step that had been given no length. Give it a length and the stalls stopped. I still don't know why the unlimited version stalled only some of the time. **Every call to an outside tool needs a finish line, and when the call crosses it, it should say why.**

{{< once title="How a render ends" >}}
**Render starts** ↓

- **Finished** {verified}
- **Stopped: deadline hit, tool + wait time named** {review}
- **✕ Old way: hangs forever, no message** {blocked}
{{< /once >}}

*A render should end one of two ways: it finishes, or it stops and says why. The old third way was hanging forever with nothing said.*

## The audio step with no end

The tool doing the heavy lifting is ffmpeg, a program that cuts, mixes and converts nearly all audio and video. Picture the job. The video is five seconds long and the narration is three, so you ask for two seconds of quiet on the end of the narration and both finish together. Padding with silence is a normal, sensible thing to ask for.

The catch is in the tool's own instructions. If you don't say how long the padded track should be, it keeps adding silence to the end indefinitely. That's what my mixer did. It padded the narration, music and sound-effect tracks with no length set, then trimmed each one back to the video's length a step later, in the same chain of steps. On paper, the trim is the finish line. In practice, it stalled about 3 or 4 times in 100 under the loop test.

Swapping in padding that asks for a total length equal to the video's gave the same audio and 0 stalls in 150 runs. That's what I actually know: the trigger and the fix. What I can't tell you is what the tool was doing inside that chain of steps when it froze. Nobody traced it, so I'm not going to make up a story. I don't know.

{{< once title="One change to the audio step" tint="arrows" across="true" pair="true" >}}
- Before {blocked}
    1. **Pad with no length** {blocked}
    2. Trim later
    3. Mix

  **stalled \~3–4 in 100** {blocked}\
  cause unknown
- After {verified}
    1. **Pad to video length** {verified}
    2. Mix

  **0 stalls in 150 · same audio** {verified}
{{< /once >}}

*One change to the audio step. Padding with no length stalled about 3 or 4 times in 100. Padding to the video's length gave 0 stalls in 150, with the same audio.*

## My first guess was wrong

The stall showed up as a test that hung, not as a broken video somebody watched. The first theory was that the tool was waiting for someone to type. Many programs you start by typing a command listen for a keypress by default, and a program waiting for a keypress inside an automated job will wait a very long time. It was a fair suspect.

It was a real trap, but it wasn't the one biting us. I tested that instead of assuming it: with the keyboard input closed, the render still stalled. Forcing the tool down to a single thread of work still stalled too. Only giving the padding a length made the stalls stop. When something fails one time in 25, loop the exact call until it fails again and narrow it down before you fix the thing you assumed. A guess that sounds right gets you a fix that also sounds right, and the stall keeps happening.

| Theory | What it predicted | What the loop showed |
|---|---|---|
| Waiting on keyboard input | Hangs whenever input is left open | Ruled out as the cause: with input closed, and with one thread forced, it still stalled. Still worth closing |
| Padding with no length | Stalls go away once the padding gets a length | Confirmed: same audio, 0 stalls in 150 runs. Inner cause still unknown |

## Giving every call a deadline

The fix went in over two changes, and none of it is clever.

1. **Give the silence a length.** The padding now asks for a total that matches the video, so the track ends on its own.
2. **Stop listening for a keyboard.** Every call in the render scripts starts with keyboard input closed, so nothing can sit waiting for a keypress.
3. **Put a deadline on every call.** Each call runs through one small helper with a time limit. The default is generous, measured in minutes, and you can change it.
4. **Say why.** When the deadline hits, the call is stopped and the error names the tool and how long it waited.
5. **Keep it from coming back.** One test now fails if anyone adds the unlimited padding again, and another fakes a frozen tool to prove the stall message really shows up.

Then the proof. A follow-up change put the same limit on the padding in the other render scripts and ran each of them 50 times in a loop, with 0 stalls. It also ran the old step and the new one side by side on short and long tracks and got the same audio, sample for sample: the same decoded audio, hash for hash. I care about the "same audio" part as much as the "zero stalls" part, because a fix that changes how the films sound is just a new bug with better manners.

One footnote: the calls in two scripts that never pad audio were left out of this change. They don't use the step tied to the hang, but they don't have a deadline either, and "every call" ought to mean every call.

## Why this matters more with agents

This matters more when AI is writing the code. "Pad, then trim" reads as correct, and the audio comes out right, so nothing in a review flags it. It passed almost every run, and then roughly one in 25 just stopped talking, for reasons nobody has pinned down. That's why a test fails on the unlimited form, not a hope that the next author knows.

A hang is worse than a crash, because a crash at least tells you where to look. When a job that is still running and a job that is dead look the same from outside, you can't choose between waiting and acting.

## Signs a call has no finish line

- Any setting that is unlimited unless someone sets it. Ask who set it on purpose.
- Anything that runs fine when a person watches it and freezes when nobody does.
- Outside tools called without a deadline, so "still running" and "dead" look the same.
- Failures that stop quietly. A stop should name the tool and how long it waited.
- A fix with proof of only one half. Ask whether the hang is gone and whether the output stayed the same.

If you have a script that calls anything outside itself, pick its flakiest call this week, loop it until it misbehaves, and tell me what you find. The same idea of proving a check works before you trust it is in [Prove the guard before it becomes the floor](/posts/prove-hook-before-floor/).
