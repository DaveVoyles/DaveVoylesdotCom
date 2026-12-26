+++
date = 2026-12-19T00:05:00-05:00
draft = false
title = 'My merge tools had eight copies of one rule, and they disagreed eleven ways'
author = 'Dave Voyles'
description = 'One rule, whose approval counts before a change can merge, had been copied into eight files across my tools, and the copies disagreed in eleven places. In November I replaced them with one place to ask, the decider, and ran real pull requests through the merge path, which found four more holes the same day. The decider was retired on Nov 24; the rule it guarded now lives in one page and is simpler.'
categories = ['Programming', 'AI']
tags = ['automation', 'ops', 'code review', 'Build log']
topics = ['Tech', 'AI and Agents']
stop = "control"
post_kind = "story"
cover_object = "pinned-note"
[cover]
image = "/images/posts/one-rule-eight-copies-drawn.svg"
social = "/images/posts/one-rule-eight-copies-drawn-social.png"
alt = "Pinned note on a pale coral background."
caption = "Same question, eight answers."
+++

When I finally sat down and counted, one rule of mine, the one for whose review counts, had been copied into eight different files, and the eight copies disagreed with each other in eleven places.

My agents open pull requests all day, and a separate reviewer bot read each one and left a verdict, either SHIP (merge it) or BLOCK (don't). Four tools acted on that verdict: a merge helper I ran by hand, a merge bot that merged on its own, an audit that checked merges after the fact, and an auto reviewer that started a review when a sensitive change opened. Each needed to know whether a SHIP counted, so each had grown its own little parser for the review comments. It happened one helpful change at a time, which is how most of my messes happen. That setup is retired now. The decider was retired on Nov 24 (fleet `620fa15b`), `review-rule.md` with it, and `review-auto` and `watch-merge` were removed. Today's rule lives in `profile/docs/landing.md`: green checks, no standing BLOCK, and a fresh non-author read on code (`lib/land_gate.py`, landed Dec 4), with `bin/land` as the only deciding file in the allowlist check.

**If several tools have to agree on a yes, they need one place to ask, and that place has to say "I'm not sure" instead of guessing.**

{{< motion-figure gif="/images/posts/one-rule-eight-copies-fig1.webp" still="/images/posts/one-rule-eight-copies-fig1-final.png" width="1440" height="700" alt="Four tools on the left, each with its own small parser reading the same pull request on the right and showing a different answer: yes, no, yes, and a question mark. The parsers give way to one decide box in the middle, and all four now show counted=yes." >}}

*Four tools, four answers to the same question. Once they all ask a single place, they all get the same answer.*

## What eleven disagreements look like

Most were small, the kind you'd never notice reading any one file. The tool that started reviews still told people that "SHIP WITH NITS" counted as an approval, at a time when the written rule said it didn't. The one that got my attention sat in the required check, the status GitHub looked at before it let anything merge. That check caught a BLOCK left in a comment, but it missed a BLOCK the reviewer had posted as the body of a formal review. A change could be blocked without the gate ever seeing it.

The other cost was slower. When I wanted to change who could approve what, the last round of that work took seven pull requests across three repositories, because every copy had to move together.

## One decider instead of eight parsers

The fix was to stop letting tools read review comments at all. I wrote one small command, the **decider**, that only read and never changed anything. You gave it a repository, a pull request and the exact version of the change you cared about. It read the reviews itself and printed one line, which is the real artifact of this post:

```
reviewer-ship-decision counted=yes|no by=bot|<agent>|none session=ID|- comment=URL|- head=40-hex docs_only=yes|no
```

Every tool that merged, audited or started a review asked the decider. Only a clear yes meant approved. The rule itself lived in one document with eleven numbered rulings, and the tests refused to pass if a ruling had no case proving it.

The part I cared about most was what happened when the decider couldn't tell. It answered "unsure" with a reason, and it never said yes in that state. A failed lookup, an answer it couldn't read, a missing setting or an incomplete version number all landed on unsure, and every caller treated unsure as no. Engineers call that **fail closed**: when something breaks, the cost is a change that waits for a person, not one that merges without a review.

![A four-row decision table. SHIP at this commit prints counted=yes and merges. BLOCK at this commit prints counted=no and refuses. An API error and a commit that moved while judging both print counted=unsure and refuse, waiting for a person.](/images/posts/one-rule-eight-copies-fig2.png)

*Only the first row ends in a merge.*

## The four holes review found in the first cut

The first version merged on a Saturday morning, and a second reviewing agent and the reviewer bot, reading it more carefully than I had, found four holes.

1. Edited comments. An audit can ask whether a merge had a counted review at the moment it merged. The first cut ignored comments posted after that moment, but it didn't notice a comment edited afterward to look harmless. Now any comment edited after the time in question makes the answer unsure.
2. Docs-only changes. A change that touches only documentation passes the required check without a review, and the first cut reported that as approved. Any tool reading only that field would have treated an unreviewed change as reviewed. Now it says no, with a separate docs-only flag.
3. Dismissed reviews. A SHIP inside a review someone had dismissed still counted. Now it doesn't, while a dismissed BLOCK still stands, because dismissing a "no" shouldn't quietly turn it into a "yes."
4. A moving target. If someone added a new commit while the decider was judging, it answered about a version that was no longer the one being merged. Now that's unsure too.

The follow-up landed about an hour and a half after the first one, with the test count going from 133 to 137. Each is a case where the code answered a slightly different question than the one being asked: approved at some point, rather than approved at this version, as it stood, by a review that's still in force.

![A pull request timeline. A counted SHIP lands at commit A. Four separate cases follow, each checked on its own: the comment is edited later, a docs-only change passes with no review, the review is dismissed, and a new commit B is pushed. The answers are unsure, no, no and unsure.](/images/posts/one-rule-eight-copies-fig3.png)

*Approved at this version, as it stood, by a review that's still in force. Each event breaks one of those three.*

## Then real changes found four more

Tests only prove the decider gives the answers I expected for the cases I thought of. So that afternoon I ran throwaway pull requests through the real merge path, start to finish, and cleaned each one up afterward. That turned up four more problems.

5. A file path that wasn't what it looked like. On my Mac, a temporary folder is really a symlink to another folder. The decider checks whether it's being run directly by comparing paths, compared the wrong form, and quietly printed nothing. Every caller treats no answer as no, so every merge was refused. That was annoying, but it's exactly the failure I'd signed up for: the system stopped instead of guessing.
6. A cancelled run that looked like a failure. When a check run was cancelled, the decider read it as a failed one. My first fix didn't work on real changes, so it took a second to get it right.
7. Two names for one bot. One tool looked for the reviewer bot under a different login name than the others. Now they all use the same one.
8. A real approval on a docs-only change. This is the mirror image of the earlier docs-only hole. A docs-only change nobody reviewed should say no, but when the reviewer really did approve one, the decider dropped that approval too. A real SHIP should count whichever files the change touches.

## Keeping it at one copy

The last piece kept the work from leaking away. A new check failed any pull request that added verdict-reading code outside the decider, and the standards my agents read pointed at the rule document instead of restating the rule in their own words. I didn't trust myself, or my agents, to remember not to write a ninth copy, so the build remembered for us. That check outlived the decider: the allowlist is still there, and since Nov 24 `bin/land` is the only file on it that decides anything.

![From eight rule copies to one decider, then a simpler landing gate: green checks, no standing BLOCK, and a fresh non-author read in lib/land_gate.py with bin/land as the only deciding file in the allowlist](/images/posts/one-rule-eight-copies-landing-v2.png)

*Eight copies collapsed to one decider, then retired for a simpler gate with `bin/land` as the only deciding file.*

If more than one tool in your world decides whether something may ship, count how many copies of that rule you have. The number is probably bigger than you think, and the copies have probably drifted. Ask your team where the rule lives, whether there's one place every tool asks, what happens when that place can't tell, and what stops someone from quietly adding another copy. Mine found holes my tests never would have, once I made "unsure" mean no and let real changes try to break it. Then, six days later, I retired the whole thing for a simpler rule. Both outcomes were worth having.
