+++
date = "2026-12-27T00:05:00-05:00"
draft = false
title = 'My AI waited 27 minutes for a message I never sent'
author = 'Dave Voyles'
description = "My script handed a task to a new AI coding assistant and reported success, but the task never arrived. The assistant sat at an empty prompt for 27 minutes. Here's why the success check was fooled, what I changed, and the fix to that fix later the same day."
categories = ['Programming', 'AI']
tags = ['Build-log', 'automation', 'agent tooling', 'ops', 'AI agents']
topics = ['Tech', 'AI and Agents']
[cover]
image = "/images/posts/the-brief-that-never-landed-cover.png"
social = "/images/posts/the-brief-that-never-landed-cover-social.png"
alt = "A terminal window with an empty prompt and a blinking cursor, a small sticky note with a check mark on the monitor edge, and a paper airplane lying on the desk in front of it"
caption = "Sent, said the dispatcher. The prompt disagreed."
+++

One of my AI coding assistants sat at an empty prompt for 27 minutes, waiting to be told what to do, while every record around it said it was busy. It held the claim on its issue, the marker that tells other assistants to stay away, and the log said "dispatch accepted." The only thing missing was the task.

Think of a courier who taps "delivered" on his handheld because the porch light came on. The light is on a timer. Nobody opened the door, and the parcel is still on the van.

My script did the same thing. It starts an assistant in its own terminal window and hands it a one-line message pointing at a written task. It typed that message into the terminal app before the app was ready to listen, pressed Enter, saw the screen change, and decided the message had arrived. This was a live test of my orchestrator, the agent that watches my repos and starts other agents on its own. The script it called said the handoff went fine, and it hadn't.

**Sent is not received.** The check belongs on the receiver's side, and it has to look for something only that message could have put there. I learned the second half of that the same day, from my own fix.

{{< motion-figure gif="/images/posts/the-brief-that-never-landed-fig1.webp" still="/images/posts/the-brief-that-never-landed-fig1-final.png" width="1600" height="920" alt="The first eight seconds. An early paste falls through, the startup repaint changes the screen, and a submitted stamp sits beside an empty prompt. The app starts listening later." >}}

*The early paste fell through. The app started listening later, and the stamp still said submitted.*

## Why the screen fooled the check

The first version was the one most of us would write: start the app, wait one second, type, press Enter. One second is a guess, so the script got smarter. It waited for the window to look ready, pasted the message, took a snapshot of the screen, pressed Enter, and waited for the snapshot to change. If the screen changes, the thinking went, the app did something with what you sent.

But an app that's still starting up redraws itself on its own schedule, whether or not anything was sent. My check couldn't tell "the app took my message" from "the app finished drawing its opening screen."

When my agents timed the terminal app, the miss was a clock, not a mystery.

![The prompt is drawn at about 0.6 seconds, the ready check fires at about 0.8, pastes at 1 and 2.5 seconds are dropped, the app starts listening between about 3.6 and 6 seconds, and pastes at 4, 5.5, and 8 seconds land.](/images/posts/the-brief-that-never-landed-timeline.svg)

*The ready check fired while the app was still drawing. Later pastes landed. Early ones did not.*

On the bad run, the ready check saw the input box at 0.8 seconds and said go. The paste went into a box that was not listening, and Enter on an empty prompt does nothing. Then the startup redraw changed the screen, and the script reported success. Every step did what it was written to do. The assistant had nothing to work on.

## First fix: wait until you can see it

Now the script does not press Enter until it can see the message. After pasting, it reads the screen several times a second, looking for the first plain words or the placeholder the app shows for a long paste. A match counts only if there are more copies on screen than just before the paste, so text already showing cannot pass for the message. If nothing shows up, it pastes again every three seconds, for up to fifteen seconds, checking first so a late paste is never doubled. If the message never appears, it does not press Enter. It reports the handoff as **unconfirmed**, meaning "I tried, and I could not see it arrive," which nothing downstream can quietly upgrade to "ok."

![Yes means the message is visible, then Enter. No means wait three seconds and paste again, up to fifteen seconds, then unconfirmed, with Enter never pressed.](/images/posts/the-brief-that-never-landed-fig2.png)

*Enter waits until the message is visible. If it never shows, the path ends unconfirmed.*

Two fake apps test it. One throws away everything for the first two seconds and must end up with the message exactly once. The other never shows anything and must end up unconfirmed. Five checks failed against the old script, and all eight pass now.

## The caller has to believe it too

The script still exits with a success signal when the handoff is shaky, on purpose, because the session is alive and a person might want to look. My orchestrator was only looking at that signal. Now it reads the real result and refuses anything that does not say the message was submitted. An unconfirmed handoff counts as a failed assistant: no retry for 24 hours, and it counts against the daily limit on new assistants, so a broken launcher cannot loop.

A second check watches a different signal. If an assistant has no reply and no open pull request (a proposed change waiting for review) twenty minutes after it started, the orchestrator writes one "stalled" line to my feed. It does not kill the session or drop the claim. Twenty-seven minutes of silence now shows up as a line I can read.

![The dispatcher writes whether it can see the message. The orchestrator reads that result, not the success signal. A twenty-minute check with no reply and no proposed change writes one stalled line. No kill, and the claim stays.](/images/posts/the-brief-that-never-landed-fig4.png)

*The orchestrator reads the result, not the success signal. A separate stall check writes one line to the feed.*

## Then the fix refused a message that had landed

That fix merged just after midnight. The same morning, Thanksgiving, the orchestrator started a design assistant at its 11 AM pass, and the script said unconfirmed. That was the safe way to be wrong. The message was in the input box, and one more Enter started the assistant.

The session opened with 29 lines of warnings about my permission settings. The box scrolls to the cursor, so it showed only the wrapped tail. The script looked for the first few words, which were off screen, and it did not find the paste placeholder either.

![Warnings fill the pane and the box shows only the end of the message. A scan for the first words stays unconfirmed. A scan for the end finds one more copy than before the paste, and the handoff is submitted.](/images/posts/the-brief-that-never-landed-fig3.png)

*The start of the message was off screen. The end was still in the box.*

The script now also searches for the last run of plain letters and numbers, which for a real task is the task's ID. It strips everything but letters and digits, so a word wrapped across two rows still matches. The more-copies rule stays, so a banner already on screen cannot vouch for a message that never came. A new test fakes the 29-line banner and a box that redraws only the last 60 characters over two rows. It passes with the fix and fails three checks with the old code.

## Done when the other side shows it

A handoff between my agents isn't done when one side sends it. It's done when the other side shows it. That costs a few seconds per start and the odd false alarm, which I'll take over an assistant holding a claim and doing nothing. When the check is wrong, as on Thanksgiving, I'd rather it be wrong in the direction that has me pressing Enter by hand than the one that lets a job sit in silence while everything says it's working.
