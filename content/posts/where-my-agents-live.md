+++
title = "Three machines, 20+ containers: where my AI helpers live and what they operate"
date = "2026-08-04T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "A Dockerized homelab is not a toy rack: it is the host layer for an agent production system. Hermes runs as launchd services on an M4 Pro Mac mini and operates 20+ containers across two other machines, a Mac Mini M4 under OrbStack and a Synology DS920+ NAS, with hardened Compose defaults linted in CI for the Mini and a four-step ops ladder."
categories = ["Programming", "AI"]
tags = ["Docker", "homelab", "AI agents", "ops"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 3
aliases = ["/posts/docker-homelab-agent-ops/"]
stop = "run"
post_kind = "story"
cover_object = "house"
stop_track = "where-it-runs"
stop_order = 1
story_type = "deep-dive"
[cover]
image = "/images/posts/where-my-agents-live-drawn.svg"
social = "/images/posts/where-my-agents-live-drawn-social.png"
alt = "House with two computers inside on a pale amber background."
caption = "The helpers run on one machine and operate two others. These two are the ones they operate."
+++

Constellation nodes: [Docker host](/about/?node=docker), [Azure / ADO](/about/?node=azure), [Dashboards](/about/?node=dashboard).

Agents need somewhere to live, and a chat UI hides where that is. My helpers run on one machine and operate two others. **Hermes**, the agent runtime, runs as `launchd` services on an M4 Pro Mac mini. The other two machines are the homelab it works against: a **Mac Mini M4** running compute services under **OrbStack**, and a **Synology DS920+ NAS** handling bulk storage, VPN-gated download automation, and the public reverse proxy. The [About](/about/) page lists this as 20+ containers because it is a real ops footprint, not a laptop demo that dies when the lid closes.

It did not start as an AI project. It started as the place I run Plex for movie and TV night and host a backup archive of PC games I have bought over the last two decades. The agent-operated ops layer was bolted onto infrastructure that already had to work for the household. That is a healthier constraint than building a rack from scratch for an AI demo.

## Why the host split matters

Without a host layer, "multi-agent" collapses into one laptop session, one API key, and one person watching a terminal. Splitting the work across an agent host and two service hosts gives you three things that matter in practice:

- **Isolation.** A misbehaving container on one host stays inside its own blast radius and does not take down Plex mid-episode.
- **Repeatability.** Every service is defined in Docker Compose and per-service environment files rather than SSH folklore. When I migrated download clients and the media-automation stack off the Mac Mini and onto the NAS in 2026, the move was pointing a new host at the same Compose definitions and secrets instead of reconstructing months of manual settings.
- **Control surfaces.** Public TLS terminates on the Synology built-in reverse proxy (Let's Encrypt) and forwards HTTP to **Traefik** on the NAS, which routes to services on the Mini and the NAS. A **Homepage** dashboard and **Uptime Kuma** sit behind it so checking health is a glance instead of SSH-ing into both service hosts.

{{< once title="Three machines, three jobs" across="true" pair="true" >}}
The helpers run on one machine. They operate the other two.

- Agent host {agent}\
  **Runs the helpers**\
  M4 Pro Mac mini
    - Hermes, under launchd
    - Claude Code sessions over SSH
    - No Docker containers here

  The helpers live here
- Compute host {verified}\
  **Runs the services**\
  Mac Mini M4
    - OrbStack
    - Plex, natively
    - Infisical, runners, Watchtower

  `compose-lint` gates these in CI
- Storage and edge {verified}\
  **Holds the files and the route**\
  Synology DS920+
    - Traefik behind Synology TLS
    - gluetun on ProtonVPN
    - Homepage, Grafana, ntfy

  If the gluetun tunnel drops, downloads stop

> A failure on one host stays on that host.
{{< /once >}}

## What is actually running

Twenty-plus containers is an abstract number until you see what earns its keep on ordinary nights.

**On the Mac Mini M4 (OrbStack, plus native Plex):**

- **Plex Media Server**, running natively on macOS on the Mini for movies and TV.
- **PC game archive**, a TypeScript SPA served by nginx over a catalog of backed-up PC games organized by platform and year, reachable from any device on the network.
- **Infisical** (with its own Postgres and Redis containers), the self-hosted secrets vault that agents query at runtime.
- **Self-hosted GitHub Actions runners**, **Watchtower** (auto-updating container images nightly at 20:00 local time, strictly gated by `WATCHTOWER_LABEL_ENABLE=true` so pinned images never drift), **Autoheal** (restarting only label-opted containers whose healthcheck reports unhealthy), **Uptime Kuma**, and my personal web apps.

**On the Synology DS920+ NAS:**

- **Media automation (*arr stack)**: **Sonarr**, **Radarr**, **Lidarr**, **Prowlarr**, **Seerr** (`seerr-team/seerr:v3.5.2`), **Unpackerr**, **Maintainerr**, and **Recyclarr** (syncing TRaSH quality profiles daily so settings stay consistent across apps). These moved from the Mini to the NAS in September 2026 to sit next to their media and download volumes and relieve memory pressure on the Mini.
- **VPN-gated download clients**: **qBittorrent**, **SABnzbd**, **FlareSolverr**, and **Kapowarr** routed through a **gluetun** container running ProtonVPN.
- **Edge and observability**: **Traefik** (behind Synology TLS), **Homepage**, **Prometheus**, **Grafana**, **cAdvisor**, and **ntfy** for alerts.

Note that the agent runtime itself (Hermes) runs on a separate M4 Pro Mac mini, not in a container here. The Mini and NAS form the Dockerized homelab, CI runner host, secrets vault, and ops surface that the agents operate against.

![Plex on the Mac Mini, a grid of TV shows in the library view](/images/posts/Plex.jpg "Movie night, on a machine the helpers operate")

*Proof of life, not a product shot: the host layer earns its keep on ordinary nights before it ever does anything agent-related.*

## Hardened defaults enforced in CI

I care less about clever container tricks than about defaults that assume mistakes and compromise. On the Mac Mini, `make compose-lint` runs in CI and fails the build if a Mini Compose service breaks the baseline rules; a local `pre-commit` hook covers the same rules and warns on `read_only`:

- **Capabilities and privileges.** `cap_drop: [ALL]` and `security_opt: [no-new-privileges:true]` on long-running services, with explicit, documented exemptions only where required (such as CI runners and Infisical).
- **Split read-only rootfs policy.** Services on the Mini run `read_only: true` with `tmpfs` by default (`watchtower`, `autoheal`, `uptime-kuma`, `games-dashboard`), and `prowlarr`, `seerr`, and `tautulli` run the same way on the NAS. The download and import pipeline (`sonarr`, `radarr`, `lidarr`, `hardcoverr`, `unpackerr`, `monstervision`) is explicitly allowlisted to stay `read_only: false` because it writes temp and state files outside pure data volumes. The pre-commit hook warns when either side of that rule is missing; `compose-lint` fails CI for Mini services only, so NAS services are not covered by it.
- **Resource and log bounds.** Every long-running service declares a memory limit under `deploy.resources.limits`, a `logging` block with `max-size`, and a Docker healthcheck.
- **Network and secret isolation.** Docker networks are segmented per stack rather than placed on one flat bridge. Download clients route exclusively through the **gluetun** VPN container; if the tunnel drops, download traffic stops instead of leaking out the host interface. Compose service secrets live in per-service environment files, while runtime agent credentials live in **Infisical**.

Agents that can operate containers should inherit the same least-privilege paranoia you would give a new on-call engineer on day one.

## Agent-operated does not mean unattended chaos

"Agent-operated" means agents can propose and execute routine ops work under the same gate stack as code, not that they get root and good intentions:

1. **Plan the change.** A concrete, diffable description of what will change, on which host, and how to roll it back.
2. **Apply in isolation.** A dry run or scoped pass before touching a live service.
3. **Pass automated policy checks.** `docker compose config`, `compose-lint`, and pre-commit gates, the same way a test suite gates a pull request.
4. **Escalate when irreversible or ambiguous.** Anything that cannot be undone with a config restore or a clean restart stops and waits for a human.

{{< once title=`"Restart because stuck" is not ops excellence` tint="arrows" pair="true" >}}

- False path: vibes ops {blocked}\
  **Felt stuck → restart**\
  No plan, no isolation, no gate. Confidence dressed as urgency.
    1. **Something looks&nbsp;slow** {infra}\
       Dashboard lag, odd log line, or a chat that wants to "fix it."\
       Household services still healthy: Plex mid-&#8288;episode.
    2. **Restart on vibes** {review}\
       Agent restarts the stack "because it felt stuck."\
       No dry run. No scoped change. No human on irreversible bits.
    3. **Blast radius hits movie night** {blocked}\
       Healthy services bounce. Trust in agent-ops drops.\
       Theater: "agent-&#8288;operated" without the same gates as code.

  {blocked}\
  **Question answered:** "How do I look busy right now?"
- Fix: agent-ops ladder {verified}\
  **Plan → isolate → check → escalate**\
  Same tools. Different rule: routine ops under the gate stack; irreversible always pauses.
    1. **Plan the change** {human}\
       Concrete, diffable description, not a vague summary of intent.\
       What will change, on which host, and how you roll back.
    2. **Apply in isolation** {verified}\
       Dry run or scoped/staged pass before anything touches a live service.\
       Smaller blast radius than "restart the whole stack."
    3. **Pass eval / policy checks** {verified}\
       Automated gates the same way a test suite gates a pull request.\
       *Green means checked* {verified}, not "the agent felt better."
    4. **Escalate if&nbsp;irreversible** {verified}\
       Anything you cannot undo with a config restore or a simple restart waits for a human.\
       Bar: would I have approved this if I'd seen it before it ran?

  {verified}\
  **Question answered:** "Would I approve this before it ran?"

> {human}\
> **Stealable rule:** agent-&#8288;operated means propose and execute routine ops under the same gate stack as code, not root plus good intentions.

Restarting a healthy stack is not the job. The ladder is.
{{< /once >}}

If an agent restarts a healthy stack because it "felt stuck," that is a missing gate. The bar is whether I would have approved the action if I had seen it before it ran.

## Delivery and what changed with Azure

When I first published this post in August 2026, I still ran personal web apps on Azure App Service and Azure Container Apps and framed Azure as the cloud half of personal production. By September 2026 I deleted both Azure runtimes and moved those always-on apps onto Mac Mini Docker behind Synology TLS to keep monthly hosting costs down and consolidate ops.

Today, personal delivery splits cleanly without paying for idle cloud containers: **GitHub Actions** builds and deploys static sites like this blog to **GitHub Pages**, while always-on personal apps run in Docker on the Mini behind Synology TLS. Azure Static Web Apps Free remains a default option for new static sites, not a live runtime for the homelab.

## What this is not, and how to start

| Not this | What it actually is |
|---|---|
| Xbox-scale infrastructure | 20+ containers across two household hosts: a real ops footprint, not a data-center line |
| Unattended root | Gated routine ops (plan, isolate, check, escalate), not an agent with sudo |
| A product inventory | The stealable part is the host split, CI-enforced defaults, and the ops ladder |

If you are setting up a host layer for agents, do four things in order:

1. **Draw the host split** between the agent host and the compute and storage/edge hosts before bolting agents onto it.
2. **Compose the world** so every service rebuilds from git-tracked files and per-service secrets, not SSH memory.
3. **Enforce hardened defaults in CI** (`cap_drop: [ALL]`, `no-new-privileges`, scoped networks, split `read_only` policy, VPN gateway for untrusted traffic).
4. **Put routine ops on the same ladder as code** (plan, isolate, check, escalate), matching the shape in [human approval](/posts/human-approval-merge-button/).

Earlier in this series, [Eval gates](/posts/eval-gates-not-theater/) and [Human approval](/posts/human-approval-merge-button/) set the gates this host layer runs under. Later posts build on it: [Claim safety](/posts/claim-safety-evidence-before-metrics/) and [Landing floor](/posts/landing-floor-without-a-github-app/).

If you cannot draw the host layer, you do not have an agent production system. You have a conversation with nowhere to live.
