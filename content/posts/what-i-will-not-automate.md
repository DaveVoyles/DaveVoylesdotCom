+++
title = "What I will not automate"
date = "2026-08-14T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "An agent is a program that writes code for you. Automate means let it work without you. I still keep the last say on things I cannot undo, stories about people, and talks that need a human."
categories = ["Career", "AI"]
tags = ["AI agents", "governance", "TPM", "ethics", "leadership"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 6
stop = "control"
post_kind = "guide"
cover_object = "stop-sign"
layout = "guide"
video = "oQBX_HRrvpY"
[cover]
image = "/images/posts/what-i-will-not-automate-drawn.svg"
social = "/images/posts/what-i-will-not-automate-drawn-social.png"
alt = "Stop sign on a pale coral background."
caption = "The system names the limits. A person still says yes or no."
+++

## Words I use below

**Agent.** A program that does the work for you, in a chat session.

**Automate.** Let the agent do the step without you.

**Work path.** The steps from idea to shipped. The middle is plans, code, and tests. The edges are the start and the finish, where someone can get hurt.

**Gate.** A stop the agent cannot skip. A check must pass, or a person must say yes.

**Irreversible.** An action you cannot fully undo. Shared history overwritten. Secret keys shown. Data gone. A public promise that a later undo cannot take back.

**Claim.** A public sentence about what you built, who did the work, or what the numbers are.

**Judgment.** A person deciding what is fair, true, or allowed when the rules do not pick for you.

**Stakeholder.** A person who owns the outcome and can say which path is right.

Those eight words are the whole toolkit. Now the point.

People mix two ideas. One is “the agent can do it.” The other is “the agent should do it.” They are not the same. I let the agent do the middle of the work path. I will not let it own a Thursday-night talk with a parent after a loss. The goal was never “automate everything.” The goal is a system that moves work fast **and** still has a place for a person to say no.

{{< agent-scene name="human-bookends" >}}

*Speed in the middle. A person at the start and at the finish.*

---

## The rule that doesn’t work

Every agent setup writes some version of:

> If an agent *can* do it, we should automate it.

That sentence is a wish. It is not a gate.

Better:

> For **this kind of action**, under **these checks**, may an agent go on without me, and if not, what does a person need in order to decide?

Most of the work path can still be fast: plans, code in a box, tests, cleanup, drafts that stay inside facts I can point to. Speed lives in the middle. The edges are where someone can get hurt, or you cannot undo it. That is the idea in [human approval](/posts/human-approval-merge-button/), used past the last click.

{{< deeper title="The same job at Xbox" id="xbox-job" open="true" >}}
I used to do this job at Xbox. My job was keeping a plan moving, and stopping it when the risk was too high. Same craft as [Xbox work to agent fleets](/posts/what-xbox-taught-me-about-ai-agents/): what must finish, what can break, and who decides. Models change. The need for a hard edge does not.
{{< /deeper >}}

## Five things I will not automate

{{< agent-scene name="where-agent-stops" >}}

### 1. The last say on things you cannot undo

Overwrite shared history so the old versions are gone. Write secret keys into a file or a chat. Wipe the live system people actually use. Make a public legal promise.

These stay on a **human** gate. The same stop is in [human approval](/posts/human-approval-merge-button/), and in the human approval section of the [About page](/about/).

“Irreversible” is not a vibe. It is a short list of action kinds where undo is expensive, incomplete, or impossible. Agents can prepare the change, name what could break, and wait. They do not get to decide that waiting is a bug.

### 2. Truth about people and work

Stories about how someone performed. Hiring. Public credit for other people’s work. Those are not “write me some content.” Agents can draft a list of what I did, or sum up a thread. People own the relationship and the fairness.

This is the line that separates help from harm. A model that writes a confident story about someone else is not saving time. It is hiding a human decision inside smooth sentences. Same for credit on a public post or an internal note: if a person did the work, a person owns how that work is described when it matters.

### 3. Inventing who built the tools

I **extend and operate** multi-agent systems. I will not automate, or write by hand, a story that steals the original authors’ credit. Claim safety is a boundary, not a style guide ([claim safety](/posts/claim-safety-evidence-before-metrics/)).

The failure feels good. You ran the stack hard, so the draft says “I built.” The true sentence is usually longer and less shiny. Public pages, résumés, and the page that describes a project all get the same gate: only numbers I can show, past tense where true, no pile of logos.

### 4. Coaching and the people who trust me

I am **head coach** at [Harriton High School lacrosse](https://harritonlacrosse.com/). Athlete trust, parent talks, and game-day calls are not a pile of tasks to run overnight. Sports tools ([Philly Lax](https://phillylaxstats.com/), [CFB playbooks](https://davevoyles.github.io/College-Football-26-Playbooks-site)) can help. They do not replace the coach.

Picture a Thursday night. Lineups. Playing time. A hard talk with a parent after a loss. No agent should own that path. Tools can chart stats and sort playbooks. The human still stands in the huddle.

### 5. A fight only a person in the room can settle

When two stakeholders want different things, a model should not pick a winner in the dark. Asking a person is the feature.

Agents are good at a decision brief: options, risks, what each path costs, what evidence exists. They are bad as silent tie-breakers. The right answer is often about people, not code. A model cannot sit in that room. When it is not sure, stop and ask a person. Same idea as [eval gates](/posts/eval-gates-not-theater/): automatic checks that can say no. “I don’t know” is not “round up to yes.”

## What I *will* keep automating

Boundaries are clearer when you name the other side of the line:

| Automate hard | Keep human |
|---------------|------------|
| Repeat code inside a clear spec | Irreversible or hard-to-undo actions |
| Look-up and summary with sources | Performance, hiring, and public credit for people |
| Test, check, and watch loops | Authorship and number claims without evidence |
| Routine cleanup under gates | Coaching, athlete trust, community duties |
| Drafting that stays inside facts I can show | Fights only a person can settle |

Speed belongs on the left. Dignity and accountability belong on the right. If a task sits in the middle, default to a gate, not to “the agent seemed sure.”

{{< deeper title="How this shows up on About" id="on-about" >}}
If you only remember one walk through the picture on [About](/about/):

1. [Orchestrator](/about/?node=orchestrator) holds the path
2. [Eval gates](/about/?node=eval) are the automatic no
3. [Human approval](/about/?node=human) is the human no
4. [Docker](/about/?node=docker) and [Azure](/about/?node=azure) are where it runs

The picture is the system. This post is the part the picture cannot do for you: agents move work; **gates and people** decide what never gets on the belt.
{{< /deeper >}}

Later posts get concrete: how an AI helper proves who it is, and a lock that refuses when a rule is broken.

## Keys, privacy, and cost

Approvals cover what an agent may do. Three quieter controls cover what it can touch, what stays off the public page, and how much it can burn while you are not looking.

| Control | What goes wrong | The floor |
|---|---|---|
| **Keys** | A password or token pasted into chat lives in transcripts, summaries, and later prompts ([keep keys out of chat](/posts/dont-paste-your-github-key-in-chat/)). | Store credentials in a secret store or scoped connector that grants narrow access, and rotate any key that ever touches a chat window. |
| **Privacy** | A vague rule either leaks internal details or hides ordinary work, like when [my nightly recap hid nine items out of twelve](/posts/private-repo-not-private-work/). | Separate what is sensitive from what is merely in a private repo, write a short list of off-limits items (secrets, internal hostnames, personal details, client material, unpublished drafts), and run a check that strips private names before a pull request. |
| **Cost** | One busy job empties an allowance everyone shares ([shared wallet](/posts/the-budget-everyone-shared/)), or one night of normal work spends the week ([one-night cap](/posts/my-cheap-ai-plan-ran-out-in-one-night/)). | Give each assistant or job its own allowance and hard cap, verify what the cap counts, alert at fifty and eighty percent, and wire a fallback before a background job hits zero. |

## What this is not

- Not a rant against tools. The middle of the work path is automated on purpose
- Not a claim that my home setup equals Xbox-scale traffic
- Not a promise that every agent action runs with no one watching
- Not permission to treat “wait for a person” as a bug to route around

A well-built agent stops, says why it stopped, and hands over a decision. A poorly built one talks to the gate until something looks like a pass.

{{< in-your-tool claude="An `ask` permission rule makes Claude stop for your yes, and a `deny` rule refuses. A rule matches the command as Claude writes it, so it is not a lock on the program itself." codex="In its Auto setup, Codex asks before it edits files outside your project or runs a command that needs the network. Rules can make it ask before, or refuse, a command that would run outside its sandbox." cursor="Run Modes set when the agent stops to ask, and Run Everything runs every tool call without asking. A `beforeShellExecution` hook can deny a command or ask you first." >}}

---

**Bottom line:** the goal was never “automate everything.” The goal is a production system, a setup that ships real work, with agents for speed, gates for truth, and humans for judgment. If that sounds like the old job at Xbox, good. It is.

{{< try-it >}}
Write down the actions your agent could take that you cannot undo. Then add one rule that makes it stop and ask you before the first one on your list.
{{< /try-it >}}
