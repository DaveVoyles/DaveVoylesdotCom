+++
date = "2026-12-27T00:05:00-05:00"
draft = false
title = 'My AI waited 27 minutes for a message I never sent'
author = 'Dave Voyles'
description = "My dispatcher handed a task to a Claude Code worker in tmux and reported success, but the paste never landed. The worker sat at an empty prompt for 27 minutes. Why the screen-change check was fooled, how the submit loop and orchestrator changed, and the follow-up fix later the same day."
categories = ['Programming', 'AI']
tags = ['Build-log', 'automation', 'agent tooling', 'ops', 'AI agents']
topics = ['Tech', 'AI and Agents']
stop = "delegate"
post_kind = "story"
cover_object = "parcel"
[cover]
image = "/images/posts/the-brief-that-never-landed-drawn.svg"
social = "/images/posts/the-brief-that-never-landed-drawn-social.png"
alt = "Parcel on a pale orchid background."
caption = "Sent, said the dispatcher. The prompt disagreed."
+++

During a live test of my orchestrator in late November 2026, a Claude Code worker sat at an empty prompt for 27 minutes while every record around it said it was busy. It held the issue claim that keeps other workers off the same task, and the orchestrator's ledger (its action log) recorded `worker-dispatched` with "dispatch accepted." The only thing missing was the brief.

My orchestrator, Bender (a Hermes agent running in acting mode, where it dispatches coding workers on its own), launches Claude Code in a dedicated tmux session through a fleet dispatcher and pastes a one-line prompt pointing at a written brief. On that run, the dispatcher pasted the prompt before Claude Code was accepting input, pressed Enter, saw the terminal redraw, and reported `ok`. Today the submit path refuses to press Enter until it sees the pasted text in the tmux pane, and reports `unconfirmed` if it never shows.

**Sent is not received.** A handoff check belongs on the receiver's side, and it has to look for something only that message could have put there. I learned the second half of that rule the same day, from my own fix.

{{< once title="The paste was early" >}}
1. **About 0.6 seconds**\
  Prompt drawn
2. **About 0.8 seconds**\
  Ready check, too early
3. **1 and 2.5 seconds**\
  Those pastes dropped
4. **About 3.6 to 6 seconds**\
  The app starts listening
5. **4, 5.5, and 8 seconds**\
  Those pastes landed
{{< /once >}}

## Why the screen-change check was fooled

The first version of the dispatcher waited one second after launch, pasted the prompt, and pressed Enter. One second is a guess, so the next version waited for the pane to look ready, pasted the prompt, captured a checksum of the pane, pressed Enter, and treated any change in the checksum as proof that Claude Code had accepted the input.

A terminal UI that is still booting redraws itself on its own schedule whether or not it received keystrokes. A checksum diff cannot distinguish "the agent accepted my prompt" from "the agent finished painting its startup screen."

My agents timed it in November on Claude Code 2.1.332 (the host now runs a newer version, and nobody has re-measured). The prompt box and startup allow-rule warnings drew at about 0.6 seconds, and the dispatcher's ready poll fired at about 0.8 seconds. Test pastes at 1 and 2.5 seconds were dropped; pastes at 4, 5.5, and 8 seconds landed. Claude Code started accepting input somewhere between 3.6 and 6 seconds, and stayed ready after that.

On the bad run, the ready poll fired at 0.8 seconds. The tmux paste went into a prompt box that was not listening yet, and Enter on an empty prompt did nothing. Then the startup repaint changed the pane, the checksum moved, and the dispatcher returned `ok`. Every step did what it was written to do, and the worker sat idle holding a live claim.

## Wait until the pane shows the paste

The fix in the fleet dispatcher, merged just after midnight on November 26, 2026, moved the check to the pane itself. Before the first paste, the dispatcher captures the tmux pane and counts how many times the search target already appears. After pasting, it polls the pane every 0.2 seconds looking for either the leading alphanumeric words of the prompt or Claude Code's `[Pasted text` placeholder for long pastes.

A match counts only when the pane contains more copies of that target than it held before the paste. That before-and-after count prevents static banner text already on screen from vouching for a paste that never arrived. If nothing shows up, the dispatcher re-pastes every 3 seconds up to a 15-second budget, checking the pane before each retry so a late-arriving paste is never doubled.

If the prompt still has not appeared when the 15-second budget expires, the dispatcher does not press Enter. It marks the handoff `not_landed` and reports state `unconfirmed`, a distinct outcome that downstream code cannot silently upgrade to `ok` just because an empty input box is visible on screen.

The simplified sketch below shows the core loop using the trailing-run check from the same-night follow-up below, not the leading-words check; production checks the leading words, the trailing run, and the `[Pasted text` marker. It is not my production script.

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

{{< once title="Wait until you can see it" >}}
Enter only after the message is on screen.

1. Paste
2. **Check:** Can I see it?

- **Yes**
    1. **Yes:** Enter
    2. **Result:** submitted
- **No**
    1. **Wait:** wait 3 s
    2. **Retry:** paste again, counter 1..5 → "Can I see it?"
    3. after 15 s (5 tries)
    4. **Stop:** unconfirmed. Enter never pressed

> Both endings: submitted, or unconfirmed.
{{< /once >}}

To pin the behavior down without relying on live Claude Code timing, we added a tmux test harness. The first pass used two fake launchers: one that discards all input for its first two seconds and must receive the prompt exactly once, and one that never echoes input and must end `unconfirmed` with zero lines received. Against the old dispatcher, five assertions failed; with the fix, all of them passed. During review of that change, we added a third fixture whose startup banner already prints the prompt's opening words before anything is pasted, verifying that the before-and-after count still refuses to press Enter.

## The orchestrator has to read the real state

Even with the submit fix in place, the dispatcher intentionally exits `0` on an `unconfirmed` handoff because the tmux session is still alive and an operator may want to attach and inspect it. Bender's acting loop was only checking the exit code, which meant an unconfirmed submit still looked like a clean launch.

Bender now inspects the dispatcher's JSON output and requires `submitted` to be `true`. Any other result writes a `worker-failed` line to the ledger while keeping the earlier `worker-start` entry intact. Because `worker-start` blocks retries on the same issue for 24 hours and counts against the daily cap of eight workers, a broken launcher cannot spin in a loop burning sessions.

We also added a second check on an independent signal. On each pass, Bender looks at every worker it started that is at least 20 minutes old. If the worker's transcript has zero assistant turns and there is no open pull request on its branch, Bender writes a single `worker-stalled` entry to the ledger and posts one line to my status feed. It does not kill the tmux session or drop the issue claim, so nothing retries behind my back, but a silent stall now surfaces as an explicit alert.

{{< once title="Two checks on two signals" >}}
The caller reads the result, not the exit code.

- **Dispatcher**
    - **Ask:** can I see my message?
    - **Writes:** submitted / unconfirmed
    - result, ~~exit code~~
- **Orchestrator**
    - **Reads:** the result, not the exit code
    - **If unconfirmed:** failed worker, no retry for 24 h

**Separate check**

1. **Signal:** no reply and no pull request after 20 minutes
2. **Feed:** one stalled line, no kill, no claim drop
{{< /once >}}

## Later that morning, the fix refused a real paste

The midnight fix was live on Thanksgiving morning, November 26, 2026. At the 11:00 AM pass, Bender started a design worker and the dispatcher returned `unconfirmed`, reporting that the prompt never appeared in the pane. That was the safe direction to fail, because Enter was not pressed, but the verdict was wrong. At 11:05 the end of the prompt was sitting in the input box, with context at 0%. One more Enter, sent through tmux, started the worker.

The cause was a 29-line startup warning banner in Claude Code 2.1.332, one for each allow rule it considered too broad. With 29 lines of warnings above it, the input box scrolled to the cursor and displayed only the wrapped tail of the pasted prompt. The dispatcher was scanning for the opening words of the prompt, which had scrolled off the top, and the paste had not collapsed into a `[Pasted text` placeholder.

{{< once title="Start of the message, or the end" >}}
The box shows the tail. The start is off screen.

29 warning lines

- **looks for the start**\
  **Result:** unconfirmed
- **looks for the end**\
  before: 0 after: 1\
  **Result:** submitted

> count before vs after: in the first fix all along
{{< /once >}}

Later that night, a follow-up fix updated the land check to extract the trailing alphanumeric run of the prompt as well, which for a dispatched brief is the brief's unique ID. Before counting matches, it strips everything except letters and digits from both the pane capture and the search targets, so a token wrapped across two bordered rows still matches. The before-and-after count rule stays in place, so banner text still cannot trigger a false confirmation.

A fourth fixture in the tmux test harness replays that exact shape: 29 warning lines and an input box that redraws only the last 60 characters across two 30-character rows. With the old submit code swapped in, three assertions fail; with the fix, all four fixtures and 12 assertions pass.

## Four rules for agent handoffs

1. A confirmation built on "something changed" is unreliable, because terminal UIs redraw themselves during startup.
2. Check the receiver for content only that specific message could have put there, using a before-and-after count so existing screen text cannot pass as new.
3. Give "could not confirm" its own state, and make every caller read that state instead of trusting a zero exit code.
4. Pair the handoff check with a second check on a different signal, such as zero transcript turns and no open pull request after 20 minutes, to catch whatever blind spot the first check missed.

A handoff between my agents is not done when the dispatcher sends it. It is done when the worker's pane shows it. That costs a few seconds per launch and the occasional false alarm, which is a trade I will take every time over a worker holding a claim in silence. When the check gets it wrong, as it did on Thanksgiving morning, I would rather press Enter by hand than leave a job sitting in silence while every log says it is running.
