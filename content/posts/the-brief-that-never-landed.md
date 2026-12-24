+++
date = "2026-12-27T00:05:00-05:00"
draft = false
title = 'My AI waited 27 minutes for a message I never sent'
author = 'Dave Voyles'
description = "My script handed a task to a new AI coding assistant and reported success, but the task never arrived. The assistant sat at an empty prompt for 27 minutes. Here's why the success check was fooled, what I changed, and the fix to that fix later the same day."
categories = ['Programming', 'AI']
tags = ['Build-log', 'automation', 'agent tooling', 'ops', 'AI agents']
topics = ['Tech', 'AI and Agents']
stop = "delegate"
post_kind = "story"
cover_object = "parcel"
[cover]
image = "/images/posts/the-brief-that-never-landed-cover.png"
social = "/images/posts/the-brief-that-never-landed-cover-social.png"
alt = "A terminal window with an empty prompt and a blinking cursor, a small sticky note with a check mark on the monitor edge, and a paper airplane lying on the desk in front of it"
caption = "Sent, said the dispatcher. The prompt disagreed."
+++

One of my AI coding assistants sat at an empty prompt for 27 minutes, waiting to be told what to do, while every record around it said it was busy. It held the claim on its issue, the marker that tells other assistants to stay away, and the log said "dispatch accepted." The only thing missing was the task.

Think of a courier who taps "delivered" on his handheld because the porch light came on. The light is on a timer. Nobody opened the door, and the parcel is still on the van.

My script did the same thing. It starts an assistant in its own terminal window and hands it a one-line message that points at a written task. It typed that message in before the app was ready to listen, pressed Enter, saw the screen change, and decided the message had arrived. This was a live test of my orchestrator, the coordinator that watches my projects and starts other agents on its own. The script it called said the handoff went fine, and it had not.

**Sent is not received.** The check belongs on the receiver's side, and it has to look for something only that message could have put there. I learned the second half of that the same day, from my own fix.

![Early pastes were dropped. The app started listening later, and those pastes landed.](/images/posts/the-brief-that-never-landed-timeline.svg)

{{< motion-figure gif="/images/posts/the-brief-that-never-landed-fig1.webp" still="/images/posts/the-brief-that-never-landed-fig1-final.png" width="1600" height="920" alt="The first seconds of a session. An early paste misses, the opening screen still changes, and a submitted stamp sits beside an empty prompt." >}}

## Why the screen fooled the check

The first version waited one second, typed, and pressed Enter. One second is a guess, so the script learned to wait until the window looks ready, paste, take a snapshot, press Enter, and treat a changed screen as proof the app accepted the message.

An app that is still starting up redraws itself on its own schedule, sent message or not. My check could not tell "the app took my message" from "the app finished drawing its opening screen."

My agents timed it. The prompt and the startup warnings were up at about 0.6 seconds, and the ready check fired at about 0.8. Pastes at 1 second and at 2.5 seconds were dropped. Pastes at 4, 5.5, and 8 seconds landed. The app starts accepting input somewhere between about 3.6 and 6 seconds, and it keeps accepting after that.

On the bad run the ready check fired at 0.8 seconds. The paste hit a box that was not listening, Enter on that empty prompt did nothing, and the startup redraw moved the snapshot, so the script reported success. The assistant had nothing to work on.

## Wait until the message is visible

The script does not press Enter until it can see the message on screen. After pasting, it reads the screen several times a second, looking for the first plain words, or for the placeholder a long paste shows. A match counts only when there are more copies than just before the paste, so text already on screen cannot pass for the message. If nothing shows, it pastes again every three seconds, for up to fifteen, checking first so a late paste is never doubled. If the message never appears, it does not press Enter. It reports the handoff as **unconfirmed**: "I tried, and I could not see it arrive." Nothing downstream can quietly upgrade that to "ok."

![If the pasted message shows up, press Enter. If it never shows, stop and mark the handoff unconfirmed.](/images/posts/the-brief-that-never-landed-fig2.png)

*Enter waits until the message is visible. If it never shows, the path ends unconfirmed.*

Two fake apps test it. One throws away everything for the first two seconds and must end up with the message exactly once. The other never shows anything and must end up unconfirmed. Five checks failed against the old script, and all eight pass now.

## The caller has to believe the answer

The script still exits with a success signal when the handoff is shaky, on purpose, because the session is still alive and a person might want to look. The coordinator was only looking at that signal. Now it reads the real result, and it refuses anything that does not say the message was submitted. An unconfirmed handoff counts as a failed assistant: no retry for 24 hours, and it counts against the daily limit on new assistants, so a broken launcher cannot keep looping.

There is a second check, on a different signal. If an assistant has produced no reply, and has no proposed change waiting for review (engineers call that change a pull request), twenty minutes after it started, the coordinator writes one "stalled" line to my feed. It does not kill the session, and it does not drop the claim. Twenty-seven minutes of silence now shows up as a line I can read.

![The coordinator reads the result line, not the success signal. A twenty-minute check with no reply and no proposed change writes one stalled line. The session stays up.](/images/posts/the-brief-that-never-landed-fig4.png)

## The safe mistake, the same morning

That fix went in just after midnight. The same morning was Thanksgiving. At the 11 AM pass, the coordinator started a design assistant, and the script reported the handoff as unconfirmed. That was the safe way to be wrong, and it was still wrong. The message was sitting in the input box. One more Enter started the assistant.

The session opened with 29 lines of warnings about my permission settings. The input box scrolls to the cursor, so it showed only the wrapped tail of the message. The script was looking for the first few words, which were off screen, and it did not find the long-paste placeholder either.

![Warnings fill the window, so the box shows only the end of the message. A search for the opening words fails. A search for the ending words finds one more copy than before the paste.](/images/posts/the-brief-that-never-landed-fig3.png)

*The start of the message was off screen. The end was still in the box.*

The script now also searches for the last run of plain letters and numbers in the message, which for a real task is the task's ID. It strips everything but letters and digits from both the screen and the search text, so a word wrapped across two rows still matches. It keeps the more-copies rule, which is what stops a banner, or anything else already on screen, from vouching for a message that never came. A new test fakes the 29-line banner and a box that redraws only the last 60 characters, over two rows. It passes with the fix, and it fails three checks with the old code.

## Signs your handoff is lying to you

1. A "done" built on "something changed" is weak, because screens and status lights change on their own.
2. Ask the receiver about the message that was sent, with a count taken before, so old text cannot count as new.
3. "I could not tell" deserves its own answer, and everyone downstream should read that answer instead of trusting a success signal.
4. A second check on a different signal, such as no reply after 20 minutes, covers the blind spot the first check has not shown you yet.

## Done when the other side shows it

A handoff is not done when one side sends it. It is done when the other side shows it. That costs a few seconds per start, and the odd false alarm, which I will take over an assistant holding a claim and doing nothing. When the check is wrong, as it was on Thanksgiving, I would rather press Enter by hand than leave a job sitting in silence while everything says it is working.
