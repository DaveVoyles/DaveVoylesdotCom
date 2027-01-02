+++
date = "2027-01-01T16:00:00-05:00"
draft = false
title = "Stop explaining like a log file: briefs an executive can read"
author = "Dave Voyles"
description = "Assistants love dumping status chatter, invented labels, and silent instruction rules nobody reads after compaction. How a two-step wording cleanup, an assistant rules folder split, and one sobering study changed how I write briefs leaders can act on."
categories = ["Programming", "AI"]
tags = ["AI agents", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "brief"
post_kind = "story"
stop_track = "scoping"
stop_order = 2
story_type = "pattern"
cover_object = "memo-tray"
[cover]
image = "/images/posts/write-briefs-an-executive-can-read-drawn.svg"
social = "/images/posts/write-briefs-an-executive-can-read-drawn-social.png"
alt = "Memo tray on a pale blue background."
+++

Imagine walking into a budget meeting and asking for a one-page briefing memo. Instead, someone slides over a binder stuffed with hallway chatter, radio static, and a sticky note reading "No action from you." By page four, you still do not know what changed or whether you need to sign anything.

That binder is what unedited AI assistant updates feel like. In Stop 2 ([Give Your Agent a Map](/posts/give-your-agent-a-map/)), I covered the startup instruction file itself. Getting executive-ready briefs took three fixes together: locking updates down to a **briefing memo** a sharp ten-year-old executive could read once and act on without opening a second thread, moving roughly 50 assistant rules out of a personal folder so they stopped getting lost, and restating critical rules right beside the work when long chats compact.

**Write full sentences that earn their space, show the action line only when action exists, and restate critical rules right beside the work.**

## Cleaning up the chatter in September and October

On September 29, 2026, I placed a formal communication lock across my assistants. On October 2, 2026, I tightened the wording after my own jargon kept sneaking back in.

First went the polite noise. For weeks, every reply ended with a standing "No action from you." footer. When every message wears the same sign-off, your eyes skip the bottom line entirely and miss the afternoon something genuinely waits on your answer. Now assistants print **Action from you** only when a real decision or step sits in front of the reader. Quiet updates omit the line.

The October 2 fix retired two labels I had invented myself: "Soft Keep" and "Soft Keep Kill." Reading "Soft Keep Kill" on a Tuesday sounds like a spy novel, not a project call. We swapped both for **Keep / Kill** (or simple yes and no), paired with one short sentence stating what stays, what stops, and why.

We also closed the echo chamber. Typing "ACK" in text for pure acknowledgment, seen, or agreed added zero news and pushed real briefs off screen. That became a **reaction-only thumbs-up**, left exclusively by assistants directly involved in the job, with zero spectator pile-on. Full text stays reserved for briefs, blockers, new facts, or real asks. The exact same bar applies inside assistant-to-assistant threads, because messy backroom chatter leaks straight into human briefs.

{{< agent-scene name="log-file-to-brief" >}}

| Old habit (log-file voice) | New rule (executive memo) | Why it matters |
|---|---|---|
| Standing "No action from you." footer | Print Action from you only when needed | Eyes catch real asks fast |
| Labels like "Soft Keep", "Soft Keep Kill" | Keep / Kill (or yes / no) plus reason | No decoder ring required |
| Text "ACK" replies from everyone | Thumbs-up reaction only from team on job | Stops spectator pile-on |
| Clean prose only with me | Same bar in assistant-to-assistant threads | Stops jargon leaking out |

## Separating my notes from assistant rules

Fixing the wording solved part of the problem; clear writing still trips if assistants cannot find where their rules live. By December 2026, my personal folder had turned into a junk drawer. Meant for facts about my life, roughly half of its 100 notes were standing instructions, locks, and rosters for my assistants. Reading past fifty rulebooks just to find one preference wasted attention on both sides.

On December 8, 2026, we approved moving those assistant notes into their own dedicated assistant rules folder in one prepared cutover, wrapped up by December 21 with zero duplicate pointer files left behind. Why skip pointers? Because assistants edit these notes themselves, and two copies of one rule invite split-brain edits the next morning.

Three numbers confirmed the move held cleanly: roughly 50 rule, roster, and lock notes moved together; 61 short cross-links stayed unambiguous because no filename lived in two folders at once; and 15 outside references (11 exact note addresses and 4 general folder directions) moved to the new home. Like [how I cleaned up my shared notes](/posts/i-cleaned-up-my-notes-and-the-count-fell-nearly-in-half/), one label per drawer beats a mystery binder.

## Why putting a rule in a file is not enough

Once the wording rules were clear and tucked into the right folder, one twist remained. Neat folders and crisp memos make rules readable, not obeyed every time.

In [how agent instruction files stack](/posts/how-instruction-files-layer-and-why-bloat-backfires/), I noted how quickly long rulebooks lose punch. A Hanyang University study, *"I Told You Not To: Coding Agents Break Owner Rules They Can Still See,"* put sharp numbers on it. As secondary coverage in my research notes reports, rules stored only inside an instruction file were broken in 38.1% of runs. Restate the same rule right before the task, and breaks drop to 1.7%. Violations also climb sharply after **chat compaction**, the automatic summary step long threads run to free space, covered in [why a long chat gets foggy](/posts/why-a-long-chat-gets-foggy/).

{{< agent-scene name="rule-obedience-ladder" >}}

That redraws where each rule belongs. Tone and memo structure need reminders close to the work, inside the prompt or handoff starting the job. Hard limits like security walls, spending stops, and merge approvals belong in automated code checks (gates and hooks that block bad actions), never in prose alone.

| Rule type | Best home | Risk of prose alone |
|---|---|---|
| Memo tone and full sentences | File plus reminder before task | Drifts back to log-file voice |
| Hard safety and merge limits | Automated checks and hooks | 38.1% break rate in cited study |
| Folder layout and note homes | One folder, zero duplicates | Wrong copy read or edited |

{{< once title="The unfixed gap" >}}
- Prose style rules still cannot police themselves automatically when long threads compress or drift.
- Clean folders and short memos lower friction, yet a tired chat can still slide back into jargon.
- Until automated checks inspect output, wording standards rely on fresh reminders and human spot checks.
{{< /once >}}

No markdown file forces clear sentences out of a compressed conversation on its own.

## Questions to test your own briefs

The next time an assistant drops an update into chat, check four things before replying:

1. Could a busy colleague outside this task act on the message without opening a second thread?
2. Does the action line appear only when someone genuinely needs to do something?
3. Are you forcing readers to decode internal shorthand instead of clear yes/no or Keep/Kill words with a reason?
4. Which rules are style guidance restated before the task, and which hard boundaries carry an automatic check?

Hand leaders a one-page memo instead of hallway chatter, label each drawer by who actually uses it, and lock down the rules that cannot afford a 38% slip.
