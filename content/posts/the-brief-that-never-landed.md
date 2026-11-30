+++
date = "2026-12-27T08:00:00-05:00"
draft = false
title = 'My agent waited 27 minutes for a message I never delivered'
author = 'Dave Voyles'
description = "My dispatcher pasted a task into a new agent's terminal, pressed Enter, and reported success. The agent never saw the task and sat at an empty prompt for 27 minutes. Here's why the success check lied, what I changed, and the fix to that fix later the same day."
categories = ['Programming', 'AI']
tags = ['Build-log', 'automation', 'agent tooling', 'ops', 'AI agents']
topics = ['Tech', 'AI and Agents']
# Glossary exemption: teaching post with five or more new terms ("Words I use" sits after the story starts).
[cover]
image = "/images/posts/the-brief-that-never-landed-cover.png"
social = "/images/posts/the-brief-that-never-landed-cover-social.png"
alt = "A terminal window with an empty prompt and a blinking cursor, a small sticky note with a check mark on the monitor edge, and a paper airplane lying on the desk in front of it"
caption = "Sent, said the dispatcher. The prompt disagreed."
+++

> **The short version:** my script typed a task into a terminal app before the app was ready to listen, then decided it had worked because the screen changed. It now waits until it can see the task on screen before it presses Enter. If it never sees the task, it says so.

From the outside, the worker looked fine. It was running, with a fresh terminal session, and it held the claim on its issue so no other agent would touch it. The record of the start said "dispatch accepted." What it didn't have was a task. It sat at an empty prompt for 27 minutes, politely waiting for someone to say what to do, while every record around it said it was busy.

This was a live test of my orchestrator, the agent that keeps watch over my repos and starts other agents on its own. The orchestrator did its part. The script it called to hand over the work said the handoff went fine. It did not go fine.

What I took from it applies outside agents too. **Sent is not received.** The check belongs on the receiver's side, and it has to find something only that message could have put there. I learned the second half of that the same day, from my own fix.

{{< motion-figure gif="/images/posts/the-brief-that-never-landed-fig1.webp" still="/images/posts/the-brief-that-never-landed-fig1-final.png" width="1600" height="920" alt="The first eight seconds of a session. The prompt box draws at 0.6 s, the paste at 0.8 s falls through, Enter is pressed, the startup repaint changes the screen, and a submitted stamp appears beside an empty prompt. A bar marks when the app starts listening, 3.6 to 6 s, and keeps going past that. Separate test pastes at 1 and 2.5 s were dropped; at 4, 5.5 and 8 s they landed." >}}

*The early paste fell through. Listening started later, and the stamp still said submitted.*

## Words I use

- A **worker** is a coding agent I start to do one job, like fix one issue.
- A **brief** is the written task for that job. The worker gets a one-line message pointing at it.
- The **dispatcher** is the script that starts a worker in its own terminal session and hands it that message.
- A **claim** is a marker on an issue that says "someone is on this," so a second agent leaves it alone.
- A **pane** is one terminal window inside tmux, the tool my dispatcher drives. tmux can type into a pane and read back what it shows.

## How "sent" used to be checked

The first version of this handoff is the one most of us would write: start the app, sleep one second, type the message, press Enter. One second is a guess. Plenty on a warm machine, and not nearly enough on a cold one. The dispatcher got smarter after that. It waited for the pane to look ready, pasted the message, took a fingerprint of the screen, pressed Enter, and waited for the fingerprint to change. If the screen changes after Enter, the thinking went, the app must have done something with what you sent.

The flaw is that "the screen changed" has more than one cause. A terminal app that's still starting up redraws itself on its own schedule, whether or not anything was sent. My check couldn't tell "the app took my message" from "the app finished drawing its splash screen."

## What the screen was actually doing

When my agents timed the version of the coding agent's terminal app I was running, the numbers explained the miss. The prompt box and a few startup warnings drew at about 0.6 seconds. The app only started accepting input somewhere between about 3.6 and 6 seconds. In between, the box was on screen and the app threw away anything pasted into it.

| What happened | When |
|---|---|
| Prompt box and startup warnings drawn | about 0.6 s |
| Dispatcher's "ready" check fired | about 0.8 s |
| Pastes tried at 1 s and 2.5 s | dropped |
| Pastes tried at 4 s, 5.5 s and 8 s | landed |
| App starts accepting input | somewhere between about 3.6 and 6 s, and keeps accepting after that |

On the bad run, the ready check saw a prompt box at 0.8 seconds and said go. The paste went into a box that wasn't listening yet, and Enter was pressed on an empty prompt. Enter on an empty prompt does nothing, so the app sat there waiting. Then the startup repaint changed the screen, the fingerprint moved, and the dispatcher reported success. Every step did what it was written to do. The result was a worker with nothing to work on.

## Fix one: wait until you can see it

The new rule is that the dispatcher doesn't press Enter until it can see the message in the pane. After pasting, it reads the pane back several times a second. It looks for the first plain words of the message, or the placeholder the app shows in place of a long paste. A match only counts if there are more copies on screen than there were just before the paste, so text that was already showing can't pass for the message. If neither shows up, it pastes again every three seconds, for up to fifteen seconds. It checks before every re-paste, so a late paste never gets doubled. If the message never appears, it doesn't press Enter at all. It reports the handoff as **unconfirmed**, a new answer that means "I tried, and I couldn't see it arrive," and nothing downstream can quietly upgrade that to "ok."

The loop below is a simplified sketch. It isn't my production script, which handles more cases, but it's the same shape in tmux commands you can run yourself:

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

`capture-pane -p` prints what the pane is showing, and `paste-buffer -p` wraps the paste in bracketed-paste markers when the app has asked for them, so the app knows it was pasted rather than typed. You'll notice two things about the sketch. It counts copies of the message before and after the paste, which was in the first fix from the start, so a line that was already on screen can't pass for the new paste. And it looks at the end of the message, not the start, which came from the fix to the fix you'll see below. My production script looks for the start, the end and the app's paste placeholder, and any one of them is enough.

![Paste, then a check for whether the message is visible. Yes leads to Enter and submitted. No waits three seconds and pastes again, up to fifteen seconds, then ends at unconfirmed with Enter never pressed. The still shows both endings.](/images/posts/the-brief-that-never-landed-fig2.png)

*Enter waits until the message is visible. If it never shows, the path ends unconfirmed.*

The test for it uses two fake apps. One throws away everything it gets for the first two seconds and has to end up with the message exactly once. The other never shows anything and has to end up unconfirmed. Five of those checks failed against the old dispatcher, and all eight pass now.

## The orchestrator has to believe it too

The dispatcher also, on purpose, exits with a success code even when the handoff is shaky, because the session is still alive and a person might want to attach and look. That's a fine choice, but it means the caller has to read the actual result. My orchestrator was only looking at the exit code.

Now it reads the dispatcher's result and refuses anything that doesn't say the message was submitted. An unconfirmed handoff counts as a failed worker: no retry for 24 hours, and it counts against the orchestrator's daily limit on new workers, so a broken launcher can't make it loop.

It also got a second check on a different signal. If a worker has produced no reply and has no open pull request twenty minutes after it started, the orchestrator writes one "stalled" line to my feed. It doesn't kill the session or drop the claim. That is how 27 minutes of silence shows up as something I can read.

![Two checks on two signals. The dispatcher asks whether it can see the message and writes a result line. The orchestrator reads that result, not the exit code. A separate twenty-minute check, no reply and no pull request, writes one stalled line to the feed. No kill, and no claim drop.](/images/posts/the-brief-that-never-landed-fig4.png)

*The orchestrator reads the result, not the exit code. A separate stall check writes one line to the feed.*

## Then the fix said no to a message that had landed

That fix merged just after midnight. That same morning, which happened to be Thanksgiving, the orchestrator started a design worker at its 11 AM pass. The dispatcher reported the handoff as unconfirmed. That was the safe way to be wrong, but it was wrong. The message was sitting in the input box, and one more Enter started the worker.

What changed was the startup banner. This session opened with 29 lines of warnings about my permission settings. The input box scrolls to the cursor, so it showed only the wrapped tail of the message. The dispatcher was looking for the first few words. Those words were off screen. It didn't find the paste placeholder either, and it concluded that nothing had arrived.

![A pane with a tall block of warnings and an input box showing only the end of the message. On the left, a scan for the first words finds nothing and the handoff stays unconfirmed. On the right, a scan for the end finds one more copy than before the paste, and the handoff is submitted. The before-and-after count was already in the first fix.](/images/posts/the-brief-that-never-landed-fig3.png)

*The start of the message was off screen. The end was still in the box.*

The fix changed what it looks for, and how it counts. The dispatcher now also takes the last run of plain letters and numbers in the message, which for a real brief is the brief's ID. It strips everything but letters and digits from both the pane and the search text, so a word the box wrapped across two rows still matches. It keeps the rule that a match only counts if there are more copies on screen after the paste than before it. That is what stops a banner, or anything else already on screen, from vouching for a message that never came. A new test case fakes the 29-line banner and a box that redraws only the last 60 characters over two rows. It passes with the fix and fails three checks with the old code.

## If you script a terminal app

Agent or not, this is what I'd take from it:

1. "The screen changed" is not the same thing as "my input was received." Startup screens change on their own.
2. The receiver gets read back, and the check looks for the message that was sent. Copies are counted before and after, so text that was already there can't count as the new paste.
3. The useful search is a part of the message that survives truncation. For me that's the end, because the box scrolls to the cursor.
4. "I couldn't tell" has its own answer, and every caller reads that answer instead of trusting the exit code.
5. A second check watches a different signal, like "no reply after 20 minutes," because the first check will have a blind spot that has not shown up yet.

## Done when the other side shows it

The decision I've made is that a handoff between my agents isn't done when one side sends it. It's done when the other side shows it. That costs a few seconds per start, and now and then a false alarm, which I'll take over a worker holding a claim and doing nothing. When the check is wrong, the way it was on Thanksgiving, I'd rather it be wrong in the direction that has me pressing Enter by hand than the one that lets a job sit in silence while everything says it's working.
