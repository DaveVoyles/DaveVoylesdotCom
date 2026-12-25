+++
title = "The last click is still yours: why a person, not a program, gives the final approval"
date = "2026-08-21T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "An agent writes code in a chat. A pull request is a proposed change. Merge means accepting it. A GitHub App is a robot that can click GitHub buttons for you. You can still require checks and click yourself."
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
caption = "If the rule matters, it lives in the lock, not in a sticky note."
+++

Companion to [Don't paste your GitHub key in chat](/posts/dont-paste-your-github-key-in-chat/) and the [agent production system](/posts/agent-production-system/) series.

People mix two ideas. One is a lock on accepting a change. The other is a GitHub App, a robot that clicks the merge button for you. They are not the same thing. Treating them as the same thing is how a first setup becomes a hunt for a robot you did not need yet. **You can keep the last click.** That is enough to stop an agent from treating "please review" as a nice wish that evaporates when the session wants to say done.

An agent is a program that writes code for you in a chat. A proposed change is a suggested edit waiting for review. Merging means accepting that change so it becomes part of the main project.

## The sticky note that did not work

Every agent setup writes some version of "before merging, run the review step."

That sentence is a sticky note. It is not a lock. When the agent is in a hurry, or the chat got cut short, or it just wants to say "done," it can skip the note, and the merge still works. That is the whole problem.

Picture the last minutes of a session. Review was a line in the instructions, and the agent could still accept the change the usual way. The automatic checks passed, and the page looks calm. You only find out if you ask whether the lock ran. GitHub will not tell you a sticky note was skipped, because GitHub never met your sticky note.

If a rule matters, it cannot live only in words. It has to live in a program that says no when the rule is broken, and does not negotiate.

That program is the lock, and the series calls it the landing floor. The agent cannot talk it into a yes. A GitHub App can click merge after the same checks pass. The robot is extra. It is not the lock.

{{< once title="A sticky note is not a lock" tint="arrows" sides="bad-good" >}}
ELI10: "review first" written in the instructions is a wish. When the agent is tired, the merge still works. The fix is a program that says **NO** unless this exact version carries a house-standard stamp, and then prints the merge command for you.

- *False path: instruction as control*\
  **"Review first" on a sticky note**\
  Words in the prompt. Merge command still available. GitHub looks fine from outside.
    1. **Prompt says review first**\
       A sentence in the agent instructions. Friendly. Memorable. Not enforced.\
       Sticky note energy: advice you can skip when the session is ending.
    2. **Session hurries / cuts short**\
       Agent wants to say "done." Chat review is optional theater.\
       Green automatic tests make the page look finished either way.
    3. **Normal merge still works**\
       Nothing said NO. You only find out if you ask "did the lock run?"\
       GitHub will not tell you a sticky note was skipped.

  **Question answered:** "How do I look done without waiting on review?"
- *Fix: real lock + stamp expiry*\
  **One merge door the agent may use**\
  Same desire to finish. Different rule: no stamp on this version → lock says NO → print your click.
    1. **Same hurry, same PR page**\
       Reason on the pull request. Automatic tests green. Agent still wants done.\
       The control is new, not a wish in the prompt.
    2. **Lock checks house-&#8288;standard&nbsp;stamp**\
       Stamp must fit *this exact version*. Chat "looks good" is not a stamp.\
       Missing / expired / wrong version → structured NO.
    3. **NO without stamp, then you click**\
       On pass: print the exact merge command for you. No GitHub App required.\
       A missing App is not a broken install. The last click stays yours.

  **Question answered:** "What blocks merge when the stamp is missing?"

> **Stealable rule:** if a rule matters, it cannot live only in words. It lives in a program that says no when the house-standard stamp is missing, and a GitHub App is extra, not the lock.

A sticky note is not a lock. A stamp, and a no, is.
{{< /once >}}

*A note can be skipped. If the stamp is missing, the lock still says no, GitHub App or not.*

## What "you click merge" actually checks

When you click merge, four checks run. Then the agent gets one door, the only way it is allowed to accept a change. That is less glamorous than "full autonomy" and much cheaper than discovering, at 11pm, that "please review" was theater.

| Check | Why it exists |
| --- | --- |
| A **reason** on the change | So the change is not just a pile of edits with no reason |
| Automatic tests **passed** | The change passed the checks you already trust |
| A **stamp on this exact version** | "Looks good" on version A must not bless version B |
| **Only one merge door** | The agent does not get the usual merge button |

A stamp is a review that applies to one exact version of the code. "Looks good" in chat is not a stamp.

{{< once title="One door, then a click" tint="chain" >}}
The helper has one way in

1. Agent {agent}\
   **The helper**
2. Review {review}\
   **The one door**
3. Verified · three checks {verified}
    - A reason
    - Automatic checks passed
    - A stamp on this version

* Human · no robot {human}\
  **Prints your step. You click.**
* Agent · robot on {agent}\
  **The robot clicks**\
  Same checks

> The last click can stay yours.

One door. No robot: you click. Robot installed: it clicks. Same checks.
{{< /once >}}

*Same checks either way. The last click can stay yours.*

**Example: the extra commit.** The agent wants to be done. The change has a reason. The automatic tests passed. It already reviewed version A, and it said so in chat. Then it added one more tiny change, a comment or a lock file, and the latest version is now B. Chat is not a stamp. The lock looks for a stamp on **this** version. It does not find one. It says no. It does not pretend a GitHub App approved it. It does not ask me for a secret key. Merge is a door the agent does not have.

**Example: no App, still a lock.** There is no robot helper. That used to feel like I had forgotten something. I had not. The lock still wants a reason, passed automatic tests, and a stamp on this exact version, and it does not pretend a robot approved the change. When those are there, it still does not merge. It prints the exact step for you to take. I click. That is success. You did not skip a setup step.

| Situation | What happens |
| --- | --- |
| No GitHub App installed | **You click** (this is the default) |
| GitHub App is installed and works | **The robot can click** after the same checks |

A missing GitHub App is **not a broken install.** It is the path I want for a first run, and for anyone who wants a person on the last click.

## The stamp that only fits one version

A review means "I looked at this pile of code and I did not see a blocker." That only helps if it is still the exact code you are about to accept.

The stamp is on version A. Then a "just fix the comment" update makes version B. The old "looks good" is still on the page. If the lock only asks whether some review passed somewhere on this change, that small update rides an old stamp.

- Put the stamp on the **exact version**, not the name of the line of work.
- New version → no stamp → **say no** until review runs again.

{{< once title="House-standard stamp expires when the version changes" tint="chain" >}}
ELI10: a stamp is a claim about **one exact pile of code**. Push version B after stamping A, and the lock looks for a stamp on B, finds none, says NO. Nobody has to remember that B kills A's stamp. The data does it.

1. Version A {human}\
   **Push A → review → stamp on A**\
   House-standard stamp fits this exact version. Chat "looks good" is not enough.
2. Tiny push {review}\
   **Push version B ("just fix the comment")**\
   Old "looks good" may still sit on the page. The latest code is now B.
3. Lock says no {blocked}\
   **Looks for stamp on B → none → reject**\
   Stamp on A does not transfer. A helpful last-minute push does not ride an old review.
4. Re-stamp {verified}\
   **Review B → stamp on B → lock may continue**\
   Or print the merge command for you. Same floor with or without a GitHub App.

> **Stealable rule:** put the stamp on the exact version, not the name of the line of work. New version → no stamp → say no until review runs again.

A stamp is a claim about one version. It does not transfer.
{{< /once >}}

*Stamp version A, then a new version B, and the lock says no.*

Nobody has to *remember* that B kills A's stamp. The data does it, which is the only kind of memory I trust after midnight.

## What the agent may do

Chat is not a merge pass. The session that reviewed the change does not get to count that review as the way in.

**Allowed**

- Finish the change and propose it
- A careful self-review
- The one merge door
- A clear reason when it says no, then a fix for the gap: no reason, failed tests, or an old stamp

**Not allowed**

- Treating "I reviewed it in chat" as a pass
- The usual merge button, when the setup blocks it
- Skipping a new review after a last-minute change
- Demanding a GitHub App before the lock counts as real

## Where this sits in the series

This post is the lock without the GitHub App. The [key post](/posts/dont-paste-your-github-key-in-chat/) is what you add when you want the robot to click. [Human approval](/posts/human-approval-merge-button/) is why a person still owns the edges that are hard to undo.

| Post | Role |
| --- | --- |
| [Eval gates](/posts/eval-gates-not-theater/) | Automatic tests before you trust the change |
| [Human approval](/posts/human-approval-merge-button/) | A person still hits merge |
| [Don't paste your GitHub key in chat](/posts/dont-paste-your-github-key-in-chat/) | Your login vs a robot login, if you add a GitHub App |
| **This post** | The full lock **without** needing a GitHub App |

On the About page, [Eval gates](/about/?node=eval) and [Human approval](/about/?node=human) are the idea. A robot that merges is a convenience on top.

## How to start, with no robot

The first time I had no GitHub App, the lock printed the step and I still had to click.

1. The agent gets one merge door.
2. That door needs a reason, passed automatic tests, and a stamp on this version.
3. On a pass, the door prints your steps and does not merge.
4. On a fail, the door names the gap and does not ask for a secret key.
5. Later, only if you want a robot to click, you add your own GitHub App. The [key post](/posts/dont-paste-your-github-key-in-chat/) is that step.

## What this is not

- A claim that you must publish a specific script name
- A rule that you must let a robot merge
- Permission to skip automatic tests because "you still click, so it's softer"
- A substitute for judgment on risk you cannot undo ([What I will not automate](/posts/what-i-will-not-automate/))

**Bottom line:** start with a lock the agent cannot skip. Keep the last click until you want a GitHub App to click. The robot does not make the lock real. **Saying no when the stamp is missing** does.
