+++
date = "2027-01-01T20:15:00-05:00"
draft = false
title = "Letting agents draft Gmail replies and preview audio before spending credits"
author = "Dave Voyles"
description = "Widen an agent's access one doorway at a time by keeping email reply drafts anchored safely and checking free audio composition plans before spending a single credit."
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

By the end of this guide, you will have a repeatable recipe for turning a read-only AI assistant into a safe drafter without giving up Send or the credit card. We tested the same pattern across two everyday doorways: email replies and generated audio. Both carry a different kind of risk if an assistant runs too far ahead, yet both respond to the same simple habit.

Picture a service counter with a pass-through tray under the glass. The assistant reads incoming slips, prepares a draft reply or a written song blueprint, and slides the tray forward. A person reads what sits in the tray and decides whether to mail it or pay for it. **Widen one doorway at a time, and put a free, reversible draft step in front of every action you cannot undo.**

## Step 1: Let it place email drafts, never press send

On September 7 and September 11, 2026, we moved our inbox assistant one notch past read-only triage. It still could not send messages on its own. Instead, it gained permission to create a **reply draft** sitting in Gmail, waiting for a person to review the wording and click Send.

Our first live test uncovered an API trap right away. When the assistant updated an existing draft's body in place, the mail service stripped the account's Gmail signature and risked breaking the reply off its original conversation thread. On screen the body text looked fine until you spotted the blank bottom margin and the orphaned subject line.

Four simple rules closed the gap. Create a fresh reply draft anchored to the latest inbound message so the thread and account signature stay intact. Whenever wording needs a rewrite, discard the old draft and build a fresh reply draft instead of editing in place. Omit manual name sign-offs because the account signature already supplies one. Ban hollow filler closings like "Appreciate you," so every note reads like a real colleague rather than a canned script.

{{< agent-scene name="reply-draft-signature-guard" >}}

*Updating an existing draft stripped the signature and risked splitting the thread; a fresh reply draft keeps both.*

| Approach | Thread | Signature | Risk |
|---|---|---|---|
| Edit draft in place | Can detach | Stripped | High, easy to miss |
| Fresh reply draft | Anchored to latest message | Kept intact | Low, human sends |
| Manual paste-only | Human-handled | Client-added | Lowest |

Reading and hitting Send remain human jobs, and certain school or external mail stays strictly manual paste-only where no assistant writes a draft at all.

## Step 2: Describe the feel without borrowing a song

On November 24, 2026, we added ElevenLabs Music API guardrails starting with a strict **source order**. First check our owned or licensed library. Second check a stock library. Generate new audio only as a last resort when neither library holds what the project needs.

When generating audio, never pass artist names, song titles, or copyrighted lyrics into the prompt. The service rejects those requests with a plan error anyway, and audio-reference clips are reserved strictly for music you own, roughly 30 seconds long, never for swapping one artist's genre onto another track.

Instead, translate a reference feel into five **style dimensions**. Any omitted slot falls back to generic defaults, so writing all five gives you repeatable results instead of surprise elevator music. We also pin the model to `music_v2_5` because `music_v1` retires on January 31, 2027.

| Dimension | Write down | If skipped |
|---|---|---|
| Era and subgenre | Decade and scene | Generic background pop |
| Tempo and key | Pace and mood | Drifts from the cut |
| Rhythm and bass pocket | Beat and low end | Rigid, stiff pulse |
| Instrumentation and texture | Named instruments | Synthetic preset pads |
| Mix, dynamics, and vocals | Arc and vocal rule | Swells or surprise singing |

## Step 3: Check the free blueprint before spending credits

Next, we split planning from spending. Before calling the paid compose endpoint, we call the structured **composition plan** endpoint first. It lays out up to 30 chunks, each 3s to 120s long, totaling 3s to 600s, with positive and negative style tags attached to every section. That planning call costs zero generation credits (it is only rate-limited), so you can inspect every section before any billable audio renders.

Hardening that blueprint step on December 31, 2026 caught two real bugs that would have quietly burned credits. First, an instrumental brief came back with singing when drafted sections dropped the no-vocals flag. Second, a 30-second brief whose sections summed to 180 seconds would bill for 180 seconds of audio.

Both checks now sit ahead of the paid doorway. Every section in an instrumental brief must carry an explicit no-vocals flag, and any mismatch between the requested length and the sum of the section lengths fails the run before a paid compose request ever leaves the computer.

{{< agent-scene name="audio-plan-before-pay" >}}

*The free composition plan catches dropped no-vocals flags and runaway totals before any paid compose call.*

| Bug caught December 31 | Failure | Guardrail |
|---|---|---|
| Singing on instrumental | Section dropped no-vocals flag | Require no-vocals on every chunk |
| 30s brief billing 180s | Drafted chunks summed to 180 seconds | Refuse mismatch before compose |

## Where a person still holds the button

Two gaps remain open today. Draft-only email still needs a person to read each message and hit Send, with restricted school and external mail kept manual paste-only. On audio, the December 31 instrumental and length guardrails passed unit tests on disk and still await their first live paid API run to prove the remote service obeys every section flag in practice.

Before widening a read-only doorway for your team tonight, run four quick checks:

1. Does the assistant place a fresh draft instead of sending or editing an older draft in place?
2. Which threads stay manual paste-only, written down before you turn anything on?
3. Is there a free preview endpoint you can inspect before spending credits?
4. Do your checks catch dropped flags and length mismatches across every single chunk?

Mistakes stay cheap behind glass. Slide one draft tray out at a time, inspect the free blueprint before paying, and keep your hand on the final button.
