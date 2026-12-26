+++
date = "2026-09-26T20:17:41-04:00"
draft = false
title = 'Two brains, two jobs: why I split my AI helpers into an engineer and an assistant'
author = 'Dave Voyles'
description = 'In September 2026 I split my agent setup into two local brains: Bender (Hermes) for engineering and Maya (OpenClaw) for personal assistant work. Bender moved onto the Mac mini Pro in September, Maya was retired in October, and the review-and-merge rule changed in November, but the role-split pattern survived.'
categories = ['Programming', 'AI']
tags = ['Pattern', 'Build-log', 'agents', 'role-split', 'Hermes', 'OpenClaw', 'CI', 'smoke-tests']
topics = ['Tech', 'AI and Agents']
aliases = ['/posts/two-brains-bender-maya/']
stop = "delegate"
post_kind = "story"
cover_object = "pager"
[cover]
image = "/images/posts/two-ai-helpers-two-jobs-drawn.svg"
social = "/images/posts/two-ai-helpers-two-jobs-drawn-social.png"
alt = 'Pager on a pale orchid background.'
caption = 'Two jobs, two doors. One brain that does everything is a coordination problem dressed as convenience.'
+++

In September 2026 I stopped trying to run one agent for everything and split my setup into two named brains: **Bender**, an engineering orchestrator running on Hermes, and **Maya**, a personal assistant running on OpenClaw. One conversational surface for pull requests, Slack, calendar reminders, and lacrosse pickup had turned into a noisy hallway where coding work leaned on assistant shortcuts, calendar traffic interrupted engineering runs, and "the process is up" stopped meaning either job was actually working.

Three months later, the specific stack from September is gone, while the split itself is still how I run things. Bender moved from the base Mac mini to the Mac mini Pro on September 22, 2026, four days before this post's date, and for the three weeks until Maya retired the two brains shared that machine. Maya and OpenClaw were retired on October 13, 2026, because the process sat unused while holding a 12 GB heap on the Pro. The base Mac mini stayed dedicated to Docker services. Today the personal-assistant job runs on Meta's Muse in a hosted virtual machine, Bender runs under `launchd` on the Pro as the engineering orchestrator, and the old "reviewer never merges" bot pipeline has been replaced by a simpler author-lands rule with a mandatory fresh read on code changes. This post is what the original split was, what broke when I tried to combine the roles, and what survived the transition.

## Why one mega-agent fails at role boundaries

The failure mode with a single agent is not capability. Modern models can write a patch and draft a calendar invite in the same session. The failure mode is conflation: one identity holds merge-adjacent repository access and household logistics, sits behind a shared gateway that remixes intent, and reports healthy because the daemon is running.

When both jobs share one prompt surface and one gateway, failures rhyme. Docs drift because "Hermes" means engineering on one host and general chat on another. A convenience gateway starts answering for both jobs in one voice, so the router becomes the product. On the operational side, a single process cannot fail closed on the right job when nobody agreed which job a request belonged to. Separate roles make separate failures visible: you can fail closed on a missing CI credential without taking down reminders, and a green calendar check never pretends to prove the engineering door answered.

## What the September split looked like

In September, the settling move was deliberate and boring: name the two jobs, put the two brains on separate hosts, park the shared gateways, and verify each door with a live challenge. The two-host part did not last the whole way. Bender started on the base Mac mini beside the Docker homelab, and on September 22 it moved to the Mac mini Pro where Maya already lived. From then until Maya retired on October 13 the two brains shared one host.

- **Bender (engineering orchestrator).** Hermes, which I extend and operate rather than author, running on the base Mac mini alongside the 20+ Docker-container homelab, then on the Mac mini Pro from September 22. Named after the Futurama robot; the name and the job are mine, not the upstream platform.
- **Maya (personal assistant).** OpenClaw on the Mac mini Pro, handling calendar and assistant logistics with no merge authority.
- **Direct doors.** Shared chat gateways (Slack, Telegram, and Buzz) were parked so requests entered the intended brain directly instead of passing through one lobby.
- **Capability smokes.** Instead of checking whether a daemon was running, a smoke script sends a fresh one-time nonce and requires that specific brain to echo it back. The mechanics are below.
- **Isolated review CI.** Unattended pull-request review ran on its own self-hosted GitHub Actions runner label, failed loudly when review credentials were missing, and never merged approved work; a separate bot run landed it.

![Connections diagram showing Dave using direct doors to Bender (Hermes) on the base Mac mini and Maya (OpenClaw) on the Mac mini Pro, parked shared gateways, live nonce checks on both brains, Bender's September 22 move to the Pro, and the isolated review CI runner feeding a separate merger bot run](/images/posts/two-ai-helpers-two-jobs-connections.png "Two brains, two doors, and for the last three weeks of the split, one shared host.")

*Two brains, two doors, and for the last three weeks of the split, one shared host.*

![Bender, my engineering agent's name, after the Futurama robot](/images/posts/two-brains-bender-maya-bender.png "sm")

## What changed between September and December

Running the split in production exposed which parts were durable architecture and which parts were accidental complexity.

| Layer | September 2026 | December 2026 |
|---|---|---|
| Engineering brain | Bender (Hermes) on the Mac mini, moved to the Mac mini Pro on Sept 22 | Bender (Hermes) under `launchd` on the Mac mini Pro |
| Assistant brain | Maya (OpenClaw) on the Mac mini Pro | Meta's Muse on a hosted Secure VM (after OpenClaw retired Oct 13 and SuperGrok lapsed in Dec) |
| Hosts | Both brains on the Mac mini Pro from Sept 22 to Oct 13; base Mac mini ran Docker | Mac mini Pro runs the engineering brain; base Mac mini dedicated to Docker services (20+ containers) |
| Capability smoke | Nonce echo against both local brains | `pa-smoke.sh` nonce echo against the active Hermes profile on the Pro |
| Merge rule | Reviewer bot approves on its own runner; separate bot run lands | Author lands via `bin/land` once CI is green; code PRs require one fresh read from a non-author login |

Three changes drove that table:

1. **Moving Hermes to the Pro (September 22, 2026).** The Mac mini Pro (M4 Pro) became the single home for the engineering orchestrator and its subagent profiles, while the base Mac mini stayed dedicated to Plex and Docker services. One Hermes install runs at a time; moving it beat duplicating it. Maya was already on the Pro, so from September 22 until she retired on October 13 both brains ran on one machine, and her 12 GB heap was the largest thing on it.
2. **Retiring Maya and OpenClaw (October 13, 2026).** OpenClaw was unloaded from `launchd` because it was unused and was the Pro's largest memory consumer at a 12 GB heap. Grok Bot and Meta's Muse took over the personal-assistant and chief-of-staff work, and when my SuperGrok subscription lapsed in December, Muse became the daily front door for mail, briefings, and research.
3. **Simplifying landing (November 24, 2026).** Maintaining a separate reviewer-dispatch pipeline and a separate bot run to press merge added queue latency for no clear gain, so the dedicated review runner went with it. Today, the author lands its own pull request with `bin/land` once required GitHub Actions checks are green, and an automated `launchd` job (`com.fleet.autoland`) calls `bin/land` every 30 seconds for eligible pull requests.

## Nonce smokes: proving a door answered today

The piece of the September design I would steal first is the capability smoke. "The process is up" only tells you a PID exists. A wedged event loop, an expired OAuth token, or a misconfigured profile can all look green to a process supervisor.

My smoke script (`pa-smoke.sh`) generates a fresh nonce on every run (`PONG-<YYYYMMDD>-<random>-HX`), reads `~/.hermes/active_profile`, and prompts the active Hermes brain to return that exact token and nothing else. Exit status is 0 only when the exact nonce comes back before the timeout; any timeout, abort, or missing token fails. Every line of captured output passes through a credential redactor before reaching the terminal, and the probe delivers nothing to any chat channel.

With OpenClaw retired, only one local brain needs that script today, because Muse is a hosted service reached by message thread. The principle did not change: cache-free challenge-response proof beats a heartbeat.

## Fail-loud CI and the current landing rule

In September, the engineering gate had three parts: a dedicated self-hosted GitHub Actions runner for review, a fail-loud check when review credentials were missing, and a hard split between the reviewer and the merger.

Only one of those three survives intact. The dedicated review runner was retired on November 24, 2026, along with reviewer dispatch, and the reviewer/merger split folded into a single author-lands rule. The runner-label point below is a current operational rule for the fleet, not a September survivor.

- **Runner labels have to match online hosts.** An unmatched self-hosted Actions runner label queues silently and looks like slowness instead of a broken deployment. Every machine in the fleet carries explicit runner labels so jobs land where intended. The label list stays out of this post.
- **Missing credentials still fail loudly.** A missing secret and a passing check must never produce the same green status. If a check is skipped, it skips with a named reason.
- **Code changes still require a second pair of eyes, without a separate merger bot.** Under the current landing rule, `bin/land` checks a single code-versus-prose gate (`lib/land_gate.py`, which fails closed to code). A code pull request cannot land until a trusted login other than the author posts a fresh read (`Fresh read:` or `Verdict: SHIP` citing the current head SHA). A prose or config change needs no read. The author's own approval clears nothing, and a `BLOCK` or changes-requested review stops the merge.
- **Human approval stays on the hard stops.** Five action classes still stop for my explicit yes in every repository: a secret committed or printed, published history rewritten (force-push or deleting `main`), anything made public or sent as me outside the fleet, money spent, and anything destroyed with no verified way back.

## Failure modes the role split prevents

Even after swapping OpenClaw for Muse, moving Hermes onto the Pro, and retiring the separate merger bot, the same seven failure modes still show up whenever someone collapses roles back into one surface:

1. **Mega-agent prompt soup.** Adding longer instructions to one agent does not create a boundary; it creates a longer prompt that still conflates permissions.
2. **Gateway as product.** A shared router is useful until every request exits in one voice and hides which backend answered. Keep direct doors and park noisy gateways.
3. **Same-host thrash.** Running heavy container workloads, assistant daemons, and engineering sessions on one box shares memory pressure and blast radius. The three weeks when both brains shared the Pro, and OpenClaw's 12 GB heap there, were a concrete reminder.
4. **Smoke theater.** Treating "daemon running" as healthy hides dead credentials and hung sessions.
5. **Silent green on missing credentials.** If a review or check job cannot authenticate, fail loudly instead of passing by default.
6. **Self-certified code merges.** Letting the author of a code diff certify its own review removes the only independent check before `main`. Require a fresh non-author read pinned to the head SHA.
7. **Wrong-brain routing.** Calendar work hitting the engineering door, or a repo change hitting the assistant, should fail visibly instead of guessing.

## What carried over

If you are wiring your own agents, you do not need my host names or my exact stack. The parts that survived three months of churn are narrow:

- Define the split in one sentence: one brain engineers, one brain assists.
- Keep a boundary when permissions and blast radius differ, whether that is a second host or a separate role.
- Park shared gateways once they blur which agent is answering.
- Make missing CI credentials fail loudly, and require a fresh non-author read on code pull requests before they land.

No private hostnames, IP addresses, or credential values belong in a public write-up. The stack changed twice between September and December, and it will probably change again. Splitting the jobs, keeping direct doors, and proving each door actually answered is the part that kept working.
