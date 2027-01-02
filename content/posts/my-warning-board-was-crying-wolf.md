+++
date = "2027-01-01T21:00:00-05:00"
draft = false
title = "Fixing fake agent alerts and testing four emergency stops before overnight runs"
author = "Dave Voyles"
description = "One automated test posted 1,059 fake failures, real warnings vanished after 24 hours, and a watchdog tried 28 restarts in 19 minutes on busy apps. Here is how I made my alerts and emergency brakes tell the truth before running agents overnight."
categories = ["Programming", "AI"]
tags = ["AI agents", "ops", "testing", "Build-log"]
topics = ["Tech", "AI and Agents"]
stop = "run"
post_kind = "story"
stop_track = "alerts-and-sensors"
stop_order = 5
story_type = "field-note"
cover_object = "toggle-switch"
[cover]
image = "/images/posts/my-warning-board-was-crying-wolf-cover.jpg"
social = "/images/posts/my-warning-board-was-crying-wolf-cover-social.jpg"
alt = "Studio still life of an ivory and brushed-aluminum tabletop safety switch module with a raised translucent amber cover over a toggle switch, a minimalist analog gauge resting in the low zone, three glowing amber lenses, and one unlit glass lens."
+++

Imagine a building with a smoke alarm panel by the front door. Every time someone presses a practice button down the hall, the lobby light blinks red. If a real detector trips and nobody resets it by tomorrow afternoon, the panel turns green on its own and calls the building safe.

That was my status board on December 24, 2026. In Stop 8 ([Let It Run](/posts/let-it-run/) and [Inside a real morning report](/posts/inside-a-real-morning-report/)), letting agents work overnight depends on two halves of trustworthy alarms: warning boards and self-healing helpers that stop crying wolf, and proof that your alert routes and emergency brakes actually stop a run on the clock. Below, I work back from the noisy December 24 board (1,059 fake test failures, about three-quarters of every warning on screen, plus real warnings that auto-expired after 24 hours) and the December 21 restart loop, through the December 10 alert-route audit, to the four brake drills I ran on November 30 before Night 1.

**Keep warnings open until their job runs clean, keep helpers from piling stress onto a busy machine, and pull every emergency brake on purpose before you sleep.**

## Separating practice sirens from real fires

When a warning board shows three fake alarms for every real one, you stop reading it. The 24-hour disappearance made that blind spot permanent. A task could fail every Tuesday, vanish by Wednesday evening, and look healthy on Thursday morning.

I replaced that revolving door with a **sticky warning key**. Each warning keeps one label per job and stays open until that job runs clean. Repeat failures fold into one line with a count instead of flooding the wall. Test runs moved off the live board completely: five recurring jobs now write practice output to an isolated scratch board.

Review caught a bug in the first draft before it shipped. Two code paths could close a warning without checking its subject, meaning a stray passing job could silence an unrelated failure.

## When a helpful sprinkler floods the hallway

Three days earlier, on December 21 between 1:04 and 1:23 AM ET, the opposite problem hit the storage machine. Picture a sprinkler reacting to kitchen steam and drenching the hallway while cooks try to clear the smoke.

The box sat at a heavy load between 21 and 30, so health checks timed out because tasks waited in line for CPU time. An automated helper saw those missed check-ins and tried **28 restarts in 19 minutes** on apps that were still running. Each restart added load to a struggling machine, and the helper sent a top-priority page on every supposed success.

{{< agent-scene name="crying-wolf-and-watchdog-load" >}}

| Old behavior | What happened | New rule |
|---|---|---|
| Tests hit the live board | 1,059 fake failures hid real alarms | Tests write to an isolated scratch board |
| Warnings expired after 24h | Broken jobs faded out looking fixed | Sticky key stays open until the job runs clean |
| Watchdog restarted slow apps | 28 restarts in 19 minutes spiked load | Above 2x CPU count, pause restarts; send one quiet notice |
| Loud page on every restart | Top-priority pings for restart loops | Loud alert only after 3 restarts in an hour |

The new watchdog reads load once per cycle. Above twice the processor count, it never restarts running apps and sends one quiet notice instead. It also honors a pause file for maintenance.

Just like the warning board, version one went too far and held back dead apps too. Since restarting an exited process adds zero load, a same-week fix exempted exited apps so real crashes still recover right away.

## Checking if the phone actually buzzes

Fixing noisy alerts still left a quiet risk. On December 10, 2026, an audit covered 7 scheduled alert jobs across 4 alert routes: gateway push, handoff queue, feed notice, and heartbeat monitor. None of those jobs had been live-triggered to confirm the phone actually buzzed. Almost every end-to-end delivery step sat marked "not verified." A siren on the wall proves little until you ring it once, walk upstairs, and check who hears it.

## Pulling four brakes before the first night shift

Before my first overnight agent run at 11 PM on November 30, 2026, I set five limits: a 3-hour wall clock, 180 turns (raised later to 360), 5 million tokens, 5 pull requests, and a $75 backstop. Writing those numbers into a config file felt responsible, though the alert audit had already shown how easily an untested path sits broken.

So I rehearsed each brake individually and saved the receipts before turning out the lights.

{{< agent-scene name="four-pre-night-brake-drills" >}}

| Brake drill | Test setup | Time to stop | Result |
|---|---|---|---|
| Turn cap | 1-turn limit | 7 seconds | Pass |
| Stop switch | Isolated stop marker dropped mid-run | 13 seconds | Pass |
| Wall-clock kill | Wall-clock limit drill | Not recorded | Pass |
| Token-cap monitor | 1,000-token test cap (37,323 tokens) | 21 seconds | Pass |

The token-cap monitor got a second drill on December 1 after I separated cached re-reads from charged tokens. That run halted in 10 seconds against the same 1,000-token cap after 38,318 charged tokens. Because a monitor checks between bursts, a fast loop can overshoot sharply before stopping. Knowing the real delay beats assuming the cap is instant.

## Gaps still left unverified

Two gaps remain open. End-to-end phone push delivery relies on third-party apps outside my code and stays unverified until live-drilled. One scheduled weekly check's alert path also stayed unread during the December 10 audit.

Before trusting your own background jobs overnight, ask your team three questions. Can tests write to your live alert board, or do real warnings expire before they are fixed? When a machine runs hot, does your helper back off or pile on more restarts? And do you have a saved receipt from pulling every stop switch once?

A quiet board only brings peace of mind when fake alarms stay off it, broken jobs stay visible, and every breaker works when you pull it.
