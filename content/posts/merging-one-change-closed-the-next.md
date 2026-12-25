+++
date = '2026-11-17T08:00:00-05:00'
draft = false
title = 'Merging one proposed change closed the next: why our merge tool now moves the waiting changes first'
author = 'Dave Voyles'
description = "A reviewed change merged without a hitch, and the next change in line closed anyway. Here is what happened, and why our merge tool now moves the waiting changes first."
categories = ['Programming', 'AI']
tags = ['Pattern', 'pull requests', 'git', 'automation', 'AI agents']
topics = ['Tech', 'AI and Agents']
aliases = ['/posts/landing-closed-the-next-pr/']
stop = "run"
post_kind = "story"
cover_object = "dominoes"
[cover]
image = '/images/posts/merging-one-change-closed-the-next-drawn.svg'
social = '/images/posts/merging-one-change-closed-the-next-drawn-social.png'
alt = "Falling dominoes on a pale amber background."
+++

The merge log said everything had gone fine. A reviewed change had been merged, the tool had tidied up after it, and then the next change in line closed. A real piece of work had to be rebuilt, and the only thing that had happened was a successful merge.

Think of it as moving house. You hand in the keys, and the old address stops existing. If a friend is still mailing you at that address and you never filed a change of address, the mail comes back. Nothing is wrong with the letters. They just had nowhere to go.

Here's the setup. I like small changes, because I can follow what changed without keeping the whole project in my head, and they're easier to review and to undo. Some changes depend on work that hasn't merged yet, so I review them separately by lining them up in a chain. Programmers call a **pull request** a proposed change waiting for review, and a chain like that a stack: each change is built on the one before it, not directly on the project's main line. My AI coding agents run a small tool that merges a reviewed change and cleans up after it. That tool needs to look after the next change in the chain, not only the current one.

**Before it merges anything, the tool should move every waiting change off the one being merged, and refuse to merge if it can't.**

{{< once tint="chain" across="true" pair="true" >}}
- Observed incident {blocked}\
  Default branch\
  {art graph-observed}\
  B's head → *B's base* {blocked}: A's head\
  A merges\
  *A's head removed* {infra}\
  **B closed** {blocked}
- Revised land step {verified}\
  Default branch\
  {art graph-revised}\
  B's head → *B's base* {verified}: Default branch\
  Merge and delete A's head\
  *A's head removed* {infra}\
  **B open on default** {verified}

1. **Check mergeable**
2. **Retarget B before merge**
3. **Merge and delete A's head** {verified}

> **If a retarget fails, stop and refuse to merge.** {blocked}
{{< /once >}}

*A and B stand in for two changes in a chain. The left path is what happened to us. The right path is the new order: check, move the waiting change to the main line, then merge and clean up. "Retargeting" in the picture means changing what a proposed change is built on.*

## How a change goes missing

Here's a made-up example, not one from the incident. Suppose change A adds a new piece of information to what a service reports, and change B shows that piece of information on a page. B can't be built without A, so B's author starts from A's work, and B points at A. That lets a reviewer look at the page change on its own, apart from the service change underneath it.

Now A is approved. My tool merges A into the main line, then deletes A's working branch as part of tidying up. That's the old address disappearing. B was pointed at that branch, and what B should do now is point at the main line, which already contains A's work. Programmers call that move **retargeting**, and it's the change of address.

GitHub's documentation says it files that change of address for you when the branch is deleted. In our case it didn't. The branch went away, and B closed. I never worked out why our run differed from the documentation, so I can't tell you whether it's a quirk of our setup or something else.

Closing B didn't by itself mean anything had been erased, and I don't know how much of the work could have been recovered. I do know a real change got rebuilt, and that a merge log can look perfectly happy through all of it, because the first change really had merged. That fact told us nothing about the second one.

## What the tool does now

I want the tool to answer two questions before it touches anything the next change depends on. Can this change merge cleanly? And have the changes waiting on it been moved to the main line?

{{< once title="Two questions" abreast="true" >}}
Before it merges.

* {review}
    1. Can this change be merged cleanly?
    2. Has every waiting change been moved to the main line?

- Yes to both {verified}\
  Merge and clean up
- Anything else {blocked}\
  Stop
{{< /once >}}

*Yes to both, and the tool merges and cleans up. Anything else, and it stops.*

The first question matters even when every automated test is a passing run. Passing tests don't tell you whether a change conflicts with the thing it's merging into. So the tool asks GitHub directly. If GitHub reports a conflict, the tool stops with its own distinct message and tells whoever is running it to update their branch from the main line first. If GitHub hasn't decided yet, the tool waits a moment and asks again, and if the answer is still undecided, it stops. An undecided answer is never treated as a yes.

Only then does it look for open changes built on this one and move each of them to the main line. If any of those moves fails, it refuses to merge. When they all go through, it merges and removes the branch in one step. The order matters, because looking after the waiting changes once their base is already gone would be too late to prevent what we saw.

| Part of the merge | Before | Now |
| :--- | :--- | :--- |
| Can it merge? | Found out during the merge attempt | Ask GitHub first |
| Conflict or undecided answer | Failed late | Stops early and says so |
| Waiting changes | Left to cleanup after the merge | Moved to the main line before the merge, and a failed move blocks the merge |
| Merge and cleanup | Merge, delete the branch | Same, but only after the checks and moves succeed |
| The next change | Closed in our incident | Stays open for review |

{{< once title="When the land step proceeds" tint="chain" >}}
1. **Check mergeable**
    - CONFLICTING → {blocked}\
      **Stop**\
      Update from the default branch
    - UNKNOWN before merge → {review}\
      **Short retry** → Check&nbsp;mergeable\
      Still UNKNOWN → **Stop** {blocked}
    - MERGEABLE ↓ {verified}
2. **Find open dependents**
3. **Retarget to default**
    - Retarget fails → {blocked}\
      **Stop and refuse to merge**
    - Retarget succeeds&nbsp;↓ {verified}
4. **Merge and delete the head** {verified}
{{< /once >}}

*The flow in order. The tool stops on a conflict or an answer that stays undecided (the picture calls that UNKNOWN). A waiting change that can't be moved also stops it. Only a clean run reaches the merge. The undecided answer here is the one before the merge, not the separate printing quirk described below.*

The tests cover this path too, and what they check is the waiting change: it should still be open, and it should now point at the main line. A merge that returned successfully wouldn't prove this particular problem was fixed.

## A separate loose end

There's one more thing I'd rather not blur into this fix. When this change was reviewed, the tool could still print an "undecided" message after a merge that had succeeded. A later fix that was meant to check the change again before printing its result was still not done then. That's a separate problem from the one in this post, I'm not claiming this work fixed it, and I haven't rechecked where it stands since.

The practical lesson is small. If you see an alarming message after an apparent success, look at the change itself on GitHub before deciding the merge failed. A confusing status line and a failed merge are different things, and a team (or an agent) shouldn't learn to treat them as the same.

## Questions to ask your team

If your team merges chains of changes, whether by hand or with automation, these are worth an afternoon:

- When a change merges, what happens to the next change in the chain? Does someone or something check that it's still open?
- Does the tool trust that cleanup will redirect waiting changes, or does it move them itself and stop if that fails?
- Does it ask for GitHub's answer on whether a change can merge, or does it infer that from passing tests?
- Does a test check the waiting change, or only the first merge?

I still want small changes, including ones that depend on each other. What changes is what I expect from the tool that merges them. The current change has to merge, and the next one needs somewhere to go afterwards. Filing the change of address before handing back the keys keeps that job inside the tool, so nobody has to remember a separate check each time. If you read your own merge steps this week, tell me what you find. A companion failure, where the review only arrived after the automation had already merged, is in [Old is not the same as done](/posts/old-is-not-done/).
