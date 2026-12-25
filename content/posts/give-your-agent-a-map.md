+++
date = "2026-12-23T09:00:00-05:00"
draft = false
title = 'Give Your Agent a Map: the simple instruction file that stops your AI helper guessing'
author = 'Dave Voyles'
description = "Why my agents guess less than most: one plain Markdown file that gives them the tour, layered from global to project to folder so the closest rules win. What belongs in it, what ruins it, and a template you can steal."
categories = ['Programming']
tags = ['Build-log', 'AI agents', 'automation']
topics = ['Tech']
stop = "brief"
post_kind = "guide"
cover_object = "folded-map"
layout = "guide"
video_coming = true
[cover]
image = "/images/posts/give-your-agent-a-map-drawn.svg"
social = "/images/posts/give-your-agent-a-map-drawn-social.png"
alt = "A folded map with a dotted route and a pin"
+++

People keep asking why my agents don't make stuff up as often as theirs do.
They assume it's a better model, or some prompt trick I'm not sharing.

It's one boring little file.

## Your agent starts every session as a new hire

Every time an agent opens your project, it's a talented new employee on their
first morning. They can write code, reason, use tools, but nobody gave them
the tour. They don't know where anything lives, which commands are safe, or
that the folder named `final-v2` is a trap.

So they do what any smart person does when they're missing information. They
guess. Confidently.

AGENTS.md is the tour. It's a plain Markdown file (a README written for
agents instead of humans) that sits in the folder your agents work in. When
an agent starts a task there, it reads the file first: what this place is,
what's where, and what the rules are. Most AI coding tools read it natively,
including Codex and Grok Build (formerly Cursor). Claude Code runs the same play under its own
name, CLAUDE.md, and a one-line import lets the two coexist. The format is
stewarded as an open standard, so this isn't one vendor's trick.

{{< toggle title="One file, every tool" >}}
{{< step label="Most tools" >}}
`AGENTS.md` → Codex, Grok Build, Aider and a growing list

> Most read it natively.
{{< /step >}}
{{< step label="Claude Code" >}}
`CLAUDE.md` holds one line: `@AGENTS.md`

Claude Code reads `CLAUDE.md`, which imports the rest.

> Claude Code arrives by a one-line bridge.
{{< /step >}}
{{< /toggle >}}

## The part most people miss: it layers

One file helps. The layering is where it gets powerful.

You can have a **global** AGENTS.md that follows you everywhere: your
standing preferences, your voice, how you like work done. A **project** file
at the root of a repo or folder: what this project is, how it's built, how
it's tested. And **nested** files in subfolders, for the parts of the project
with their own local rules.

When an agent works on a file, the instructions closest to that file win when
they disagree with the ones above. Think of it like walking into a building:
the house rules apply everywhere, the floor has its own rules, and the room
you're standing in has the final say. How the layers combine depends on the
tool (some load every layer at once and let the closer ones override, others
load only the nearest file), but the principle holds either way: *near beats
far.* My agents behave consistently across
tools and sessions mostly because of this: every agent, everywhere, starts
from the same map, with the local detail layered on top.

{{< toggle title="Near beats far" ask="Where is the agent working?" >}}
{{< step label="At the project root" >}}
Example

- **project/**
  - src/
    - legacy/

* Global\
  indent with 2 spaces: Overridden
* Project\
  indent with 4 spaces: Wins
* Nested\
  indent with tabs: Does not apply

> At the project root, Project beats Global: indent with 4 spaces.
{{< /step >}}
{{< step label="In the src folder" >}}
Example

- project/
  - **src/**
    - legacy/

* Global\
  indent with 2 spaces: Overridden
* Project\
  indent with 4 spaces: Wins
* Nested\
  indent with tabs: Does not apply

> In the src folder, Project still wins: indent with 4 spaces.
{{< /step >}}
{{< step label="In src/legacy" >}}
Example

- project/
  - src/
    - **legacy/**

* Global\
  indent with 2 spaces: Overridden
* Project\
  indent with 4 spaces: Overridden
* Nested\
  indent with tabs: Wins

> In src/legacy, the Nested file is closest, so it wins: indent with tabs.
{{< /step >}}
{{< /toggle >}}

*Three layers: global at the top, then the project, then the nested file in the folder you are working in. Every layer applies, and the closest one wins.*

## The discipline: it's a map, not an encyclopedia

Here's where people ruin it. They hear "instructions for agents" and write a
novel: every convention, every edge case, the company's entire history. The
agent now has to dig through your novel to find the three things that matter,
and the important rules get lost in the pile.

A map doesn't describe the territory. It shows you how to get around it.

GitHub studied more than 2,500 repos that use these files, and the ones that
work cover the same six things: commands, testing, project structure, code
style, workflow, and boundaries, with the commands early, where an agent hits
them first.

So the rules I run by:

- **Keep it short.** Start around 30–50 lines. A one-line description of the
  project, the non-obvious build and test commands, and the constraints an
  agent can't see by looking at the code. That's a real AGENTS.md.
- **Point, don't paste.** If the detail lives in a doc, link to the doc,
  ideally with a when: "for schema changes, read `database.md`." The agent
  pulls the detail when it's relevant instead of carrying it everywhere.
- **Write only what can't be inferred.** An agent can see your folder
  structure and read your code. It cannot see that deploys freeze on Fridays,
  or that the legacy folder is read-only. That invisible stuff is what the
  file is for.
- **Grow it from failures.** When an agent makes the same mistake twice, that
  earns a line. When a line stops mattering, delete it. A map you prune beats
  a manual you don't.
- **Write it yourself.** This one has data behind it: in one study,
  auto-generated context files *raised* cost and *lowered* performance, while
  developer-written ones helped, modestly. It makes sense. A generated file
  restates the obvious, and the obvious is exactly what the agent didn't need.

One honest caveat: a map is not magic. One study found a stated rule broken
in about 38% of runs when it lived in the file, versus under 2% when the same
rule was repeated right before the task, so for a rule that absolutely
cannot break, enforce it with tooling (settings that refuse the action,
automatic checks, a walled-off workspace), not prose. AGENTS.md doesn't make
an agent perfect. It makes the agent *oriented*. And oriented agents guess
less, ask better questions, and waste less of the usage you pay for
wandering around. (Agents meter that usage in tokens, the units of text
they read and write.)

{{< stepper title="The file grows from failures" >}}
{{< step label="Mistake twice" >}}
One short rule goes into the file, in your words.

> The same mistake twice earns one line in the file.
{{< /step >}}
{{< step label="Next run" >}}
The mistake stops happening, quietly, every run after.

> The next run reads it and the mistake stops.
{{< /step >}}
{{< step label="Prune" >}}
stale line → deleted

> Stale lines get pruned.
{{< /step >}}
{{< /stepper >}}

*The file grows from failures, one earned line at a time, and gets pruned as it grows.*

## Steal this

Start with the folder your agents touch most. Drop this in, fill in the
brackets, and you're done in five minutes:

{{< deeper title="The starter file" id="starter-file" open="true" >}}
```markdown {class="copy" title="AGENTS.md"}
# AGENTS.md

## What this folder is
[One or two lines. What lives here and what it's for.]

## What's where
- [subfolder/] — [what's in it]
- [subfolder/] — [what's in it]
- [For schema changes, read [database.md] — pointers with a "when" beat a
  pile of pasted detail]

## Commands
- Build: [the non-obvious build command, with flags]
- Test: [how tests actually run here]

## Rules
- [What agents may read / write / never touch]
- [Naming or format conventions]
- [Where finished work goes]
```
{{< /deeper >}}

Three lines filled in beats a perfect system nobody starts.

## The same file, for a folder that is not code

Nothing above requires a software project. Here is the same shape filled in
for a video folder:

{{< deeper title="The file for a video folder" id="video-folder-file" >}}
```markdown {class="copy" title="AGENTS.md"}
# AGENTS.md

## What this folder is
Raw footage, scripts, and finished videos. One subfolder per video.

## What's where
- [footage/] — raw clips, never edited in place
- [scripts/] — one script per video, named by date
- [finished/] — exported videos only

## Rules
- Never delete or rename anything in footage/
- Drafts go in scripts/; only I move a video to finished/
- Captions on every export
```
{{< /deeper >}}

Same map, no code anywhere in it. A household admin folder, a research
folder, a folder of family photos with rules about what never gets shared:
the shape holds, because the agent's problem is the same in every folder.
It does not know your rules until you write them down once.

{{< in-your-tool claude="Claude Code uses its own name, `CLAUDE.md`. A one-line import inside `CLAUDE.md`, `@AGENTS.md`, lets the two coexist." codex="Codex reads `AGENTS.md` natively." cursor="Grok Build reads `AGENTS.md` natively." >}}

## The takeaway

Your agent's problem usually isn't intelligence. It's orientation. Models
will keep getting better, but a smarter new hire still needs the tour, and
the tour takes you five minutes, once, and pays off on every run after.

Put a map in one folder today. Then, when it works, layer the next one.

{{< try-it >}}
Start with the folder your agent touches most. Add the starter file, fill in three lines, and run your next task there.
{{< /try-it >}}

---

*Next in this series: the vault my agents read and write: how long-term
context changes everything, and why you don't need Obsidian (or anyone's
"second brain" system) to get it.*
