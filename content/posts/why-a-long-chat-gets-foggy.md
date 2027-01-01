+++
title = "Why a long chat gets foggy: context windows, compaction, and the short handoff note"
date = "2026-12-28T20:15:00-05:00"
draft = false
author = "Dave Voyles"
description = "Long AI chats degrade because old tool output and dead ends crowd out working memory, and built-in compaction blurs exact paths and open checks. A short, secret-scanned handoff note and an overwritten repo snapshot let you clear the desk without losing the thread."
topics = ["Tech", "AI and Agents"]
tags = ["AI agents", "agent tooling", "Pattern", "How-to"]
stop = "remember"
post_kind = "story"
cover_object = "index-card"
stop_track = "session-memory"
stop_order = 1
story_type = "pattern"
[cover]
image = "/images/posts/why-a-long-chat-gets-foggy-drawn.svg"
social = "/images/posts/why-a-long-chat-gets-foggy-drawn-social.png"
alt = "Index card on a pale indigo background."
+++

Picture a workbench halfway through a messy repair. You start with a clean surface and one blueprint. Before long the bench is buried under old printouts, wrong turns, and scrap notes. The blueprint is still under there, right up until you grab the wrong part because you can't see past the pile.

That is what happens inside a long AI chat. Every assistant works out of a **context window**, its short-term working memory for the current thread. Every pasted log, tool output, and dead end stays on that bench, diluting the signal you actually care about.

**Don't ask a tired chat to summarize itself; write a short handoff note, wipe the desk, and start fresh.**

When a thread gets close to full, most tools try to rescue you with built-in **compaction**, an automatic step that summarizes the whole conversation into a shorter block so you can keep typing. It feels helpful in the moment. In practice, a generic summary smooths over the exact details you need next: which file path you were editing, what branch state you left behind, and which checks are still open. The assistant sounds calm and confident while quietly guessing at things it used to know.

{{< agent-scene name="desk-fills-up" >}}

In [my post on owning a second brain](/posts/the-second-brain-i-own/), I compared chat memory to RAM and a long-term notebook to an SSD. Long chats go foggy when you treat RAM like a storage closet and never clear it out. You don't need a smarter summary of a messy room. You need a shift-change card.

| What matters next | Built-in compaction | Short handoff note |
| :--- | :--- | :--- |
| What it summarizes | The whole thread, dead ends included | Only the live state needed to continue |
| Exact file paths and branch state | Easy to blur or drop in prose | Written down explicitly in fixed slots |
| Open checks and running work | Often flattened into vague status | Listed clearly before you reset |
| Accidental secrets | Stays in the chat history | Scanned before it is kept; deleted on a hit or error |
| External text (web pages, comments) | Mixed into the same stream | Quoted inside untrusted blocks |

## The short handoff note

Instead of trusting an automatic summary, I use a pattern I call `fast-compact`. Before wiping a heavy thread, the assistant writes a self-contained **handoff note** under 8,000 characters and saves it to a local state folder. When I clear the chat with `/clear`, a resume hook loads that note once into the fresh session, only in the same tab and project, as long as it is under 3 hours old. If the note is older than that, it is ignored so yesterday's half-finished thought doesn't hijack today's work.

One rule keeps the note tight: never paste a full `git diff` (the line-by-line list of every code change). A giant diff bloats the fresh desk right back up, and the new session can inspect the files directly when it needs to.

Two safety habits sit around that note so a shortcut never turns into a liability. First, a secret scanner checks the note before it is kept for the next session. If it finds something that looks like a secret, or can't run at all, the note is deleted. Second, any external text, such as web pages, pull request comments, or raw tool output, stays inside quoted untrusted blocks so a fresh session never mistakes pasted text for instructions.

{{< agent-scene name="handoff-relay" >}}

Here is the eight-part template the note fills out every time:

```markdown
1. What is done          - Completed steps so the next session doesn't redo them
2. Current state         - Where the work stands right now
3. Branch and PR         - Active branch and pull request status
4. Uncommitted changes   - Short summary only (skip pasting full git diff)
5. What is next          - First step first, in order
6. Key files             - Exact paths the next session will touch
7. Running commands      - Any live processes or background checks still active
8. Resume request        - The exact instruction to pick up immediately
```

Notice what is missing: the wrong turns, the walls of logs, and the debates you already settled. Dropping that clutter is the point. A fresh session reading an eight-part card under 8,000 characters starts with less to wade through than a tired session buried in its own history.

## One overwritten snapshot for the project

The fast handoff note bridges a mid-task reset. When a session ends and you might not return until later, this site's project keeps one handoff file that is overwritten, never appended.

That "never append" rule does the real work. An append-only log turns into a diary nobody reads past the bottom. Overwriting keeps the file tight. On this site's repo, `HANDOFF.md` was 39 lines on December 28, covering current state, scheduled posts, and open items, so the next session opens one short snapshot instead of scrolling through old history.

## Trimming the clutter before turn one

Even a brand-new chat doesn't start completely empty. Every session loads your standing instructions and memory files before you type a single word. If that starting stack is bloated, you are giving away working memory on every chat you open.

I saw how much room that eats when I cleaned up our own rulebooks:

| What got trimmed | Before | After | What came out |
| :--- | :--- | :--- | :--- |
| Shared agent rulebook (Dec 15) | 26.8 KB | 6.2 KB | Detail moved to its own pages; three retired processes dropped |
| Assistant rulebook (December cleanup) | 32.8 KB | 27.8 KB | Long stories moved to an archive |

Shrinking the shared rulebook from 26.8 KB to 6.2 KB left more room in every session after it. A separate checker that day found 14 problems with rules written in more than one place, and all were fixed. A December cleanup on one assistant did the same quiet maintenance, trimming its rulebook from 32.8 KB to 27.8 KB by moving long stories into an archive.

## What to try on your next long session

The same rhythm works in any chat window, with or without hooks.

1. Watch for the first sign of fog: the assistant forgets a file path you already agreed on, repeats a check you just ran, or drifts off the goal.
2. Stop digging and ask for the eight-part handoff note, with no full diffs pasted in.
3. Check the note for secrets and anything quoted from outside sources, then open a fresh chat and paste only that card.
4. At close-out, overwrite one short project handoff file instead of adding to an endless log.
5. Trim your standing instructions on a regular schedule so new sessions stop paying tax on old rules.

Working memory is a small bench, not a warehouse. Leave yourself a crisp shift-change card, clear the clutter off the table, and let the next session start with room to think.
