+++
title = "Human approval: the merge button still matters"
date = "2026-07-31T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "Autonomy is earned per action class. The merge button, the five hard stops that always pause, and the December gate that replaced my approval login: checks on the head SHA, a fresh read from a login other than the author, and one merge command."
categories = ["Programming", "AI"]
tags = ["AI agents", "governance", "TPM", "risk"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 2
stop = "control"
post_kind = "story"
cover_object = "push-button"
[cover]
image = "/images/posts/human-approval-merge-button-drawn.svg"
social = "/images/posts/human-approval-merge-button-drawn-social.png"
alt = "Push button on a pale coral background."
+++

People picture a factory with the lights out and nobody on the floor. That is not what I run, and it is not what I want. A factory that never stops for a person also never stops for a bad idea dressed up as a tidy edit.

**Agents move the bulk of the work, and a person still owns the decisions that are hard to undo.** The merge button is not a leftover from a slower decade. It is a control you notice mostly when it is missing, and the outage is already on the calendar.

An agent is a program that writes code or words for you and calls tools, in a chat or a queue of jobs. A pull request is a proposed change to a repository: someone, or something, asks for a diff to be accepted, and merging is accepting it into the main line so it becomes part of what ships.

## One switch is the wrong question

The bad question is whether agents are autonomous, yes or no. The useful question is narrower: for this class of action, under these checks, may an agent go ahead without me?

That is how real programs manage risk. You do not hand a new engineer the keys to the live system on day one.

The answer differs by action class. Routine work in a repository runs after the checks. A short list pauses for me every time, with no clever exception coded around the pause, because exceptions are how carve-outs become folklore. The list is the five hard stops my agent instructions carry, and it is closed:

1. **A secret committed or printed**, in a commit, log, page or chat. Stop and tell me at once; a yes does not clear this one.
2. **Published history rewritten:** a force-push, or a deleted `main`.
3. **Anything made public or sent as me:** a repo or page made public, a post, an email, or a message outside the fleet.
4. **Money spent:** a purchase, a paid plan, or a new service that bills.
5. **Anything destroyed with no way back.**

If it is unclear whether a step can be undone, it is treated as stop 5. A force-push overwrites history on a branch: useful in cleanup, dangerous when it erases work other people, or agents, already built on. Force-push and deleting `main` stay refused by GitHub branch protection in every repo, and a force-push happens only through a break-glass command I run myself.

## The merge gate in December

The first version of this post ran in July, when most of my repositories used a separate approval identity: a narrow app login whose only job was to approve and merge a pull request once it cleared review. It was deliberately not the credential an agent used to write code day to day. That is no longer the rule: since November, who merges is stated on one page, and the author lands its own pull request.

The mechanics, as they stand today:

- **Green means every required check passed on the head SHA**, the exact commit at the top of the pull request. Skipped and pending do not count, and a repo with no required checks and no passing check is not green. `bin/land` refuses at once on a failed check or zero checks, and polls a pending or unreported check, 40 tries 15 seconds apart by default.
- **A code pull request needs a fresh read from a trusted login other than the author.** One helper, started by the author in its own session, reads the diff, runs the touched tests, tries to break the change, and posts a marker whose first line is `Fresh read: SHIP` or `Fresh read: BLOCK` and whose body cites the head SHA. The read is fresh while that SHA is the head, or while the only commits after it are docs. Any code push makes it stale, and `bin/land` exits 11 with `code PR, no fresh read`, `read from author`, or `stale read`. There is no bypass, and the `land` label does not skip it. Prose and config pull requests need no read.
- **A posted block stops every merge.** A `Verdict: BLOCK`, `Fix` or `Redo` review, or a fresh read that says BLOCK, holds the pull request whatever the checks say. The author's own approval clears nothing. Only a later SHIP from a trusted login other than the author, pinned to the current head, clears it.
- **The merge is one command:** `bin/land OWNER/REPO N`. It drops the ambient login, mints a GitHub App bot token, and refuses any other identity. It re-checks draft state, secret files and mergeability, then makes one REST squash merge pinned to the head SHA. A typed REST merge is refused by the agents' settings, so `bin/land` is the only door. A scheduled `autoland` job on one of my Mac minis calls the same script every 30 seconds for eligible pull requests. A session with no bot login adds the `land` label to its ready pull request and stops; the label is a request for the landing backstop, not a permission.
- **GitHub branch protection decides direct pushes, not an agent-side guard.** Repos on the direct-push list accept a push to `main`. Repos with merged-pull-request history get the pull-request template, and GitHub refuses the direct push.

![The merge gate and the five hard stops that never enter it](/images/posts/human-approval-merge-button-gate.png "The author lands its own pull request after checks on the head SHA and a fresh read from a login that is not the author. The five hard stops never enter this path.")

## What is actually running

None of this is exotic, and all of it is boring in the useful way.

- **A read-only self-review before any pull request exists, when the author runs one.** The author's own lens review is optional. When it runs, the security pass is mandatory and cannot be skipped, including on docs-only diffs, alongside a generalist pass that reads the diff, runs the touched tests, and tries to break the change. Findings get fixed on the same branch before the pull request opens. The fresh read above is then a second, separate pair of eyes, from a trusted login other than the author.
- **A credential-escalation ladder instead of a "just ask" habit.** Before pinging me, an agent checks its current identity, re-authenticates, mints a fresh scoped token, and verifies that token covers what is needed. I only get asked when a credential is missing outright, not when one could have fixed itself.
- **One written source of record for public claims.** Numbers, authorship, and anything else that could misrepresent the work get checked against a single document rather than written fresh each time. If the document and the code disagree, that is a stop, not a coin flip. A number appears only with its source.
- **A "done" gate that outlives the merge.** For work I track on a board, merging does not close the task. A status check has to run and actually move the tracking card before anything is reported as finished. Merged code and a "done" label are not the same claim, and treating them as the same claim is how demos become status reports.

None of this is new tooling. It is the shape any well-run engineering org already uses for people; only who operates inside the rails changed.

## What stays with a person

A pass waits when green would be a guess about whether the change is right. A change waits when its reach crosses several projects or teams, because one review cannot see what breaks outside it. That reach is the question of what breaks if this breaks. These waits are judgment inside the work; they do not widen the closed five-stop list.

Speed in the middle is less glamorous than "full autonomy," and much cheaper than an outage you could have prevented.

## Where this earned its place

![Mac Mini Runner Visibility dashboard showing host load, online and busy runners, and 24 hours of jobs and runner demand](/images/posts/human-approval-merge-button-runner.jpg "Runners and host load on the Mac Mini, not a diagram from a slide")

I once had a test setup for checking a security fix. The fix itself was sound. The setup wrapped the test payload in an extra layer of shell evaluation that did not match how the real code ran it. That mismatch let a string meant to stay inert run as a live command instead, and it deleted a chunk of local, unbacked-up work before anyone noticed.

Nothing production-facing was touched. It was caught the same day, in a review that looked for the cause rather than a person to blame, and it was not buried. The code was safe. The test setup was not. Any test involving a potentially destructive payload now has to run inside a disposable, throwaway environment by rule, never against a real working directory, no matter how confident anyone is that the string cannot actually execute. A policy is advice. A control does not care how sure you were.

## The same craft, not a refusal of the tools

I spent **10+** years at Microsoft across Xbox, CSE, DX/DPE, and Reactor. Platform work taught a boring lesson: **executives do not reward "we moved fast" when the outage was preventable.** They reward systems that can still say no after the demo lights go out.

Keeping a person on the five hard stops is the same craft as owning the path the schedule depends on and keeping a risk list that changes what people do. The gate merges routine work; a person still owns the stops that are hard to undo.

On the [About page](/about/?node=human), human approval sits **below** eval gates for a reason. Those gates are the previous post in this series. Automation clears what it can. People clear what it should not.

## How an agent should treat the person

A decision package is short on purpose. It says what the agent wants to do, why the stop fired, what it already checked, and what you have to decide. It is not a guilt trip, and it is not a demand.

Good agent behavior is to surface why a gate fired, package the decision, and never approve itself by calling the same session a second reviewer. Bad behavior is burying risk in confidence language, retrying until a check flaps green, and treating a delay as a bug.

## How to start

1. Sort routine work from the actions that are hard to undo, including secrets and public claims.
2. After real checks on the head commit, let the author land routine work through one merge command. Keep that command narrow, and do not hand an agent a typed REST merge.
3. Put a gate on code changes that a trusted login other than the author has to pass, pinned to the exact head, and make it fail closed.
4. Keep the pause list, every time. When a stop fires, the agent packages why, what it checked, and the decision, and waits.

Later posts in this series lean on the same shape: [Landing floor without a GitHub App](/posts/landing-floor-without-a-github-app/), [Don't paste your GitHub key in chat](/posts/dont-paste-your-github-key-in-chat/), [Claim safety: evidence before metrics](/posts/claim-safety-evidence-before-metrics/).

**Bottom line:** if your architecture has no place for a human to say no, you did not build a production system. You built a demo with continuous-integration cosplay.
