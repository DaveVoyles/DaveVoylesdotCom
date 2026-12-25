+++
date = '2026-11-08T08:00:00-05:00'
draft = false
title = 'My triage bot was busy and said nothing'
author = 'Dave Voyles'
description = 'My triage bot commented on and labeled every change while a confidence cutoff threw away all of its answers, so the result always read unknown.'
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
caption = "Advisory triage stops before the ship button; a confidence floor that eats every typed answer is worse than a quiet bot."
+++

The first time my triage bot ran for real, it did everything except the triage. It left its comment. It set its label. The checks looked calm enough that nobody panicked. Behind that, every answer the part of the bot that sorts changes into categories had produced (a real category with a score, not just free text) had been thrown away by a confidence cutoff borrowed from another sorter, so the public result read unknown.

The bot was busy and the triage was empty. That is worse than a loud red check. People read “the bot reviewed it” and trusted it.

Think of a nurse at a hospital front desk who greets every patient, snaps a wristband on each wrist, and then writes "unknown" in every patient's file because a rule says to throw out any diagnosis she's less than certain about. The desk looks busy and the waiting room looks orderly. Nobody has been triaged. Worse, the doctors see a wristband and assume someone looked.

That's the rule I took from it, and it has two halves. **Triage is advice, so nothing that can start a job or merge a change may read it.** And a confidence cutoff may mark an answer as shaky, but it may not delete an answer that already has a category and a score. Staying silent about an answer you already have is a bug, whatever it looks like.

You can get this wrong in two ways. One is a comment that feels like a decision to ship. The other is a bot that posts "unknown" forever while everyone points at its activity as proof it works. Either way, people stop reading the bot.

{{< once title="The bot looked busy. Every typed answer was already gone." >}}
A confidence floor borrowed from another classifier sat under every typed answer.

- **Broken: floor as shredder**
    1. Agent\
       **Typed answers**\
       Choice, score or slot
    2. Review\
       **Confidence floor**\
       Cutoff under the line
    3. Blocked\
       **Discarded**\
       Shape thrown away
    4. Blocked\
       **Public result: unknown**\
       Busy bot, empty triage
- **Fix: floor as annotation**
    1. Agent\
       **Typed answers**\
       Keep the shape
    2. Review\
       **Confidence floor**\
       Mark weak guesses
    3. Verified\
       **Shape survives**\
       Humans can disagree
    4. Verified\
       **Low-confidence badge**\
       Show the doubt
{{< /once >}}

*A cutoff that eats every answer leaves a busy bot and an empty triage. The fix keeps the answer and badges it "low confidence." (A "typed" answer is one with a declared category or score band.)*

## What the bot is allowed to do

I extend and operate the agent paths and the automatic checks that run on a proposed change, where bots help people triage pull requests in public. A pull request is a proposed change waiting for review before it joins the main codebase, and merging it is the ship button.

So the advisory path is thin on purpose. It has a few checks and a short feed note, plus one comment that carries a marker so people can find it and one label from a single "triage" family. That is everything the bot shows in public, and nothing that starts work or merges a change reads those signals. The bot may help in the thread. It must not become the merge button by accident.

{{< once title="Advice is not the merge" >}}
It helps in the thread. It does not ship.

- **Agent · may**\
  The whole public list
    - Leave a comment
    - Set a label
    - Post a feed note
- **Blocked · never**\
  Nothing that ships may read the advice
    - Start a job
    - Merge a change

> Humans merge. The bot advises.
{{< /once >}}

*The bot may leave a comment, a label and a note. It must never start a job or merge a change.*

The part that sorts changes is also built to say "I don't know" and carry on, rather than block, in this first phase. A weak model should never turn into a silent veto.

The cutoff was the surprise. It sat underneath those answers, and every category and every score fell below the line and vanished. I didn't "raise the cutoff until it feels safer." I stopped discarding answers under it: keep the answer and show the low confidence. People can argue with a weak guess. They can't argue with an empty result that arrived looking like a review.

## Why a quiet bot is easy to miss

"The bot triaged the proposed change" sounds like more hands on the work. What actually happened may be only that a comment and a label appeared, which is narrower and sometimes emptier.

A shared job other projects can call makes it cheap to put a bot on every pull request, and a bot that cheap tends to drift one of two ways. One is authority creep, where someone wires the advisory label into the job that merges changes "just for now." The other is confident silence, where a cutoff eats every answer so the bot never risks being wrong and never helps either. Meanwhile the dashboards look healthy and humans still do all the triage.

## The choice I made

I prefer advice-only triage that is clear about everything it shows in public, a sorter that says "I don't know" and carries on, and a hard rule that answers survive the cutoff. Merge authority stays human, or sits on a separate path with a named owner. I also offer the triage job as that same shared job, with the same contract and no private wiring needed to copy it.

| Approach | What it optimizes | What breaks |
| :--- | :--- | :--- |
| Bot comment that also gates merge | "One system" | The comment becomes ship authority by accident |
| Free-text triage only | Fast demos | No contract; hard to test; hard to reuse |
| Stops on every doubt | Looks careful | A weak model becomes a silent veto |
| Cutoff discards all answers | Never being loudly wrong | Unknown forever; the bot looks alive while empty |
| Advice only, says "I don't know" and carries on, answers kept | Helpful signal without false authority | Slightly more honesty about low confidence, which is worth it |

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

> The bot advises. A human merges.
{{< /once >}}

*A comment on a proposed change is not merge authority. Look for the arrow that is missing.*

## The arrow that is missing

A human owns the merge button and reads the advisory signal as advice. The triage job runs its checks, writes its comment, sets its label and posts the note. Because it says "I don't know" and carries on, "unknown" is a real answer and not a discarded one. The cutoff may annotate low confidence, but it must not delete answers. The path that merges changes doesn't subscribe to any of those three signals. And that shared job carries the same contract, so other projects get it without copying my habits.

Look at the diagram for the one arrow that's absent. Nothing runs from that advice to the merge. If you draw that arrow "temporarily," you no longer have advisory triage. You have a soft merge button.

## What to watch for

These are the ways I'd expect this to go wrong, and what to do about each.

1. **Authority creep.** The advisory label becomes a required check for merging. Keep merging on a separate path and write down the missing arrow.
2. **Unknown forever.** The cutoff discards every answer and the bot cheerfully posts "unknown." Keep the answers and show low confidence.
3. **Comment spam.** Five bot voices on one pull request. Hold to one marker comment.
4. **Stops on every doubt.** A weak model vetoes by silence or by blocking. Say "I don't know" and carry on instead.
5. **Vibes instead of answers.** Free text only, so nothing can be tested or reused. Make a category and a score the unit of triage.
6. **A shared job that secretly owns the merge.** It merges a change when a label appears. Give callers triage only and keep merging elsewhere.

## Try it this week

Sketch everything the bot shows in public on one page and write "nothing merges from this" on it. Plant a case where the sorter gives a real category that falls under the cutoff, and check that the answer still shows up. Search the jobs for one that reads the triage label or the marker comment in order to merge, and delete that link. If you want other projects to use the bot, publish that shared job with a contract a stranger could follow.

Then teach one sentence upstairs: the bot advises, humans merge.

## What the neighbors cover

This post sits beside, and does not rewrite, two others: **[human approval as the merge button](/posts/human-approval-merge-button/)** and **[prove-before-floor](/posts/prove-hook-before-floor/)**. Those own “who may ship” and “when green is theater.” This one owns a thinner claim: triage in public without becoming the ship button, and never letting a confidence cutoff eat the answers.
