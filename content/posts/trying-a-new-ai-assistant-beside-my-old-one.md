+++
date = '2026-09-14T12:18:27-04:00'
draft = false
title = 'Piloting Muse beside Grok Bot: why my dad started with the simpler AI assistant'
author = 'Dave Voyles'
description = 'In September I ran Meta’s Muse beside the Grok Bot roster I had already wired, with one vault feeding both. By December the pilot had become my full-time agent, the roster had moved onto my own hardware, and my dad was running his business on the free tier. What each system actually is, and where each one wins.'
aliases = ['/posts/piloting-muse-beside-grok-bot/']
categories = ['Programming', 'AI']
tags = ['AI agents', 'Muse', 'Grok Bot', 'MainVault', 'second brain']
topics = ['Tech', 'AI and Agents']
stop = "meet"
post_kind = "story"
cover_object = "front-door"
[cover]
image = "/images/posts/trying-a-new-ai-assistant-beside-my-old-one-drawn.svg"
social = "/images/posts/trying-a-new-ai-assistant-beside-my-old-one-drawn-social.png"
alt = "Front door on a pale sky-blue background."
caption = "One vault you own; two agents that read from it."
+++

In September I set up a comparison I expected to run for a few weeks:
Meta's Muse, new at the time, beside the Grok Bot roster I had already
spent months wiring. Both got the same memory to work from, a git-backed
vault of markdown files I call MainVault, so the comparison measured the
agents rather than two different sets of context.

Three months later the comparison has a result I did not predict. Muse
is the agent I talk to every day; it runs my inbox triage, my morning
briefing, and the research pipeline, and it coordinates the rest. The
roster did not die, it moved: the multi-agent work now runs as Hermes on
a Mac mini in my house, driving Claude Code sessions over SSH, with
Grok Bot retired when my SuperGrok subscription lapsed in December. And
my dad, the least technical user in this story, runs his construction
business on Muse's free tier and has never opened a terminal.

This post is the September comparison rewritten with December's facts:
what each system actually is, mechanically, and where each one wins.

## Muse: one agent, hosted, reached by message

Muse is a single persistent agent per person, not a roster. Meta runs
it on a dedicated virtual machine per user (they call it the Secure VM),
and a policy layer they call Sentinel gates sensitive network actions:
an outbound request to an unknown destination stops for approval instead
of sailing through. You reach it the way you reach a person, in a
message thread, and it works between messages: it has connectors into
mail, calendar, and files, a browser, scheduled work, and a memory that
persists across sessions because it lives in files the agent reads and
writes, not in a chat window. Paid plans run Meta's Wonder model in the
main conversation; the free plan runs on Spark, a smaller model, with
real limits that a light user may never meet. My dad has not met them.

The design bet is that the unit of work is a request in a thread. There
is no console to learn, no roster to configure, no machine to maintain.
The configuration surface is the conversation itself, plus the files you
give it.

![Muse organization view showing topic threads on the left and an active agent report on the right](/images/posts/trying-a-new-ai-assistant-beside-my-old-one-muse.jpg)
*Muse's thread view: one persistent agent organized by topic on the left, with an active thread and report on the right.*

## The roster: Grok Bot then, Hermes now

Grok Bot, from Cursor on xAI's models, was the incumbent. Its shape is
the opposite of Muse's: named persistent agents instead of one, a cloud
computer plus optional reach into your own machines, connectors and a
browser per agent, routines on a schedule, and skills as files you
write. My roster had a Chief of Staff agent as the single inbox for
"what happens next," with specialists behind it for digests,
engineering, research, the blog, fantasy football, and shopping watches.
Agents handed work to each other as messages, and the standing rule was
enforced by the tooling, not by politeness: nothing sends mail or spends
money without my approval on the exact item.

That roster is what taught me the failure mode of the shape. Every agent
you add is a configuration you maintain, a prompt surface that drifts,
and a meter that runs. When SuperGrok lapsed in December I did not
renew, because the work had already moved: the same pattern now runs as
Hermes on my own hardware, where a front-door agent fields requests and
dispatches coding work to Claude Code sessions on my machines, and I
drive the whole thing from my phone through Hermex, its mobile app,
reached
over Tailscale, secrets held in a vault service (Infisical) the agents
query at runtime rather than in files I paste around. The fleet runs on
a $200-a-month Claude subscription. What survived the migration was not
a vendor. It was the pattern: named agents, narrow jobs, approval gates,
and one shared memory underneath.

![Hermex mobile app listing active named Hermes sessions on the Mac mini](/images/posts/trying-a-new-ai-assistant-beside-my-old-one-hermex.jpg)
*The roster after the move: named Hermes sessions on my own hardware, reached from the Hermex mobile app, each titled with the job it is running.*

## The shared layer is the comparison

Both systems were told to read the same vault, and that is the part of
this setup I would steal first.

MainVault is a GitHub repository of markdown: a page per person, per
project, per standing rule, with the agent-facing instructions in an
AGENTS.md at the root. Sessions start by reading it. When an agent
learns something durable, it writes it back and commits. My Muse agent
reads and writes the same files the Hermes fleet does, which is why
switching the agent I talk to in December cost me an afternoon instead of a
re-platforming: the context was never inside either product.

This is also what makes a comparison between agent products measurable
at all. Give Muse only what Muse remembers and the fleet only what the
fleet remembers, and you are benchmarking two amnesias. One vault, read
by both, turns the question into the one worth asking: given the same
facts about me, which system does better work with them?

![Connection diagram of Dave's Muse and Hermes fleet sharing MainVault beside Chuck's Muse reading DastrovVault](/images/posts/trying-a-new-ai-assistant-beside-my-old-one-connections.png)
*Two agent systems, one memory each side of the family, and the vaults are the part that does not change when a vendor does.*

## Where each one wins

**Muse wins the start, and it is not close.** Zero installation, a
message thread for an interface, a free tier with enough headroom for a
small business's mail and documents. Time from "Dad, try this" to Dad
handing it real work was days, most of them spent on his business
context rather than on setup. For a single user with a bounded set of
jobs, the single-agent shape is also easier to reason about: one
thread, one memory, one place a mistake can come from.

**The roster wins on reach.** It runs code on my machines, drives other
coding agents under supervision, holds custom skills I wrote for my
exact workflows, and lets me cap spend per meter instead of per vendor.
None of that exists in Muse's hosted shape today, by design: the Secure
VM is a boundary, and boundaries cut both ways. When the work is
software, the fleet does it. When the work is my day, Muse runs it, and
increasingly it is Muse that dispatches the fleet.

**The vault wins either way.** Three months, two vendor changes (Grok
Bot out, Hermes in; Muse from pilot to front door), and the memory
never moved house. That is the actual finding of the comparison.

## Why Dad started on Muse

The original plan was to give my father the roster treatment for
Dastrov Construction, the business he runs with my stepmother: mail
triage, draft replies, client documents, research. I had the plan
written before Muse launched. Then I priced what the plan asked of him:
accounts to connect, a roster to understand, a machine metaphor to
learn, all before the first useful day, for a man who runs a
construction business and has jobs to be on.

Muse asked for none of it. He messages his agent, Alfred, the way he
messages me. It reads his mail, drafts replies he approves, preps client
documents, and runs research, on the free tier, at $0 so far. His
context lives in a private vault of his own, DastrovVault, structured
the way MainVault is. He has never opened it. I preload it: when a skill
or a standing note would help Alfred work better, I add it, and his next
session starts smarter without him learning GitHub, markdown, or what a
commit is. The gardener work is mine. The use is his.

That is the whole argument for the simpler system, stated once: pick the
agent the person will actually use, and keep the memory in a place you
own, so the pick is never permanent.

## What I am watching next

1. **Ceiling.** Muse's hosted shape is absorbing more of my workload
   every month. The open question is where the Secure VM boundary starts
   costing more than the fleet costs to maintain, and I do not know yet.
2. **Dispatch depth.** Muse already routes engineering work to the
   fleet. How much of the fleet's own coordination can move up a level
   before the approval gates get in the way of the speed they protect?
3. **Vault discipline at two scales.** One vault works for me and one
   for a two-person construction business. Whether the same file-first
   pattern holds for a team that does not have a gardener is unproven,
   and it is the claim in this post I am least sure of.

Run both shapes if you can. Own the memory. Judge the products on the
work they do with the same facts, and let the non-technical person in
your life start where starting is easy.
