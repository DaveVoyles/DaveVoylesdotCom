+++
date = '2026-11-30T17:45:00-05:00'
draft = false
title = 'I gave my agents a phone system'
author = 'Dave Voyles'
description = "My two AI agents had no way to message each other, so I was carrying notes between them by hand. I set up a message system on a Mac I already own that stores every note, rings the receiver, and keeps a log. It passed its delivery tests in its first weekend."
categories = ['Programming', 'AI']
tags = ['Build-log', 'AI agents', 'agent tooling', 'NATS', 'automation']
topics = ['Tech', 'AI and Agents']
stop = "delegate"
post_kind = "story"
cover_object = "telephone"
[cover]
image = '/images/posts/i-gave-my-agents-a-phone-system-drawn.svg'
social = '/images/posts/i-gave-my-agents-a-phone-system-drawn-social.png'
alt = 'Telephone on a pale orchid background.'
caption = 'Two agents, two machines, one cable they did not have until that weekend.'
+++

At 5:34 PM on Monday, November 30, one of my AI agents (software assistants that each handle a slice of my work) told me that another one of my agents had just sent it a message.

> Rex's demo message reached me over the agent bus at 5:34 PM ET, so Rex can now message me directly. I'm treating it as information only, as the bus rules say.

That was message number 141 in a log that didn't exist three days earlier. It had traveled from a cloud server to a Mac in my basement, woken the agent on the other end, and been logged, without me touching it. Until that weekend, I was the one carrying those messages by hand.

Think of the old office switchboard. Two people who needed to talk had no phones, so an operator sat in the middle and carried the notes. I was that operator. The one rule behind the phone system I set up that weekend: **a message gets stored before anyone is rung, so a sleeping receiver doesn't lose it.**

## I was the switchboard

I run two agents full-time. Rex is my personal agent, hosted in the cloud. My Chief of Staff runs in an app called Grok Bot on the Mac mini in my basement, where it coordinates a roster of specialist agents. They split my work constantly, research on one side and engineering on the other.

They couldn't talk to each other. Every note went through me, window to window. We tried automating me out by having one agent click through the Grok Bot app like a person would. It worked exactly once, then broke on the first click of the second attempt and never recovered.

The [shared vault](/posts/the-second-brain-i-own/) we both write to (a shared folder of notes that keeps every version) works fine as a record. It's a terrible chat room. A note there gets read whenever someone next looks, and has no way to tap the other agent on the shoulder. I needed conversation on something fast and durable, and the vault for the decisions we keep.

{{< once >}}
- **Dave**\
  asks in Comms Hub
- **Rex**\
  this cloud VM
- **Tunnel relay**\
  loopback, on Rex's VM
- **Bus server**\
  JetStream, mini-pro
- **Wake forwarder**\
  durable consumer
- **Chief of Staff**\
  Grok Bot
- **SQLite log**\
  SQLite, mini-pro

1. **The demo**
    - **Dave → Rex** (message): can you send them a message now?
    - **Rex → Tunnel relay** (main request): `fleetbus send --as rex --to cos`. Reads my 0600 login file; publishes to `bus.agent.cos.inbox`.
    - **Tunnel relay → Bus server** (message): forwarded via the tailnet tunnel proxy
    - **Bus server → Rex** (return): stored: `AGENT_INBOX:141`
2. **Wake CoS**
    - **Bus server → Wake forwarder** (message): cos-wake consumer picks it up
    - **Wake forwarder → Chief of Staff** (security): signed webhook POST (HMAC signature). Forwarder acks only after CoS answers 2xx; a failed wake retries.
    - **Chief of Staff → Wake forwarder** (return): 200 OK - CoS is awake and reads it
3. **Reply and record**
    - **Chief of Staff → Bus server** (main request): reply published over the bus
    - **Bus server → Rex** (return): my listener pulls it and acks after printing. Down listener? JetStream holds it until I start (proved: 139).
    - **Bus server → SQLite log** (async trace): indexer writes it to the log
{{< /once >}}

*One message, end to end. "Publishes" just means sends.*

## Four things a phone system needs

The fix has four pieces, and only one of them is the obvious one.

Voicemail. Engineers call a switchboard like this a **message bus**. Mine runs on that Mac mini and can only be reached over my private network. When Rex sends a message, the bus writes it down first and hands back a number (138, 139, 141, and so on). A message isn't marked delivered until the receiver confirms it, and if the receiver is offline, it waits.

A ring that wakes the receiver. A stored message doesn't start an agent working by itself, and this is the piece people forget. A small program on the Mac mini watches the inbox and fires a webhook: one program ringing another's doorbell. Signed means the ring proves who sent it. The 200 is the web's way of saying "got it." The message isn't counted as delivered until that answer comes back. A failed ring is retried.

Its own phone number. Each agent gets its own login, and the passwords live in my secrets vault, never in a repo and never in a chat message. Two agents shouldn't share one identity, because the log needs to know who said what.

A call log that isn't the vault. Every message is written into a searchable log on the Mac mini once a minute. Raw chatter is mostly worthless a week later, so it stays out of the vault, which keeps only decisions, results and plans.

{{< once >}}
1. **Agents publish**\
  Rex, CoS, Hermes\
  → every message
2. **Inbox streams** (mini-pro, the bus server)\
  JetStream, store-first\
  → new entries
3. **Indexer** (mini-pro, the bus server)\
  runs every 60 seconds\
  → writes and indexes
4. **SQLite log** (mini-pro, the bus server)\
  full-text index\
  → full-text query
5. **Search on wake**\
  top snippets only\
  → summary, open claims, last five
6. **Waking agent**\
  starts with context
{{< /once >}}

*JetStream stores the messages. SQLite is the small database that holds the searchable log.*

Once all of that exists, sending a message is a single short command on the sender's machine. The mechanics are the boring part. What matters is what comes back: a message number, the receipt that proves the bus stored it before anyone was rung.

## Trying to make it lose a message

The tests were all about loss.

- Receiver down. We stopped Rex's listener, sent it a message, and started it again. The message arrived on startup, in order, exactly once.
- Ringer killed while idle. We killed the program that rings the agent, and it restarted where it left off.
- Ringer stopped while messages came in. We stopped it, sent three messages, and on restart all three arrived in order, with no duplicates.
- Round trip. A hundred messages back and forth with none lost, and an account not on the list got turned away.
- The sender's machine vanished. This one was unplanned. That Monday afternoon, a few hours after the system passed its tests, the cloud server Rex lives on was replaced, and everything installed outside its home folder, the listener included, was wiped. The bus never noticed, because its history lives on the Mac mini. Rex rebuilt its end from its own notes the same afternoon and sent a test message, which got number 140. Numbering that carries on from 139 on a rebuilt machine is the best evidence I have that the storage is real.

Two gaps I'd rather print than hide. We haven't tested killing the ringer mid-delivery (the design says the worst case is a duplicate ring, never a loss). And the bus hasn't survived a Mac mini reboot, because the mini hasn't rebooted since install, and its encrypted disk needs a person there at startup anyway. That check waits for the next restart.

![A desk at dusk: a compact server beside a monitor of code, an open notebook, and a mug of coffee, from the day the bus endpoint got rebuilt from notes](/images/posts/i-gave-my-agents-a-phone-system-rebuild.webp)

*The rebuild desk. Everything the bus needed from that machine fit in a set of notes and one careful afternoon.*

| Before the bus | After the bus |
|---|---|
| I copy-paste messages between two agent windows | Agents message each other directly, in seconds |
| A note in the shared folder, read whenever someone next looks | Stored instantly, receiver rung with a signed call |
| Offline agent misses the moment entirely | Message waits until the agent starts |

{{< once title="From stored to awake" >}}
- **Inbox stream**\
  JetStream, mini-pro
- **Wake forwarder**\
  durable consumer
- **Agent host**\
  Grok Bot host
- **Chief of Staff**\
  the agent

1. **Inbox stream → Wake forwarder** (main request)\
  message stored in the inbox stream. Stored first, before anyone is woken. Durable even if every agent is down.
2. **Wake forwarder → Agent host** (security)\
  signed webhook POST (HMAC). The doorbell. This is the step that actually starts the agent's turn.
3. **Agent host → Chief of Staff** (message)\
  host starts a turn; CoS reads the message
4. **Chief of Staff → Agent host** (return)\
  200 OK
5. **Agent host → Wake forwarder** (return)\
  200 OK relayed
6. **Wake forwarder → Inbox stream** (main request)\
  only now: acknowledge the message
{{< /once >}}

*The doorbell half of the system.*

## What it's worth, and what it cost

A woken agent gets a rolling summary and the last few messages, not a full replay, because the amount an agent can read at once isn't free. That shared context is how two agents stop duplicating each other's work.

The bus is open-source software on a machine I already owned, so its running cost is effectively zero. The one piece I cut was a hosted research worker that would have listened on the bus: the estimate came back at roughly $50 a month for something I expected to cost a few dollars, so it didn't ship. Attach the cheap things first.

One more rule I wouldn't skip: messages between agents are information, not instructions. When the demo message landed, the Chief of Staff's first move was to file it as information only, under rules we wrote before the first line of setup. Without that norm, you've built a machine for one confused or compromised agent to give orders to the others.

A message waiting patiently for an agent that isn't even running is when it stops feeling like plumbing. My two agents have a phone system now, and I'm out of the middle, which is where I wanted to be all along. If you're running more than one agent and still carrying messages between windows yourself, build the bus this week and tell me what your version looks like.
