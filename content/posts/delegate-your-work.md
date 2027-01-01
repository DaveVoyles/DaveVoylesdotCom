+++
date = "2026-12-28T09:00:00-05:00"
draft = false
voice_exempt = ["final-heading"]
voice_exempt_reason = "\"Your move\" is the shared closing section of the Agent Field Guide's guides, kept on purpose; approved by Dave, 2026-12-28."
layout = "guide"
title = "Delegate Your Work: hand off real jobs without agents stepping on each other"
author = "Dave Voyles"
description = "Handing real work to agents breaks down when everyone shares one chat and one scratch folder. Give each helper its own desk and scratch tray, write a four-part brief, split narrow roles, and require automated checks plus a fresh read before anything lands."
categories = ["Programming"]
tags = ["AI agents", "automation", "How-to"]
topics = ["Tech", "AI and Agents"]
stop = "delegate"
post_kind = "guide"
cover_object = "workbench"
stop_track = "blueprints"
stop_order = 0
video = "VYe-nI0qR10"
[cover]
image = "/images/posts/delegate-your-work-drawn.svg"
social = "/images/posts/delegate-your-work-drawn-social.png"
alt = "Workbench on a pale orchid background."
+++

Imagine three assistants sharing one desk and one inbox. One drafts a
memo, another checks invoices, and the third drops a rejection slip onto
the first person's finished folder. Nobody is bad at their job. The
layout guarantees a collision.

That happened one afternoon when I ran two coding agents on the same
machine. Both helpers already had separate working copies of the same
project. Agent A finished its checks and wrote a passing receipt into a
shared scratch folder. Then Agent B wrote a failing receipt to the exact
same filename. When Agent A tried to ship, the checkpoint read Agent B's
failure and blocked the push.

**Give each helper its own desk and scratch tray, a written brief, and a
fresh pair of eyes before anything joins your main work.**

## One helper, one desk and scratch tray

Most people start with one giant chat: ask for a plan, an edit, an
unrelated fix, then a summary. That works for a quick question, and
breaks the moment you run real work in parallel or back to back.
Half-finished drafts sit on the desk, the next task trips over them, and
nobody knows which result belongs to which change.

The first half of the fix is isolating the working files. Programmers
call an extra copy of the same project a **worktree**, paired with its
own branch: a desk of its own with a clean copy of the files it needs.

A separate copy is only half the fix. Each worker also needs its own
scratch space, because mine had separate copies and still overwrote each
other's test receipts in a shared folder. Temp files, test outputs, and
receipts belong in that helper's own scratch tray, tagged with the desk
that produced them. I wrote up the collision that forced this change in
[Two agents, one shared scratch folder, and a receipt that lied](/posts/two-agents-one-scratch-folder/).

| Dimension | One giant chat | Delegated desks |
| :--- | :--- | :--- |
| Workspace | Shared files and one shared scratch folder | One helper per clean copy and scratch tray |
| Instructions | Spoken piece by piece as the thread wanders | One written brief handed over up front |
| Roles | One session plans, builds, and grades itself | Narrow roles: coordinator, worker, fresh reader |
| Handoff | Copy-pasted output or direct main edits | A reviewable packet gated by checks and a fresh read |

Isolation is about containment, not distrust. A mistake on desk two
never ruins the finished folder sitting on desk one.

{{< agent-scene name="delegate-desk-isolation" >}}

## Write the brief before you delegate

A clean desk and scratch tray do not help if you toss a vague request
over the wall. "Clean up the signup flow" gets you a rewritten database
and a broken login button. "Compare these two tools" gets you a long
essay that skips pricing and invents features.

Before you delegate, write a short **hand-off brief**. Half a page is
plenty, as long as it answers four questions before the helper touches a
file. The same four lines work for a code fix or a non-code research job.

| Brief section | What it answers | Code example | Non-code example |
| :--- | :--- | :--- | :--- |
| Goal | What single outcome matters? | Fix the billing date filter so quarterly totals match the ledger. | Compare two note-taking tools for a three-person team and pick one. |
| Boundaries | What files or sources are in scope? | Work only inside the billing report module and its tests. | Use only our March project notes and public pricing pages. |
| Done | What proof shows the job is finished? | Existing tests pass, plus one new test for quarter-end dates. | A one-page table of price, export format, and offline mode, with a pick. |
| Do not touch | Where must the helper stop? | Do not change the schema, export format, or unrelated pages. | Do not email vendors, edit original notes, or invent features. |

The last row saves the most time. Helpers love tidying neighboring files
or wandering into adjacent questions. Naming the fence up front keeps
the finished packet small enough to review in five minutes.

There is a bonus to writing the brief first: if you cannot state what
"done" looks like in two sentences, you do not understand the job well
enough to delegate it yet.

{{< agent-scene name="delegate-four-part-brief" >}}

## Route roles to their fit

In a well-run office, the person assigning work at the front desk is not
the same person drafting deliverables in the back, and neither signs off
on their own final review. Splitting roles stops one session from
rushing through two different kinds of thinking at once.

Instead of one giant chat, split the work across three narrow roles.

| Role | What it owns | What it cannot do |
| :--- | :--- | :--- |
| Coordinator | Reads project rules, slices the request, writes each brief, and dispatches helpers. | Does not edit production files in the planning chat or waive failed checks. |
| Worker | Takes one brief, works in its own copy and scratch tray, runs local checks, and hands back a packet. | Does not widen scope, cross the fence, or approve its own work. |
| Fresh reader | Opens a clean session, reads the finished packet cold against the brief, and flags gaps. | Does not rewrite the brief or merge work while checks are red. |

Narrow roles let you pin each role to the model and fallbacks that fit
it best, backed by the equipment from stop 4. In my setup, a shared
library of more than 100 skills and structured connectors gives every
role the same recipes without retyping standards into every prompt.

That split also keeps unrelated work apart. I learned that when I
separated my engineering orchestrator from my daily personal assistant,
written up in
[Two brains, two jobs: why I split my AI helpers into an engineer and an assistant](/posts/two-ai-helpers-two-jobs/).
One helper answering calendar pings and landing code through the same
doorway was a coordination headache. Separate desks let each role fail
loudly without knocking over the other.

{{< agent-scene name="delegate-three-roles" >}}

## Checks and a fresh read before anything lands

When an assistant finishes a packet, they do not drop it straight into
the shared binder. They set it on the review desk.

In software, that review desk is a **pull request**: a bundle of every
change the worker made on its branch, waiting to join the main project.
For non-code work, it is a draft document or folder outside the live
archive. Either way, two gates stand before the work lands.

First come automated checks. Tests, formatting checks, and safety rules
must run to completion on the exact version in the bundle, reading
receipts tied to that worker's desk. A helper saying "looks good" in
chat is not a pass, and a running check is not a pass either.

Second comes a fresh read from someone who did not produce the draft.
The author knows what they meant to write, making them the worst person
to spot what they actually wrote. A separate reviewer, human or a
non-author session, reads the bundle cold against the four-part brief.
If it flags a problem, the packet returns to the worker's desk. Only
when both gates clear does a single merge step land the work.

For the full production case study, I mapped how all four pieces run
together in
[How I run an agent production system](/posts/agent-production-system/).
I extend and operate platforms like Hermes and run isolated coding
sessions underneath it, using the same pattern: one coordinator, one
worker per desk and scratch tray, automated checks, and a fresh read
before anything lands.

{{< try-it >}}
**Write one four-part brief before your next session.**

1. Pick one real task to hand an agent this week, code or non-code.
2. Write four lines before opening chat: goal, boundaries, done, and do not touch.
3. Paste that brief first, then check whether the helper stayed inside the fence.

**Run a fresh read on the result.**

1. Open a new session that never saw the drafting thread.
2. Hand it only your four-line brief and the finished output.
3. Ask what is missing, broken, or outside the brief.
{{< /try-it >}}

{{< deeper title="How a coordinator hands off work in practice" id="coordinator-handoff" >}}
A coordinator handoff follows four beats: read the project's standing
instructions, open a fresh worktree on a new branch with its own scratch
folder, pass the written brief and step back, then read the pull request
and check receipts instead of trusting a chat summary. Failed checks go
back to that desk until green.
{{< /deeper >}}

{{< in-your-tool claude="Claude Code supports isolated git worktrees and narrow-role subagents, keeping the coordinator clean while workers build on separate branches." codex="Codex runs each delegated task in its own isolated workspace or worktree and opens a reviewable diff or pull request when finished." cursor="Cursor supports parallel agents on separate branches or worktrees, letting you hand off a scoped brief and review the diff before merging." >}}

## Your move

Start small on your next real task. Give the helper its own desk and
scratch tray, hand over a four-line brief with a clear fence around what
not to touch, and require automated checks plus a fresh read before
anything joins your main files.

Once you stop cramming every job onto one desk, you can hand off real
work without spending your afternoon untangling collisions. Next, we
look at the review desk itself: how to build checks you can trust.

---

*Next stop: stop 6, how to know the work is right.*
