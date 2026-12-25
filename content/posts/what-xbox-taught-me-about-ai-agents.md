+++
title = "From Xbox SLAs to agent fleets: what shipping games under deadline taught me about running AI helpers"
date = "2026-08-07T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "What shipping games under a deadline taught me about running AI helpers: know the path to done, keep the deadline promise, and put a human on anything you cannot undo."
aliases = ["/posts/xbox-slas-to-agent-fleets/"]
categories = ["Career", "AI"]
tags = ["Xbox", "TPM", "AI agents", "SLA", "platform"]
topics = ["Tech", "Career and Students", "AI and Agents"]
series = ["Agent production system"]
series_weight = 4
stop = "delegate"
post_kind = "story"
cover_object = "game-controller"
[cover]
image = "/images/posts/what-xbox-taught-me-about-ai-agents-drawn.svg"
social = "/images/posts/what-xbox-taught-me-about-ai-agents-drawn-social.png"
alt = "Game controller on a pale orchid background."
caption = "Same pressure, different nouns: a fixed deadline promise versus gated, right-sized work."
+++

I used to run platform programs at Xbox, including the pipeline that publishes a game package. The title was senior technical program manager. People hear that and picture a calendar full of status meetings. At its best the job was the opposite: know what is actually on the path to done, what can kill the ship window, which teams are blocked on which contract, and when a green dashboard is lying.

The publishing pipeline had a deadline promise. A **service-level agreement** is the deadline or uptime promise. I am a **former** Senior Technical Program Manager at Xbox and Microsoft. The past tense is on purpose. It still explains how I design systems of AI helpers.

A clever model can write a change in thirty seconds. It cannot, by itself, own the decision of whether that change is allowed to touch production, and it should not be asked to. The helpers inherit that muscle. They do not replace it.

{{< once title="Anatomy of a governance-first agent fleet architecture" >}}
**Governance layer:** Microsoft Entra Agent ID, Accountable Sponsor

Agent lifecycle flow

1. **Task intake**
    - Task Board (ADO/Jira)
    - Inbox (Outlook)
    - Cron/Schedule (ADO/Jira)
    - Chat (Teams/Slack)
2. **Scheduling & orchestration**
    - Orchestrator
    - State Database
    - Guardrails Config
3. **Execution (Managed Actors)**
    - Permissions Boundary
    - Tools with Permissions (Read, Write, Approve)
4. **Observability & audit**
    - Proof-of-Work Artifacts
    - Quality Gates (CI for Content)
    - Human-in-the-Loop Approval
    - Audit Logs

> Governance sits above the conveyor: intake, coordinate, run, audit
{{< /once >}}

## The numbers I will stand behind

These are from programs I led, and they are on [About](/about/). They are not helper metrics. They are why my defaults look like a program, not a playground.

- Retiring an old commerce path that still carried roughly $50M a year, with zero downtime
- A publishing pipeline rebuilt from 12 hours to a 30-minute target
- 10+ years across Xbox, CSE, DX/DPE, and Reactor, the other groups listed with Xbox on the About page
- Delivery across 12+ engineering groups on high-stakes platform work

The commerce program is the clearest example. Retiring a path that still carried real revenue is not a "migrate when convenient" story. Every cutover step either had a hard pass-or-fail check, or it stopped and waited for a human with the authority to say go. Nobody shipped on "looks fine to me." The deadline promise was the scoreboard. The gates were the product.

Publishing had the same shape at a different speed. Getting a game package from "ready" to "live" was a 12 hours to a 30-minute target problem: long tails, handoffs across teams, and a window that did not care how confident the person felt. The work was not "make people type faster." It was "remove every step that is not a real check, and make every real check automatic or explicitly owned."

{{< once title="Ready to live" >}}
- **Before**
    1. Ready
    2. Long handoffs: **12 hours**
    3. Live
- **After**
    1. Ready
    2. Only real checks: **30-minute target**
    3. Live
{{< /once >}}

*Same package. The long tail was the handoffs that were not real checks.*

![Xbox Partner Center game setup: which devices a game supports, Xbox Live options, and the sandbox for a store product](/images/posts/xbox-partner-center-game-setup.jpg "Publishing is a real surface: product setup, device families, sandboxes")

Helpers make the typing cheap. They do not make the judgment free.

This is part 4 of the [Agent production system](/posts/agent-production-system/) series. The previous part is [where the helpers live](/posts/where-my-agents-live/). The map is the [agent production cluster](/about/?cluster=agents), especially the [coordinator](/about/?node=orchestrator), the [checks](/about/?node=eval), and [human approval](/about/?node=human).

## Same day, two systems

On an Xbox-scale day the shape was:

1. One outcome everyone could point at ("package live in the window," or "commerce path cut over with zero downtime").
2. One person who owned the path to done, not twelve status threads pretending ownership was shared.
3. Dependencies written as contracts, not vibes ("team B cannot start until this interface is frozen").
4. Risk that changed behavior: force-rank what kills the window, and put a human on anything you cannot undo.
5. After an incident, the fix went into the playbook, not onto a sticky note.

On a day with AI helpers, the nouns change and the shape does not:

1. One work order: a board card, a plan deliverable, or one proposed change (engineers call that a pull request, then just "the change").
2. A coordinator that holds the path until the checks pass.
3. A planner and specialists with clear contracts, instead of one giant prompt that does everything badly.
4. Automatic checks for what a machine can judge, and a human for anything you cannot undo.
5. When something burns (a rate limit, a collision, a bad change that almost shipped), the fix goes into policy, not into memory.

If you only copy the tools and not the governance, you get a demo that will not survive a bad Tuesday.

## What transfers

| Xbox / platform work | A system of AI helpers |
|----------------------|------------------------|
| Someone owns the path to done | A coordinator holds the path until the checks pass |
| Maps of which team is waiting on which team | A planner and specialists with clear contracts |
| The deadline promise and the publish window | Checks, including the automatic checks, that must finish |
| Risk and a go or no-go | A human on anything you cannot undo |
| One outcome, agreed | One work order for the crew, not twelve chat threads |
| The incident fix goes into the playbook | The incident fix goes into policy |

Read the left column as habits from shipping platform software under pressure. Read the right column as where those habits land when the energetic juniors are models.

## Builder hands, or it goes abstract

I still build: the 20+ container host, helpers, sports tech, coaching tools. Program craft without builder hands goes abstract, process for its own sake that engineers correctly ignore. Builder hands without program craft go fragile, clever systems that cannot survive a bad Tuesday.

The 20+ container host from [part 3](/posts/where-my-agents-live/) is not a side hobby bolted onto a résumé. It is where those defaults meet a real machine: isolation, repeatability, only the access each job needs, and a place for helpers to live that is not "my laptop and a prayer." Cloud pipelines are the same idea at a larger scale. Delivery has to finish under something that feels like a deadline promise, not a demo clock.

> Helpers move work. Controls, and someone who owns the path to done, keep it real. Same as shipping platform systems at scale.

## What does not transfer

Tighten the claim, do not inflate it:

- Holding one path, instead of a fog of parallel chat, transfers.
- When a check is ambiguous, the line **stops rather than guesses**. That transfers.
- Escalation you have actually practiced transfers. So does writing the incident fix into policy so the same burn does not recur.
- Treating public claims as a gated surface transfers. That is the next post.
- Personal helper ops are not Xbox global traffic.
- A homelab is not a substitute for multi-team design at Microsoft scale.
- Extending and operating open-source helper stacks is not original authorship of those stacks.
- Not every helper action is unattended.

If a sentence makes the system sound more impressive than the evidence, it does not ship. That is the same rule that kept the About metrics honest, and it is the subject of the next post.

**Bottom line:** the transfer is about discipline, not making a résumé sound bigger. The models will change. The need for a path to done, and for a line that stops rather than guesses, will not.
