+++
title = "From Xbox SLAs to agent fleets: what shipping games under deadline taught me about running AI helpers"
date = "2026-08-07T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "What shipping games under a deadline taught me about running AI helpers: one path to done, checks that have to pass, and a person on anything you cannot undo."
categories = ["Career", "AI"]
tags = ["Xbox", "TPM", "AI agents", "SLA", "platform"]
topics = ["Tech", "Career and Students", "AI and Agents"]
series = ["Agent production system"]
series_weight = 4
aliases = ["/posts/xbox-slas-to-agent-fleets/"]
[cover]
image = "/images/posts/xbox-monolithic-slas-to-agent-fleets.jpg"
alt = "Diagram comparing a fixed, oversized deadline promise with helpers that scale to the work in front of them"
caption = "Same pressure, different nouns: a fixed deadline on the left, and helpers sized to the work on the right."
+++

A game package was either live in the window, or it was not. The clock did not care how busy the teams felt, or how confident the person who hit submit was. I used to ship under that clock at Xbox. It is still how I run AI helpers.

I am a **former** Senior Technical Program Manager at Xbox and Microsoft. Past tense on purpose. People hear the title and picture a calendar full of status meetings. The job, when it was working, was the opposite: know the path to done, know what can kill the ship window, know which team is blocked on which promise, and know when a green dashboard is lying.

Teams write that promise down as a **service-level agreement**, the deadline or the uptime you have agreed to hit. After this I will just call it the deadline. The painful version of the job is noticing what breaks if a step breaks, before an outage teaches it to you.

A clever model can write a change in thirty seconds. It cannot own the decision to let that change touch the live system, and it should not be asked to. The helpers inherit the old muscle. They do not replace it.

![Work comes in, a coordinator assigns it with guardrails, the work runs, and a person can still audit what happened](/images/posts/xbox-governance-first-agent-fleet.jpg "The careful shape: intake, assign, run, then look")

*Work comes in, someone coordinates it, the work runs, and a person can still see what happened.*

## The numbers I will stand behind

These come from programs I led, and they are on my [About](/about/) page because I will not publish a number I will not stand behind.

- Retiring an old commerce path that still carried roughly **$50M** a year, with zero downtime.
- Rebuilding game publishing from **12 hours** down to a **30-minute** target.
- **10+ years** at Microsoft, on Xbox and in three other groups (CSE, DX/DPE, and Reactor). The job was the same in each: get a platform shipped across teams.
- Delivery across **12+ engineering groups** on high-stakes platform work.

Those are not scores for the helpers. They are why the defaults look like a program, not a playground.

Commerce is the clearest case. Retiring an old way to take payment, while the revenue was still real, is not a migrate-when-convenient story. Every cutover step had a hard pass-or-fail check, or it stopped and waited for a person with the authority to say go. Nobody shipped on "looks fine to me." The deadline was the scoreboard. The checks were the product.

Publishing had the same shape, faster. A game package from "ready" to "live" took 12 hours, and the target was 30 minutes: a long tail, handoffs between teams, and a window that did not care how sure anyone felt. The work was not to make people type faster. It was to drop every step that is not a real check, and to make every real check either automatic or owned by a person.

![Publishing a game, before and after: 12 hours from ready to live, then a 30-minute target where every real check is automatic or owned by a person](/images/posts/xbox-publish-timeline.svg)

*Twelve hours was the old trip. Thirty minutes was the target. Anything that was not a real check came out.*

The publishing screen underneath that deadline is not a feeling. It is a product, a set of devices, and a test space.

![The real publishing screen: which devices a game supports, the Xbox Live options, and the test space for a store product](/images/posts/xbox-partner-center-game-setup.jpg "Publishing is a real screen, not a feeling")

The helpers make the typing cheap. They do not make the judgment free.

This is part 4 of the [series on how I run that system](/posts/agent-production-system/). The part before it is [where the computers live](/posts/where-my-agents-live/).

## Same day, two systems

An Xbox-scale day had one outcome everyone could point at, one owner for the path to done, dependencies written as promises rather than vibes, risk that changed what we did, and a fix that went into the playbook instead of onto a sticky note.

A day with the helpers has the same shape. One piece of work. A coordinator holds the path until the checks pass (on the map, the [orchestrator](/about/?node=orchestrator)). One helper plans, and specialists take clear pieces, instead of one giant prompt that does everything badly. A machine decides what a machine can decide. A person decides anything you cannot undo: the [checks](/about/?node=eval) and the [human yes](/about/?node=human). When something burns, the fix goes into the rules.

Copy the tools without that governance and you get a cool demo, then a fragile Tuesday.

| What I did on the platform | Where it lands with helpers |
|---|---|
| Someone owns the path to done | The coordinator holds that path until the checks pass |
| A map of which team waits on which team | A planner and specialist helpers, with clear contracts |
| A deadline and a publish window | Checks, including the automatic ones, that have to finish |
| Risk, and a go or no-go | A person approves anything you cannot undo |
| Everyone aligned on one outcome | One piece of work, not twelve chat threads |
| The fix goes into the playbook | The fix goes into the rules and the checks |

The left column is what shipping under pressure already feels like. The right column is where it lands when the junior engineers with infinite energy are models.

## Builder hands, or it goes abstract

I still build: the computers at home, the helpers, sports tools, coaching tools. Program habits without builder hands turn into process for its own sake, and engineers correctly ignore it. Builder hands without those habits produce clever systems that die on a bad Tuesday.

The **20+** boxed programs in [the previous part](/posts/where-my-agents-live/) are where the habits meet a machine that has to stay up. A failure stays small, the setup can be rebuilt, each program gets only the access it needs, and the helpers live somewhere other than my laptop and a prayer. The cloud is the same idea at a bigger scale: finish against a real deadline, not a demo clock.

> Helpers move the work. The checks, and a person who owns the path to done, keep it real. Same rule as shipping a platform at scale.

## What carries over, and what I will not pretend

| Carries over | Does not, and I will not pretend it does |
|---|---|
| One path to done, not a fog of chats | My setup is not Xbox's global traffic |
| When a check is unclear, the work stops rather than guesses | A household stack is not an organization at Microsoft scale |
| A practiced handoff to a person | Not every helper action runs with nobody watching |
| The fix written into the rules | Extending and operating an open-source stack is not having written it |
| Public claims have to pass a check (the next part) | A bigger sentence than the evidence does not ship |

The transfer is the discipline, not a bigger résumé. That same rule keeps the numbers on the About page honest.

**Bottom line:** if you want helpers that survive contact with production, learn from people who have already shipped against a deadline they had to hit. The models will change. The need for a path to done, and for a stop when a check cannot decide, will not.
