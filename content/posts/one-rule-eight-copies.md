+++
draft = false
date = 2026-12-19T00:05:00-05:00
title = 'My merge tools had eight copies of one rule, and they disagreed eleven ways'
author = 'Dave Voyles'
description = "One rule, whose approval counts before a change can merge, had been copied into eight files across my tools, and the copies disagreed in eleven places. I replaced them with one place to ask, then let real changes try to break it, and they found four more holes the same day."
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

Picture a company where every office has the house rules photocopied and pinned to the wall, including the one about whose signature counts before a purchase goes through. Someone updates the original, nobody updates the copies, and a clerk gets refused in one building for something that sailed through the next. That was my setup, except the offices were tools.

Here's how it got there. My agents open pull requests all day (a pull request is a proposed change waiting for approval), and a separate reviewer bot reads each one and leaves a verdict, either SHIP (merge it) or BLOCK (don't). Four tools act on that verdict. One puts a change in for me by hand, one does it on its own, one audits merges after the fact, and one starts a review automatically when a sensitive change opens. Each needed to know whether a SHIP counted, so each had grown its own little reader for the review comments. It happened one helpful change at a time, which is how most of my messes happen.

**If several tools have to agree on a yes, they need one place to ask, and that place has to say "I'm not sure" out loud instead of guessing.**

{{< once title="Four tools, one question" tint="parser" >}}
- **Merge helper**\
  run by hand\
  ~~Parser: **yes**~~\
  `counted=yes`
- **Merge bot**\
  lands on its own\
  ~~Parser: **no**~~\
  `counted=yes`
- **Audit**\
  checks after the fact\
  ~~Parser: **yes**~~\
  `counted=yes`
- **Auto reviewer**\
  starts a review\
  ~~Parser: **?**~~\
  `counted=yes`

↓

* **decide**\
  one rule

↓

* **Pull request**
{{< /once >}}

*Four tools, four answers to the same question. Once they all ask a single place, they all get the same answer.*

{{< once title="Eight copies" tint="desk" >}}
One rule. The copies drifted.

- **The rule**
- ✕ Copy
- ✕ Copy
- ✕ Copy
- ✕ Copy
- ✕ Copy
- ✕ Copy
- ✕ Copy

↓

**One place to ask**

- - By hand
  - On its own
  - After the fact
  - Starts review
- **One front desk**
{{< /once >}}

*Eight copies of one rule. They disagreed in eleven places. One place to ask took over, and the four tools come to it.*

## What eleven disagreements look like

Most were small, the kind you'd never notice reading any one file. The tool that starts reviews still told people that "SHIP WITH NITS" counted as an approval, at a time when the written rule said it didn't. The one that got my attention sat in the required check, the status GitHub looks at before it lets anything merge. That check caught a BLOCK left in a comment, but it missed a BLOCK the reviewer had posted as the body of a formal review. A change could be blocked in plain sight and the gate would never see it.

The other cost was slower. When I wanted to change who could approve what, the last round of that work took seven proposed changes across three projects, because every copy had to move together.

## One front desk instead of eight wall posters

The fix was to stop letting tools read review comments at all. I wrote one small command, the **decider**, that only reads and never changes anything. You give it a project, a proposed change and the exact version of it. It reads the reviews itself and prints one line, which is the real artifact of this post. Everyone else can skip the box.

Engineers can read the one line it prints; the rest of us only need the answer.

```
reviewer-ship-decision counted=yes|no by=bot|<agent>|none session=ID|- comment=URL|- head=40-hex docs_only=yes|no
```

Every tool that merges, audits or starts a review now asks the decider. Only a clear yes means approved. The rule itself lives in one plain-language document with eleven numbered rulings, and the tests refuse to pass if a ruling has no case proving it.

The part I care about most is what happens when the decider can't tell. It answers "unsure" with a reason, and it never says yes in that state. A failed lookup, an answer it can't read, a missing setting or an incomplete version number all land on unsure, and every caller treats unsure as no. That is what engineers call failing closed: when something breaks, the cost is a change that waits for a person, not one that merges without a review.

{{< once title="What the decider prints, and what the caller does" tint="table" >}}
| Situation | Decide prints | Merge tool does |
| --- | --- | --- |
| *Situation:* **SHIP at this&nbsp;commit** | *Decide prints:* `counted=yes` | *Merge tool does:* ✓ **merge** |
| *Situation:* **BLOCK at this&nbsp;commit** | *Decide prints:* `counted=no` | *Merge tool does:* refuse |
| *Situation:* **API error** | *Decide prints:* `counted=unsure` | *Merge tool does:* refuse, wait for a&nbsp;person |
| *Situation:* **Commit moved while&nbsp;judging** | *Decide prints:* `counted=unsure` | *Merge tool does:* refuse, wait for a&nbsp;person |
{{< /once >}}

*Only the first row ends in a merge.*

## The four holes review found in the first cut

The first version merged on a Saturday morning, and a second reviewing agent and the reviewer bot, reading it more carefully than I had, found four holes.

1. Edited comments. An audit can ask whether a merge had a counted review at the moment it merged. The first cut ignored comments posted after that moment, but it didn't notice a comment edited afterward to look harmless. Now any comment edited after the time in question makes the answer unsure.
2. Docs-only changes. A change that touches only documentation passes the required check without a review, and the first cut reported that as approved. Any tool reading only that field would have treated an unreviewed change as reviewed. Now it says no, with a separate docs-only flag.
3. Dismissed reviews. A SHIP inside a review someone had dismissed still counted. Now it doesn't, while a dismissed BLOCK still stands, because dismissing a "no" shouldn't quietly turn it into a "yes."
4. A moving target. If someone added a new commit while the decider was judging, it answered about a version that was no longer the one being merged. Now that's unsure too.

The follow-up merged about an hour and a half after the first one, with the test count going from 133 to 137 checks. Each is a case where the code answered a slightly different question than the one being asked: approved at some point, rather than approved at this version, as it stood, by a review that's still in force.

{{< once title="One pull request, four ways to read it wrong" tint="timeline" >}}
each event checked on its own

- **SHIP at A** · counted review
- comment edited\
  *unsure*
- docs-only pass, no review\
  **no**
- review dismissed\
  **no**
- new commit B pushed\
  *unsure*
{{< /once >}}

*Approved at this version, as it stood, by a review that's still in force. Each event breaks one of those three.*

## Then real changes found four more

Tests only prove the decider gives the answers I expected for the cases I thought of. So that afternoon I ran throwaway proposed changes through the real merge path, start to finish, and cleaned each one up afterward. That turned up four more problems.

5. A file path that wasn't what it looked like. On my Mac, a temporary folder is really a shortcut to another folder. The decider checks whether it's being run directly by comparing paths, compared the wrong form, and quietly printed nothing. Every caller treats no answer as no, so every merge was refused. That was annoying, but it's exactly the failure I'd signed up for: the system stopped instead of guessing.
6. A cancelled run that looked like a failure. When a check run was cancelled, the decider read it as a failed one. My first fix didn't work on real changes, so it took a second to get it right.
7. Two names for one bot. One tool looked for the reviewer bot under a different login name than the others. Now they all use the same one.
8. A real approval on a docs-only change. This is the mirror image of the earlier docs-only hole. A docs-only change nobody reviewed should say no, but when the reviewer really did approve one, the decider dropped that approval too. A real SHIP should count whichever files the change touches.

## Keeping it at one copy

The last piece keeps the work from leaking away. A new check fails any change that adds verdict-reading code outside the decider, and the standards my agents read now point at the rule document instead of restating the rule in their own words. I didn't trust myself, or my agents, to remember not to write a ninth copy, so the build remembers for us.

If more than one tool in your world decides whether something may ship, count how many copies of that rule you have. The number is probably bigger than you think, and the copies have probably drifted. Ask your team where the rule lives, whether there's one place every tool asks, what happens when that place can't tell, and what stops someone from quietly adding another copy. Mine found holes my tests never would have, once I made "unsure" mean no and let real changes try to break it.
