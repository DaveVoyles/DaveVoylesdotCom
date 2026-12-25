+++
title = "How I run an agent production system"
date = "2026-07-24T12:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "How my AI agents work as a team, day to day: who hands out the jobs, who checks the work, and where I still make the final call."
categories = ["Programming", "AI"]
tags = ["AI agents", "Docker", "Azure", "orchestration", "TPM"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 0
stop = "delegate"
post_kind = "guide"
cover_object = "conveyor-belt"
layout = "guide"
video_coming = true
[cover]
image = "/images/posts/agent-production-system-drawn.svg"
social = "/images/posts/agent-production-system-drawn-social.png"
alt = "Conveyor belt on a pale orchid background."
caption = "Factory floor, not chatbot: one coordinator, a team of agents, checks on the work, and a human with the final say."
+++

Most “AI agent” demos stop at a chat box. What I care about is the opposite: **a working system** where jobs get handed out, tools get used, work gets checked, and a human still owns the decisions that cannot be undone.

This post is the written version of the interactive map on my [About page](/about/): how my agents are wired together, what each layer is for, and what I refuse to automate.

## The mental model

Think **factory floor**, not chatbot:

{{< stepper title="The factory line" ask="Every job travels the line." >}}
{{< step label="Arrives" >}}
Work arrives (a request, a task on the board, a document to produce).
{{< /step >}}
{{< step label="Assign" >}}
An **orchestrator**, the coordinator, hands the job to a specialist agent.
{{< /step >}}
{{< step label="Work" >}}
Agents use **skills and tools**, and look things up: they don’t invent from nothing when a source exists.
{{< /step >}}
{{< step label="Check" >}}
**Checks** (I call them eval gates) test the result before it counts: does it work, does it follow the rules, is every number in it provable?
{{< /step >}}
{{< step label="Approve" >}}
**Human approval**: anything that cannot be undone, or could break a lot if it went wrong, stops for my yes.
{{< /step >}}
{{< step label="Run" >}}
Computers at home and in the cloud run the whole thing; **dashboards** show what is happening.
{{< /step >}}
{{< /stepper >}}

*Anything that could break a lot, or that you cannot undo, stops for a human.*

That whole setup is drawn as an interactive map on my [About page](/about/?cluster=agents). Click any part of it for a plain-English explanation of what that part does.

## What each layer does

### Agents and orchestration

- **Choosing the model**: pick the right AI model or agent for each job, by cost and capability, instead of using one for everything.
- **Orchestrator**: the coordinator. It holds the plan, breaks work into pieces, and hands each piece to the right agent.
- **Planner / Coder / Search**: three specialist roles. One plans the work, one writes it in its own workspace, one looks things up and brings back sources.
- **Skills and tools**: a shared instruction library, plus a standard way for agents to plug into my notes, boards, and outside systems, so every agent works the same way.

I **extend and operate** multi-agent platforms and skill fleets. I do **not** claim original authorship of upstream open-source agent projects I integrate.

### Checks and program control

{{< toggle title="Where does the work stop?" ask="Pick a case." >}}
{{< step label="A change" >}}
**Eval gates**: automatic checks every change must pass before it goes in.
{{< /step >}}
{{< step label="An unsure check" >}}
If a check cannot decide, the work stops rather than guesses. Green is not theater.
{{< /step >}}
{{< step label="A big risk" >}}
**Human approval**: a hard stop whenever a mistake could break a lot: overwriting shared work, exposing a password, changing something that cannot be undone, or a check result nobody can interpret.
{{< /step >}}
{{< /toggle >}}

| The agents do | I do |
|---|---|
| The work itself, in their own workspaces | Approve anything you cannot undo, or that could break a lot |
| Run the checks and gather the evidence | Own every number that goes public |
| Stop and escalate when a check cannot decide | Decide the cases the rules do not cover |

This is the program-manager muscle I brought from Xbox: knowing the critical path, pricing the risk, and making the judgment call, applied to agents instead of only human teams.

{{< deeper title="The computers, and the pages that show status" id="the-computers-and-the-pages-that-show-status" >}}
- **The home computers**: 20+ production containers (small programs, running under Docker) across the computers at home that I operate, including the agents themselves and the services that support them, all with cautious default settings.
- **The cloud (Azure)**: the other half of the running surface, where work meets real deadlines and uptime promises.
- **Dashboards**: web pages that show the system’s status at a glance. They support the system; they are not the point of it.
{{< /deeper >}}

## Practices that matter more than model choice

**Verification before trust.** Work an agent did gets re-checked by someone or something else. Each agent works in its own copy of the project by default, so two agents working at the same time cannot trample each other.

**Claim safety.** Numbers and authorship stay tied to evidence. Prefer “extended and operates” over “I invented X.” The [About](/about/) metrics and impact cards follow the same rule.

**Incident-driven hardening.** When something burns (rate limits, collisions, bad merges), the fix goes into the rules and the checks, not onto a sticky note.

**Stops rather than guesses.** When a step is ambiguous or could destroy something, the default is to stop and escalate. Autonomy is earned one kind of action at a time, not granted with a global “agents can do anything” switch.

{{< deeper title="How this connects to Xbox-scale work" id="how-this-connects-to-xbox-scale-work" >}}
The same execution rigor shows up in platform programs I led at Xbox/Microsoft:

- Legacy commerce retirement protecting roughly **$50M** annual revenue, zero downtime.
- Publishing pipeline re-architecture from **12 hours → 30-minute** target.
- **10+ years** at Microsoft, across Xbox and other teams.

Agent fleets don’t replace that background; they inherit it. Shipping work across many teams under deadline pressure is the same muscle as shipping agent-made changes that have to pass checks and a human approval.
{{< /deeper >}}

{{< deeper title="Public artifacts" id="public-artifacts" >}}
| Surface | What you’ll see |
|--------|------------------|
| [About constellation](/about/) | Interactive system map: click any part for what it does |
| [Resume Builder](https://github.com/DaveVoyles/resume-builder) | Evidence-backed job-search tooling with claim discipline |
| [Philly Lax Viz](https://phillylaxstats.com/) | Production sports web app |
| [CFB 26 Playbooks](https://davevoyles.github.io/College-Football-26-Playbooks-site) | WebGL coaching / playbook explorer |
{{< /deeper >}}

## What this is *not*

- Not a career org chart or skill mind-map.
- Not a promise that every agent action is unattended.
- Not a dump of unverified vanity metrics.

If you only click one thing after this post, open the [agent production system map](/about/) and select **Eval gates** and **Human approval**. That’s the product thesis: agents move work; controls keep it real.

{{< in-your-tool claude="Claude Code can hand a side task to a subagent, which works in its own context and returns a summary." codex="Codex can run subagents in parallel and collect their results, when you or your `AGENTS.md` ask it to." cursor="Grok Build's agent can hand a task to a subagent, which works in its own context and returns the result." >}}

{{< try-it >}}
Pick one small job and hand it to your agent. Say what it must not do without your yes, then check the work yourself before you count it.
{{< /try-it >}}

## This series

Twice-weekly deep-dives that expand this map. Status is computed at
build time from each post’s `date` — Live once that day has passed,
Scheduled until then. No hand-maintained labels.

{{< series-schedule >}}

Parts ship on their scheduled `date` (auto-publish: `draft = false` + daily rebuild). Operator schedule (slugs + dates): [`docs/series/agent-production-system.md`](https://github.com/DaveVoyles/DaveVoylesdotCom/blob/main/docs/series/agent-production-system.md).
