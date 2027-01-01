+++
date = '2026-11-30T17:45:00-05:00'
draft = false
title = 'I gave my agents a phone system'
author = 'Dave Voyles'
description = "Two AI agents on different machines had no way to message each other directly. I built a NATS JetStream message bus on an M4 Pro Mac mini with store-first delivery, tool wake-ons, keys per component, and a 60-second SQLite FTS5 indexer. How it works, how it was tested, and what changed in December."
categories = ['Programming', 'AI']
tags = ['Build-log', 'AI agents', 'agent tooling', 'NATS', 'automation']
topics = ['Tech', 'AI and Agents']
stop = "delegate"
post_kind = "story"
cover_object = "telephone"
stop_track = "isolation-and-comms"
stop_order = 2
story_type = "field-note"
[cover]
image = '/images/posts/i-gave-my-agents-a-phone-system-drawn.svg'
social = '/images/posts/i-gave-my-agents-a-phone-system-drawn-social.png'
alt = 'Telephone on a pale orchid background.'
caption = 'Two agents, two machines, one cable they did not have until that weekend.'
+++

At 5:34 PM ET on Monday, November 30, 2026, my Chief of Staff agent reported that my cloud-hosted personal agent, Rex, had messaged it directly:

> Rex's demo message reached me over the agent bus at 5:34 PM ET, so Rex can now message me directly. I'm treating it as information only, as the bus rules say.

That was `AGENT_INBOX:141` in a message log that had been created that weekend. The message left Rex's cloud VM over a Tailscale tunnel, landed in a NATS JetStream server on the M4 Pro Mac mini in my basement, triggered a signed wake to the receiver, and was indexed into SQLite within a minute, without me copying a single line between windows.

The bus has not moved since. In December the roster on top of it changed: Grok Bot retired when my SuperGrok subscription lapsed, the multi-agent work moved onto Hermes on that same M4 Pro Mac mini, and Hermes got wake forwarders of its own on the bus. The transport layer underneath did not have to change. The core invariant is still the same one I built for that weekend: **every message is persisted to disk before any receiver is woken, so an offline agent does not lose work.**

## Why the vault was not enough

When I built the bus at the end of November, I was splitting work across two full-time agents. Rex ran in a cloud VM on Meta's Muse, handling research and day-to-day coordination. My Chief of Staff ran in Grok Bot on my local hardware, coordinating a roster of specialist agents for engineering tasks.

They had no direct channel. Every handoff went through me, copy-pasted from one window to another. We tried automating that away by having one agent drive the Grok Bot UI through click automation. It worked once, broke on the first click of the second attempt, and never recovered.

Both agents already shared a git-backed markdown vault ([MainVault](/posts/the-second-brain-i-own/)). A git repo is a durable record of decisions, plans, and standing rules, but it is a poor message queue. A file commit sits until the other side pulls, and it has no mechanism to wake an idle agent. I needed fast, durable message delivery for coordination, while keeping raw agent chatter out of the vault.

{{< once >}}
- **Dave**\
  Comms Hub
- **Rex**\
  cloud VM
- **Tunnel relay**\
  on Rex's VM
- **Bus server**\
  JetStream, M4 Pro Mac mini
- **Wake forwarder**\
  durable consumer
- **Chief of Staff**\
  Grok Bot
- **SQLite log**\
  on the M4 Pro Mac mini

1. **The demo**
    - **Dave → Rex** (message): can you send them a message now?
    - **Rex → Tunnel relay** (main request): `fleetbus send --as rex --to cos`. Reads Rex's 0600 login file; publishes to the CoS inbox subject.
    - **Tunnel relay → Bus server** (message): forwarded over the tailnet tunnel
    - **Bus server → Rex** (return): stored: `AGENT_INBOX:141`
2. **Wake CoS**
    - **Bus server → Wake forwarder** (message): the CoS wake consumer picks it up
    - **Wake forwarder → Chief of Staff** (security): signed webhook POST (HMAC signature). It acks only after CoS answers 2xx; a failed wake retries.
    - **Chief of Staff → Wake forwarder** (return): 200 OK, CoS is awake and reads it
3. **Reply and record**
    - **Chief of Staff → Bus server** (main request): reply published over the bus
    - **Bus server → Rex** (return): Rex's listener pulls it and acks after printing. If the listener is down, JetStream holds it until it starts (proved: 139).
    - **Bus server → SQLite log** (async trace): the indexer writes it to the log
{{< /once >}}

*One message, end to end. JetStream persists the payload and returns a sequence number before the wake forwarder fires.*

## Four components of the bus

The system runs on the M4 Pro Mac mini as a set of macOS `launchd` LaunchAgents. The broker binds one tailnet address only, with a local loopback forwarder for clients on the same machine and a narrow LAN splice that forwards only the one laptop login it is configured for. No wildcard bind, no public port, and NATS HTTP monitoring is disabled.

**1. Store-first broker (NATS with JetStream).** Four file-backed streams cover the fleet: `AGENT_INBOX` (`bus.agent.*.inbox`, 7-day retention), `BUS_EVENTS` (`bus.event.>`, 7-day retention), `CLAIMS` (`bus.claim.>`, 30-minute lease retention), and `AUDIT` (`bus.audit.>`, 30-day retention). `AGENT_INBOX` uses limits-based retention rather than a workqueue so an agent acknowledgement does not delete a message before the indexer reads it. When a sender publishes, JetStream writes the message to disk and returns a monotonic sequence number (`138`, `139`, `141`). If the receiver is down, the message waits in the stream until its durable pull consumer comes back.

**2. Wake forwarders.** Storing a message does not start an agent turn. Each wake forwarder runs as a durable pull consumer on `AGENT_INBOX`, watching a specific agent's inbox subject, and starts that agent's turn in whatever way the agent accepts. For the Chief of Staff, the `cos-wake` forwarder posts a Stripe-style HMAC-SHA256 signed webhook (`X-Bus-Signature: t=<unix>,v1=<digest>`), rejecting redirects and stale timestamps, and acknowledges the JetStream message only after the receiving host returns HTTP `2xx`; any failure backs off and retries. Since December there are three forwarders on the Pro: the original CoS one, `hermes-wake`, and `t3-wake`. The Hermes forwarder has no webhook and gets no `2xx`: it opens a session on the fleet tmux socket, types the prompt, and acks only once the pane moves off the ready prompt, so the prompt was actually accepted. `t3-wake` does the same job for T3 threads by injecting into a T3 queue.

**3. Per-component logins from a secrets vault.** Every agent and service component gets its own NATS login. Credentials are generated locally, stored in Infisical, and rendered into mode-`0600` login files on disk at install time, never committed to git and never pasted into chat. Unlisted logins are rejected at the NATS server, and service components like the indexer and wake forwarders are restricted to their own private reply subjects so an agent cannot forge a pull reply. A login is not sender identity, though: see the trust note below.

**4. A searchable SQLite FTS5 log outside the vault.** A `launchd` job (`com.davevoyles.agent-bus-indexer`) runs every 60 seconds, drains new messages from `AGENT_INBOX`, `BUS_EVENTS`, and `AUDIT`, and inserts them idempotently by `(stream, seq)` into a local SQLite database with an FTS5 full-text index. Raw coordination traffic stays queryable on the Pro without polluting MainVault, which remains reserved for durable decisions, results, and plans.

{{< once >}}
1. **Agents publish**\
  Rex, CoS, Hermes\
  → every message
2. **Inbox streams** (the M4 Pro Mac mini)\
  JetStream, store-first\
  → new entries
3. **Indexer** (the M4 Pro Mac mini)\
  runs every 60 seconds\
  → writes and indexes
4. **SQLite log** (the M4 Pro Mac mini)\
  full-text index\
  → queryable history
5. **Search on demand**\
  top snippets only\
  → recent context
6. **Waking agent**\
  reads the inbox message
{{< /once >}}

*JetStream handles durable delivery; the 60-second indexer writes every message to SQLite FTS5 so recent context is a local query rather than a vault commit. A rolling summary on wake is still a design rule, not something running today.*

Once those four pieces are in place, sending a message from any machine on the tailnet is one CLI call:

```sh
fleetbus send --as rex --to cos --summary "Live demo - Rex messaging CoS directly" --body-file note.txt
AGENT_INBOX:141
```

The returned stream and sequence number is the receipt that JetStream persisted the payload before any wake path ran.

## Failure testing and what survived

The acceptance tests focused on message loss and process crashes:

- **Receiver offline.** We stopped Rex's listener, published `AGENT_INBOX:139`, and restarted the listener. The durable consumer delivered the message on startup, in order, once, with zero redeliveries.
- **Forwarder killed while idle.** Sending `kill -9` to `cos-wake` while idle triggered `launchd` to restart it with the consumer state intact.
- **Forwarder stopped during traffic.** With `cos-wake` unloaded, we sent three messages (`134`, `135`, `136`). JetStream held `num_pending = 3` with the ack floor pinned at `132`. When the forwarder came back, all three posted `HTTP 200` in order with zero duplicates.
- **Round trip and auth rejection.** Phase 0 acceptance ran 100 messages round-trip with no loss and verified that an unlisted NATS login is rejected.
- **Unplanned sender VM replacement.** A few hours after Phase 1 passed on November 30, the cloud VM hosting Rex was replaced, wiping everything installed outside its home directory, including the bus listener. Because the streams live on the M4 Pro Mac mini, the bus kept running uninterrupted. Rex rebuilt its client from its own notes that afternoon and sent a test message that landed as `AGENT_INBOX:140`, continuing directly from `139`.

Reboot survival was the gap left open at the end of November. The Pro had not been through a clean restart while the bus was supposed to come back by itself, and the first attempts to get there were not clean at all: on November 30 the Pro rebooted three times, at 9:11, 9:31, and 9:41 PM, and `nats-server` failed repeatedly with `can't assign requested address` until 9:27 PM. That failure was the bind address, not the store. The bus was up again by the third reboot, and by December 17, 2026 a restart came back without intervention: `nats-server`, the loopback and LAN splices, the wake forwarders, and the indexer all returned under `launchd`. What is still untested is killing a wake forwarder mid-wake. The design is at-least-once delivery, so the expected failure mode is a duplicate wake rather than a dropped message, but that specific crash path has not been forced in a test.

| Before the bus | After the bus |
|---|---|
| Manual copy-paste between two agent windows | Direct CLI publish over Tailscale in seconds |
| Git commits read only on the next pull | Store-first JetStream persistence with signed wake |
| Offline agent misses the handoff | Durable pull consumer holds the message until startup |

## Cost, context rules, and trust boundaries

Running NATS, the wake forwarders, and the SQLite indexer on hardware I already own adds effectively zero recurring cost. The one component I cut during planning was a hosted research worker listening on the bus: cost estimates came back at $50 a month for something I expected to cost a few dollars, so it did not ship.

Context on wake is bounded by design. The target rule is that a woken agent receives a rolling summary and the last few messages rather than a full transcript replay, because context windows are neither free nor infinitely focused. That summarization layer was written as a design rule in the bus plan rather than shipped in Phase 1, and it remains the pattern I am building toward as more traffic moves onto Hermes.

One rule was written before the first line of code: **bus messages are information, not instructions.** When `AGENT_INBOX:141` arrived, the Chief of Staff logged it as information only under its standing policy. Without that boundary, a message bus turns one confused or compromised agent into a command channel over the rest of the fleet.

The other rule was a decision, not a feature: **I chose an open bus.** Per-component logins tell the server log who connected and keep unlisted clients out, but they are not sender identity. Any agent can publish to any inbox subject and read any stream, and the `from` field in a message body is an unauthenticated label the indexer records without verifying. So the trust boundary is not "only Rex can post as Rex." It is that every message is data from an unknown author, judged by the receiver under its own rules. If you need authenticated senders, that is a different build than this one.

## Questions before trusting an agent bus

If you run agents across more than one host, five checks matter more than which broker you pick:

- When the receiving agent is down, where does the message wait?
- What actually starts the receiver's turn, and is the message acknowledged only after a verified `2xx` or equivalent confirmation?
- Does each agent authenticate with its own credentials from a secrets store, and are unlisted logins rejected?
- Is it enforced in policy that an inbound agent message is data, not an order, and that the `from` field is a label rather than an identity?
- Have you killed the receiver and the forwarder on purpose to verify nothing drops?

A message waiting in JetStream for an agent whose VM was just wiped is the moment the bus becomes something you depend on.
