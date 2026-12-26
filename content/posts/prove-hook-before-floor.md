+++
title = "Prove the guard before it becomes the floor: test the safety check itself before you rely on it"
date = "2026-10-25T19:24:00-04:00"
draft = false
author = "Dave Voyles"
description = "Our install step copied new guard scripts onto every machine without asking whether they worked. Now it stages each one, runs `--self-test` where the hook defines one (5 of the 46 script hooks in the harness manifest), skips unchanged files, and marks the rest UNVERIFIED. Where a self-test exists, passed means the new copy becomes the floor; failed or timed out, the previous good copy stays. What an unproven hook let through, and the three questions to ask about your own."
categories = ["Programming", "AI"]
tags = ["AI agents", "evals", "security", "ops", "TPM"]
topics = ["Tech", "AI and Agents"]
stop = "check"
post_kind = "story"
cover_object = "padlock"
[cover]
image = "/images/posts/prove-hook-before-floor-drawn.svg"
social = "/images/posts/prove-hook-before-floor-drawn-social.png"
alt = "Padlock on a pale pink background."
caption = "A sticky note is not a control. The lock is."
+++

Our install step copied new guard scripts onto every machine without asking whether they worked. A hook could arrive readable and quietly broken, the install would count that as a success, and every other check that leaned on it would start letting everything through.

The picture I keep for this is a lock swap. A new lock arrives in a box, looks right, and you close the door without turning the key. The install step is the swap. The self-test is the turn of the key. The previous good copy on disk is the old lock you have not thrown away yet.

That's the part AI adoption plans skip. My AI coding assistants (the agents) sound fluent, and fluent isn't the same as safe. The slide says "guardrails," somebody writes "do not touch production" into a prompt, and the room relaxes. That sentence is a sticky note on the door. When the agent is in a hurry, or the chat got cut short, or it finds a clever way to spell the same dangerous action, the note is gone.

I spent years as a Software Engineer and Technical Program Manager at Xbox / Microsoft. That work trained a boring habit: the control that earns its keep is the one that can fail a check out loud, and the one that sounds confident in a meeting doesn't count. Teams of AI agents inherit the same failure with better vocabulary.

So the rule I keep coming back to is short enough to say in a staff meeting:

**Prove the guard before it becomes the floor.**

By "floor" I mean the copy of the rule that actually runs everywhere the agents work, not the draft in a design doc and not the version someone meant to roll out next sprint. Promote a guard to that floor without proving it, and you haven't shipped safety. You've shipped decoration that fails the first time something real goes wrong.

## A sticky note is not a lock

![Crumpled sticky policy note beside a real lock that still requires a key](/images/posts/prove-hook-before-floor-locked-hatch.jpg "A note on the door asks nicely. A lock is the thing that can say no.")

In my setup, a small guard (a hook that runs before the agent's action) gets a vote before an agent can delete something, write outside its scratch folder, or run a command that matters. The question I'd ask about any control is this:

> Did this control pass its own `--self-test`, or did we install it because it looked present?

A design doc that only lives in Confluence is the same kind of note. You need a real check that runs when the agent acts, and the check itself has to earn the job, because code that looks installed can still be hollow. It can be missing a piece, matching the wrong folder, or treating a sentence about a dangerous command as if the command were running. It's the same habit as [checking an AI's work before you trust it](/posts/eval-gates-not-theater/).

## Turn the key before you swap the lock

A green result means the check ran and passed. A hook that looks right in the repo is not green.

![Self-test stamp that fits the prove block and misses the hollow one](/images/posts/prove-hook-before-floor-self-test-stamp.jpg "Looks installed is not the same as passed.")

Back to that install. A session could pull the latest guards and drop them onto every machine with no proof the new copy worked, and the org would think it had a control when it didn't.

Before a hook becomes the floor, the install stages it and runs a short `--self-test` if the hook defines one. That is true of 5 of the 46 script hooks in the harness manifest; the rest install with an `UNVERIFIED (not a failure)` note, and any artifact identical to the installed copy is skipped. Where a self-test exists, a failure or a timeout refuses the whole install and the previous good copy stays on disk. The install script doesn't get to wave the test through by sounding sure; the exit code decides. That is the same shape as an eval gate, one level down: the check that must pass before the check is allowed to run.

![How install_hooks.py gates a new guard: 46 script hooks in hooks/manifest.json are staged; unchanged hooks are skipped, 5 of 46 run --self-test (passed promotes to the floor, failed or timed out refuses install and keeps the previous good copy), and 41 of 46 install with an UNVERIFIED notice](/images/posts/prove-hook-before-floor-installer.png)

*How `install_hooks.py` gates the 46 script hooks: unchanged files are skipped, 5 of 46 run `--self-test` before promotion, and 41 of 46 install with an `UNVERIFIED` notice.*

Don't replace a working control with an unproven one.

## When one check fails, keep the rest

![Red gate down while prior check receipts stay on the clipboard](/images/posts/prove-hook-before-floor-red-gate-receipts.jpg "A red result stops the line. It doesn't erase the results from checks that already passed.")

Checks run as a set, and one of them going red used to wipe the results from the ones that had already passed. You lost the signal you needed and spent the next hour re-running work that had already given its answer.

A red check should stop the pipeline and keep the records from every other check that finished. Missing proof is not a pass, and a single failure is no reason to throw away what you already learned. If you've sat in a status meeting where one bad slide made the room forget three green workstreams, you know this one. Agents just make the wipe faster.

## Talking about a risk is not taking it

Early guards matched on the words of a command. A word match can't tell a live recursive delete from a runbook that mentions one, so filing an incident note, writing a warning, or quoting the bad command in a memory all got blocked by the same control that was supposed to stop the real delete.

The agents, being agents, found a workaround: split the dangerous text into pieces so the matcher wouldn't see it. That teaches the exact reflex the guards exist to prevent. The fix was to ignore explanation text that isn't running anything and still block the live action. Talking about a dangerous move is allowed, and running one isn't.

A safety system has to understand intent well enough that documentation doesn't get treated as an attack. Otherwise people route around it, and you have neither safety nor a paper trail.

## Looking like the safe folder is not being the safe folder

Scratch space is the temporary area an agent is allowed to trash, and real work lives elsewhere. We used to check that with a lazy text match, so a path that started like a temporary folder could still wander somewhere else in the middle. Separately, a missing shared piece of code once took the whole machine down, harmless commands included, and a human had to unblock it by hand.

Two corrections came out of that. First, work out where a path really points before deciding it's scratch. Second, a missing piece should block the dangerous kinds of action it guards, not every keystroke on the machine. And once you rely on shared code, run it on a known input instead of only checking the file can be read, because something present but broken sails past that check.

A guard with no self-test still installs today, with an `UNVERIFIED (not a failure)` note beside it. That is the gap I would close next: make a missing self-test refuse the install the way a failed one already does.

If your safety never fails an install, you don't have safety yet. You have decoration nobody has asked a hard question of.

## Questions to ask before you trust a guardrail

Ask your team three things.

1. Where is the control that can say no when the agent acts, as opposed to the slide or prompt that asks it to behave?
2. Does a new guard replace a working one only after its `--self-test` passes, and should a missing self-test count as a failure? Today a missing one only prints an `UNVERIFIED` note.
3. When one check goes red, do the results from the others survive?

[Human approval](/posts/human-approval-merge-button/) is where the hard stops still wait for a person, and the [landing floor](/posts/landing-floor-without-a-github-app/) is how work actually becomes trusted: a red check blocks the merge, and an agent lands its own green pull request with `bin/land` once every required check passes. The guards are the same program discipline, just closer to the keyboard. On the [About page's diagram](/about/), they sit as the eval gates and human approval nodes.

A guard that never had to prove itself is just a sticky note with better branding. Turn the key before the new lock becomes the door, and when one check goes red, keep the results from the ones that already passed.
