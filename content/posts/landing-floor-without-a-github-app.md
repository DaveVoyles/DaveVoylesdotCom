+++
title = "The last click is still yours: the gate that refuses a head with no fresh read"
date = "2026-08-21T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "An agent can open a pull request, but it cannot talk its way past the merge gate. What the gate enforces: green checks on the exact commit, no standing block, a fresh read from a trusted non-author on code, draft, secret-file and mergeability checks, and one merge path. A GitHub App is optional."
categories = ["Programming", "AI"]
tags = ["AI agents", "GitHub", "code review", "automation", "TPM"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 8
stop = "control"
post_kind = "story"
cover_object = "rubber-stamp"
[cover]
image = "/images/posts/landing-floor-without-a-github-app-drawn.svg"
social = "/images/posts/landing-floor-without-a-github-app-drawn-social.png"
alt = "Rubber stamp on a pale coral background."
caption = "If the rule matters, it lives in the program, not in a sticky note."
+++

Companion to [Don't paste your GitHub key in chat](/posts/dont-paste-your-github-key-in-chat/) and the [agent production system](/posts/agent-production-system/) series.

Every agent setup I have run writes some version of "Before merging, run the review step." That sentence is a sticky note, not a lock. When the agent is in a hurry, or the chat got cut short, or it just wants to say done, it can skip the note, and the merge still works.

Here is what replaced it in my setup. A script I run as `bin/land` reads the pull request over GitHub's REST API, checks it, and either makes one squash merge pinned to the head commit, or refuses. I call it the **lock**; the series calls it the **landing floor**. A lock is a program that says no when a rule is broken; the agent cannot talk it into a yes.

## The sticky note that did not work

Picture the last minutes of a session. Review was a line in the instructions, polite and memorable, and somehow still optional. The agent could still run the normal merge command. From the outside, GitHub looks the same: green automatic tests, same page, same calm green checkmarks that make managers feel better than they should. You only find out if you ask whether the lock ran. GitHub will not tell you a sticky note was skipped, because GitHub never met it.

If a rule matters, it cannot live only in words. It has to live in a program that says no when the rule is broken, and does not negotiate with confidence language. A GitHub App can click merge after the same checks pass. The robot is extra; it is not the lock.

## What the gate reads

The script enforces green, the standing block, the fresh read on code, draft state, secret files and mergeability itself, and fails closed on all of them. The one merge path is enforced by the session's permission settings and branch protection.

| Check | Why it exists |
| --- | --- |
| **Green** on the exact commit | Every required check on the head SHA passed |
| **No standing block** | A posted BLOCK, Fix, Redo or changes-requested review holds every merge |
| A **fresh read from a trusted non-author** on code | "Looks good" on version A must not bless version B |
| **Draft, secret files, mergeability** | The merge re-checks these just before it runs |
| **One merge path** | The agent does not get the normal merge button |

**Green** has a specific meaning. Every required check on the head commit passed. With no required check configured, at least one check run passed and none failed or are pending. Zero checks, or only skipped ones, is a refusal, because an empty list is not "all passed."

**The read** is a comment or a review whose first line is `Fresh read: SHIP` and whose body cites `head <sha>`, the full commit SHA or at least seven of its characters. It has to come from a trusted login other than the pull request's author (the fleet keeps that list as `TRUSTED_READERS`), including when the author is a bot; a comment from any other account does not count. A `Verdict: SHIP` that names the same head counts the same way; `Verdict: SHIP WITH NITS` does not. A posted BLOCK, Fix, Redo or a changes-requested review stops every merge, code or prose, whatever its first line says, and a SHIP pinned at the current head clears an earlier block. The author's own SHIP clears nothing.

**One path.** My agent sessions' permission settings refuse a typed merge command, and branch protection refuses a direct push to the main branch on repos protected by a pull-request template (repos on the direct-push list accept one), as it refuses a force-push and deleting the branch. The agent can finish a change, push it, and open or update the pull request. It cannot land one around the gate.

Prose and config changes need no read. Code does. One function, `lib/land_gate.py` in the fleet, decides which a pull request is, and it fails closed to code: an unreadable or truncated file list counts as code, and so does a mode change, a symlink, or a script whose extension looks like prose.

When code has no fresh read, `bin/land` exits 11 and prints one of `code PR, no fresh read`, `read from author`, or `stale read`, then a line on standard error naming the next step: ask a reader other than the author to post the fresh read. No flag skips it. The `land` label does not skip it.

## The stamp that only fits one commit

I called this a stamp when I first wrote the post, and the fleet calls it a fresh read. Same object: a record on the pull request that names one exact commit. A review means "I looked at this pile of code and I did not see a blocker." That sentence helps only if "this" still means the bytes you are about to merge.

The failure is boring, which is how most real failures arrive. A read is posted on version A. Then a "just fix the comment" push makes version B. The old "looks good" is still on the page, a receipt for a sandwich you already ate. If the gate only asked whether a passing review exists somewhere on the pull request, that push would ride an old read. It does not ask that.

Freshness is one comparison against the head SHA. The cited SHA is the current head, or an ancestor and the compare shows no code file changed in between. A docs-only commit after the read does not force another read. Any code push does. A compare error, an unknown SHA, or a diverged head is stale.

**Example: the extra commit.** It is the end of the night. The agent wants to be done, which is a feeling I respect and still refuse to treat as a control. Automatic tests are green. It already reviewed version A, and it said so in chat, with the confidence of someone who has already packed their laptop. Then it pushed one more tiny change, a comment or a lock file, and the latest version is now B. From the outside, a normal merge would look fine. Chat even says it reviewed the work. Chat is not a read. The gate looks for a read pinned to **this** commit. It does not find one. It says no. It does not pretend a GitHub App approved it, and it does not ask me for a secret key.

![Version A versus Version B head SHA timeline showing how a code push makes an earlier read stale](/images/posts/landing-floor-without-a-github-app-timeline.png "A read on version A does not transfer to version B. The gate compares the cited SHA against the head.")

## Who gives the final approval

When I wrote this in August 2026, the rule was that a person clicks merge: the gate checked its conditions, then printed the merge command for me to run. In December the click moved into the gate. The author lands its own pull request with `bin/land` once it is green, and an `autoland` job on one of my Mac minis lands eligible ones automatically when the head goes green, including a pull request whose session had no bot login and added the `land` label instead.

The approval is still not the click. It is the read: a record on the pull request, from a trusted login other than the author, naming the exact commit the gate is about to merge. A person can write it. A reviewer bot can write it. The author never can, and the gate refuses the merge unless the read names the exact head SHA.

## What the agent may do

Chat is not a merge pass. A session that reviewed the change and then offered that review as the merge pass is the same session wearing two hats, not a second reviewer.

**Allowed**

- Finish the change, push, open or update the pull request as you
- Run a careful self-review
- Use the **merge door**
- Say clearly why it said no, then fix the gap: red checks, a standing block, a stale or missing read

**Not allowed**

- Treat "I reviewed it in chat" as a merge pass
- Use the normal merge command when the setup blocks it
- Skip a new review after a last-minute change
- Demand a GitHub App before the lock is "real"

## Where this sits in the series

This post is the gate itself, with or without a GitHub App. The [key post](/posts/dont-paste-your-github-key-in-chat/) is what you add when you want the gate to merge on its own. [Human approval](/posts/human-approval-merge-button/) is why a person still owns the five hard stops.

| Post | Role |
| --- | --- |
| [Eval gates](/posts/eval-gates-not-theater/) | Automatic tests before you trust the change |
| [Human approval](/posts/human-approval-merge-button/) | A person still owns the five hard stops |
| [Don't paste your GitHub key in chat](/posts/dont-paste-your-github-key-in-chat/) | Your login vs a robot login, if you add a GitHub App |
| **This post** | The full gate, with or without a GitHub App |

On the About page, [Eval gates](/about/?node=eval) and [Human approval](/about/?node=human) are the idea. A robot that merges is a convenience on top.

## How to start

1. Give the agent **one** merge path: the gate.
2. That path needs green checks on the head commit, no standing block, and on code a read pinned to this exact commit from a trusted login other than the author.
3. With the App token in place, the gate merges one squash commit pinned to the head SHA: on prose directly, on code once the read is there. Without it, `bin/land` exits 6 and the session adds the `land` label for the backstop.
4. On a refusal, it names the gap and the next step.
5. Add a robot login when you want the gate itself to merge. The [key post](/posts/dont-paste-your-github-key-in-chat/) is that step.

| Situation | What happens |
| --- | --- |
| No GitHub App installed | `bin/land` exits 6, drops the ambient login and refuses to merge; the session adds the `land` label and a backstop lands it once green (August starter pattern) |
| GitHub App installed and works | The bot token mints; the author lands with `bin/land` once green and a trusted non-author read names the head on code |

A missing GitHub App is **not a broken install.** Without the App token, `bin/land` exits 6 and points the session at the `land` label, which hands the landing to a backstop. The August version of this post was that no-App workflow, where the gate printed the merge command and I clicked.

## What this is not

- A claim that you must publish a specific script name
- A rule that you must let a robot merge
- Permission to skip automatic tests because "you still click, so it's softer"
- A substitute for judgment on risk you cannot undo ([What I will not automate](/posts/what-i-will-not-automate/))

**Bottom line:** start with a gate the agent cannot skip. A GitHub App only supplies the token; the gate that refuses a head with no fresh read is what makes the rule real.
