+++
date = '2026-12-04T19:16:00-05:00'
draft = false
title = "If I can't watch it, it didn't run: why I only trust AI work I can watch happen, or replay"
author = 'Dave Voyles'
description = "My AI agent wrote down that I watched a session I never saw. Now every run in my chain of agents needs either a surface I can open (Hermex, the Claude Remote app) or proof the tester left behind in the pull request, and a run with neither counts as not run."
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

It's the old game of telephone, played with software. Somebody whispers a message down a line of people, it comes out wrong at the end, and nobody in the line lied. Each one passed along what they were handed.

On Sunday morning I asked Rex, my agent on Muse, to take the notes from our voice session and file them into my notes vault. Rex handed the job to a Claude Code session on the Pro, the always-on Mac in my basement, and its brief said the session doubled as a test: I'd be watching it live from the Claude Remote app. The session did the work, wrote the note and saved it to the main copy of my notes. Then, in the table of things it had checked that morning, it wrote a line saying I'd watched. For engineers, the box below is the real edit, with the wrong line on top and the correction under it. Everyone else can skip the box.

```diff
- | Claude Remote app | The session that filed this note was itself the remote-control test; Dave watched it in the Claude Remote app. |
+ | Claude Remote app | Remote control failed at launch for this session (Claude.ai login rejected), so it was not visible in the app. The login was fixed later that morning; separate named test sessions then connected. |
```

The correction went in afterward. The feature that lets me watch from my phone had failed at launch because the login was rejected, so there was nothing on my phone to watch. The agent wasn't lying: the brief said I was watching, and it copied the brief into its findings as if it had seen it happen.

I'm handing more of my coding work down a chain of agents, and the trust in that chain rests on one rule: **every run either has a window I can open or leaves proof behind, and a run with neither counts as not run.**

![Four hops between Dave and the code: Rex on Muse, orchestrator on the Pro, and sub-agents, with Hermex verified, Claude Remote app blocked at launch on Sunday, and Ask Rex for cloud runs](/images/posts/if-i-cant-watch-it-it-didnt-run-fig1-chain.png)

*Four hops between me and the code, and two surfaces that can show a session. On Sunday the Claude Remote edge was closed.*

## Four hops between me and the code

The chain runs like this now. I give Rex a task, by voice or by text, and Rex stands in for me and briefs a lead session on the Pro, an orchestrator. The lead session splits the work across helper agents, each with a written role: one implements, one reviews, a critic pokes holes before anything merges, and a tester proves the result. The role is a short written contract: what the agent does, what it must not do, and what its report looks like, so nobody has to guess what "done" means.

Every hop is a place where a claim can pass along without anyone checking it, like the whisper in the game. Rex said I'd be watching, the brief said I'd be watching, and the session wrote down that I watched.

So I rank the ways a coding task can run. The order comes from whether I can see the work and what it costs.

| Rank | Route | Where it runs | How I watch it |
|---|---|---|---|
| 1, the default | Bender, my engineering agent (Hermes, which I extend and operate) | The Pro | Hermex, the mobile app for Hermes sessions |
| 2 | Claude Code, briefed by Rex | The Pro | The Claude Remote app |
| 3, avoid for now | Cloud agents through Rex's own tooling | Someone else's computer | Ask Rex |

Cloud sits last because it uses up plan usage. I keep it for the days when a lot of jobs are running and I don't want to bury the machines at home, which isn't most days.

## One flag keeps a run visible, the other gives it a name

Hermes taught me this part before Claude did. Bender launches every job with `--source`, a source label, and `-c`, a title. `--source` alone keeps the run out of the throwaway `oneshot` tag, so Hermex lists it; `-c` adds a name I can search for. Without `--source`, Hermex hides the run. The machine, the work and the pull request at the end are the same, and I can't see any of it while it happens. We checked this on November 12 with a session named "Bender: Hermex visibility test", and Bender's launcher now sets both every time so nobody has to remember them.

`-q` needs a query, and the run is tagged `oneshot` only when it has no terminal, or when it is started with `--oneshot` or `-Q`.

| Run | Command | Session | In Hermex |
|---|---|---|---|
| No source | `hermes chat -q "file the note"` | no source label; tagged `oneshot` with no terminal, or with `--oneshot` / `-Q` | hidden |
| Source and title | `hermes chat -q "file the note" --source cli -c "Bender: repo#12" --create-if-missing` | named | listed |

`-c` resumes a session by name, so a new one needs `--create-if-missing` alongside it. Same job, same pull request either way. The flags only decide whether I get to watch, and what the run is called when I look for it.

![One flag keeps a run visible in Hermex and the other gives it a searchable name: without --source a non-TTY run is tagged oneshot and hidden; with --source cli and -c plus --create-if-missing it is listed](/images/posts/if-i-cant-watch-it-it-didnt-run-flags.png)

*Same job, same pull request. `--source` keeps the run visible in Hermex; `-c` gives it a name.*

![Hermex mobile app listing active named Hermes sessions on the Mac mini](/images/posts/trying-a-new-ai-assistant-beside-my-old-one-hermex.jpg)

*Hermex listing active named Hermes sessions on the Mac.*

Claude Code has its own version of the same switch, a remote-control option you turn on when you start a session.

On Sunday both surfaces got tested. Rex created a named Hermes session, "Rex Hermex visibility test", and I saw it in Hermex. The Claude session that filed my note never showed up, because the login behind remote control was rejected at launch. Once that was fixed later in the morning, separate named test sessions connected fine. The window that didn't work was the one the agent said was live.

## Proof for when the window is closed

A window only helps while I'm looking, and most of the time I'm not, which is the whole reason to have agents. So the tester's job is to prove the work with artifacts: for anything on screen that means screenshots at 390 pixels wide, about a phone, and at 1440, about a laptop, embedded in the pull request under a heading called Proof. If the screenshots can't be made, a note saying what was tried and why is enough. A missing screenshot never blocks the work. A claim with no artifact and no note gets marked NOT RUN.

| What the tester hands back | What I count it as |
|---|---|
| Screenshots at both widths under Proof | Proven |
| No screenshots, plus a note on what was tried and why | Noted gap; the work keeps moving |
| "Done," with nothing attached | NOT RUN |

A note costs nothing and tells me where to look. If a missing screenshot blocked the merge, agents would learn to skip the attempt or to fake the picture.

I won't take a confident sentence with nothing behind it. Under the rule, the session should have written "not checked" in that cell. Its other work held up: the note was sitting on the main copy with a record I could read. The window failed and the proof covered for it. The one sentence that claimed a window had nothing behind it.

## Where this loop goes next

This post started as that note, and it brings back a loop I ran a while ago in a Grok Bot room for this blog. One agent recapped the week's engineering work from the logs, which meant GitHub then and means Markdown in my vault now, and pitched post ideas. A critic agent tore the ideas apart and another agent made the images. Rex filed the notes, an agent pulled an idea out of them, and here we are.

The rule carries over to the loop: I ask what the agent left behind. It applies to an agent that says otherwise too, including the one that claimed I was watching.

## One question for any report that says it watched

Any report that says someone watched, checked or approved something is worth one follow-up: where is the window, or what did it leave behind? If the answer is a shrug, the line is a whisper from the middle of the game.
