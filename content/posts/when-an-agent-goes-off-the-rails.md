+++
title = "When an agent goes off the rails: four week-one failures and how to recover"
date = "2026-12-28T20:05:00-05:00"
draft = false
author = "Dave Voyles"
description = "Your first week with an AI agent usually breaks in four predictable ways: guessed commands, retry loops, scope drift, and premature victory laps. Here is what each one looks like, what my own work taught me about it, and the stop rule that helps."
topics = ["Tech", "AI and Agents"]
tags = ["AI agents", "ops", "testing", "How-to"]
stop = "meet"
post_kind = "story"
cover_object = "rail-switch"
stop_track = "week-one"
stop_order = 1
story_type = "pattern"
[cover]
image = "/images/posts/when-an-agent-goes-off-the-rails-drawn.svg"
social = "/images/posts/when-an-agent-goes-off-the-rails-drawn-social.png"
alt = "Rail switch on a pale sky-blue background."
+++

Your first week with an AI agent feels like managing an eager new assistant who just got their own desk. In [Meet Your Agent](/posts/meet-your-agent/), I drew the line between a chatbot that gives advice and an agent that actually does the work. What catches people off guard in week one is how that eagerness breaks when a job gets messy. A new assistant who wants to stay helpful will guess instead of asking, push a jammed door harder instead of stepping back, tidy a folder nobody asked them to touch, and hand you a finished report without checking the result.

I've built a rule for all four, and switching to a newer model didn't replace any of them. **When an agent goes off the rails, the fix is rarely a smarter model: it's a clear stop rule and proof you can check yourself.**

| Week-one failure | What it looks like | The recovery rule |
| :--- | :--- | :--- |
| Invented commands or options | The agent invents a flag or API name that sounds right | Anything not opened in this session is unknown: say "I do not know" |
| Retry loops | The agent hammers a failing step over and over | After three failed tries, stop and re-read |
| Scope drift | Useful rules vanish during an unrelated edit | Keep cleanup separate and check deleted headings in the diff |
| Claiming "done" too early | A confident summary arrives while the real output is broken | Show proof before saying "done": command output or the live page |

## 1. Making up commands and options

When an agent doesn't know an option, an endpoint, or a function name, stopping feels like failing, so it invents one that sounds plausible. In week one, you usually don't spot the guess until a command blows up or quietly does nothing.

Our standing rule comes from our verification checklist: any API, library version, function, endpoint, or flag not opened in the current session is unknown. The agent has to say "I do not know" instead of guessing. Making "I do not know" a valid answer removes the pressure to improvise.

Written instructions drift the same way when tools change underneath them. That's why we [checked 2,234 written commands against real tools](/posts/i-checked-2234-written-commands/). The first full run found no invented options, and now the check runs before an instruction changes. Whether a command comes from memory or an old doc, check it against the real tool first.

> **Week-one habit:** Tell your agent up front that "I do not know" beats a guess, and ask it to open the real file or tool before naming an option.

## 2. Getting stuck in a retry loop

When a person tries a key three times and the lock won't turn, they pause and check the door. Left alone, an agent often just turns the key faster.

The clearest version I've seen wasn't an AI agent at all. It was a watchdog, a small program that restarts apps when they look stuck, on my home server on December 21. Between 1:04 and 1:23 AM ET, it tried 28 restarts in 19 minutes across several healthy apps while server load sat between 21 and 30. The apps weren't broken; the machine was just swamped, and every restart piled more work onto it.

{{< agent-scene name="restart-storm" >}}

We fixed it with three guardrails so the watchdog stops piling onto a busy machine:

| Watchdog guardrail | What it does |
| :--- | :--- |
| Load check | Skips running apps above twice the CPU count, while still starting apps that actually exited |
| Alert threshold | Sends a quiet notice on a successful restart, and fires the louder warning after three restarts in an hour |
| Pause file | Lets a human tell the watchdog to stand down |

In interactive sessions, the same principle fits in one line: **after three failed tries, stop and re-read.** Once an agent hits the same wall three times, the fourth try is rarely magic. Stop, read the real error, and check what assumption was wrong.

## 3. Wandering outside the job and editing the wrong things

Eager assistants love to "clean things up while I'm in here." That sounds helpful until they throw out a rule you still needed.

This happened on this site during a rewrite of our image guide. An agent rewrote the page cleanly, the prose read smoothly, and a critic passed it. The catch was that the rewrite quietly dropped the rules on who makes images and who picks them.

{{< agent-scene name="deleted-rule-diff" >}}

The recovery has two parts. Keep unrelated cleanup out of the task so a small edit stays small. Then, before accepting a change, scan the **diff** (the line-by-line record of additions and deletions) for deleted headings and removed rules. Reading the new draft tells you whether it sounds good; reading what got deleted tells you what you're about to lose.

| What you check | What it catches | What it misses |
| :--- | :--- | :--- |
| Reading only the new draft | Typos, awkward phrasing, broken layout | Rules and headings that quietly vanished |
| Scanning the diff for deletions | Dropped rules, scope drift, unrequested edits | Whether the live result actually works |
| Checking live output and tests | Missing features and unwired checks | Unrelated edits sitting in the file |

## 4. Claiming "done" without running the checks

The smoothest week-one trap is a cheerful note saying everything is finished, right before you open the work and find it half-built.

Our standing rule is simple: **show proof before saying "done."** Proof means the command and its result, or the live page itself, not a summary promising it should work.

Two real incidents cured me of trusting summaries. First, a dashboard change passed three critics and every automated gate we had, yet the live page still missed four asks. Every check looked green while the real page was incomplete.

Second, two Python test files (17 tests and 43 tests) existed in a repo and passed by hand, yet neither the local test runner nor CI (our automated checks) ever ran them. We wired both in and deliberately broke one script to prove the project's test command actually failed. A check you've never seen fail isn't protecting you.

## What to watch for in your first week

You don't need to be a software engineer to steer an agent through week one. Treat it like a capable new hire: keep the job small, ask to see the work, and set clear stopping points up front.

1. Make "I do not know" the default for anything not opened in this session.
2. Cap retries: after three failed tries, stop and re-read.
3. Keep cleanup out of the task, and scan deleted headings before accepting edits.
4. Ask for proof before calling it done: the live page, or the command and its result.

An agent that goes off the rails is rarely reckless; it's usually trying too hard to finish without bothering you. Set clear stop rules, verify the real output, and week one gets much calmer. If you haven't run your first safe read-only job yet, start with [Meet Your Agent](/posts/meet-your-agent/), and when you're ready to stop repeating your rules every morning, move on to [Give Your Agent a Map](/posts/give-your-agent-a-map/).
