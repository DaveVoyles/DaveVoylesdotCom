+++
date = "2027-01-01T09:00:00-05:00"
draft = false
title = "Chat, Cowork, or Claude Code: pick the right desk on day one"
author = "Dave Voyles"
description = "Most non-engineers open Claude Code too early and hand an unsandboxed tool access to their whole folder tree. Compare Chat, Cowork, and Claude Code by how much room each gets, where the real walls sit, and which jobs fit inside the smallest door."
categories = ["Programming", "AI"]
tags = ["AI agents", "How-to"]
topics = ["Tech", "AI and Agents"]
stop = "meet"
post_kind = "story"
stop_track = "first-steps"
stop_order = 1
story_type = "on-ramp"
cover_object = "three-doors"
[cover]
image = "/images/posts/claude-code-vs-cowork-vs-chat-drawn.svg"
social = "/images/posts/claude-code-vs-cowork-vs-chat-drawn-social.png"
alt = "Three doors on a pale sky-blue background."
+++

Pick the wrong Claude mode on day one, and you hand an assistant access to your whole Desktop just to summarize three PDFs. That mismatch trips up more managers than model quality does.

In [Meet Your Agent](/posts/meet-your-agent/), I pictured an agent as an assistant with a desk. Picking between Chat, Cowork, and Claude Code means choosing which room that desk sits in, and how many doors open from it. **Start in the smallest room that finishes the job; open your real folders only when the work requires them.**

Anthropic merged Cowork and Chat into one Claude entry point on December 18, 2026. Inside that single window, Claude picks the tool itself: it researches topics, builds spreadsheets or slide decks, and returns editable files. The underlying rooms still behave differently, so separating them helps every choice.

## Three rooms, three levels of reach

Chat works like an adviser across glass. You upload the files you want read and get one reply per turn. It fits quick questions, rough drafts, and reading uploaded documents.

Cowork (previewed January 12, 2026; added to every paid plan April 9, 2026) adds a desk inside a sealed spare room. Inside Claude Desktop, you point it at one folder and describe the job. Local Cowork runs inside a **virtual machine**, a pretend computer walled off inside your real one, mounting only your chosen folder plus Claude's settings folder. It connects to outside apps through **MCP**, the standard plug for letting an assistant reach tools you already use.

Claude Code takes away those spare-room walls. Built for developers, it runs in a terminal or the Code tab of Claude Desktop. It works inside your real folders and command window, reads a project instruction file automatically, keeps local project memory, and adds developer features like diffs and pull requests.

| Room | Everyday picture | Reaches by default | Best fit |
|---|---|---|---|
| Chat | Adviser across glass | Uploaded files and enabled connectors | Quick answers and drafts |
| Cowork (local) | Sealed spare room | One chosen folder plus settings | Research briefs and decks |
| Claude Code | Workshop with office keys | Real folders, command window, web | Codebases and terminal work |

One timing catch followed the December 2026 merge: local files, the built-in browser, and computer use in the merged experience work only while Claude Desktop stays open.

## Where the walls sit

Checking where each wall actually sits beats guessing after a file moves.

{{< agent-scene name="three-rooms-reach" >}}

For consumer Chat, Anthropic has not published a standalone sandbox sheet matching its developer tools. Its separate API code-execution tool runs in a server container with no internet and 5 GiB of memory and disk. That figure describes the API tool rather than the consumer Chat app, so do not treat them as identical. In daily use, expect Chat to see only what you upload or connect.

For Cowork, a third-party write-up summarizing Anthropic's May 25, 2026 engineering post notes that local sessions keep credentials in your device keychain inside that sealed virtual machine. Windows requires the store-style installer plus virtualization turned on. Cloud Cowork sessions route copies of read documents through Anthropic's servers, and scheduled Cowork tasks run remotely without access to local files or desktop apps.

| Surface | Runs where | Default reach | Main caveat |
|---|---|---|---|
| Chat | Anthropic servers | Uploads and connectors | API container limits may not match Chat |
| Cowork (local) | Device virtual machine | One chosen folder | Desktop must stay open; Windows needs virtualization |
| Cowork (cloud) | Anthropic servers | Copies sent to session | Scheduled tasks miss local files |
| Claude Code | Directly on your computer | Any file you can edit | Unsandboxed by default; reaches the web |

Claude Code flips the default. **Claude Code is not sandboxed by default.** Its commands can edit any file your account can edit and reach sites you can reach. Launch it on your Desktop, and every file there sits in view. Optional bash sandboxing narrows writes to your launch folder and a temp folder, yet commands can still read many files (including credentials), and built-in file tools, local MCP servers, and hooks run outside that fence. Computer use (screen control) has no wall between Claude and whatever sits on your monitor. Anthropic's docs recommend a container or virtual machine to wall off Claude Code itself.

## Why many non-engineers skip Claude Code

Plenty of PMs and analysts install Claude Code because developers talk about it loudest, then stare at Git branches they never asked for. One non-engineer reviewer wrote in May 2026 that the Git features felt beside the point.

Setup friction adds up too. You need a paid plan for the Code tab, comfort with permission modes and MCP setup, and awareness that local project memory stays on one laptop instead of syncing across devices. Because Cowork handles files, decks, MCP connectors, and computer use, the real extras inside Claude Code are developer tools (diffs, pull requests, IDE panes), direct terminal work, and local project memory.

{{< once title="Four checks before opening Claude Code" >}}
- **Ask if the job needs a terminal.** Memos, decks, and folder briefs usually finish in Cowork or Chat.
- **Pick one dedicated folder.** Avoid launching Claude Code at your Desktop or home folder.
- **Close sensitive tabs first.** Computer use sees everything visible on screen.
- **Prefer Cowork for a sealed room.** Local Cowork mounts one folder instead of your whole account.
{{< /once >}}

## Match the room to the job

When someone asks me where to start, I ask for one concrete Friday afternoon task.

{{< agent-scene name="friday-task-router" >}}

| Friday task | Smallest room | Why stop there |
|---|---|---|
| Polish a pasted launch memo | Chat | No local folder required |
| Turn 12 PDFs into a comparison deck | Cowork (local) | Sealed to that single folder |
| Weekly web briefing while laptop sleeps | Cowork (cloud) | Runs remotely on a schedule |
| Notes summary with local project rules | Claude Code (dedicated folder) | Reads local rules and memory |
| Edit code and open pull requests | Claude Code | Built for diffs and version control |

First-week PMs rarely need those bottom two rows. When your work grows into them, make one clean project folder, check your permission mode, and treat the upgrade like issuing a building badge instead of a visitor pass.

Take the smallest door that finishes Friday's task. When a job truly calls for the workshop, you will know which keys you handed over, and which folders stayed shut.
