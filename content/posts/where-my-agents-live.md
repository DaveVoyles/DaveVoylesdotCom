+++
title = "Twenty-plus containers and agent-operated ops: the computers at home where my AI helpers actually run"
date = "2026-08-04T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "The computers at home where my AI helpers actually run: a small machine that does the thinking, a storage box that holds the files and the front door, and the same care I would give a new on-call engineer."
aliases = ["/posts/docker-homelab-agent-ops/"]
categories = ["Programming", "AI"]
tags = ["Docker", "homelab", "AI agents", "ops", "Azure"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 3
[cover]
image = "/images/posts/docker-homelab-hosts.jpg"
alt = "Mac Mini and NAS on a dark rack with container canisters, the homelab host layer"
caption = "Hosts are part of the product: helpers without a place to run are just prompts."
+++

Movie night in our house depends on a small computer that stays on, not on a chat window.

I run Plex for movies and TV, and I keep a backup of every PC game I have bought over the last two decades, filed by platform and year. If I want to replay something I bought in 2009 and lost the install media for, I find it and pull it down in a couple of clicks. The AI helpers came later. They were bolted onto a setup that already had to work for ordinary reasons, which is a healthier constraint than building a rack to impress an AI audience.

That setup is a homelab: a small, always-on pair of computers in the house, not a laptop demo that dies when I close the lid. One is a Mac Mini M4. It does the thinking, including Plex and the helpers, and it runs those boxed-up apps through OrbStack, a lighter way to run them on a Mac. The other is a Synology NAS, a storage box. It holds the bulk of the files, it keeps download traffic inside a private tunnel, and it is the public front door. I have **20+ containers** across the two, real services, not a slide. A container is a boxed-up app that, if it misbehaves, fails in a smaller space than the whole computer. The count is on the [About](/about/) page because it is a real footprint.

![The small computer does the thinking. The storage box holds the files and the front door.](/images/posts/where-my-agents-live-house.svg)

*Movie night and the helpers sit on the small computer. Files, private-tunnel downloads, and the one front door sit on the storage box.*

This is part 3 of the [Agent production system](/posts/agent-production-system/) series. The previous part is [where a human still has to say yes](/posts/human-approval-merge-button/). On the map: the [Docker host](/about/?node=docker), [Azure](/about/?node=azure), and [dashboards](/about/?node=dashboard).

## Why a place to live matters

Without a host story, "many helpers" collapses into one laptop session, one key, and one human watching a screen.

With one, three things show up. Isolation: a misbehaving box does not take down Plex while someone is mid-episode. Repeatability: the world is a file, not a memory. I call that file a compose file. It says which boxes to start, how they connect, and which secrets they get. When I moved download automation off the Mac Mini and onto the storage box, behind the private tunnel, the move was "point the new computer at the same file and the same secrets," not three months of settings relearned by hand. A surface for control: one health board behind one front door (a reverse proxy, one address instead of a pile of bookmarked port numbers), so "is anything broken" is a glance instead of signing in to two machines.

## What the house actually gets

Twenty-plus is an abstract number until you know what it does on an ordinary night.

| What is running | What the house gets |
| --- | --- |
| Plex | Movie and TV night |
| The game archive, filed by platform and year | A game I bought in 2009, found in a couple of clicks |
| Three small programs that keep the movie library organized | The movie library stays organized without me babysitting it |
| A program that copies shared quality settings | Quality settings stay in sync, so I am not hand-tuning those three |
| One front door and a health board | A glance, instead of signing in to two machines |
| Watchtower, nightly, and only if I opted that service in | Updates that cannot silently move a service I wanted left alone |
| A private tunnel for downloads | If the tunnel drops, those downloads stop instead of spilling out the front door |

![Plex on the Mac mini, a TV grid under the library view](/images/posts/Plex.jpg "Plex running as a real household service on the same computers as the helpers")

*Proof of life, not a product shot. The computers earn their keep on ordinary nights before they do anything with helpers.*

A small program copies community-maintained quality settings into those three. Watchtower updates on a fixed nightly schedule, and only a service I have labeled as allowed to change.

## The boring half, on purpose

I care less about clever tricks than about defaults that assume a mistake:

- Take away powers the app does not need.
- Networks are scoped on purpose, not one flat room where everything can see everything.
- When the workload allows, the app can read its files but cannot rewrite the system files inside its own box.
- Secrets live in per-service files, not one shared blob every box can read.

The download clients, the pieces most exposed to untrusted traffic, talk through a gateway container that holds them inside the private tunnel. If the tunnel drops, the download traffic drops with it. Helpers that can operate these boxes should inherit the same care I would give a new on-call engineer on day one. Least privilege first, not "we will lock it down after something goes wrong."

## A helper operating the house is not chaos

"Agent-operated" means a helper can propose and run routine ops under the same gates as code. It does not mean full control of the machine and good intentions.

1. Plan the change as a concrete description of what is about to happen, not a vague summary of intent.
2. Apply it in isolation where possible: a dry run, or a scoped pass, before anything touches a live service.
3. Pass the same kind of automatic checks that gate a proposed change (engineers call that a pull request, then just "the change").
4. If it cannot be undone with a config restore or a simple restart, stop and wait for a human.

![The wrong path restarts a healthy stack because it felt stuck. The right path is plan, try it in isolation, pass the checks, and stop if you cannot undo it.](/images/posts/docker-homelab-agent-ops-ladder.png "Restart on a hunch is not care. The ladder is.")

*Left answers "how do I look busy?" Right answers "would I have approved this before it ran?"*

If a helper restarts a healthy stack "because it felt stuck," that is not excellence. That is a missing gate. The bar is not "did it do something useful." It is "would I have approved this if I had seen it first."

## Cloud is the other half of delivery

Azure, and the build-and-ship pipelines around it, is where this personal production meets a deadline promise. A service-level agreement is that promise. The homelab is density for helpers and tools. The cloud is reach, and delivery that has to finish. They are complementary, not a logo strip on a résumé.

## What this is not

- Not Xbox-scale infrastructure. Twenty-plus containers on two household computers is a real ops footprint, not a data-center line.
- Not unattended full control. Gated routine ops: plan, isolate, check, escalate. Not a robot with the keys to the machine.
- Not an inventory for its own sake. The table shows the stack earning its keep on ordinary nights. The part worth stealing is the split between computers, the boring defaults, and the ladder.

**Steal this rule:** if you cannot draw where the helpers live, you do not yet have a production system. You have a conversation with nowhere to live.

**Bottom line:** prompts do not host production. Computers, networks, pipelines, and a health board do. Draw the hosts, harden the defaults, and put helper ops on the same gates as code, or admit you are still demoing.
