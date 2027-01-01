+++
title = "From Xbox SLAs to agent fleets: what shipping games under deadline taught me about running AI helpers"
date = "2026-08-07T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "Former Xbox platform TPM craft transfers directly to running agent fleets: critical path ownership, multi-team contracts, Service Level Agreement discipline, fail-closed CI gates, and human approval on irreversible actions."
aliases = ["/posts/xbox-slas-to-agent-fleets/"]
categories = ["Career", "AI"]
tags = ["Xbox", "TPM", "AI agents", "SLA", "platform"]
topics = ["Tech", "Career and Students", "AI and Agents"]
series = ["Agent production system"]
series_weight = 4
stop = "delegate"
post_kind = "story"
cover_object = "game-controller"
stop_track = "blueprints"
stop_order = 2
story_type = "deep-dive"
[cover]
image = "/images/posts/what-xbox-taught-me-about-ai-agents-drawn.svg"
social = "/images/posts/what-xbox-taught-me-about-ai-agents-drawn-social.png"
alt = "Game controller on a pale orchid background."
caption = "Same pressure, different nouns: a fixed deadline promise versus gated, right-sized work."
+++

I am a **former** Senior Technical Program Manager (TPM) at Xbox and Microsoft. That sentence is past-tense on purpose, and it still explains how I design and operate agent fleets. People hear "TPM" and picture a calendar full of status meetings. At its best, platform TPM work is the opposite of that caricature: critical path ownership, risk management, multi-team alignment, and Service Level Agreement (SLA) performance under real blast radius. Someone has to know what is actually on the path to done, what can kill a ship window, which teams are blocked on which contract, and when a green dashboard is lying.

Agent fleets inherit that muscle; they do not replace it. A frontier model can write a patch in thirty seconds, but it cannot own the program that decides whether that patch is allowed to touch production, and it should not be asked to. In my own setup today, multi-agent engineering runs through Hermes on a Mac mini (M4 Pro) driving Claude Code sessions over SSH, backed by a 20+ container Docker homelab and governed by fail-closed CI gates, a required non-author fresh read on code pull requests, and five hard stops that wait for human approval. The tools are new. The operating discipline is the same craft I used to ship platform systems at Xbox.

On the [agent production map](/about/?cluster=agents), this piece sits across [Orchestrator](/about/?node=orchestrator), [Eval gates](/about/?node=eval), and [Human approval](/about/?node=human).

{{< once title="Anatomy of a governance-first agent fleet architecture (generic enterprise reference architecture, not Dave's home stack)" >}}
**Governance layer:** Microsoft Entra Agent ID, Accountable Sponsor

Agent lifecycle flow

1. **Task intake**
    - Task Board (ADO/Jira)
    - Inbox (Outlook)
    - Cron/Schedule (ADO/Jira)
    - Chat (Teams/Slack)
2. **Scheduling & orchestration**
    - Orchestrator
    - State Database
    - Guardrails Config
3. **Execution (Managed Actors)**
    - Permissions Boundary
    - Tools with Permissions (Read, Write, Approve)
4. **Observability & audit**
    - Proof-of-Work Artifacts
    - Quality Gates (CI for Content)
    - Human-in-the-Loop Approval
    - Audit Logs

{{< /once >}}

The diagram above is a generic enterprise reference architecture (Entra Agent ID, ADO/Jira, Outlook, Teams); it is not the stack described in the paragraph above, which is Hermes, Claude Code, GitHub, Infisical, and Tailscale.

## Platform stakes that shaped these defaults

From programs I led and stand behind on [About](/about/):

- Legacy Xbox 360 commerce retirement protecting roughly **$50M** in annual revenue, with **zero downtime**
- Xbox game package publishing pipeline re-architecture that cut publish time from **12 hours to 30 minutes** (the 30-minute mark was reached, not left as a target)
- **10+ years** across Xbox, CSE (Commercial Software Engineering), DX/DPE (Developer Experience / Developer & Platform Evangelism), and Microsoft Reactor
- Cross-team delivery across **12+ engineering groups** on high-stakes platform work

Those are not agent metrics. They are why my agent defaults look like a delivery program rather than a playground.

The commerce retirement is the clearest example. Turning down a legacy transaction path that still carried roughly $50M in annual revenue is not a "migrate when convenient" exercise. Every cutover step either had a hard, automatable pass/fail check, or it stopped and waited for a human with the authority to say go. Nobody shipped on "looks fine to me." The SLA was the scoreboard; the gates were the product.

Publishing had the same shape at a different tempo. Getting a game package from "ready" to "live" meant collapsing a 12-hour pipeline down to 30 minutes across long tails, multi-team handoffs, and a release window that did not care how confident the submitter felt. The work was never "make engineers type faster." It was removing every step that was not a real check, and making every real check either automatic or explicitly owned.

![Xbox Partner Center game setup: device family availability, Xbox Live options, and sandbox configuration for a store product](/images/posts/xbox-partner-center-game-setup.jpg "Publishing is a real surface: product setup, device families, sandboxes, not a vibes checklist")

That is the transfer. Models make the *typing* cheap. They do not make the *judgment* free.

## Same day, two systems

On an Xbox platform program day, the operating shape looked like this:

1. A single outcome everyone could point at ("package live in the window," "commerce path cut over with zero downtime").
2. A critical path someone actually owned, rather than twelve status threads pretending ownership was shared.
3. Dependencies mapped as contracts, not vibes ("team B cannot start until API X is frozen").
4. Risk that changed behavior: force-rank what kills the window, and put a human on anything irreversible.
5. Post-incident process change: the fix went into the runbook or gate, not onto a sticky note.

On an agent production day, the nouns change and the shape holds:

1. A single work order: a GitHub issue, a scoped plan deliverable, or a bounded pull request goal.
2. An **orchestrator** that holds the critical path until the gates pass (see [Orchestrator](/about/?node=orchestrator)).
3. Planner and specialist agents with explicit contracts and file-disjoint lanes instead of one giant prompt trying to do everything at once.
4. **Eval gates** and required CI checks for everything a machine can verify, paired with **human approval** for irreversible action classes ([Eval](/about/?node=eval), [Human](/about/?node=human)).
5. Incident-driven hardening into policy, skills, and automated checks whenever something burns: rate limits, branch collisions, or a bad merge that almost shipped.

Copy only the *tools* of an agent fleet without the *governance* of platform delivery, and you get novelty without reliability: impressive demos that fall apart the first time something goes wrong.

## The transfer table

| Xbox / platform TPM | Agent production system |
|---------------------|-------------------------|
| Critical path ownership | Orchestrator holds the path until gates pass |
| Multi-team dependency maps | Planner + specialist agents with clear contracts |
| SLA and publish windows | Eval gates + required CI that must complete |
| Risk and go/no-go | Human approval on irreversible action classes |
| Exec alignment on one outcome | Single work order to a bounded crew, not twelve chat threads |
| Post-incident process change | Incident-driven hardening into policy, skills, and hooks |

Read the left column as habits from shipping platform software under SLA pressure. Read the right column as where those habits land when the high-throughput contributors are models.

Three rows carry most of the weight:

**Critical path.** In platform delivery, "everyone is busy" is not the same as "the path is green." Busy teams can still be off the critical path. The exact same failure mode shows up in agent fleets: three workers thrashing in parallel while the one pull request blocking `main` sits on an ambiguous check nobody escalated. Ownership means knowing what is actually on the path to done and stopping work that is not.

**SLA and publish windows.** A publish window does not accept "the workflow started." It accepts "the workflow completed and the required checks passed." That is why [part 1](/posts/eval-gates-not-theater/) treats CI completion as a first-class gate: green means watched to completion on the current head commit, not kicked off and abandoned. Agents are especially prone to the second definition of green unless the tooling forbids it. In my current landing flow, a code pull request cannot merge until required CI is green on the head SHA and a non-author login posts a fresh read citing that head.

**Go/no-go.** Leadership does not reward "we moved fast" when an outage was preventable. The merge button, along with its higher-blast-radius cousins (printing or committing a secret, rewriting published git history, making something public or sending external messages, spending money, or destroying data with no verified copy), is the same craft as a ship review. Autonomy is earned **per action class**, not flipped on as a global boolean. That is the core argument of [part 2](/posts/human-approval-merge-button/).

## Builder-first is the point

I still build: the homelab, agent tooling, sports analytics, and coaching apps. TPM craft without builder hands goes abstract, turning into process theater that engineers rightly ignore. Builder hands without program craft go fragile, producing clever systems that cannot survive a bad Tuesday.

The **20+ container** host layer from [part 3](/posts/where-my-agents-live/) is not a side hobby bolted onto a résumé. It is where program defaults meet runtime reality: container isolation, repeatable compose definitions, least privilege, and a dedicated home for supporting services that is not "my laptop session and a prayer." On the delivery side, GitHub Actions, GitHub Pages, and my landing gate (`bin/land`) enforce the same rule at the repository boundary: a change has to clear real checks and finish cleanly before it ships, not run on a demo clock.

The series thesis in one line:

> Agents move work; **controls and critical path** keep it real, the same as shipping platform systems at scale.

## What transfers, and what does not

**Transfers cleanly:**

- Holding a single critical path instead of a fog of parallel chat
- Fail-closed defaults when validation is ambiguous
- Escalation paths that are practiced, not theoretical
- Writing the post-incident fix into policy, skills, or CI so the same failure does not recur
- Treating public claims as a gated surface (the subject of the next post in this series, [claim safety](/posts/claim-safety-evidence-before-metrics/))

**Does not transfer, and should not be claimed as if it does:**

- Personal agent operations are **not** Xbox global traffic
- A homelab fleet is **not** a substitute for multi-team org design at Microsoft scale
- Extending and operating open-source agent stacks such as Hermes is **not** original authorship of those stacks
- Not every agent action is unattended

Transfer is about **discipline**, not résumé inflation. If a sentence makes the agent system sound larger or more autonomous than the evidence supports, it does not ship. That is the same rule that keeps the metrics on [About](/about/) grounded, and it is where the next post in this series picks up.

**Bottom line:** if you want agent systems that survive contact with production, hire (or become) people who have already shipped under SLA pressure. The models will change. The need for critical path ownership and fail-closed judgment will not.
