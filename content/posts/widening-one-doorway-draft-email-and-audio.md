+++
date = "2027-01-01T20:15:00-05:00"
draft = false
title = "Drafts before send, plans before pay"
author = "Dave Voyles"
description = "One pattern for graduating an AI agent past read-only access without handing over Send or billing: put a free, inspectable staging step in front of every irreversible action, shown on Gmail reply drafts and ElevenLabs audio plans."
categories = ["Programming", "AI"]
tags = ["AI agents", "automation", "security", "How-to"]
topics = ["Tech", "AI and Agents"]
stop = "equip"
post_kind = "story"
stop_track = "safe-starts"
stop_order = 3
story_type = "pattern"
cover_object = "draft-tray"
[cover]
image = "/images/posts/widening-one-doorway-draft-email-and-audio-cover.jpg"
social = "/images/posts/widening-one-doorway-draft-email-and-audio-cover-social.jpg"
alt = "Studio still life of a cream letter tucked halfway out of an unsealed deep-violet envelope with a fountain pen in a brushed-aluminum pass-through tray, beside a minimalist white audio unit with five violet-ringed rotary dials and one frosted preview button."
+++

Once you trust an AI assistant with read-only access, the next question comes quickly: how do you let it actually prepare real work without handing over the keys to things you cannot undo? In Stop 4 (`equip`), that jump usually stalls at the exact same line. Most real-world agent actions carry one of two everyday risks: reputation risk (words leaving under your name) or spend risk (an API call burning credits).

Email and generated audio look unrelated on the surface, yet they are two test cases of the exact same pattern. Picture a service counter with a pass-through tray under the glass. Whether the assistant is writing a reply to a colleague or sketching background music for a short video, it prepares a free, inspectable staging artifact and slides the tray forward. A person checks what sits in the tray and owns the final click.

**Widen one doorway at a time, put a free staging step in front of the irreversible click, and guard the staging step against silent bugs.**

| Doorway | Irreversible risk | Free staging step | Staging bug caught | Final gate |
|---|---|---|---|---|
| Gmail replies | Reputation (sending bad words under your name) | Fresh reply draft anchored to latest inbound message | In-place draft edits stripped the signature and risked detaching the thread | Human reads and clicks Send |
| Generated audio | Spend (billing for the wrong length or vocals) | Zero-credit structured composition plan before compose | Dropped no-vocals flags and a 30s brief summing to 180s of chunks | Code refuses mismatch; human approves spend |

## Doorway 1: Reputation risk, and why email gets drafts instead of Send

On September 7 and September 11, 2026, we moved our inbox assistant one notch past read-only triage. It still could not send messages on its own. Instead, it gained permission to create a **reply draft** sitting in Gmail, waiting for a person to review the wording and click Send.

Our first live test uncovered an API trap right away. Even a safe staging step can break quietly. When the assistant updated an existing draft's body in place, the mail service stripped the account's Gmail signature and risked breaking the reply off its original conversation thread. On screen the body text looked fine until you spotted the blank bottom margin and the orphaned subject line.

Four simple rules closed the gap. Create a fresh reply draft anchored to the latest inbound message so the thread and account signature stay intact. Whenever wording needs a rewrite, discard the old draft and build a fresh reply draft instead of editing in place. Omit manual name sign-offs because the account signature already supplies one. Ban hollow filler closings like "Appreciate you," so every note reads like a real colleague rather than a canned script.

{{< agent-scene name="reply-draft-signature-guard" >}}

*Updating an existing draft stripped the signature and risked splitting the thread; a fresh reply draft keeps both.*

| Approach | Thread | Signature | Risk |
|---|---|---|---|
| Edit draft in place | Can detach | Stripped | High, easy to miss |
| Fresh reply draft | Anchored to latest message | Kept intact | Low, human sends |
| Manual paste-only | Human-handled | Client-added | Lowest |

Reading and hitting Send remain human jobs, and certain school or external mail stays strictly manual paste-only where no assistant writes a draft at all.

## Doorway 2: Spend risk, and why audio gets a blueprint before billing

Gmail solved reputation risk by putting a reversible draft in front of Send. Generated audio for short videos raises the twin problem: spend risk, where a single API call bills you immediately for a track that misses the brief. We applied the exact same pass-through tray pattern to the ElevenLabs Music API on November 24, 2026, starting with a strict **source order**. First check our owned or licensed library. Second check a stock library. Generate new audio only as a last resort when neither library holds what the project needs.

When generating audio, never pass artist names, song titles, or copyrighted lyrics into the prompt. The service rejects those requests with a plan error anyway, and audio-reference clips are reserved strictly for music you own, roughly 30 seconds long, never for swapping one artist's genre onto another track.

Instead, translate a reference feel into five **style dimensions**. Any omitted slot falls back to generic defaults, so writing all five gives you repeatable results instead of surprise elevator music. We also pin the model to `music_v2_5` because `music_v1` retires on January 31, 2027.

| Dimension | Write down | If skipped |
|---|---|---|
| Era and subgenre | Decade and scene | Generic background pop |
| Tempo and key | Pace and mood | Drifts from the cut |
| Rhythm and bass pocket | Beat and low end | Rigid, stiff pulse |
| Instrumentation and texture | Named instruments | Synthetic preset pads |
| Mix, dynamics, and vocals | Arc and vocal rule | Swells or surprise singing |

Just as we split drafting from sending in Gmail, we split planning from spending in audio. Before calling the paid compose endpoint, we call the structured **composition plan** endpoint first. It lays out up to 30 chunks, each 3s to 120s long, totaling 3s to 600s, with positive and negative style tags attached to every section. That planning call costs zero generation credits (it is only rate-limited), so you can inspect every section before any billable audio renders.

And just like editing a Gmail draft in place broke the staging step silently, hardening that audio blueprint on December 31, 2026 caught two real bugs that would have quietly burned credits. First, an instrumental brief came back with singing when drafted sections dropped the no-vocals flag. Second, a 30-second brief whose sections summed to 180 seconds would bill for 180 seconds of audio.

Both checks now sit ahead of the paid doorway. Every section in an instrumental brief must carry an explicit no-vocals flag, and any mismatch between the requested length and the sum of the section lengths fails the run before a paid compose request ever leaves the computer.

{{< agent-scene name="audio-plan-before-pay" >}}

*The free composition plan catches dropped no-vocals flags and runaway totals before any paid compose call.*

| Bug caught December 31 | Failure | Guardrail |
|---|---|---|
| Singing on instrumental | Section dropped no-vocals flag | Require no-vocals on every chunk |
| 30s brief billing 180s | Drafted chunks summed to 180 seconds | Refuse mismatch before compose |

## One habit for any doorway you widen next

Both doorways share the same shape, and both still leave real gaps open today. Draft-only email still needs a person to read each message and hit Send, with restricted school and external mail kept manual paste-only. On audio, the December 31 instrumental and length guardrails passed unit tests on disk and still await their first live paid API run to prove the remote service obeys every section flag in practice.

Before widening any read-only doorway for your team (email, audio, invoices, posts, or bookings), run four quick checks:

1. Does the assistant produce a free, reversible staging artifact instead of executing the irreversible click?
2. What silent bug could corrupt that staging artifact (a stripped signature, a dropped flag, a wrong total) before you notice?
3. Which high-stakes items stay manual paste-only or off-limits altogether, written down before you turn anything on?
4. Do automated checks catch dropped flags and size or budget mismatches across every single chunk before anything ships or bills?

Mistakes stay cheap behind glass. Slide one draft tray out at a time, inspect the free blueprint before paying, and keep your hand on the final button.
