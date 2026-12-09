+++
date = "2026-12-27T08:00:00-05:00"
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

{{< motion-figure gif="/images/posts/the-brief-that-never-landed-fig1.webp" still="/images/posts/the-brief-that-never-landed-fig1-final.png" width="1600" height="920" alt="The first eight seconds of a session. The prompt box draws at 0.6 s, the paste at 0.8 s falls through, Enter is pressed, the startup repaint changes the screen, and a submitted stamp appears beside an empty prompt. A bar marks when the app starts listening, 3.6 to 6 s, and keeps going past that. Separate test pastes at 1 and 2.5 s were dropped; at 4, 5.5 and 8 s they landed." >}}

*The early paste fell through. The app started listening later, and the stamp still said submitted.*

## Why the screen fooled the check

The first version was the one most of us would write: start the app, wait one second, type, press Enter. One second is a guess, so the script got smarter. It waited for the window to look ready, pasted the message, took a snapshot of the screen, pressed Enter, and waited for the snapshot to change. If the screen changes, the thinking went, the app did something with what you sent.

But an app that's still starting up redraws itself on its own schedule, whether or not anything was sent. My check couldn't tell "the app took my message" from "the app finished drawing its opening screen."

When my agents timed the terminal app I was running, the numbers explained the miss.

| What happened | When |
|---|---|
| Prompt box and startup warnings drawn | about 0.6 s |
| Dispatcher's "ready" check fired | about 0.8 s |
| Pastes tried at 1 s and 2.5 s | dropped |
| Pastes tried at 4 s, 5.5 s and 8 s | landed |
| App starts accepting input | somewhere between about 3.6 and 6 s, and keeps accepting after that |

On the bad run, the ready check saw the input box at 0.8 seconds and said go. The paste went into a box that wasn't listening, and Enter on an empty prompt does nothing. Then the startup redraw changed the screen, the snapshot moved, and the script reported success. Every step did what it was written to do, and the result was an assistant with nothing to work on.

## First fix: wait until you can see it

Now the script doesn't press Enter until it can see the message on screen. After pasting, it reads the screen back several times a second, looking for the first plain words of the message or the placeholder the app shows for a long paste. A match only counts if there are more copies on screen than just before the paste, so text that was already showing can't pass for the message. If nothing shows up, it pastes again every three seconds, for up to fifteen seconds, checking first so a late paste never gets doubled. If the message never appears, it doesn't press Enter at all. It reports the handoff as **unconfirmed**, a new answer meaning "I tried, and I couldn't see it arrive," which nothing downstream can quietly upgrade to "ok."

Engineers can read the simplified sketch below, which isn't my production script. Everyone else can skip the box.

```bash
# Sketch, not my production script: paste, wait until it shows, then Enter.
pane="$1"; prompt="$2"
needle=$(printf '%s' "$prompt" | tr -cd 'A-Za-z0-9' | tail -c 20)
count() { tmux capture-pane -p -t "$pane" | tr -cd 'A-Za-z0-9' | grep -oF -- "$needle" | grep -c .; }
before=$(count)
landed=0
for try in 1 2 3 4 5; do              # re-paste every 3 seconds, 15 in all
  tmux set-buffer -b brief -- "$prompt"
  tmux paste-buffer -p -d -b brief -t "$pane"
  for tick in $(seq 15); do            # look every 0.2 seconds
    sleep 0.2
    if [ "$(count)" -gt "$before" ]; then landed=1; break 2; fi
  done
done
if [ "$landed" = 1 ]; then
  tmux send-keys -t "$pane" Enter
else
  echo "unconfirmed: the brief never showed, so I did not press Enter" >&2
  exit 3
fi
```

![Paste, then a check for whether the message is visible. Yes leads to Enter and submitted. No waits three seconds and pastes again, up to fifteen seconds, then ends at unconfirmed with Enter never pressed. The still shows both endings.](/images/posts/the-brief-that-never-landed-fig2.png)

*Enter waits until the message is visible. If it never shows, the path ends unconfirmed.*

Two fake apps test it. One throws away everything for the first two seconds and must end up with the message exactly once. The other never shows anything and must end up unconfirmed. Five checks failed against the old script, and all eight pass now.

## The caller has to believe it too

The script also exits with a success signal even when the handoff is shaky, on purpose, because the session is still alive and a person might want to look. My orchestrator was only looking at that signal. Now it reads the real result and refuses anything that doesn't say the message was submitted. An unconfirmed handoff counts as a failed assistant: no retry for 24 hours, and it counts against the daily limit on new assistants, so a broken launcher can't loop.

It also got a second check on a different signal. If an assistant has produced no reply and has no open pull request (a proposed change waiting for review) twenty minutes after it started, the orchestrator writes one "stalled" line to my feed. It doesn't kill the session or drop the claim, but 27 minutes of silence now shows up as a line I can read.

![Two checks on two signals. The dispatcher asks whether it can see the message and writes a result line. The orchestrator reads that result, not the exit code. A separate twenty-minute check, no reply and no pull request, writes one stalled line to the feed. No kill, and no claim drop.](/images/posts/the-brief-that-never-landed-fig4.png)

*The orchestrator reads the result, not the success signal. A separate stall check writes one line to the feed.*

## Then the fix refused a message that had landed

That fix merged just after midnight. The same morning, which happened to be Thanksgiving, the orchestrator started a design assistant at its 11 AM pass, and the script reported the handoff as unconfirmed. That was the safe way to be wrong, but it was wrong. The message was sitting in the input box, and one more Enter started the assistant.

This session opened with 29 lines of warnings about my permission settings. The input box scrolls to the cursor, so it showed only the wrapped tail of the message. The script was looking for the first few words, which were off screen, and it didn't find the paste placeholder either.

![A pane with a tall block of warnings and an input box showing only the end of the message. On the left, a scan for the first words finds nothing and the handoff stays unconfirmed. On the right, a scan for the end finds one more copy than before the paste, and the handoff is submitted. The before-and-after count was already in the first fix.](/images/posts/the-brief-that-never-landed-fig3.png)

*The start of the message was off screen. The end was still in the box.*

The script now also searches for the last run of plain letters and numbers in the message, which for a real task is the task's ID. It strips everything but letters and digits from both the screen and the search text, so a word the box wrapped across two rows still matches. It keeps the more-copies rule, which is what stops a banner or anything else already showing from vouching for a message that never came. A new test fakes the 29-line banner and a box that redraws only the last 60 characters over two rows. It passes with the fix and fails three checks with the old code.

## Signs your handoff is lying to you

1. A "done" built on "something changed" is weak, because screens and status lights change on their own.
2. The receiver should be asked about the message that was sent, with a count taken before so old text can't count as new.
3. "I couldn't tell" deserves its own answer, and everyone downstream should read it instead of trusting a success signal.
4. A second check on a different signal, like "no reply after 20 minutes," covers the blind spot the first one hasn't shown you yet.

## Done when the other side shows it

A handoff between my agents isn't done when one side sends it. It's done when the other side shows it. That costs a few seconds per start and the odd false alarm, which I'll take over an assistant holding a claim and doing nothing. When the check is wrong, as on Thanksgiving, I'd rather it be wrong in the direction that has me pressing Enter by hand than the one that lets a job sit in silence while everything says it's working.
