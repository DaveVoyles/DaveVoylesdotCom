+++
date = '2026-11-01T08:00:00-05:00'
draft = false
title = 'Two agents, one shared scratch folder, and a receipt that lied: why AI helpers working at the same time need separate workspaces'
author = 'Dave Voyles'
description = "Two AI coding agents wrote receipts to one machine-wide folder, and another agent's failing receipt blocked a good push. A separate test-output collision came from fixed /tmp filenames. The fix was per-checkout isolation: each working copy of a project gets its own scratch space, and a receipt names the checkout that produced it."
categories = ['Programming', 'AI']
tags = ['AI agents', 'isolation', 'worktrees', 'agent tooling', 'ops', 'Pattern']
topics = ['Tech', 'AI and Agents']
aliases = ['/posts/per-checkout-isolation/']
stop = "delegate"
post_kind = "story"
cover_object = "whiteboard"
[cover]
image = "/images/posts/two-agents-one-scratch-folder-drawn.svg"
social = "/images/posts/two-agents-one-scratch-folder-drawn-social.png"
alt = "Whiteboard on a pale orchid background."
caption = 'Give each working copy its own scratch space. A shared folder is where two assistants overwrite each other.'
+++

Agent A, an AI coding assistant, runs its checks and files a receipt. Agent
B, working in another working copy of the same project the same afternoon,
files a receipt with the same name. B's receipt was a failure; A's was a
pass; B wrote last. The checkpoint before A's push read B's failure and
refused a push whose own gates were green. A receipt is a small record
that says a check ran and what happened, and the two receipts landed in
one flat folder for the whole machine.

That is how I learned the boring way that two agents on the same machine
will happily write to the same filenames and then argue about whose
receipt is whose. I had launched parallel work and watched tests and push
checkpoints read shared scratch space. In testing I reproduced the worse
direction too: the checkpoint's unbound mode accepted a receipt from
another tree, because nothing in it named a checkout. What looked like a
pass could be just whoever finished last writing to the shared folder.
A second collision, fixed the same night, was fixed `/tmp` names in
the test suites: two concurrent CI runs wrote their captured output to the
same `/tmp/harness-init-bothfail.out`, and whichever job read it second
read the other job's content.

I had picked the wrong thing to fence off. People reach for product names,
container names, even the display names of agents, anything that sounds
like a boundary. The boundary that worked was smaller and duller: **the
checkout**, meaning one working copy of a project, a real folder on disk.
Programmers also call an extra copy of the same project a worktree. **Each
checkout gets its own scratch space**, receipts say which checkout they
came from, and tests refuse to share a fixed path.

When this goes wrong, parallel agents contaminate each other's evidence. A
receipt that can't say which checkout it came from isn't worth much, and a
checkpoint that falls back to whatever is lying around will approve the
wrong thing. After that, the paper trail the agents exist to produce stops
being something you can believe.

![Before: two separate collisions in one machine-wide receipts folder and fixed /tmp test-output filenames. After: per-checkout isolation gives each checkout its own receipts and per-run mktemp -d scratch.](/images/posts/two-agents-one-scratch-folder-split-v2.png)

*Left: two separate shared-folder collisions, one in the machine-wide
receipts folder and another in fixed `/tmp` test-output filenames. Right:
per-checkout isolation gives each checkout its own receipts folder and
per-run `mktemp -d` scratch, so checkpoints read receipts they can trace
back to that checkout.*

## Where it hurt

I run coding agents against real projects on real machines. That means
extra working copies, several sessions at once, and a habit of letting
more than one agent touch related problems in the same afternoon. The
failure wasn't science fiction.

The fixes that mattered were dull plumbing, and none of them added
agents. Every kind of file an agent produces (receipts, session notes,
temp files, test output and push evidence) now gets a home that belongs to
one checkout. A session ledger, which is a diary of what one checkout's
session did, was built in code with the same per-checkout scheme, but its
hooks are still disabled: the manifest carries `register: false`, and the
last ledger write on this machine is 2026-10-05. The tests stopped
colliding on the shared scratch folder. I then re-synced the same code on
the other machine that starts agent working copies, so those stayed
separate too.

## Why the old boundary was wrong

On a slide, "multi-agent" means more work at once. On my machine it meant
two programs fighting over the same scratch file.

Once you treat product names as the boundary, you keep finding shared
places that never learned the product name: the scratch folder, CI caches,
a default receipt folder, the helpful fallback that made a demo look
smooth. What's at stake is trust. If a receipt can lie about which
checkout produced it, every checkpoint downstream is reading fiction.

| Approach | What it optimizes | What breaks |
| :--- | :--- | :--- |
| One shared scratch folder | Demo speed; fewer path arguments | Parallel overwrites; the wrong receipt wins; flaky tests |
| Separate by product or agent name | Branding clarity | Places that never heard the brand; two checkouts of the same product still collide |
| Each checkout gets its own space | Parallel work without collisions; receipts that mean something | Slightly more care with paths up front, which is worth it |

The middle row is the trap. A product name sounds like a boundary, but
nothing on disk enforces it. The line sits wherever the agent can really
write.

![Checkout owns every artifact class](/images/posts/per-checkout-isolation-artifact-classes.png)

*One checkout owns every kind of file ("artifact class" in the picture):
receipts, temp, ledger and tests, each scoped to that checkout.*

## Who touches what

A human opens or assigns a checkout, which is a real folder and not a
vibe. The agent works only inside that checkout's own spaces. The machine
itself (disks, the shared scratch folder, the build runners) is shared,
which is exactly why an agent's files must not default into a place tied
to no checkout, such as a shared scratch name or the first folder a script
happens to find.

The checkpoint before a push reads receipts that name the checkout. If it
can't tell which checkout it's looking at, it blocks. It doesn't go hunting
for a friendly leftover. The session ledger sits beside all this as a
record, not a gate: it was written to note what the session did and never
to get a vote that overrides a failed check. Its hooks are off today, so
nothing is being noted.

![Receipts follow the environment: an unbound fallback blesses the wrong leftover, while fail closed names the checkout or blocks](/images/posts/per-checkout-isolation-receipts-follow-env.png)

*Left: the agent can't find its own receipt, reads an old shared folder,
and approves the wrong leftover. Right: the receipt names checkout A, and
the checkpoint proceeds, or blocks if it can't tell.*

## Five ways it comes back

I want these named before someone "simplifies" the paths again.

**Shared scratch friendship.** Two agents, one predictable temp filename,
last writer wins. Tests flake in a way that looks like bad timing and
checkpoints look haunted. The fix is a temp folder per checkout.

**A fallback that "just works".** A push checkpoint can't find this
checkout's receipt, so it reads an old global file and carries on. The
demo passes and production inherits a wrong receipt. The fix is to block,
delete the fallback and repair whatever was calling it.

**The ledger promoted to authority.** Someone wires automation that treats
the diary as proof of a push or of passing tests. The ledger is a record,
and promoted to proof it is a credential nobody issued. Proof is the step
that actually runs the checks. The ledger is the diary.

**Fencing by product name.** Folders named after the product, shared
across every checkout of that product. It feels organized and is still a
shared scratch bin. Put a checkout ID in the path and keep the product
name as a label.

**Half-migrated machines.** One project's checkouts are separated while
working copies on another machine still share the old code. Collisions
"mysteriously" only happen on one machine, so re-sync the scheme
everywhere parallel work can start.

![Five failure modes on one glance](/images/posts/per-checkout-isolation-failure-modes.png)

*Five failure modes, each with its symptom and its fix.*

This sits beside [Prove the guard before it becomes the floor](/posts/prove-hook-before-floor/),
not on top of it. That post asks whether a safety hook actually works
before it becomes policy. This one asks whether the evidence such a system
reads can be traced to the working copy that produced it. If your
checkpoints are sound but your scratch space is shared, the receipts they
read can still be wrong.

## Questions to ask before the next agent joins

You don't need to read any code to find out whether your team has this
problem.

1. When two assistants or two builds run at once, where does each one save
   its results? Can anyone point to the actual folders?
2. Could one overwrite the other? Has anyone tried it on purpose?
3. Does a receipt say which working copy it came from, or only that "a
   check passed"?
4. If a checkpoint can't find the right receipt, does it stop, or quietly
   use an older one?
5. Is the fix in place on every machine that can start parallel work, or
   only the one somebody remembered?

The fourth answer tells you the most. If it's "it quietly falls back," you
have a receipt that can lie. Give each checkout its own scratch space
before you add the next agent.
