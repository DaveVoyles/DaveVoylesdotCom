+++
title = "How I run an agent production system"
date = "2026-07-24T12:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "The map of my agent production system as it runs in December 2026: Hermes on an M4 Pro Mac mini dispatching Claude Code sessions over SSH, 20+ containers and Infisical underneath, fail-closed eval gates with a fresh non-author read on code, and the five actions that still wait for my yes."
categories = ["Programming", "AI"]
tags = ["AI agents", "Docker", "Azure", "orchestration", "TPM"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 0
stop = "delegate"
post_kind = "guide"
cover_object = "conveyor-belt"
layout = "guide"
[cover]
image = "/images/posts/agent-production-system-drawn.svg"
social = "/images/posts/agent-production-system-drawn-social.png"
alt = "Conveyor belt on a pale orchid background."
caption = "One coordinator, a team of agents, checks on the work, and a human with the final say."
+++

Most "AI agent" demos stop at a chat box: one model, one conversation, one
answer. What I run is the other shape. A request becomes a job, the job gets
assigned to an agent working in its own checkout, the result has to pass
automated checks before it counts, and five classes of action still stop for
my yes.

I wrote the first version of this map in July 2026. The shape has held; the
parts have moved. Azure App Service and Container Apps are deleted (September
2026), the Grok Bot roster that used to run engineering is retired, and the
multi-agent work now runs as Hermes on an M4 Pro Mac mini, dispatching Claude
Code sessions over SSH, with Meta's Muse as the agent I talk to during the
day. This page is the written version of the interactive map on my
[About page](/about/), restated with December's parts.

## The path a job takes

Work arrives as an issue, a board card, or a message to the front door. The
front door is Hermes, persona name Bender, running on the Mac mini Pro as a
set of `launchd` services. It reads the repo's `CONTEXT.md` and the
agent-facing instructions in the `AGENTS.md` at the root of MainVault, the
git-backed repository of markdown I keep my notes and standing rules in,
before it plans anything. Then it hands one slice of the job to a Claude Code
session on one of my machines over SSH, inside a dedicated `tmux` session in
its own `git worktree`, so two sessions working at once cannot trample each
other's checkout. The worker commits on its own branch, runs the tests, and
opens a pull request. GitHub Actions runs the required checks on the head
SHA, and a code pull request also waits for a fresh read from a login that is
not the author. Then `bin/land` merges it: one REST squash merge pinned to the
head SHA. Anything on the five-stop list below never enters that path; it
waits for me.

![Connections diagram showing Dave messaging Muse (Rex) and Hermes (Bender), both reading and committing to MainVault, Hermes dispatching Claude Code sessions over SSH and Tailscale, sessions reading secrets from Infisical via agent-env, and opening pull requests gated by GitHub Actions and bin/land](/images/posts/agent-production-system-connections.png "One request, six named systems: a front door, a worker in its own checkout, the checks that gate the merge, the vault both agents read, and the secrets store they query at runtime.")

*One request, six named systems: a front door, a worker in its own checkout, the checks that gate the merge, the vault both agents read, and the secrets store they query at runtime.*

{{< agent-scene name="production-pipeline" >}}

## Agents and orchestration

- **Front door: Hermes.** One agent on the Mac mini Pro (M4 Pro), live as
  `launchd` services. The orchestrator profile is `default`; Bender is the
  persona name, not a profile. Narrow role profiles sit beside it on disk
  (critic, designer, explorer, implementer, reviewer, scribe, tester, ops,
  plus blog and skills), so a dispatch picks a role instead of a new prompt.
- **Model routing per job.** Each profile pins its own model, and the pins
  differ by role: as of December 2026 the orchestrator runs Gemini 4 Neon on
  Google AI Ultra, the critic runs Claude Opus 5.6 through the Claude
  subscription seat, and several role profiles run DeepSeek v4.1 Flash.
  Fallbacks are per profile as well: the designer falls back to Gemini, ops
  to DeepSeek, and the critic stays on Claude, so one provider's bad afternoon
  is not the whole fleet's.
- **Coding workers: Claude Code sessions.** The orchestrator does not write
  code in the conversation. It hands a written brief to a Claude Code session
  in tmux, one per worktree, and reads the result back from the pull request.
- **Muse (Rex), hosted, for the day.** Muse runs my inbox triage, morning
  briefing, and research pipeline, and it dispatches engineering work to the
  fleet. It reads and writes the same MainVault files Hermes does.
- **Skills and MCP.** A shared library of more than 100 skills (how a job is
  done, versioned as files, not retyped into prompts) plus Model Context
  Protocol (MCP) servers as the structured interface for vault search,
  boards, and outside systems, so every agent shares one contract.

I **extend and operate** multi-agent platforms and skill fleets. I do **not**
claim original authorship of the upstream open-source agent projects I
integrate.

## Checks and program control

A gate answers one question: given this change, under these rules, does it
proceed or does a person decide?

What runs in a gate:

- **Tests and lint:** the change does what it claims in automation, not only
  in the chat that produced it.
- **A policy list:** the five classes listed under **Human approval** below
  go to a person by rule, not by hoping the agent remembers to ask.
- **Claim safety:** public numbers and authorship stay tied to evidence.
- **CI completion:** green means watched to completion on the head SHA. A run
  still in progress is an open question, not a pass.

Gates fail closed, which is why the middle state exists at all:

| State | What the gate saw | What happens next |
|---|---|---|
| Green | Every required check passed on the head SHA, nothing on the policy list | Proceeds |
| Amber | A check is ambiguous, missing, or borderline | Escalates; never resolves itself to green |
| Red | A check failed, or the action hit the policy list | Stops; the agent gets the failure back |

The landing rule, as it stands in December 2026: the author lands its own pull
request with `bin/land` once the required checks are green, and a machine job
(`com.fleet.autoland`) calls `bin/land` every 30 seconds for eligible pull
requests. A code pull request also needs one fresh read from a trusted login
that is not the author, citing the head SHA; `lib/land_gate.py` fails closed
to code, so prose and config changes need no read. A posted `BLOCK` stops the
merge. Through November a reviewer bot approved on its own runner and a
separate bot pressed merge; I retired that on 2026-11-24.

**Human approval is five stops, and the list is closed.** Each waits for my
own word:

1. A secret committed or printed, in a commit, a log, a page, or a chat.
2. Published history rewritten: a force-push, or a deleted `main`.
3. Anything made public or sent as me: a repo or page made public, a post, an
   email, or a message outside the fleet.
4. Money spent: a purchase, a paid plan, or a new service that bills.
5. Anything destroyed with no way back.

| The agents do | I do |
|---|---|
| The work itself, each in its own worktree | Approve anything on the five-stop list |
| Run the checks and gather the evidence | Own every number that goes public |
| Stop and escalate when a check cannot decide | Decide the cases the rules do not cover |

## Where it runs

More than 20 running containers across two household hosts: most on the
Synology DS920+ NAS for bulk storage, VPN-gated download clients, and the
public reverse proxy, the rest on the Mac Mini M4 under OrbStack. Every
service is defined in Docker Compose with per-service environment files rather
than SSH memory. The hardened defaults are enforced in CI: a compose lint
fails the build for every service in every Mini compose file, with named
exemptions in the repo's `SECURITY.md` for the CI runners, the Infisical
containers, and the download pipeline. The rules it checks are `cap_drop:
[ALL]`, `no-new-privileges`, scoped networks, a split `read_only` policy,
healthchecks, memory limits, and log rotation.

Secrets live in a self-hosted **Infisical** instance on the Mini (server,
PostgreSQL, Redis) in the project `agent-central`. Each agent holds one
read-only machine identity and runs its commands under `agent-env <agent> --
<command>`, so a value never lands in a file or a transcript. Reach between
machines is **Tailscale**, which is also how Hermex, the Hermes mobile app,
reaches the Pro from my phone. Hermes itself runs as `launchd` services on the
M4 Pro rather than in a container on the Mini. GitHub Actions runners are
self-hosted on the Pro, the Mini, and the M1.

What changed since July: the Azure App Service and Container Apps deletion
moved the always-on apps onto the Mini behind Synology TLS. Static sites build
and deploy on GitHub Actions to GitHub Pages, and Azure Static Web Apps Free
stays the default for a new static site, not a live runtime.

## Incident-driven hardening

When something burns, the fix goes into the rules and the checks, not into a
reminder. When a dispatcher pasted a brief before Claude Code was accepting
input and reported success, the worker sat at an empty prompt for 27 minutes;
the submit path now refuses to press Enter until it sees the pasted text in
the tmux pane.

## The Xbox background

The delivery habits here came from platform programs I led at Xbox and
Microsoft, all past tense: legacy commerce retirement protecting roughly
**$50M** in annual revenue with zero downtime, a publishing pipeline cut from
**12 hours to 30 minutes**, and **10+ years** across Xbox, CSE, DX/DPE, and
Reactor. I tell that side in [From Xbox SLAs to agent
fleets](/posts/what-xbox-taught-me-about-ai-agents/).

## Public artifacts

| Surface | What you'll see |
|---|---|
| [About constellation](/about/) | Interactive system map (SVG + WebGL), node details, `?cluster=` and `?node=` links |
| [Resume Builder](https://github.com/DaveVoyles/resume-builder) | Evidence-backed job-search tooling with claim discipline |
| [Philly Lax Viz](https://phillylaxstats.com/) | Production sports web app |
| [CFB 26 Playbooks](https://davevoyles.github.io/College-Football-26-Playbooks-site) | WebGL coaching and playbook explorer |

## The series

Nine posts make up the series, this one included. Status is computed at build
time from each post's `date`.

{{< series-schedule >}}

## What I am watching next

1. **The hosted boundary.** Muse already routes engineering work to the
   fleet. The open question is where the Secure VM boundary starts costing
   more than the homelab costs me to maintain.
2. **How much review stays human.** One fresh read from a login that is not
   the author is the whole independent check on a code change. I do not yet
   know where it stops catching things.
3. **One vault, two agent systems.** MainVault is a git repository of
   markdown that Muse and Hermes both read and commit to. Whether one file
   store stays coherent when more than one agent system writes to it is the
   claim here I am least sure of.

Draw the path before you add agents to it. Name the parts, put a check and a
human stop on the ones that can hurt you, and own the memory underneath, so
the vendor that changes next quarter is not a re-platforming.
