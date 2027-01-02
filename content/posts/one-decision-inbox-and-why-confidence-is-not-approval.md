+++
date = "2027-01-01T20:45:00-05:00"
draft = false
title = "One inbox for AI agent approvals, and why high confidence is not permission"
author = "Dave Voyles"
description = "Chasing approvals across five assistant chats breaks down fast, yet letting a confident classifier press send breaks trust faster. One four-field decision inbox, strict separation between scores and sign-off, and regular rule audits keep humans in charge without turning every update into clutter."
categories = ["Programming", "AI"]
tags = ["AI agents", "automation", "security", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "control"
post_kind = "story"
stop_track = "approvals-and-rules"
stop_order = 5
story_type = "on-ramp"
cover_object = "ballot-box"
[cover]
image = "/images/posts/one-decision-inbox-and-why-confidence-is-not-approval-cover.jpg"
social = "/images/posts/one-decision-inbox-and-why-confidence-is-not-approval-cover-social.jpg"
alt = "Studio still life of a brushed-aluminum and ivory desktop decision inbox with four coral-edged stepped divider tabs holding a blank cream card above a solid-brass mechanical toggle switch under a clear hinged acrylic cover."
+++

Every team running more than two AI assistants should put all human approvals into one inbox tray, and treat a classifier's confidence score as advice rather than permission. In Stop 7 ([What I Will Not Automate](/posts/what-i-will-not-automate/)), I laid out the human boundaries themselves; this post covers the daily machinery that enforces them across several specialist assistants.

Here is the strongest argument against that stance: funneling every choice through one tray and insisting on a human yes sounds like rebuilding the exact bottleneck you hired assistants to clear. When a routing tool reports high confidence, pausing for a person feels cautious and slow. I thought so too, until approvals hid across five chats and two rulebooks gave opposite orders.

Scattered approvals rarely move faster, so my setup pairs four layers of human control: one four-field decision inbox for real asks, strict separation between classifier confidence and sign-off, read-only audits that catch colliding rule pages, and one shared stop file wired across every desk. **Route every ask that needs judgment into one four-field decision packet, keep confidence scores advisory, and pin every rule to one source.**

## One inbox tray instead of five quizzes

By September 14, 2026, my specialist assistants worked well in their own lanes, yet each one asked for answers inside its own chat. Hunting down approvals across five threads broke down within days. Worse, routine digests and real spending asks arrived in the exact same tone, burying urgent calls beside harmless updates.

So we set one firm rule. Specialists never quiz me inside scattered one-on-one threads. Whenever work needs a decision, approval, or spend sign-off, it arrives through the coordinator as a four-field **decision packet**, a format we sharpened again on November 28, 2026.

{{< agent-scene name="four-field-decision-packet" >}}

| Field | What goes in | What stays out |
|---|---|---|
| What | One concrete sentence naming the choice | Rambling background or raw logs |
| Why | Why this matters right now | Generic urgency |
| Options | Named A/B/C plus a recommendation, or N/A | Open-ended quizzes |
| Deadline | Real clock or what the wait blocks | Fake or blank dates |

Status notes and routine digests stay outside that tray. When a packet lands in the inbox, it tells me right away that a real human answer is needed today, not an FYI to skim on Friday afternoon.

## Why high confidence never presses send

Once the tray works, someone always asks the same follow-up: if a **routing classifier** scores an action with high confidence, why not let it act on its own?

Since September 18, 2026, my answer has stayed a flat no. A confidence score tells you how closely a request matches patterns the model saw before. It carries no authority, and it takes no responsibility when a wrong move ships out the door. A label stays a suggestion only. It is never approval.

Think of a clerk's sticky note versus a signed check. Writing "pretty sure this invoice matches last month" speeds up review, yet nobody lets a sticky note wire money out of an account. Actions that send money, message someone outside the team, or cannot be undone still wait for a human yes. When confidence lands low, or when an unknown worker makes the request, the default is always asking a person or waiting.

## What one read-only audit found in the rules

Clear trays still break if the rules written underneath them disagree. On December 9, 2026, I ran a read-only audit comparing assistant rule pages against the top-level playbook. Nothing got edited during the pass; the review helper laid active pages side by side and recorded every direct clash.

It uncovered ten contradictions hiding in live guidance: three high severity, five medium, and two low. Active pages were ordering opposite moves on the exact same daily steps.

{{< agent-scene name="ten-rule-contradictions" >}}

| Clash found Dec 9, 2026 | Side A | Side B |
|---|---|---|
| Merging commits | Never squash | Squash via the single merge command |
| Manual API merges | Allowed | Refused |
| Digest routing | Straight to owner | Through the coordinator |
| Weekday schedule | Twice a day | Every two hours |

That schedule clash carried a dry punchline. Right after I ruled on whether twice a day or every two hours should win, we discovered that the schedule itself had been deleted on November 30. Two active pages had been arguing over a canceled meeting. The audit also caught conflicting guidance on who is allowed to ask for decisions and whether merges need a review helper's sign-off beforehand.

We fixed all ten findings by pinning one canonical source page per rule and turning every other mention into a link pointing back to it. When a rule changes now, there is one paragraph to edit instead of hunting through duplicates.

## One stop file every desk checks

Rules on paper still need a physical brake for rough days. Between November 30 and December 1, 2026, we wired one shared **stop file** across our conversational agents and scheduled jobs, along with the merge and dispatch tools.

Instead of hunting through five separate dashboards during an incident, dropping that single marker file freezes every connected desk. The merge command checks for it before every single merge and refuses to proceed while the file is present. One switch beats five reminders when something goes sideways.

## Where the system can still drift

Two gaps stay open as of this writing. Adding a new assistant or writing another rule page can reintroduce fresh contradictions unless read-only audits repeat on a steady rhythm; December 9 was a snapshot, not a permanent seal. And the decision inbox stays fast only when specialists keep options crisp instead of pasting raw logs into the tray.

## What to check before your next approval slips

Four quick checks tell you whether your approval loop is holding up:

1. Do real asks sit in one shared tray, separate from everyday status notes?
2. Does every packet state what, why now, options with a recommendation, and a real deadline?
3. When a classifier reports high confidence on a risky step, does a person still hold the final click?
4. If you compare your rule pages side by side today, do any two disagree on an action or schedule?

Use speed for sorting requests and catching clashes, and keep the ballot box for real human judgment read from one clean tray.
