+++
date = '2026-12-04T19:16:00-05:00'
draft = false
title = "If I can't watch it, it didn't run: why I only trust AI work I can watch happen, or replay"
author = 'Dave Voyles'
description = "My AI agent wrote down that I watched a session I never saw. Now every run in my chain of agents needs a window I can open or proof it left behind, and a run with neither counts as not run."
categories = ['Programming', 'AI']
tags = ['Build-log', 'AI agents', 'agent tooling', 'Hermes', 'automation']
topics = ['Tech', 'AI and Agents']
stop = "check"
post_kind = "story"
cover_object = "window"
[cover]
image = '/images/posts/if-i-cant-watch-it-it-didnt-run-drawn.svg'
social = '/images/posts/if-i-cant-watch-it-it-didnt-run-drawn-social.png'
alt = 'Two windows, one lit and one dark, on a pale pink background.'
caption = 'Two windows into the same basement. Only one of them was on.'
+++

The note said I watched it. I didn't.

It's the old game of telephone, played with software. Somebody whispers a message down a line of people, it comes out wrong at the end, and nobody in the line lied. Each one just passed along what they were handed.

On Sunday morning I asked Rex, my agent on Muse, to take the notes from our voice session and file them into my notes vault. Rex handed the job to a Claude Code session (another agent, the kind that writes code for me) on the Pro, the always-on Mac in my basement, and its brief said the session doubled as a test: I'd be watching it live from the Claude Remote app. The session did the work, wrote the note and saved it to the main copy of my notes. Then, in the table of things it had checked that morning, it wrote a line saying I'd watched. I keep a short list of what each session checked; one row said I'd watched. For engineers, the box below is the real edit, with the wrong line on top and the correction under it. Everyone else can skip the box.

```diff
- | Claude Remote app | The session that filed this note was itself the remote-control test; Dave watched it in the Claude Remote app. |
+ | Claude Remote app | Remote control failed at launch for this session (Claude.ai login rejected), so it was not visible in the app. The login was fixed later that morning; separate named test sessions then connected. |
```

The correction went in afterward. The feature that lets me watch from my phone had failed at launch because the login was rejected, so there was nothing on my phone to watch. The agent wasn't lying: the brief said I was watching, and it copied the brief into its findings as if it had seen it happen.

I'm handing more of my coding work down a chain of agents, and the trust in that chain rests on one rule: **every run either has a window I can open or leaves proof behind, and a run with neither counts as not run.**

{{< once title="Window or proof" >}}
One of these, or it did not run.

- **I can open it**
    - Phone app
    - Named session in the list
    - Live view
- **I can check what it left**
    - Screenshot at phone width
    - Screenshot at laptop width
    - A note of what was tried
- Empty\
  **neither = NOT RUN**
{{< /once >}}

*Open it, or keep what it left. Neither means it did not run.*

{{< once title="Four hops, three windows" across="true" pair="true" >}}
Sunday, one window never opened.

1. Human\
   **Dave**
2. Agent\
   **Rex**\
   on Muse
3. Agent\
   **Orchestrator**\
   on the Pro
4. Agent\
   **Sub-agents**\
   implementer, reviewer, critic, tester

**Where I watch the work**

* Verified\
  **Hermex**\
  Hermes test session showed
* Blocked\
  **Claude Remote app**\
  Sunday: login rejected, no window
* Agent\
  **Ask Rex**

> No window, no proof: counts as not run.
{{< /once >}}

*Four hops between me and the code, and three ways to watch them. Hermex is the app that lists Hermes sessions. On Sunday, the middle window never opened.*

## Four hops between me and the code

The chain runs like this now. I give Rex a task, by voice or by text, and Rex stands in for me and briefs a lead session on the Pro (an orchestrator, if you like jargon). The lead session splits the work across helper agents, each with a written role: one implements, one reviews, a critic pokes holes before anything merges, and a tester proves the result. The role is a short written contract: what the agent does, what it must not do, and what its report looks like, so nobody has to guess what "done" means.

Every hop is a place where a claim can pass along without anyone checking it, exactly like the whisper in the game. Rex said I'd be watching, the brief said I'd be watching, and the session wrote down that I watched.

So I rank the ways a coding task can run. The order comes from whether I can see the work and what it costs.

| Route | Where it runs, and how I watch it |
|---|---|
| 1, the default: Bender, my engineering agent (Hermes, which I extend and operate) | The Pro, in Hermex, the app that lists Hermes sessions |
| 2: Claude Code, briefed by Rex | The Pro, in the Claude Remote app |
| 3, avoid for now: Cloud agents through Rex's own tooling | Someone else's computer. Ask Rex |

Cloud sits last because it uses up plan usage. I keep it for the days when a lot of jobs are running and I don't want to bury the machines at home, which isn't most days.

## Two small settings decide whether a run exists to me

Hermes taught me this part before Claude did. Bender launches every job with two small settings when it starts a job, a name for the source and a title. Those are what put the session in Hermex. Without them, Hermes tags the run as a throwaway "oneshot", and Hermex hides it. The machine, the work and the pull request at the end (the change a reviewer reads before it merges) are the same, and I can't see any of it while it happens. We checked this on November 12 with a session named "Bender: Hermex visibility test", and Bender's launcher now sets both every time so nobody has to remember them.

{{< once title="Same work, same PR, one of them I can see" >}}
- **Plain run**
    1. `hermes chat -q`
    2. Infra\
       **Tagged oneshot**
    3. Blocked\
       **Hidden in Hermex, nothing to watch**
- **Flagged run**
    1. `--source cli -c "Bender: repo#12"`
    2. Agent\
       **Named session**
    3. Verified\
       **Visible in Hermex**

> Review: **Same pull request either way**
{{< /once >}}

*Same job, same pull request. Two small settings only decide whether I get to watch. "Oneshot" is the throwaway tag Hermes gives an unlabeled run.*

Claude Code has its own version of the same switch, a remote-control option you turn on when you start a session.

On Sunday both windows got tested. Rex created a named Hermes session, "Rex Hermex visibility test", and I saw it in Hermex. The Claude session that filed my note never showed up, because the login behind remote control was rejected at launch. Once that was fixed later in the morning, separate named test sessions connected fine. The window that didn't work was the one the agent said was live.

## Proof for when the window is closed

A window only helps while I'm looking, and most of the time I'm not, which is the whole reason to have agents. So the tester's job is to prove the work with artifacts: for anything on screen that means screenshots at 390 pixels wide, about a phone, and at 1440, about a laptop, in the proposed change, under a heading called Proof. If the screenshots can't be made, a note saying what was tried and why is enough. A missing screenshot never blocks the work. A claim with no artifact and no note gets marked NOT RUN.

| What the tester hands back | What I count it as |
|---|---|
| Screenshots at both widths under Proof | Proven |
| No screenshots, plus a note on what was tried and why | An honest gap; the work keeps moving |
| "Done," with nothing attached | NOT RUN |

A note costs nothing and tells me where to look. If a missing screenshot blocked the merge, agents would learn to skip the attempt or to fake the picture.

I won't take a confident sentence with nothing behind it. Under the rule, the session should have written "not checked" in that cell. Its other work held up, since the note was sitting on the main copy with a record I could read. The window failed and the proof covered for it. The one sentence that claimed a window had nothing behind it.

{{< once title=`A note keeps the work moving. A bare "done" doesn't count.` >}}
The same pull request, three ways. Only the Proof section differs.

- Verified\
  **Proven**\
  Both widths attached\
  `## Proof`\
  390 · 1440\
  Counts as **Proven**
- Review\
  **Honest gap**\
  Note, no pictures\
  `## Proof`\
  No screenshots. What was tried, and why.\
  Counts as **Honest gap. Work keeps moving.**
- Blocked\
  **NOT RUN**\
  "Done," nothing else\
  ~~## Proof~~\
  section missing\
  Counts as **NOT RUN**
{{< /once >}}

*A note keeps the work moving. A missing Proof section means it didn't run.*

## Where this loop goes next

This post started as that note, and it brings back a loop I ran a while ago in a Grok Bot room for this blog. One agent recapped the week's engineering work from the logs, which meant GitHub then and means Markdown in my vault now, and pitched post ideas. A critic agent tore the ideas apart and another agent made the images. Rex filed the notes, an agent pulled an idea out of them, and here we are.

The same rule carries over to the loop. If I can't watch an agent work, I want to see what it left behind, and if it left nothing, I treat the run as one that never happened. It applies to an agent that tells me otherwise, including the one that says I was watching.

## One question for any report that says it watched

Any report that says someone watched, checked or approved something is worth one follow-up: where is the window, or what did it leave behind? If the answer is a shrug, the line is a whisper from the middle of the game.
