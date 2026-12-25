+++
title = "Twenty-plus containers and agent-operated ops: the computers at home where my AI helpers actually run"
date = "2026-08-04T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "The computers at home where my AI helpers actually run: a small machine that does the thinking, a storage box that holds the files and the front door, and the same checks I would want on any change."
categories = ["Programming", "AI"]
tags = ["Docker", "homelab", "AI agents", "ops", "Azure"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 3
aliases = ["/posts/docker-homelab-agent-ops/"]
stop = "run"
post_kind = "story"
cover_object = "house"
[cover]
image = "/images/posts/where-my-agents-live-drawn.svg"
social = "/images/posts/where-my-agents-live-drawn-social.png"
alt = "House with two computers inside on a pale amber background."
caption = "The helpers need a place to run. These two machines are that place."
+++

Movie night is what this setup had to survive first.

Before any AI helper lived here, I had a small always-on setup in the house. People call that a **homelab**: services that keep running after the laptop lid closes, not a demo that dies with the screen. Mine runs Plex, so we can watch movies and TV. The helpers were bolted on later, onto something that already had a normal-person job. That is a healthier constraint than building a rack to impress an audience.

Helpers need somewhere to live. A chat window hides that. A house does not.

I run **20+** boxed programs, split across two machines. A container is the box: the program plus what it needs, so it runs the same way anywhere, and a failure stays smaller than "the whole computer." The count is on my [About](/about/) page because it is a real footprint, not a laptop demo.

The small computer is a Mac Mini M4. It does the thinking, the heavier programs and the helpers. Those boxes run under OrbStack, a lighter way to run them on Apple silicon than the usual desktop app. The storage box is a Synology. It holds the files, keeps download traffic inside a private tunnel, and owns the front door.

![Two machines in the house: the Mac Mini does the thinking, and the Synology holds the files and the front door](/images/posts/where-agents-live-house.svg)

*The Mini does the thinking. The storage box holds the files, the front door, and the downloads that have to stay in a tunnel.*

This is part 3 of the [series on how I run that system](/posts/agent-production-system/). The part before it is [why a person still has the last say](/posts/human-approval-merge-button/).

## Why the split matters

Without a place to run, "many helpers" is one laptop session, one key, and one person watching a terminal.

A misbehaving box does not take down movie night mid-episode. What breaks, if this one breaks, is that box.

The setup can be rebuilt from a file, not from memory. That file, Compose, says which boxes to start, how they connect, and which secrets they get. When I moved download automation off the Mini and onto the storage box, the move was "point the new machine at the same file and the same secrets," not three months of settings I had to remember.

I can also see what is broken without logging into both machines. A reverse proxy is the one front door, so I am not keeping a different address for every service. A status page behind it makes "is anything down" a glance. On the map, that is the [home computers](/about/?node=docker), [Azure](/about/?node=azure) where the work meets the cloud, and the [status pages](/about/?node=dashboard). The pages support the system. They are not the point.

## What the household actually gets

| What is running | What the household gets |
|---|---|
| Plex | Movie and TV night |
| Sonarr, Radarr, and Prowlarr | Software that organizes the movie library, so I am not babysitting it |
| Recyclarr | Quality settings stay in sync, instead of the same dropdown tuned by hand in three apps |
| The front door and the status page | One place to enter, and one glance to see if anything is broken |
| Watchtower | Overnight updates only for services I have labeled as allowed to change. Pinned ones stay put |
| The VPN gateway | Downloads stay in the tunnel. If the tunnel drops, they stop, instead of leaking out the front door |

![Plex on the Mac Mini, a grid of TV shows in the library view](/images/posts/Plex.jpg "Movie night, on the same machines as the helpers")

*Ordinary nights first. The setup earns its keep before it does anything for the helpers, which is what makes the defaults below more than theory.*

## Assume a mistake

I care less about clever tricks than about defaults that assume something will go wrong.

Where it can, a program does not get extra powers it does not need. Networks are separate on purpose, not one flat space where every box can see every other box. When the work allows it, a program can read its files but cannot rewrite the base of the box. Secrets live in a file for that one service, not in one pile every box can read.

The download clients are the pieces that touch traffic I do not trust. They go out through a VPN gateway, a box whose job is to hold that traffic in the tunnel. If the tunnel drops, the downloads stop with it.

Helpers that can operate these boxes should get the caution I would give a new on-call person on day one: only the access the job needs, not a promise to lock it down after something breaks.

## A helper operating it is not the same as nobody watching

A helper may propose and run routine work under the same checks as any other change. It does not get full control of the machine.

1. Plan it. A concrete description someone could compare with today's setup, not a vague intention.
2. Try it off to the side. A dry run, or a small staged pass, before it touches a live service.
3. Pass the automatic checks, the same idea as a test that has to pass before a proposed change goes in.
4. Stop and ask a person if it cannot be undone, or if it is unclear. A restored config or a simple restart can undo a mistake. Anything else waits.

![The wrong path restarts a healthy stack because it felt stuck. The right path is plan, try it off to the side, pass the checks, and ask a person if it cannot be undone](/images/posts/docker-homelab-agent-ops-ladder.png "Restarting a healthy stack is not the job. The ladder is.")

*Left side: how do I look busy? Right side: would I have approved this before it ran?*

Restarting a healthy stack because it "felt stuck" is a missing check. The bar is whether I would have said yes if I had seen it first.

## The cloud half, and the limits

The cloud is not a logo strip. Azure, plus the automatic build-and-ship steps on GitHub or the same shape of pipeline beside it, is where the home setup meets a deadline you have to hit. People write that kind of promise down as a service-level agreement. Home is the helpers and the tools, close by. The cloud is the part that has to last.

Three limits I would rather print than smooth over.

| Not this | What I mean |
|---|---|
| Xbox-scale infrastructure | Two household machines are a real footprint, not a data-center line |
| Unattended control | Routine work stays on the ladder. Irreversible work waits for a person |
| A pile of product names | Steal the split, the cautious defaults, and the ladder |

Draw the split before you add helpers. Rebuild from files and secrets, not from memory and a login. No extra powers, separate networks, secrets per service, risky traffic in the tunnel. Then the ladder, the same shape as [the human yes](/posts/human-approval-merge-button/).

**The rule:** if you cannot draw where the computers are, you do not yet have a production system. You have a conversation with nowhere to live.

**Bottom line:** a prompt does not host the work. The boxes, the networks, the build-and-ship steps, and the status page do. Draw the two machines, keep the defaults cautious, and put helper work through the same checks as any other change. Or admit you are still demoing.
