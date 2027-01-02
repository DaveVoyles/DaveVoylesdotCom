+++
title = "8,211 Pull Requests: What One Person and a Fleet of Agents Shipped in 2026"
date = "2027-01-01T19:00:00-05:00"
draft = false
author = "Dave Voyles"
description = "Macroscope analyzed the pull requests it reviewed in 2026 and called it the year of agents. I ran a REST pull on my own GitHub account on January 1, 2027: 8,211 pull requests merged across my repositories, most of them from agents I direct. Here are the numbers, the authorship caveats, and the method behind them."
topics = ["AI and Agents"]
tags = ["AI agents", "GitHub", "automation", "ops", "Build-log"]
stop = "run"
post_kind = "story"
cover_object = "bar-chart"
stop_track = "alerts-and-sensors"
stop_order = 4
story_type = "deep-dive"
[cover]
image = "/images/posts/year-of-agents-2026-drawn.svg"
social = "/images/posts/year-of-agents-2026-drawn-social.png"
alt = "Bar chart on a pale amber background."
+++

Across my GitHub repositories, 8,211 pull requests merged in 2026. Most of that work came from AI coding agents working under my direction, not from me typing every line by hand, and every number below comes with its method, and every sample with its size.

On December 30, 2026, Macroscope published [Macroscope in 2026: The Year of Agents](https://macroscope.com/blog/year-in-review-2026), mining its pull-request review traffic to measure how agent coding reshaped engineering workflows. I ran the same style of pull on my own GitHub account on January 1, 2027, using GitHub's REST API, to see what one person directing a fleet looks like beside their chart.

{{< stat value="8211" label="PRs merged across my repos in 2026" >}}

## What 8,211 pull requests counts

A **pull request** (PR) is a proposed bundle of code or documentation changes that waits for checks and review before it merges into a repository's main branch. A **fleet**, in my setup, is a coordinated group of AI coding agents that I direct across multiple projects, running on agent platforms that I extend and operate (I am a former Xbox technical program manager and currently an evangelist at Salesforce).

For the full year, the GitHub REST pull shows 8,803 pull requests created, 8,211 merged, and 6,315 issues closed. Out of 126 owned repositories, 56 were counted in this pull and hold 7,965 of those 8,211 merges. I mapped the system behind those repositories in [How I run an agent production system](/posts/agent-production-system/).

The merged count covers GitHub changes across code, automation scripts, and documentation. Reading the headline number without the monthly curve, the repository breakdown, and the authorship split would distort what happened, so each section below breaks out one piece of the picture.

## Six quiet months, then a cliff in July

For the first six months of 2026, my GitHub account stayed quiet. From January through June, only 30 pull requests merged in total: 1 in January, 1 in February, 2 in March, 0 in April, 22 in May, and 4 in June.

Then volume climbed sharply in July. From July through December, 8,181 pull requests merged, which is 99.6% of the entire year. Peak volume arrived in November, with 1,997 merged and 2,078 created. December closed with 1,260 merged and 1,286 created.

{{< chart type="line" title="PRs merged per month, 2026" subtitle="All of my repos, counted from GitHub's REST API" unit=" PRs" data="Jan:1,Feb:1,Mar:2,Apr:0,May:22,Jun:4,Jul:1286,Aug:1671,Sep:372,Oct:1595,Nov:1997,Dec:1260" >}}

Several of these repositories were created as the curve rose. The planning vault was created on July 9, and my blog repository followed on July 18. My fleet repository and shared configuration repository were created on August 24, and my skills library arrived on August 27.

In my view, the shift starting in July came from structure: giving agents dedicated GitHub repositories, written standing rules to read before acting, and a defined path for checking and merging pull requests.

| Month (2026) | Created | Merged |
|---|---|---|
| Jan | 1 | 1 |
| Feb | 1 | 1 |
| Mar | 4 | 2 |
| Apr | 0 | 0 |
| May | 31 | 22 |
| Jun | 5 | 4 |
| Jul | 1,412 | 1,286 |
| Aug | 1,830 | 1,671 |
| Sep | 402 | 372 |
| Oct | 1,753 | 1,595 |
| Nov | 2,078 | 1,997 |
| Dec | 1,286 | 1,260 |

Note that created and merged are separate monthly queries, since a pull request opened late in one month can merge in the next. Both columns sum exactly to the whole-year direct queries (8,803 created and 8,211 merged).

## Where the merges went

Volume did not spread evenly across 126 repositories. It concentrated heavily in the projects that run the agents and hold their reusable instructions, with the top 15 repositories accounting for 7,700 merges (94% of the year).

{{< chart type="bar" title="Merged PRs by project, 2026" subtitle="Top 5 of 56 projects counted; the top 15 hold 94% of all merges" unit=" PRs" data="Agent chat system:2170,Fleet repo:1333,Skills library:1011,Agent harness:820,Docker on a Mac mini:614" >}}

Because those repositories are private, I refer to them by role name and omit links.

- My agent chat system absorbed 2,170 merges, about a quarter of the year, handling the messaging workflows around talking to agents.
- The fleet repo recorded 1,333 merges and launches and coordinates helper agents across my machines while gating what they save and merge.
- My skills library logged 1,011 merges for reusable task instructions that agents load for recurring jobs.
- The agent harness accounted for 820 merges and holds the shared rulebook, hooks, gates, and playbooks that every coding agent follows.
- A Docker project on a Mac mini held 614 merges, maintaining the Compose stack for always-on household services.

Compare those counts with **the vault**, the private planning repository where project specs and standing rules live. It logged 193 merged pull requests in 2026, in part because most vault edits commit directly to the main branch without a pull request, and the application code lives in the other repositories.

## Why a review queue never formed

A central finding in Macroscope's December 30, 2026 report was that human review became the choke point. Across Macroscope's customers, the median wait for a first human approval rose 107% during 2026, reaching about 4.4 hours.

Macroscope measured the wait from ready-for-review to first human approval, while my samples measure total time from pull request opened to merged. Those clocks overlap because opened-to-merged includes review wait, yet they measure different spans, so this is a contrast, not a like-for-like comparison. My timings also come from late-2026 slices of the most recently updated closed pull requests merged in 2026 across the three highest-volume repositories, not all 8,211 merges.

| Project | Median open → merged | Within 1 day | Sample |
|---|---|---|---|
| Agent chat system | ~9 min | 97–100% band | n=233 |
| Fleet repo | ~17 min | 97–100% band | n=280 |
| Skills library | ~43 min | 97–100% band | n=292 |

*Sample note: timings pull the most recently updated closed pull requests merged in 2026 and skew toward late 2026. In each of the three repositories, the share merged within one hour falls in the 65–82% band; the REST pull did not publish separate per-repository one-hour figures.*

For routine pull requests, the fleet mostly reviews and lands its own work, so a human queue never forms. Under my standing rules, a code pull request waits for automated checks plus a **fresh read** from a separate non-author agent that runs the tests. A posted block stops the merge immediately, while prose and configuration edits skip that extra read. Money, irreversible actions, and public work still wait for my approval, under the five stops documented in [How I run an agent production system](/posts/agent-production-system/).

## Who authored those 8,211 merges

If you look only at GitHub's author field, my account looks superhuman: 93% of merged pull requests (7,670) carry my own GitHub login, because fleet sessions authenticate and run as me. I did not write 93% of those merges. Treating raw login counts as personal typing speed would misrepresent how the work actually happened.

To count explicit bot logins separately, the pull examined a 572-PR sample drawn from the fleet repo and my skills library:

| Attribution | Scope | Share | Meaning |
|---|---|---|---|
| My GitHub login | Full 2026 pull (8,211 merged) | 93% (7,670 PRs) | Includes agent sessions authenticated as me |
| Bot login 1 | 572-PR sample (fleet + skills) | 26% | Explicit bot login; part of agent floor |
| Bot login 2 | 572-PR sample (fleet + skills) | 11% | Explicit bot login; part of agent floor |
| Bot login 3 | 572-PR sample (fleet + skills) | 1% | Explicit automation login; part of agent floor |

Within that 572-PR sample from the fleet repo and skills library, three explicit bot logins authored 26%, 11%, and 1%. Read those shares as the **floor** for agent authorship inside that sample; they are not full-year percentages across all 8,211 merges. Most remaining pull requests inside that 572-PR sample were still agent-driven under my login, following written briefs and repository rules. My role was setting direction, maintaining rules, and approving public, spending, or irreversible calls.

These merges were not all small edits. In a separate size sample covering the newest ~45–50 merged pull requests per repository, the share changing 500 or more lines reached 46% in my blog repository (the highest sampled), 38% in the fleet repo, 29% in my agent chat system, and 16% in my skills library. Larger diffs raise the cost of a missed bug, making independent review essential as volume scales.

## The unexplained September dip

After reaching 1,671 merged pull requests in August, September dropped sharply to 372 merges (and 402 created) before rebounding to 1,595 merges in October. I do not have a verified explanation for that September dip, so I am printing it as an open question and resisting guesswork.

## How I pulled and checked the numbers

Every count above came from GitHub's REST API, pulled on January 1, 2027. Monthly counts came from REST search queries, and the twelve monthly totals sum exactly to the whole-year direct queries for both created (8,803) and merged (8,211) pull requests.

| Check | Method | Result |
|---|---|---|
| Year totals | Direct REST queries | 8,803 created, 8,211 merged, 6,315 issues closed |
| Monthly sum reconciliation | 12 REST monthly queries | Sums match 8,803 created and 8,211 merged |
| Repository coverage | Per-repo REST counts | 56 of 126 owned repos hold 7,965 of 8,211 merges |
| Independent cross-check | Vault, December 2026 | 18 merges via REST search and pulls endpoint |
| Speed and size metrics | Recent PR samples | Skew late 2026; labeled with repo and n |

Keeping sample labels attached follows the standard I described in [Claim safety: why I only publish numbers I can prove](/posts/claim-safety-evidence-before-metrics/). Where an endpoint was cross-checked directly, I note it; where a timing median or diff-size share reflects a late-2026 slice, the table prints the sample size beside the figure.

## Run this pull on your own year

If you ran coding agents in 2026, pull your monthly totals, repository shares, and merge timings through GitHub's REST API and compare them directly. Seeing where the curve climbs and which login opened each pull request tells you far more than a single annual count.

Two companion pieces go deeper into the mechanics: [Review Is Not the Bottleneck: When the Reviewer Is Also an Agent](/posts/review-is-not-the-bottleneck/) covers the review rules and sampled merge times, and [The Vault Plans, the Fleet Ships: Why the Planning Repo Has Almost No Code](/posts/the-vault-plans-the-fleet-ships/) explains why the planning vault logged only 193 pull-request merges while 8,018 merged across every other repository.
