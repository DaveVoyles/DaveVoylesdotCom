+++
title = "Review Is Not the Bottleneck: When the Reviewer Is Also an Agent"
date = "2027-01-01T19:05:00-05:00"
draft = false
author = "Dave Voyles"
description = "Macroscope's 2026 data showed human approval waits rising 107% to about 4.4 hours. Across late-2026 samples from my three highest-volume repositories, median pull requests land in minutes alongside automated checks, fresh non-author reads, and explicit human boundaries."
topics = ["AI and Agents"]
tags = ["AI agents", "code review", "CI", "GitHub", "Pattern"]
stop = "check"
post_kind = "story"
cover_object = "stopwatch"
stop_track = "reviewers-and-bots"
stop_order = 3
story_type = "pattern"
[cover]
image = "/images/posts/review-is-not-the-bottleneck-drawn.svg"
social = "/images/posts/review-is-not-the-bottleneck-drawn-social.png"
alt = "Stopwatch on a pale pink background."
+++

In [Macroscope in 2026: The Year of Agents](https://macroscope.com/blog/year-in-review-2026), published on December 30, 2026, Macroscope reported that its customers' median wait for a first human approval rose 107% during 2026, reaching about 4.4 hours. In late-2026 samples from my three highest-volume GitHub repositories, the median time from pull request opened to merged was about 9 minutes in my agent chat system (n=233), 17 minutes in the fleet repo (n=280), and 43 minutes in my skills library (n=292).

Those clocks overlap because opened-to-merged includes review wait, yet they measure different spans: Macroscope measured ready-for-review to first human approval, while my samples measure pull request opened to merged. Treat the two figures as a contrast, not a like-for-like comparison. In my setup, a fleet of AI coding agents runs automated checks and reviews its own code pull requests under written rules I set, concentrating human review on decisions that genuinely require a person.

| Project | Median open → merged | Merged within a day | Sample |
|---|---|---|---|
| Agent chat system | ~9 min | 97–100% band | n=233 |
| Fleet repo | ~17 min | 97–100% band | n=280 |
| Skills library | ~43 min | 97–100% band | n=292 |

*Sample note: these timings cover late-2026 samples of the most recently updated closed pull requests merged in 2026, not full-population medians across all 8,211 merges. In each of the three repositories, the share merged within one hour falls in the 65–82% band; the January 1, 2027 REST pull did not publish separate per-repository one-hour figures.*

## A review queue is a design problem

When coding agents open pull requests (proposed bundles of code or documentation changes) at high volume, asking a human to line-read every diff is the first habit that breaks. In my 2026 pull, 8,181 of 8,211 total merged pull requests landed between July and December, which is 99.6% of the year. As a former Xbox technical program manager now working as an evangelist at Salesforce, I cannot personally read that volume alongside a day job.

Treating that backlog as a staffing problem, asking engineers to review faster or batching approvals together, misses the root constraint. It only moves the queue around while leaving the same assumption intact: a person still has to inspect every routine diff before it lands.

My answer moved routine verification into written landing rules that the fleet executes on itself. Skipping review altogether would compound errors quickly. Assigning the first-pass check to a separate agent backed by automated tests lets routine diffs clear in minutes while keeping my attention on external risk.

The January 1, 2027 REST pull does not explain why those three medians differ. For the full year totals, monthly curve, and REST method behind these samples, see [8,211 Pull Requests: What One Person and a Fleet of Agents Shipped in 2026](/posts/year-of-agents-2026/).

## How a pull request lands in this fleet

As of December 2026, the landing path runs on agent platforms that I extend and operate, keeping routine checks repeatable. For routine pull requests, the fleet mostly reviews and lands its own work, so a human queue never forms.

| Change class | Automated checks | Fresh read | What stops the merge |
|---|---|---|---|
| Code change | Required | Runs tests, tries to break diff | Failing check or posted block |
| Prose or config | Required | Skipped by rule | Failing check |
| Public, spend, or irreversible | Where applicable | Human boundary | Waits for my approval |

An **author agent** opens a pull request on GitHub and waits for automated checks to pass on the exact commit it pushed. Prose and configuration edits land once required checks pass; they skip the extra code-review pass so wording updates do not pile up behind a second agent.

Code changes follow a stricter gate. Before a code pull request can merge, it waits for one **fresh read** from a separate agent that did not author the diff. That reviewer opens the change cold, runs the tests, and tries to break the logic. I wrote about what a critic from a different company caught in one redesign in [Why I use a different company's model as my critic](/posts/why-i-use-a-different-companys-model-as-my-critic/), and I tested an optional AI reviewer on real bugs from my own past changes in [I tested my AI reviewer on mistakes I already made](/posts/tested-my-reviewer/).

If that reviewer posts a **block**, the merge stops cold. Unlike an advisory comment that an author can acknowledge and ignore when rushing to finish a run, a posted block functions as a hard gate: the author agent fixes the defect and runs verification again, or escalates to me when the failure reflects a design ambiguity that needs a person.

Overnight runs use this exact same path. Scheduled jobs work through a scoped backlog while I sleep, open pull requests, and land eligible changes into the main branch. In the morning I read one summary showing what landed, what stopped, and what needs a call, as shown in [Inside a real morning report](/posts/inside-a-real-morning-report/).

## The calls that still wait for me

Reading "minutes to merge" can sound like nobody inspects anything anymore. In reality, the human queue shrank to the decisions where personal judgment changes the outcome.

I set direction, maintain the standing rules, and own every call that crosses my boundary list. Spending money, performing an irreversible action, or publishing anything under my name stops until I approve the exact item. This post sat in draft until it cleared review and was approved to publish.

| Handled by the fleet | Stops for me |
|---|---|
| Tests, lint, and automated checks | Direction and project priorities |
| Fresh non-author code reads | Money or new paid services |
| Blocking merges on failure | Irreversible deletes or rewrites |
| Scoped overnight backlogs | Public-facing drafts, including this one |

I listed the five stops covering spending, public posts, and irreversible actions in [How I run an agent production system](/posts/agent-production-system/). Taking routine diffs out of my inbox keeps my attention sharp for the smaller set of decisions that carry external consequences.

## Where fast merges can hide real damage

Speed hides sloppiness whenever large diffs glide through unchallenged. If every pull request in a fast fleet were a two-line comment fix, quick median times would prove very little. A separate diff-size sample shows substantial changes moving through these repositories.

Covering the newest ~45–50 merged pull requests per repository, the pull counted the share changing 500 or more lines of code or content.

| Project | Share changing 500+ lines | Sample basis |
|---|---|---|
| Blog repo | 46% (highest sampled) | Newest ~45–50 merged PRs |
| Fleet repo | 38% | Newest ~45–50 merged PRs |
| Agent chat system | 29% | Newest ~45–50 merged PRs |
| Skills library | 16% | Newest ~45–50 merged PRs |

These are separate samples; I did not measure merge time by diff size. Still, seeing 38% of sampled fleet-repo merges touch 500 or more lines alongside a sampled median open-to-merged time of about 17 minutes (n=280) highlights the real risk. I would not trust that combination of fast merges and large diffs without the fresh-read reviewer and hard block rule staying active on code changes. Turn the reviewer into an advisory note or drop the block, and large defects can bury themselves in main faster than morning reports catch them.

One authorship note keeps those timings grounded: on the January 1, 2027 pull, 93% of merged pull requests (7,670 of 8,211) carry my own GitHub login because fleet sessions authenticate as me. I did not write 93% of those merges. Within the 572-PR sample from the fleet repo and skills library, three explicit bot logins authored 26%, 11%, and 1% as the agent floor for that sample (not full-year percentages across all 8,211 merges); the full breakdown is covered in [8,211 Pull Requests: What One Person and a Fleet of Agents Shipped in 2026](/posts/year-of-agents-2026/).

## Write the landing rules before the volume shows up

If your team is hitting the approval crunch Macroscope measured in 2026, steal the rules, not my tool stack. Write down which change classes clear on automated checks alone and which require an independent fresh read from a non-author. Define the block signal that stops a merge unconditionally, and list the spending, public, or irreversible actions that still wait for a human yes.

Write those rules before agent volume doubles your pull-request count, because in my view, retrofitting policy after a backlog forms is much harder than writing the rules up front. Keep the reviewer's block authority explicit from day one, since a review step that cannot stop a merge tends to get skipped under schedule pressure. Once those rules are running, pull your own merge timings from GitHub's REST API using the method in [8,211 Pull Requests: What One Person and a Fleet of Agents Shipped in 2026](/posts/year-of-agents-2026/), tracking median speed and diff size per repository so you know whether review keeps pace with what lands.
