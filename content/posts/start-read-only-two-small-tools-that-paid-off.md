+++
title = "Start read-only: two tools that pay off without write access"
date = "2026-12-28T20:20:00-05:00"
draft = false
author = "Dave Voyles"
description = "Most people wire up write access too early and learn the hard way. Two read-only tools pay off right away with almost zero blast radius, and show a safe way to start."
topics = ["Tech", "AI and Agents"]
tags = ["AI agents", "agent tooling", "security", "Pattern", "How-to"]
stop = "equip"
post_kind = "story"
cover_object = "spyglass"
stop_track = "safe-starts"
stop_order = 1
story_type = "on-ramp"
[cover]
image = "/images/posts/start-read-only-two-small-tools-that-paid-off-drawn.svg"
social = "/images/posts/start-read-only-two-small-tools-that-paid-off-drawn-social.png"
alt = "Spyglass on a pale violet background."
+++

If you read [I asked my software for help and it nearly started spending money](/posts/help-that-nearly-spent-money/), you already know how fast a tool with write power can surprise you. An agent asked a program how it worked, and the program was one folder away from starting a paid audio job.

That is the warning label. This is the other half of Stop 4, where equipping an agent pays off right away without raising your blood pressure.

When you bring a new helper into an office, you do not start by handing over the supply-closet keys and the company card. You put a window in the door so they can look inside, count what is on the shelf, and report back. In [Equip Your Agent](/posts/equip-your-agent/), I wrote about keeping tools, connectors, and skills separate and starting with the smallest key that does the job. Some of my most useful tools can only look through that window.

**Build your first agent tool to look, not touch, and test that it hides secrets before you let it change a thing.**

## A shelf built on the rule of three

Today my shared skills library holds more than 100 skills (105 counted on December 24). The rule I use now is the rule of three from [Equip Your Agent](/posts/equip-your-agent/): write a skill down the third time you repeat an instruction.

A good skill needs three parts: when to use it, the steps to follow, and the check at the end. The pieces that pay off fastest are not the dramatic ones that deploy software. They are the quiet read-only checks that replace repetitive lookups with almost zero blast radius. Two read-only tools show how this works in practice.

## Win 1: one short command instead of raw morning reads

At the start of a session, an agent usually needs the same handful of facts before it can help: pull request state, repo freshness, machine reachability, or auth status. Left to itself, the agent runs 3 to 5 raw reads just to check one of those, every single time you start fresh.

My first read-only win is `agent-cli`, a single Python script built using only the **standard library**, the tools that already ship with Python so there are no outside packages to install or maintain. For each check, it gives the agent one short command in place of 3 to 5 raw reads.

What makes it safe is what it refuses to do. It is read-only toward everything it reports, so it cannot merge a pull request, restart a machine, or alter a login. A background job refreshes a names-only snapshot every 15 minutes, and the tool refuses any snapshot older than 60 minutes. When it checks secrets, it prints key names only, never the values behind them.

{{< agent-scene name="stale-snapshot" >}}

## Win 2: an inventory that never wakes a server

The second win solves a different day-to-day problem. Most connectors today speak **MCP**, short for Model Context Protocol, the open standard that lets an agent reach outside tools and accounts. Once you have configured a few on a Mac, it is surprisingly easy to lose track of what is plugged in.

For that, I wrote `local-mcp-inventory`, a one-page skill backed by a tested script. It gives a read-only inventory of which MCP connectors are configured on a Mac. Just as important is what it never does: it never starts a server, never writes a file, and never touches the network. It only looks through the glass and writes down what is on the shelf.

Config files are also where secrets like to hide, so the script scrubs its own output conservatively. Environment and header values are never printed, and anything that looks like a token becomes `[REDACTED]`. Tests plant fake secrets and confirm those don't appear. It isn't perfect: a short, unlabeled value could still slip through.

{{< agent-scene name="window-not-key" >}}

| Dimension | `agent-cli` | `local-mcp-inventory` |
| :--- | :--- | :--- |
| What it is | Single Python script (standard library only) | One-page skill plus a script |
| Replaces | 3 to 5 raw reads per check (pull request state, repo freshness, machine reachability, auth status) with one short command | Hand-checking configured MCP connectors on a Mac |
| Refuses to do | Read-only toward what it reports; refuses snapshots older than 60 minutes | Never starts a server, writes a file, or touches the network |
| Secret guard | 15-minute names-only snapshot; secrets check prints key names only, never values | Never prints environment or header values; anything that looks like a token becomes `[REDACTED]`, checked by tests (a short, unlabeled value could still slip through) |

## What read-only still does not fix for free

"Read-only" does not mean you can skip the safety checks. A tool that never changes a file can still cause two real problems.

First, a read-only tool can still leak a secret. Reading a config file and printing a live token into a chat transcript is a security incident even when nothing on disk changed. That is why printing key names only, hiding environment and header values, and testing `[REDACTED]` output with planted fake secrets belong in version one, not later. Even then, a short, unlabeled value could still slip through, so you still treat any config reader with care.

Second, a read-only tool can mislead an agent if its snapshot goes stale. Refusing any snapshot older than 60 minutes turns stale news into a clear stop instead of a bad guess.

## Your first read-only tool tonight

If you are building your first skill or connector, keep it boring on purpose. Your first tool or skill should never send an email, push code, or spend money. Build a read-only check that replaces a lookup you already repeat, test that it hides secrets, and only widen permissions one doorway at a time.

| Step | What to build | How you know it is ready |
| :--- | :--- | :--- |
| 1. Pick the lookup | Choose one repetitive check you run at the start of work | You have typed the same instruction three times |
| 2. Keep it read-only | Report what is there without writing files, starting servers, or changing state | Running it leaves every file, account, and service untouched |
| 3. Scrub and test secrets | Print key names only, hide environment and header values, and replace anything that looks like a token with `[REDACTED]` | Tests plant fake secrets and confirm those do not appear in the output |
| 4. Widen one doorway | Add a single narrow write permission only after the read-only check earns it | The permission covers one job, not the whole building |

Put the window in the door before you hand over a key. Start with a tool that only reports what is already there, test that it hides secrets, and widen what it can touch one doorway at a time.
