+++
date = '2026-09-16T10:00:00-04:00'
draft = false
title = 'The second brain I own (and why chat memory is not enough)'
author = 'Dave Voyles'
description = 'How MainVault works day to day: git as the source of truth, two-machine sync, read-first agents, and narrow write ownership, as a portable second brain beside chat memory.'
categories = ['Programming', 'AI']
tags = ['AI agents', 'second brain', 'MainVault', 'Grok Bot', 'knowledge management']
topics = ['Tech', 'AI and Agents']
stop = "remember"
post_kind = "guide"
cover_object = "notebook"
layout = "guide"
video_coming = true
[cover]
image = "/images/posts/the-second-brain-i-own-drawn.svg"
social = "/images/posts/the-second-brain-i-own-drawn-social.png"
alt = "Notebook on a pale indigo background."
caption = "Chat memory is RAM. The vault is the drive you keep."
+++

Chat memory is convenient until you change apps.

I run a Grok Bot roster every week: Chief of Staff, specialists, digests, drafts. I also point other agent platforms at the same durable facts about how I work. If those facts only live inside one vendor's chat memory, I am not building a system. I am renting amnesia with a nice screen.

So I keep a **second brain** I own: long-term notes, habits, preferences, standing rules, how work really runs, that agents can read and update. Mine is **MainVault**, Markdown text notes for the work and for who I am, not app code. I already wrote about the owned notebook both tools get when [piloting Muse beside Grok Bot](/posts/trying-a-new-ai-assistant-beside-my-old-one/). This post is how that notebook works day to day. No private repo links. The point is the pattern.

## Why a second brain beats chat memory alone

Without an owned notebook, three failures show up fast.

| Chat memory alone | An owned notebook |
| --- | --- |
| You re-teach every new agent | Facts live in files you control |
| A standing rule sits beside a one-off | One rule gets its own page |
| What one product remembers stays there | Any tool can read the notes |

*Three failures when the facts only live in chat, and the fix is a notebook agents can read.*

A fresh helper does not know I preview drafts on the MacBook, or that cover images must stay unique, unless that lived outside the last chat. "Prefer lighter covers" is a standing rule, and "try cover B for this one post" is a one-off. Next week's agent cannot tell which still applies. Vendor memory does not travel when I want Claude on one job, Grok Bot on another, and a coding agent on a third. The Muse bake-off made that obvious: if each product only remembers inside its own silo, I am comparing two amnesias with different names.

When something should still be true next month, it gets a page.

That does **not** mean chat memory is useless. It is just a different tier.

## Short memory, and the notebook

Agents already have something like **RAM**: the current thread and a thin profile of preferences. That layer is right for one-offs. "Remind me of the draft title we just picked." "Keep going on this proposed change." "Don't forget I said cover B for the next five minutes." Fast, local to the chat, and fine if it evaporates when the thread dies or you switch apps.

**MainVault is the SSD.** Slower to write on purpose, shared across agents and machines, still there next month. Standing rules, who owns which page, how the desk actually works: that is long-term storage. Scratch thoughts do not all go on the drive.

The split worth stealing is simple: **hot and disposable stays in short memory; durable and reusable goes in the notebook.** Mixing them is how you get "the agent swore it remembered" and a notebook that never grew.

{{< toggle title="Chat or notebook?" ask="What are you telling the agent?" >}}
{{< step label="A one-off" >}}
"Remind me of the draft title we just picked." "Keep going on this proposed change."

> It stays in short memory, and it is fine if it evaporates.
{{< /step >}}
{{< step label="A standing rule" >}}
"Prefer lighter covers." Standing rules, who owns which page, how the desk actually works.

> It goes in the notebook, on its own page.
{{< /step >}}
{{< step label="A password" >}}
Secrets stay in a secret store.

> A password never goes in the notebook.
{{< /step >}}
{{< /toggle >}}

*Chat memory is fast and fine if it evaporates. The notebook is shared and still there next month.*

## How the notebook is organized

It is an ops hub, not a wiki of the whole internet.

{{< deeper title="The rooms in the notebook" id="rooms" open="true" >}}
| Room | What belongs |
| --- | --- |
| Inbox | Raw ideas, before they earn a home |
| Projects | Work underway |
| Areas | Lasting duties, including Personal and Server Admin |
| Recaps | Notes over time, including what finished |
| System | Standards, indexes, upkeep |
| Hub files | Start page, hot list, open items, findings, repo index |

*Inbox, projects, areas, and the pages agents use to find their way.*
{{< /deeper >}}

{{< toggle title="Where an agent looks first" ask="What is the question about?" >}}
{{< step label="A project" >}}
1. The start-here page
2. The repo index
3. The hot list
4. Open items
5. Findings

> Project questions start at the start-here page.
{{< /step >}}
{{< step label="Who I am" >}}
Family, coaching, desk preferences, and career loops live in Personal, under Areas, so any agent platform can share who I am.

> Questions about who I am start at Personal.
{{< /step >}}
{{< /toggle >}}

Personal, under Areas, is a deliberate carve-out: family, coaching, desk preferences, and career loops, so any agent platform can share who I am. Project questions start at the start-here page, then the repo index, the hot list, open items, and findings. Questions about who I am start at Personal. A missing catalogue entry is filled in the catalogue first. That split keeps the notebook from becoming one endless diary.

## Day to day, the boring part

GitHub is the shared copy everyone else has to meet. A note that is not sent does not exist for the rest of the roster. Ordinary durable facts get saved and sent there. Edits are easy to undo, so the habit is to save the fact rather than open a proposed change and wait. Rolling back is fine. Copies drifting apart is what sending updates on their own is meant to fix.

{{< toggle title="What a copy does when it syncs" ask="What state is this copy in?" >}}
{{< step label="Behind" >}}
GitHub has notes this copy does not.

> A clean copy that is behind catches up.
{{< /step >}}
{{< step label="Ahead" >}}
This copy has notes GitHub does not.

> A clean copy that is ahead sends.
{{< /step >}}
{{< step label="Unsaved or drifted" >}}
The copy has unsaved changes, or has drifted.

> It is skipped, and nothing is overwritten.
{{< /step >}}
{{< /toggle >}}

*GitHub is the shared copy. The desk Mac and the laptop are the working copies. A fact stuck in one chat, or a copy with unsaved changes, is the false path.*

{{< deeper title="The two working copies" id="two-copies" >}}
Two working copies, on purpose: the always-on desk Mac and the laptop. A third stale copy was retired so nobody keeps editing a ghost. A clean copy catches up if behind, sends if ahead, and skips if it has unsaved changes or has drifted, and it never overwrites. In practice the clean copies stay within about fifteen minutes of GitHub. That is a soft claim, not a marketed SLA.
{{< /deeper >}}

**Secrets stay out.** Confirm-before email or money is policy in the vault story, not live credentials in the notebook. Placeholders only.

## Who writes what

Grok Bot is the loudest reader on my desk, not the only one. Agents also keep a thin memory of their own for the chat. MainVault is the shared notebook they open for lasting preferences, rules, and project facts.

A **standing lock** is a rule that should stay true across agents: who may write what, confirm before you send, cover images must be unique. Those live on vault pages, not only in one chat profile. A **specialist page** is a page one bot may own. Everyone else reads it and does not casually rewrite it.

Chief of Staff writes the shared truth: standing locks, cross-agent facts, new hubs, renames, and who owns what. Specialists may update only their own pages: Blog's pipeline notes, Repo Triage's build log, study guides, playlist notes. They do not start parallel copies. A new page gets a stub first, then the owner fills it. Critique does not write the vault. Digests stay in that bot's chat unless something becomes a standing fact.

Other platforms drink from the same well. Claude, Gemini, Grok, coding agents: when they need durable context about me or a project, they are pointed at the vault, not asked to invent a second store. Soft claim only: agents write when they learn something durable or when told to remember.

Mail, digests, and drafts consult the notebook so they do not contradict each other.

## What I actually gain, and what stays out

A shared notebook makes an agent comparison fair. Otherwise I am comparing two amnesias, and filing durable facts means less re-explaining. Standing rules survive roster changes. Specialists open a topic page instead of getting a whole life in every prompt. The notes are readable text files, so I can still read them if the agents misbehave. Claimable work stays on a board. Secrets stay in a secret store. The vault holds context, not passwords and not every task.

Public posts never link private vault paths or private GitHub blob URLs. Diagrams and prose have to carry the idea without exposing the private wiring.

Not everything belongs in MainVault. A spike that will die in two days can stay in a chat. A password never goes in. Raw mail and personal details do not become a permanent note. A claimable engineering task belongs on the board, with the vault pointing at state when needed. Ownership rules exist because everyone writing everywhere turns a second brain into a conflict log. Narrow writers, shared readers.

{{< in-your-tool claude="Add a line to `CLAUDE.md` that points at your notes and says to read them first." codex="Add the same line to `AGENTS.md`." cursor="Add the same line to `AGENTS.md`." >}}

If you only take one thing: **treat agent chat memory like RAM and the second brain like an SSD: hot one-offs in the thread, durable facts in a vault you own, with git as the source of truth, clean-clone sync, read-first agents, and one default librarian for shared locks.**

{{< try-it >}}
Pick one thing that should still be true next month. Give it its own page in a file you own, then point your agent at that page.
{{< /try-it >}}
