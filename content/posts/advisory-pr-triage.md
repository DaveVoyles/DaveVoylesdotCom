+++
date = '2026-11-08T08:00:00-05:00'
draft = false
title = 'My triage bot was busy and said nothing'
author = 'Dave Voyles'
description = 'My triage bot commented on and labeled every pull request while a confidence cutoff threw away ten of the classifier answers and both scores, so the result read mostly unknown. Triage is advice: nothing that starts a job or merges a change may read it, and the fix disables the floor and prints each answer with its raw confidence instead of deleting it.'
categories = ['Programming', 'AI']
tags = ['Pattern', 'PR triage', 'advisory', 'fail-open', 'CI', 'agents', 'confidence floor']
topics = ['Tech', 'AI and Agents']
stop = "check"
post_kind = "story"
cover_object = "wristband"
[cover]
image = "/images/posts/advisory-pr-triage-drawn.svg"
social = "/images/posts/advisory-pr-triage-drawn-social.png"
alt = "Wristband on a pale pink background."
caption = "Advisory triage stops before the ship button; a confidence floor that eats ten typed answers is worse than a quiet bot."
+++

The first time my triage bot ran for real, it did everything except the triage. It left its comment. It set its label. The checks looked calm enough that nobody panicked. Behind that, a confidence cutoff borrowed from another classifier had dropped ten of the classifier's answers and both of its scores: the ten booleans carry no confidence field at all, and the two scores sat under the 0.9 cutoff. Only `change_kind` survived, and it was enough to produce a `nits` verdict.

The bot was busy and the triage was nearly empty. That is worse than a loud red check. People read “the bot reviewed it” and trusted it.

That's the rule I took from the first run, and it has two halves. **Triage is advice, so nothing that can start a job or merge a change may read it.** And a confidence floor must not delete an answer that already has a category and a score: the fix turns the floor off (`min_confidence=0.0, require_confidence=False`) and shows each answer's raw confidence in its own column, blank for the booleans that carry none. Staying silent about an answer you already have is a bug, whatever it looks like.

You can get this wrong in two ways. One is a comment that feels like a decision to ship. The other is a bot that posts "unknown" forever while everyone points at its activity as proof it works. Either way, people stop reading the bot.

![First live run versus disabling the confidence floor: before, a 0.9 cutoff dropped 10 booleans and 2 scores so only change_kind survived as a nits verdict; after, min_confidence=0.0 and require_confidence=False keep all 13 outputs with a raw confidence column on an advisory-only surface](/images/posts/advisory-pr-triage-confidence-v2.png)

*The old flow: the cutoff eats ten booleans and both scores, and leaves a busy bot with a nearly empty triage. The fix keeps every answer and prints a raw confidence column, blank for booleans. (A "typed" answer is one with a declared category or score band.)*

## What the bot is allowed to do

I extend and operate the agent and CI paths (CI is the set of automated checks that run on a proposed change) where bots help people triage pull requests. A pull request is a proposed change waiting for review before it joins the main codebase, and merging it is the ship button.

So the advisory path is thin on purpose. It has a few checks and a short feed note, plus one comment that carries a marker so people can find it and one label from a single "triage" family. That is the whole public surface, and nothing that dispatches work or lands a change reads those signals. The bot may help in the thread. It must not become the merge button by accident.

The classifier is also built to fail open in this first phase. When it doesn't know, it says so and carries on without pretending it decided. A weak model should never turn into a silent veto.

The cutoff was the surprise. It sat underneath the classifier's outputs, and everything below the 0.9 line vanished: all ten booleans, which have no confidence field at all, and both scores. Only `change_kind` got through, and one surviving answer is enough to make the bot look like it worked. I didn't "raise the cutoff until it feels safer." I turned it off: keep every answer and print its raw confidence beside it. People can argue with a weak guess. They can't argue with an empty result that arrived looking like a review.

## Why a quiet bot is easy to miss

"The bot triaged the PR" sounds like more hands on the work. What actually happened may be only that a comment and a label appeared, which is narrower and sometimes emptier.

A reusable workflow makes it cheap to put a bot on every pull request, and a bot that cheap tends to drift one of two ways. One is authority creep, where someone wires the advisory label into the job that lands changes "just for now." The other is confident silence, where a cutoff eats every answer so the bot never risks being wrong and never helps either. Meanwhile the dashboards look healthy and humans still do all the triage.

## The choice I made

I prefer advice-only triage with a clear public surface, a classifier that fails open, and a hard rule that answers survive the cutoff. The advisory path never merges: agents land their own green pull requests with `bin/land`, and `autoland` merges eligible ones, neither of which reads the triage label or comment. I also offer the triage job as a reusable workflow that other repos can call, with the same contract. Both `fleet` and `harness` are private repos: the reusable workflow checks out `fleet` for `bin/pr-triage`, a caller outside `fleet` needs a GitHub App token to read it, and the job runs on self-hosted runners.

| Approach | What it optimizes | What breaks |
| :--- | :--- | :--- |
| Bot comment that also gates merge | "One system" | The comment becomes ship authority by accident |
| Free-text triage only | Fast demos | No contract; hard to test; hard to reuse |
| Fail closed on every doubt | Looks careful | A weak model becomes a silent veto |
| Cutoff discards all answers | Never being loudly wrong | Unknown forever; the bot looks alive while empty |
| Advice only, fail open, floor off, answers kept | Helpful signal without false authority | Low-confidence answers still need a human read, which is worth it |

{{< once title="A comment on a PR is not merge authority" tint="arrows" >}}
- **Advisory surface**
    1. {agent}\
       Agent\
       **Marker comment**
    2. {agent}\
       Agent\
       **triage/\* label**
    3. {agent}\
       Agent\
       **Feed note**
    - {infra}\
      Infra\
      **No arrow, on purpose**
    - {human}\
      Human\
      **Merge button**
- **False path**
    1. {agent}\
       Agent\
       **Marker comment**
    2. {agent}\
       Agent\
       **triage/\* label**
    3. {blocked}\
       Blocked\
       **Auto-merge job**
    4. {blocked}\
       Blocked\
       **Change lands**\
       Signals own the merge

> The bot advises. Nothing on this path merges.
{{< /once >}}

*A comment on a PR is not merge authority. Look for the arrow that is missing.*

## The arrow that is missing

A human reads the advisory signal as advice, and the landing path never reads it at all. The triage job runs its checks, writes its comment, sets its label and posts the note. Because the classifier fails open, "unknown" is a real answer and not a discarded one. The floor is off: `min_confidence=0.0, require_confidence=False`, and the comment prints a raw confidence column, blank for booleans. The path that lands changes doesn't subscribe to any of those three signals. Agents land their own green pull requests with `bin/land`, and `autoland` merges eligible ones; neither runs `bin/pr-triage` or reads its label, and the triage workflow is never a required check. And the reusable workflow packages the same job, so other repos get the contract without copying my habits.

Look at the diagram for the one arrow that's absent. Nothing runs from the advisory surface to the merge. If you draw that arrow "temporarily," you no longer have advisory triage. You have a soft merge button.

## What to watch for

These are the ways I'd expect this to go wrong, and what to do about each.

1. **Authority creep.** The advisory label becomes a required check for merging. Keep landing on a separate path and write down the missing arrow.
2. **Unknown forever.** The floor discards every answer and the bot cheerfully posts "unknown." Turn the floor off and print raw confidence instead.
3. **Comment spam.** Five bot voices on one pull request. Hold to one marker comment.
4. **Failing closed.** A weak model vetoes by silence or by blocking. Fail open to "unknown" instead.
5. **Vibes instead of answers.** Free text only, so nothing can be tested or reused. Make a category and a score the unit of triage.
6. **A reusable job that secretly owns merge.** A shared workflow that lands a change when a label appears. Give callers triage only and keep landing elsewhere; `bin/pr-triage` must never merge, and its workflow must never be a required check.

## Try it this week

Sketch the public surface on one page and write "nothing lands from this" on it. Plant a case where the classifier gives a real category that falls under the cutoff, and check that the answer still shows up. Search your workflows for any job that reads the triage label or the marker comment in order to merge, and delete that link. If you want other repos to use the bot, publish the job as a reusable workflow with a contract a stranger could follow.

Then teach one sentence upstairs: the bot advises, nothing on its path merges.

## What the neighbors cover

This post sits beside, and does not rewrite, two others: **[human approval as the merge button](/posts/human-approval-merge-button/)** and **[prove-before-floor](/posts/prove-hook-before-floor/)**. Those own “who may ship” and “when green is theater.” This one owns a thinner claim: triage a pull request without becoming the ship button, and never letting a confidence floor eat the answers.
