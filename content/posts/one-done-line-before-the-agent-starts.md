+++
date = "2027-01-11T08:00:00-05:00"
draft = true
title = "One done line before the agent starts"
author = "Dave Voyles"
description = "Agents stop early or wander past the finish line when a plan only describes good intentions. One true-or-false done line plus a check, eased in over fourteen days, gives you a real target. Green unit tests still miss what a reader sees, hears, or feels."
categories = ["Programming", "AI"]
tags = ["AI agents", "testing", "How-to"]
topics = ["Tech", "AI and Agents"]
stop = "check"
post_kind = "story"
cover_object = "receipt-slip"
stop_track = "proof-and-claims"
stop_order = 1
story_type = "on-ramp"
[cover]
image = "/images/posts/one-done-line-before-the-agent-starts-drawn.svg"
social = "/images/posts/one-done-line-before-the-agent-starts-drawn-social.png"
alt = "Receipt slip on a pale pink background."
+++

Before you drop off a jacket at a tailor, the clerk writes one specific line on the receipt slip: replace the missing brass button and press the left sleeve. Nobody writes "make the jacket nicer." Both sides know what finished looks like before work begins, and how to check it at pickup.

AI agents drift for the opposite reason. In [stop 6's guide to eval gates](/posts/eval-gates-not-theater/), I covered checking work after an agent finishes. Starting out, the easier win happens before any file changes. Loose wording like "improve the dashboard" invites a confident agent to stop halfway or keep rebuilding things you never asked to change.

A receipt slip fixes that in one sentence.

**Write one true-or-false done line and name the check before the agent starts.**

## Start with one line on the slip

In our new plans and design docs, every deliverable carries one **done line**. It describes what a person or script can observe when work finishes, paired with the check that proves it. It must be true or false. "Clean up the page" fails; "the status page shows the new version within five minutes of a push" passes.

We skipped installing a new planning framework, rewriting older plans, or editing our global agent instructions. New plans only. Every shipped plan sits on an explicit allowlist, not a file date that flips by accident after a typo fix.

For the engineers reading along, this is the whole line from our template. Everyone else can skip the box.

```text
### D2 Hub rebuild on push
done=hub page shows the new commit SHA within 5 min of a push to main ; check=scripts/hub-check.sh
```

At close-out, the agent quotes that line beside its check result, so anyone reading the change sees whether the work matched the slip.

## Fourteen days of warnings before blocking starts

Rules fail when they land as a surprise wall on Monday morning. We shipped the documentation and the automated checker in one pass, then gave ourselves fourteen days of warnings before anything blocked a merge.

| Rollout stage | When | Missing line behavior | Why it works |
| :--- | :--- | :--- | :--- |
| Warn only | Days 1 to 14 | Prints a warning and lets merges pass | Teaches the habit without stalling work |
| Blocking | Day 15 onward | Fails the check and stops the merge | Keeps loose plans from sneaking back |
| Exempt plans | Ongoing | Skipped via an explicit older-file list | Leaves shipped plans undisturbed |

The flip to blocking needed no second pull request. One enforcement date lived inside the checker script from day one, so blocking switched on by itself on day fifteen.

## Where green checks still go blind

A clear line gets you far, right until you hit the trap that catches everyone: automated checks can pass while a real person still sees a broken result.

Unit tests check logic, not what appears on screen or hits your ears. Real misses from our runs make that gap obvious.

| Where it broke | What stayed green | What a person caught | Missing check |
| :--- | :--- | :--- | :--- |
| Setup button | Unit tests and validation scripts | A button style kept it visible after code marked it hidden | Open the page in a browser |
| Zipper short | Decode check, warnings, loudness, beat cuts | Bow tie tips stuck over the window like fangs on version 2 | Frame-by-frame visual review |
| Film script | Round 4 prose check came back clean | Two tiny tweaks made round 5 flag three phrases, including a joke it just passed | Clear blocking rule plus human read |
| Film audio | Loudness targets passed, voice clear over music | Nobody had listened at normal speed before the morning report | Listen end to end with sound on |

That zipper film came from a single Sunday night run: a 36-second animation showing how a zipper closes, starring a slider wearing a bow tie. Every automated audio and video metric passed. Version 3 fixed the fangs after a reviewer blocked version 2. Even then, the morning report put one blunt line at the top: nobody had listened to the film yet.

## Nineteen posts that passed checks and missed the reader

Writing breaks the same way. On December 8, I read through our recent blog posts. Every build passed and the checks were green, yet I told my assistant they were still too technical. They sounded written by a specialist talking to other specialists.

So we tried a human test: could a manager read each post straight through without stopping? That day, nineteen recent posts were rewritten for curious readers. The model post about a stuck lock shrank from about 1,690 words down to about 1,140, carried by one everyday picture from start to finish.

No script flags stiff prose automatically. Broken links fail loudly, while confusing paragraphs quietly lose the reader.

## Always print what you did not check

The fix is making blind spots visible right on the receipt slip. Every finished review we write uses four short lines, ending with **not checked**.

{{< once title="The four-part review receipt" across="true" >}}
- Verdict {verified}\
  One line: Keep, Fix, or Redo, tied to the version reviewed.
- Blockers {blocked}\
  Only issues stopping approval, each with where it lives and proof it fails.
- Can wait {agent}\
  Small notes for later, or Nothing.
- Not checked {human}\
  Anything unconfirmed, such as a browser view or audio by ear.
{{< /once >}}

When the hidden button slipped past an earlier review, writing "did not open the page in a browser" on the last line would have flagged the risk before approval. Silence reads like green; a written gap tells a person where to look.

## Write the slip before the next task starts

Try this on your next job without adding a single new tool:

1. Write one true-or-false done line and its check before the agent starts editing.
2. Run new rules in warning mode for two weeks before letting them block merges.
3. For anything people watch, hear, or read, verify it with your own eyes and ears.
4. Add a "not checked" line to every review so untested spots stay visible.

Automated checks keep an agent inside the lane, yet they only catch what you tell them to measure. Start every job with a clear receipt slip, inspect the finished work like a person, and write down whatever nobody checked yet.
