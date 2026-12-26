+++
date = '2026-11-17T08:00:00-05:00'
draft = false
title = 'Merging one proposed change closed the next: why our merge tool now moves the waiting changes first'
author = 'Dave Voyles'
description = "A reviewed change merged without a hitch, and the next change in line closed anyway. The merge tool worked out mergeability during the merge attempt and deleted the base branch as cleanup. It now asks GitHub for mergeability first, retargets stacked pull requests to the default branch before merging, and refuses to merge if a retarget fails. Since Nov 24 the tool makes no delete call at all: GitHub's delete_branch_on_merge setting removes the branch."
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

The setup is a stack of pull requests. I like small changes, because I can follow what changed without keeping the whole project in my head, and they're easier to review and to undo. Some changes depend on work that hasn't merged yet, so I review them separately by lining them up in a chain. A **pull request** is a proposed change waiting for review, and a chain like that is a stack: each change is built on the one before it, not directly on the project's main line. My AI coding agents run a small tool that merges a reviewed change and cleans up after it. That tool needs to look after the next change in the chain, not only the current one.

**Before it merges anything, the tool should move every waiting change off the one being merged, and refuse to merge if it can't.**

![The observed path merges A, removes its head, and closes B. The revised path checks mergeability, retargets B to the default branch before merging, then merges and deletes A's head while B remains open.](/images/posts/landing-closed-the-next-pr-d1-incident-vs-revised-final.png)

*A and B stand in for two changes in a chain. The left path is what happened to us. The right path is the new order: check, move the waiting change to the main line, then merge and clean up. "Retargeting" in the picture means changing what a pull request is built on.*

## How a change goes missing

Here's a made-up example, not one from the incident. Suppose change A adds a new field to a web service's answers, and change B shows that field on a page. B can't be built without A, so B's author starts from A's work, and B's base is A's head. That lets a reviewer look at the page change on its own, apart from the service change underneath it.

Now A is approved. My tool merges A into the main line, then deletes A's head branch as part of tidying up. That was the behaviour at the time; since Nov 24 the tool makes no delete call, and GitHub's own delete-branch-on-merge setting removes the branch. B was pointed at that branch, and what B should do now is point at the main line, which already contains A's work. Programmers call that move **retargeting**.

GitHub's documentation says it retargets the change for you when the branch is deleted. In our case it didn't. The branch went away, and B closed. I never worked out why our run differed from the documentation, so I can't tell you whether it's a quirk of our setup or something else.

Closing B didn't by itself mean anything had been erased, and I don't know how much of the work could have been recovered. I do know a real change got rebuilt, and that a merge log can look perfectly happy through all of it, because the first change really had merged. That fact told us nothing about the second one.

## What the tool does now

I want the tool to answer two questions before it touches anything the next change depends on. Can this change merge cleanly? And have the changes waiting on it been moved to the main line?

The first question matters even when every automated test is green. Green tests don't tell you whether a change conflicts with the thing it's merging into. So the tool asks GitHub directly. If GitHub reports a conflict, the tool stops with exit code 8 and tells whoever is running it to update their branch from the main line first. If GitHub hasn't decided yet, the tool waits a moment and asks again, and if the answer is still undecided, it stops with the same exit code 8. An undecided answer is never treated as a yes. Both cases share that one code, so whoever reads it has to read the message too.

Only then does it look for open changes built on this one and move each of them to the main line. If any of those moves fails, it refuses to merge. When they all go through, it merges and removes the branch in one step (today the removing is GitHub's setting, not a call the tool makes). The order matters, because looking after the waiting changes once their base is already gone would be too late to prevent what we saw.

| Part of the merge | Before | Now |
| :--- | :--- | :--- |
| Can it merge? | Found out during the merge attempt | Ask GitHub first |
| Conflict or undecided answer | Failed late | Stops early and says so |
| Waiting changes | Left to cleanup after the merge | Moved to the main line before the merge, and a failed move blocks the merge |
| Merge and cleanup | Merge, delete the branch | Same, but only after the checks and moves succeed; since Nov 24 the branch delete is GitHub's setting, not a call the tool makes |
| The next change | Closed in our incident | Stays open for review |

![Check mergeability and retarget stacked PRs before merging: exit 8 stops on conflict or UNKNOWN, retarget failure refuses the merge, and GitHub's delete_branch_on_merge removes the head branch after merge.](/images/posts/merging-one-change-closed-the-next-retarget-v2.png)

*The flow in order. The tool stops with exit code 8 on a conflict or an answer that stays undecided (UNKNOWN). A waiting change that can't be moved also refuses the merge. Only a clean run reaches the merge, and GitHub's `delete_branch_on_merge` setting removes the head branch afterward.*

The tests cover this path too, and what they check is that the waiting change is retargeted to the main line (`test-land.sh`, the stacked-PRs case: each waiting change is PATCHed to base `main` before the merge). They don't check that the waiting change stays open. A merge that returned successfully wouldn't prove this particular problem was fixed.

## A separate loose end

There's one more thing I'd rather not blur into this fix. When this change was reviewed, the tool could still print an "undecided" message after a merge that had succeeded. That was a separate problem from the one in this post, and I wasn't claiming this work fixed it. A follow-up has since landed: `already_merged` now re-reads the pull request's state before printing `UNKNOWN` (fleet commits `31e2da8f`, Nov 8, and `a326f922`, Nov 11), so a merge that went through while GitHub still said undecided reports as landed.

The practical lesson is small. If you see an alarming message after an apparent success, look at the change itself on GitHub before deciding the merge failed. A confusing status line and a failed merge are different things, and a team (or an agent) shouldn't learn to treat them as the same.

## Questions to ask your team

If your team merges stacks of changes, whether by hand or with automation, these are worth an afternoon:

- When a change merges, what happens to the next change in the chain? Does someone or something check that it's still open?
- Does the tool trust that cleanup will retarget waiting changes, or does it move them itself and stop if that fails?
- Does it ask for GitHub's answer on whether a change can merge, or does it infer that from green tests?
- Does a test check the waiting change, or only the first merge?

I still want small changes, including ones that depend on each other. What changes is what I expect from the tool that merges them. The current change has to merge, and the next one needs somewhere to go afterwards. Retargeting the waiting changes before the base branch goes away keeps that job inside the tool, so nobody has to remember a separate check each time. Since Nov 24 the branch is removed by GitHub's delete-branch-on-merge setting rather than by the tool, which is cleaner and leaves one less thing for the tool to get wrong. If you read your own merge steps this week, tell me what you find. A companion failure, where the review only arrived after the automation had already merged, is in [Old is not the same as done](/posts/old-is-not-done/).
