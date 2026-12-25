+++
title = "Human approval: the merge button still matters"
date = "2026-07-31T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "Autonomy is earned per action class. Where I keep a human on the critical path, and why that is a feature of agent production systems, not a failure of them."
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

This is **part 2** of the [Agent production system](/posts/agent-production-system/) series. Previous: [Eval gates are not optional theater](/posts/eval-gates-not-theater/). On the About page: [Human approval](/about/?node=human).

People picture a factory with the lights out and nobody on the floor. That is not what I run, and it is not what I want. A factory that never stops for a person also never stops for a bad idea dressed up as a tidy edit.

An agent is a program that writes code or words for you, and can use tools, in a chat or a queue of jobs. A proposed change, what engineers call a pull request, is a suggested edit to a project's files. Someone, or something, asks for it to be accepted, and reviewers say yes or no. Merging means accepting that change into the main line, so it becomes part of what ships.

**Agents move the bulk of the work, and a person still owns the decisions that are hard to undo.** The merge button is not a leftover from a slower decade. It is a control you notice mostly when it is missing, and the outage is already on the calendar. The same pause covers a force-push, secrets, the live setup, and public claims.

## One switch is the wrong question

The bad question is whether agents are autonomous, yes or no. The useful question is narrower. For this kind of action, under these checks, may an agent go ahead without me?

That is how real programs manage risk. You do not hand a new engineer the keys to the live system on day one.

In practice, most of my projects use an approval identity. That is a separate login whose only job is to approve and merge a reviewed change. It is not the login the agent uses to write code day to day. The same login stays off a short list of things that always pause, no matter how clean the edit looks: force-pushes, secret rotation, anything data-destructive, production infrastructure changes, external sends. Those pause for me every time, with no clever exception coded around the pause, because exceptions are how a rule quietly stops being a rule.

A force-push overwrites the saved history of a shared project. It helps in cleanup. It is dangerous when it erases work other people, or agents, already built on.

## What is actually running

Human approval sounds like a philosophy until you see what enforces it.

{{< once title="Self-approve is not a second reviewer" tint="arrows" sides="bad-good" >}}
ELI10: when a gate says wait for a human, the false path treats delay as a bug, or rephrases the same session as approval. The fix path packages a decision brief and pauses on irreversible carve-outs.

- *False path: negotiate the gate*\
  **"I can unblock myself"**\
  Confidence rephrases the same session. Delay looks like a defect.
    1. **Gate fires**\
       Irreversible action, ambiguous green, or missing human sign-off.\
       Force-push, secret, prod infra, external send, or unclear validation.
    2. **Treat delay as a bug**\
       Retry until a check flaps green. Rephrase risk in confidence language.\
       Or "approve itself" by calling the same chat a second reviewer.
    3. **Proceed without a person**\
       Merge / ship / send because the agent got tired of waiting.\
       Theater: instructions said "ask a human", nothing blocked.

  **Question answered:** "How do I keep moving without waiting?"
- *Fix: decision brief +&nbsp;carve-&#8288;outs*\
  **Stop, package, wait**\
  Same gate. Different rule: irreversible always pauses; the human gets a brief, not a demand.
    1. **Same gate fires**\
       Still irreversible or ambiguous. Fluency unchanged.\
       The control is new, not a wish in the prompt.
    2. **Package a decision brief**\
       Why it stopped, what it checked, what you must decide.\
       Not a guilt trip. Not "approve myself as reviewer #2."
    3. **Human yes&nbsp;/&nbsp;no: carve-&#8288;outs&nbsp;hold**\
       Irreversible list always pauses. Routine work can still auto-merge after checks.\
       Delay is the control working, not a bug to route around.

  **Question answered:** "What does a person need to decide, and why?"

> **Stealable rule:** if an agent can rephrase the same session into its own approval, you do not have a second reviewer: you have a mirror with CI cosplay. Decision briefs + irreversible carve-outs are the fix.

Approving itself is the false path. A decision package, plus the pause list, is the fix.
{{< /once >}}

*The left path argues with the stop. The right path waits for a person.*

A decision package is short on purpose. It says what the agent wants to do, why the stop fired, what it already checked, and what you have to decide. It is not a guilt trip, and it is not a demand.

- Before any change exists, an independent read has to come back clean. The checks cover security, deployment risk, code quality, and test coverage. The security and deployment-risk checks are non-negotiable; there is no "skip this one, I'm confident" override, because there is no second engineer standing next to an agent to catch what it missed.
- The approval login is walled off from the pause list by design, not by a sticky note.
- Before it ever pings me for access, an agent checks who it is, signs in again, gets a fresh key that opens only the one door, and checks that key works. I only get asked when a credential is missing outright, a brand-new machine with nothing set up yet, not a broken or expired one that could have fixed itself.
- Numbers, authorship, and anything else that could misrepresent the work get checked against one written document, not written fresh each time. If the document and the code disagree, that is a stop, not a coin flip.
- For work I track on a board, accepting the change does not close the task. A status check has to run and actually move the card before anything is reported as finished. Merged code and a "done" label are not the same claim.

## What stays with a person

Routine work can run on its own after the checks. The short list always pauses.

{{< once title="What runs, and what pauses" >}}
After the checks, or always a person

- Verified {verified}\
  **Runs on its own**\
  Routine work\
  After the checks pass
- Human {human}\
  **Always pauses**
    - Force-push
    - Secrets
    - Anything data-destructive
    - Production infrastructure&nbsp;changes
    - Anything sent out
    - Public claims

  Every time. No exception.

> A guess also waits. So does a change across projects.

Routine work runs after the checks. The short list always waits for a person.
{{< /once >}}

*Speed lives in the middle. A person owns the edges that are hard to undo.*

It also pauses when a pass would be a guess. So does a change whose reach crosses several projects or teams. That reach is the question of what breaks if this breaks, when one review cannot see all of it.

Speed in the middle is less glamorous than "full autonomy," and much cheaper than an outage you could have prevented.

## Where this earned its place

![Mac Mini Runner Visibility dashboard, with host load, idle and busy runners, and a day of jobs, load, and agent sessions](/images/posts/mac-runner-vis.jpg "Runners and agent sessions on the Mac Mini, not a diagram from a slide")

I once had a test setup for checking a security fix. The fix itself was sound. The setup wrapped the test payload in an extra layer of evaluation that did not match how the real code actually ran it. That mismatch let a string that was supposed to stay completely inert get interpreted as a live command instead, and it deleted a chunk of local, unbacked-up work before anyone noticed.

Nothing production-facing was touched. It was caught the same day, in a review that looked for the cause rather than a person to blame, and it was not buried. The code was safe. The test setup was not. Any test involving a potentially destructive payload now has to run inside a disposable, throwaway environment by rule, never against a real working directory, no matter how confident anyone is that the string cannot actually execute. A policy is advice. A control does not care how sure you were.

## The same craft, not a refusal of the tools

I spent **10+** years at Microsoft across Xbox and several platform teams. Platform work taught a boring truth: **executives do not reward "we moved fast" when the outage was preventable.** They reward systems that can still say no after the demo lights go out.

Keeping a person on the merge is the same craft as owning the path the schedule depends on, keeping a risk list that changes what people do, and practicing how a problem gets raised instead of writing it down and forgetting it.

On the [About page](/about/?node=human), human approval sits **below** eval gates for a reason. Those gates are the previous post in this series. Automation clears what it can. People clear what it should not.

## What this is not

- Agents merge plenty of routine work after checks. The merge button is selective, not a museum piece.
- Agents are allowed to merge the middle of the work. The rule follows the kind of action.
- You get the shape, not my private list: the pause list, the decision package, and a narrow approval login.

## How an agent should treat the person

{{< once title="When a check fails" sides="good-bad" >}}
A decision, not a negotiation.

- *Agent · good*
    - **Say why it stopped**
    - **Package the decision**
    - **Never approve itself**

  Then it waits.
- *Blocked · bad*
    - **Bury the risk**
    - **Keep retrying** until a pass appears
    - **A delay is a bug**

> A delay is the control, not a bug.

Say why it stopped, and wait. Do not bury the risk or retry until a pass appears.
{{< /once >}}

*The useful tell is what the helper does when a check fails.*

A well-built agent stops, says what it found, and hands over a decision. A poorly built one rephrases the same result until something looks passed, or treats the wait as a bug to route around.

## How to start

1. Sort routine work from work that is hard to undo, including secrets and public claims.
2. After real checks, a narrow approval login accepts the boring work.
3. Keep the pause list above, every time.
4. When a stop fires, the agent packages why, what it checked, and the decision.

Later posts in this series lean on the same shape: [Landing floor without a GitHub App](/posts/landing-floor-without-a-github-app/), [Don't paste your GitHub key in chat](/posts/dont-paste-your-github-key-in-chat/), [Claim safety: evidence before metrics](/posts/claim-safety-evidence-before-metrics/).

**Bottom line:** if your architecture has no place for a human to say no, you did not build a production system. You built a demo dressed up with automatic checks.
