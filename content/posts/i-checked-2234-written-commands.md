+++
date = "2026-12-28T20:00:00-05:00"
draft = false
title = "I checked 2,234 written commands for options that do not exist"
author = "Dave Voyles"
description = "An AI agent that follows written instructions literally will follow an invented option just as literally. On December 27, 2026, we ran an automated check across 2,234 written commands, found zero invented options on the first full run, fixed 7 gaps caught by a second reader, and started printing the 124 command names it could not verify on that run."
categories = ["Programming", "AI"]
tags = ["AI agents", "automation", "testing", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "brief"
post_kind = "story"
cover_object = "checklist"
stop_track = "keeping-it-true"
stop_order = 2
story_type = "field-note"
[cover]
image = "/images/posts/i-checked-2234-written-commands-drawn.svg"
social = "/images/posts/i-checked-2234-written-commands-drawn-social.png"
alt = "Checklist on a pale blue background."
+++

Picture handing a new hire a laminated checklist on their first morning on the shop floor. Step four tells them to press the green reset button before starting a run. They walk up to the machine, look at the control panel, and there's no green reset button. A person stops, finds a supervisor, and asks whether the panel changed or the checklist is old.

An AI agent doesn't always stop and ask. An agent that follows written instructions literally will follow an invented option just as literally. If your instructions tell it to flip a switch that the real tool doesn't have, the agent will try it anyway, trip over the failure, burn time retrying, or improvise a workaround you never approved. On December 27, 2026, we put an automated check in front of our written instructions and compared 2,234 commands against the real tools. The first full run found zero invented options.

When you [give your agent a map](/posts/give-your-agent-a-map/), it stops wandering and starts following what you wrote down. That works right up until the map goes stale or picks up a made-up detail. My library of reusable written instructions, where each entry is called a **skill**, now holds more than a hundred files (105 counted on December 24, 2026). Every one tells an agent which tools to run and which options to choose. Once a library gets that big, trusting human eyes to catch a bogus switch stops being a plan.

**Written instructions that an agent will run belong under the same automated checks as the software itself.**

| Step four names a missing button | Human new hire | AI agent with unchecked instructions | AI agent with checked instructions |
| :--- | :--- | :--- | :--- |
| When it's noticed | Right away, by looking at the panel | Only after running the step and failing | Before the checklist reaches the floor |
| Next move | Ask a supervisor what replaced it | Retry, stall, or guess a substitute | Use a verified option on the real tool |
| How it gets fixed | Someone crosses it out with a marker | Lingers in the instructions for next time | Blocked until the instruction is fixed |

## Checking 2,234 steps against the real machines

On December 27, 2026, we put a new automated check in front of the instruction library. In software work, an automatic check that blocks a bad change before it can land is called a **gate**. This one treats every written instruction file like a shop-floor checklist that has to match the actual hardware.

Whenever an instruction file is added or edited, the check reads through the text, pulls out the commands written down for agents to run, and compares each option against the real tool. If an instruction names an option that the tool doesn't have, the check fails and stops the change from landing. Nobody has to remember to double-check a switch spelling or notice that a tool retired an old setting last month.

{{< agent-scene name="button-check" >}}

Its first full run gave us a baseline across the library. It scanned 18,880 command mentions and could compare 2,234 of them against a real tool. It found zero invented options, with two recorded exceptions kept alongside written reasons: one was a real option whose tool help page does not list it, and the other was a deliberate "this does not exist" example. When a brand-new safety inspector walks the whole floor and hands back a clean clipboard, the next step is checking whether they looked behind the locked doors.

| What the December 27, 2026 check measured | Result | Why it matters |
| :--- | :--- | :--- |
| Instruction files in the library (counted December 24, 2026) | 105 | Too many files to audit by hand |
| Command mentions scanned | 18,880 | Full sweep across the written library |
| Commands compared against real tools | 2,234 | Every command the check could compare |
| Invented options found on the first full run | 0 (2 recorded exceptions) | Clean baseline, documented exceptions |
| Gaps found by a second reader trying to fool it | 7 (all fixed before merge) | Testing the inspector caught blind spots |
| Command names the check still can't confirm | 124 on that run (the list prints every time) | The limit stays visible, not hidden |

## Trying to fool the inspector

Before the check went live, we didn't take that clean score at face value. A second reader sat down with one job: try to fool the check, the same way you would test a new floor inspector by slipping fake steps onto a checklist to see if they catch every one. A check that only catches tidy, textbook mistakes gives you false comfort while real errors walk right past it. The second reader probed for ways a made-up option could slip through unnoticed and found seven gaps.

All seven gaps were fixed before the change merged on December 27, 2026, and landed on the library's main branch. From that point on, every update to those 105 instruction files runs through the hardened check before it joins the library.

## Printing the blind spot instead of hiding it

The part of this change I like most is what it refuses to pretend. Even after fixing those seven gaps, the check still couldn't confirm 124 command names on that run, and that number can differ on machines where fewer tools are installed.

Instead of quietly skipping those names and printing a cheerful pass, the check prints the list of every command name it couldn't verify on every run. That changes how you read a green check mark. A passing run doesn't claim every line in the binder is guaranteed forever. It says that every button the inspector knows how to verify is really on the machine, two exceptions have written reasons, and here is the exact list of names you still have to watch yourself. Silent gaps are how checklists rot; a printed list of unverified items is a work queue you can shrink over time.

{{< agent-scene name="blind-spot-printout" >}}

## Before you trust a written checklist

You don't need to write code to bring this habit into your own organization. If your team writes prompts, runbooks, or operating instructions for AI assistants, five checks will tell you how much you can trust them:

| Question to ask your team | What a reliable answer looks like |
| :--- | :--- |
| What catches an instruction after a tool retires an option? | An automated check compares written steps against the live tool. |
| When does that check run? | Before an edited instruction joins the library, not after a failure. |
| Did anyone test the check with a deliberate mistake? | A second reader tried to slip fake options past it before launch. |
| How are exceptions handled? | Each exception carries a concrete written reason right next to it. |
| What happens to commands the check can't verify? | The run prints the unverified list in the open instead of hiding it. |

A laminated checklist only helps a new hire when every button it names is actually on the machine. Treat your written agent instructions like code that has to be verified against the real tools, and keep its blind spots printed in the open where everyone can see them.
