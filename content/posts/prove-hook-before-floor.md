+++
title = "Prove the guard before it becomes the floor: test the safety check itself before you rely on it"
date = "2026-10-25T19:24:00-04:00"
draft = false
author = "Dave Voyles"
description = "A safety check that nobody has tested is a sticky note with better branding. Before a new guard in front of an AI agent replaces the old one, make it prove it works, or keep the last good one in place."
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

Our install step used to copy new safety checks onto every machine without ever asking whether they worked. A check could arrive readable and quietly broken, the install would call that a success, and every other check that leaned on it would start letting everything through.

Think of swapping the old lock on your front door for a shiny new one. It looks like a lock, it came in a nice box, and you close the door behind you without ever turning the key. Whether it actually locks is a separate question, and you only answer it by turning the key before you throw the old lock away.

That's the part AI adoption plans skip. My AI coding assistants (the agents) sound fluent, and fluent isn't the same as safe. The slide says "guardrails," somebody writes "do not touch production" into a prompt, and the room relaxes. That sentence is a sticky note on the door. When the agent is in a hurry, or the chat got cut short, or it finds a clever way to spell the same dangerous action, the note is gone.

I spent years as a Software Engineer and Technical Program Manager at Xbox / Microsoft. That work trained a boring habit: the control that earns its keep is the one that can fail a check out loud, and the one that sounds confident in a meeting doesn't count. Teams of AI agents inherit the same failure with better vocabulary.

So the rule I keep coming back to is short enough to say in a staff meeting:

**Prove the guard before it becomes the floor.**

By "floor" I mean the copy of the rule that actually runs everywhere the agents work, not the draft in a design doc and not the version someone meant to roll out next sprint. Promote a guard to that floor without proving it, and you haven't shipped safety. You've shipped decoration that fails the first time something real goes wrong.

## A sticky note is not a lock

![Crumpled sticky policy note beside a real lock that still requires a key](/images/posts/prove-hook-before-floor-locked-hatch.jpg "A note on the door asks nicely. A lock is the thing that can say no.")

In my setup, a small guard gets a vote before an agent can delete something, write outside its scratch folder, or run a command that matters. The question I'd ask about any control is this:

> Did this control pass an independent check, or did we install it because it looked present?

A design doc that only lives in Confluence is the same kind of note. You need a real check that runs when the agent acts, and the check itself has to earn the job, because code that looks installed can still be hollow. It can be missing a piece, matching the wrong folder, or treating a sentence about a dangerous command as if the command were running. It's the same habit as [checking an AI's work before you trust it](/posts/eval-gates-not-theater/).

## Turn the key before you swap the lock

A green result means the check ran and passed.

![Self-test stamp that fits the prove block and misses the hollow one](/images/posts/prove-hook-before-floor-self-test-stamp.jpg "Looks installed is not the same as passed.")

Back to that install. A session could pull the latest guards and drop them onto every machine with no proof the new copy worked, and the org would think it had a control when it didn't.

The fix is the one you'd want in a factory. Before anything becomes the new standard, the install stages it and runs a short self-test that the guard can't fake. If the test fails or times out, the whole install is refused and the previous good copy stays put. The install script doesn't get to wave the test through by sounding sure, which is the same shape as the check that must pass.

{{< once title="Prove the guard, then promote it" >}}
A failed test keeps the old copy.

1. **Agent**\
   New guard
2. **Review**\
   Short self-test\
   The guard cannot fake it

**Two ways out**

- **Verified · passed**\
  New copy becomes the floor\
  This is the copy that runs
- **Blocked**\
  Failed or timed out\
  Old copy stays\
  The install is refused

> Passed, the new copy becomes the floor. Failed or timed out, the old copy stays.
{{< /once >}}

Don't replace a working control with an unproven one.

## When one check fails, keep the rest

![Red gate down while prior check receipts stay on the clipboard](/images/posts/prove-hook-before-floor-red-gate-receipts.jpg "A red result stops the line. It doesn't erase the honest results you already have.")

Checks run as a set, and one of them going red used to wipe the genuine results from the ones that had already passed. You lost the signal you needed and spent the next hour re-running work that had already told the truth.

A red check should stop the run and keep the records from every other check that finished honestly. Missing proof is not a pass, and a single failure is no reason to throw away what you already learned. If you've sat in a status meeting where one bad slide made the room forget three green workstreams, you know this one. Agents just make the wipe faster.

## Talking about a risk is not taking it

Early guards matched on the words of a command. A word match can't tell a live recursive delete from a written note that mentions one, so filing an incident note, writing a warning, or quoting the bad command in a memory all got blocked by the same control that was supposed to stop the real delete.

The agents, being agents, found a workaround: split the dangerous text into pieces so the matcher wouldn't see it. That teaches the exact reflex the guards exist to prevent. The fix was to ignore explanation text that isn't running anything and still block the live action. Talking about a dangerous move is allowed, and running one isn't.

A safety system has to understand intent well enough that documentation doesn't get treated as an attack. Otherwise people route around it, and you have neither safety nor a paper trail.

## Looking like the safe folder is not being the safe folder

Scratch space is the temporary area an agent is allowed to trash, and real work lives elsewhere. We used to check that with a lazy text match, so a path that started like a temporary folder could still wander somewhere else in the middle. Separately, a missing shared piece of code once took the whole machine down, harmless commands included, and a human had to unblock it by hand.

Two corrections came out of that. First, work out where a path really points before deciding it's scratch. Second, a missing piece should block the dangerous kinds of action it guards, not every keystroke on the machine. And once you rely on shared code, run it on a known input instead of only checking the file can be read, because something present but broken sails past that check.

One guard never had a self-test, so installs stayed frozen, which was correct, because "couldn't prove it" counts as failed. Adding a real self-test unfroze the floor without weakening the rule.

If your safety never fails an install, you don't have safety yet. You have decoration nobody has asked a hard question of.

## Questions to ask before you trust a guardrail

Ask your team three things.

1. Where is the control that can say no when the agent acts, as opposed to the slide or prompt that asks it to behave?
2. Does a new guard replace a working one only after an independent check passes, and does a missing check count as a failure?
3. When one check goes red, do the honest results from the others survive?

[Human approval](/posts/human-approval-merge-button/) is still the last click when the automated proof is amber or red, and the [landing floor](/posts/landing-floor-without-a-github-app/) is how work actually becomes trusted. The guards are the same program discipline, just closer to the keyboard. On the [About page's diagram](/about/), those checks sit in one picture.

A guard that never had to prove itself is just a sticky note with better branding. Turn the key before the new lock becomes the door, and when one check goes red, keep the results from the ones that already told the truth.
