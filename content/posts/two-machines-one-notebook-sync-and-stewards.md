+++
date = "2027-01-01T20:00:00-05:00"
draft = false
title = "Syncing an agent's shared notebook across two Macs, and why I cut 5 of 6 code indexes"
author = "Dave Voyles"
description = "Keeping one shared Markdown notebook across two Macs meant solving quiet sync rules, clear page ownership, and a local code index whose silence hid entire repos."
categories = ["Programming", "AI"]
tags = ["AI agents", "automation", "agent tooling", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "remember"
post_kind = "story"
stop_track = "vault-hygiene"
stop_order = 4
story_type = "pattern"
cover_object = "book-pair"
[cover]
image = "/images/posts/two-machines-one-notebook-sync-and-stewards-cover.jpg"
social = "/images/posts/two-machines-one-notebook-sync-and-stewards-cover-social.jpg"
alt = "Studio still life of two closed silver laptops beside an open indigo linen notebook on a brushed-aluminum tray, a brass magnifying loupe, and a stack of divider tabs with one indigo tab standing above five gray tabs."
+++

On December 21, 2026, I asked a new local search index how our merge command works. It replied in under a third of a second with tidy fragments from a similarly named library. The real command sat right there on disk, written without a file extension, and the indexer had stepped past it with zero warning.

In Stop 3 ([The Second Brain I Own](/posts/the-second-brain-i-own/) and [How an agent finds one note without vector search](/posts/how-an-agent-finds-one-note-without-vector-search/)), the shared Markdown notebook is the central memory every AI assistant reads before starting work. Once that notebook leaves a single laptop, keeping it trustworthy breaks into three linked problems: syncing copies across two Macs with Git, deciding who can edit shared pages once rigid locks turn into bottlenecks, and making sure the local code index assistants follow actually reads the files inside your repos.

I picture the whole setup like one master binder in a central filing cabinet, with working copies on two desks and a directory out front. If desks edit out of turn, people read yesterday's rules. If no one owns a tab, stale instructions linger for months. And if the directory skips half the shelf, fast answers turn into bad guesses. **A shared notebook only holds up when every copy syncs safely, named stewards keep their pages true, and your search index tells you what it left out.**

## Keeping two desks in sync without clobbering edits

On September 11, 2026, we put GitHub in charge as the master binder, with real **Git clones** (full working copies carrying complete edit history) on two Macs: an always-on desktop at home and a laptop built for offline or airplane work. Earlier we had a stale third clone drifting out of date; we retired it during that setup, then restored it on November 10, 2026 strictly as a pull-only reader so it could never push old edits back into the center.

Never store a live Git notebook on SMB or AFP network shares, or inside iCloud. File-sync tools rewrite hidden tracking files half a step apart and corrupt history quietly in ways that look healthy until the day you need a diff. Keeping real clones on local disks avoids that trap completely.

A background timer wakes up every 15 minutes (900 seconds) and checks how each local desk compares to GitHub. The rule stays deliberately small. When a copy is clean and behind, it runs a fast-forward pull. When a copy is clean and ahead, it pushes. When a copy has unsaved local edits or branches that pulled apart, it writes a line to the log and skips it. It never attempts an automatic rebase or a force-push. On flights with no connection, failed laptop fetches go straight to a quiet log with zero notification spam.

{{< agent-scene name="two-mac-sync-states" >}}

*The 15-minute timer only moves a clean desk copy. Dirty or diverged copies stop and wait in the log.*

| Desk state | Timer action | Guardrail |
|---|---|---|
| Clean and behind | Fast-forward pull | No merge risk |
| Clean and ahead | Push to GitHub | Shares finished edits |
| Dirty or diverged | Log and skip | No auto-rebase or force-push |
| Laptop offline | Quiet log entry | No alert spam |

## From one locked writer to named stewards

Sync keeps the desk copies matching, yet it says nothing about who is allowed to rewrite a page. On September 8, 2026, we locked writes tight so only a single coordinator updated shared truth, while every other assistant sent notes asking for edits. That felt calm during week one and quickly created a bottleneck whenever routine facts needed a quick fix.

On September 26, 2026, we loosened one lane and added auto-filing for login and reference notes so everyday lookups stayed current. Then on November 3, 2026, we flipped the rule around. Every agent can now write anywhere in the notebook, paired with **named stewards** responsible for keeping their own domain pages accurate. Opening the doors did not drop the fence. A hard rule still bars secrets, personal identifying information (PII), and raw email from ever entering the notebook.

| Date | Ownership rule | Trade-off |
|---|---|---|
| September 8, 2026 | One coordinator writes truth | Safe start, single bottleneck |
| September 26, 2026 | Auto-filing for reference notes | Less manual sorting |
| November 3, 2026 | Open writes, named stewards | Fast edits, needs page hygiene |

## The 80 percent gate that deleted five of six indexes

Shared Markdown notes point assistants toward the code repos where real tools live, so code search is the next layer of the same memory problem. On December 21, 2026, we went looking for a local code index. We rejected a cloud-tied option first because we wanted everything on local disk with no vendor lock-in.

We tested open-source MIT **CodeGraph** (version 1.6.7), which runs a local SQLite index over MCP with telemetry off and answers in roughly 0.2 to 0.3 seconds. Its catch: version 1.6.7 skips shell scripts and extensionless commands. In search, silence lies. A missing file leaves zero error behind, so an assistant trusts an incomplete answer as if it were the whole story.

Before rolling it out, we measured **coverage** (the share of real code lines visible to the index) across six repos against an 80 percent gate. Any index that could not see at least four fifths of the code got deleted.

{{< agent-scene name="codegraph-eighty-gate" >}}

*Only one of six repos cleared the 80 percent bar; the other five hid too much real code to trust.*

| Repo | Coverage | Decision | Hidden code |
|---|---|---|---|
| Skills library | ~95% | Kept | Almost none |
| Website repo | 78.3% | Deleted | Build/deploy shell scripts |
| Automation repo | 56.2% | Deleted | 139 extensionless scripts (57,223 lines) |
| Config repo | 43.7% | Deleted | Over half the lines |
| Workflow repo | 24.2% | Deleted | ~76% shell scripts |
| Video tools repo | Tests only | Deleted | All 9 extensionless tools |

Five of six indexes went straight into the trash that afternoon. We refused to rename extensionless command scripts just to flatter a search tool. Instead, we filed two public upstream issues (`colbymchenry/codegraph#3819` and `#1899`) and left those five repos unindexed until the tool reads what actually sits on disk.

## What still waits on a person

Two gaps stay open today. Dirty or diverged clones still wait on a human to inspect the difference and bring the copy back into line. CodeGraph still skips shell and extensionless scripts until upstream ships support, so assistants working across those five repos fall back to reading files directly rather than trusting a partial map.

Run this check on your own shared notes this week:

1. Does any live clone sit inside iCloud or a network share?
2. When edits collide, does automation skip and log, or overwrite?
3. Who is the named steward for each key page?
4. Which file types does your search tool silently ignore?
5. Will you delete an index that misses a fifth of the repo?

A fast directory that hides half the binder costs more than no directory. Keep copies clean on local disk, assign a steward to each shelf, and verify what search actually reads before trusting its answers.
