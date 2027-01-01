+++
date = "2027-01-01T10:00:00-05:00"
draft = false
title = "How agent instruction files stack, and why mine shrank to a quarter of its size"
author = "Dave Voyles"
description = "AI tools layer AGENTS.md and nested rules differently, and bloated files hide what matters. How global, project, and folder files stack across Codex, Claude Code, and Zed, paired with the December 15 trim that cut my shared rulebook from 26.8 KB to 6.2 KB."
categories = ["Programming", "AI"]
tags = ["AI agents", "agent tooling", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "brief"
post_kind = "story"
stop_track = "keeping-it-true"
stop_order = 1
story_type = "pattern"
cover_object = "stacked-pages"
[cover]
image = "/images/posts/how-instruction-files-layer-and-why-bloat-backfires-drawn.svg"
social = "/images/posts/how-instruction-files-layer-and-why-bloat-backfires-drawn-social.png"
alt = "Stacked pages on a pale blue background."
+++

Every assistant I run reads the same shared rulebook before starting work. By December 2026, it had swollen to 26.8 KB, nearly four times larger than needed.

Picture three index cards clipped together: a global card you carry everywhere, a project card taped at the front door of a repo, and a desk card inside the folder you are editing. In [Give Your Agent a Map](/posts/give-your-agent-a-map/), I covered the first card. The mess arrives months later, when sticky notes bury the rules that matter. **Keep each shared rule in one home, link to detail instead of pasting it, and cap the startup file's size.**

## The December 15 diet: 26.8 KB to 6.2 KB

On December 15, 2026, I cut the shared global file behind my main machines from 26.8 KB down to 6.2 KB (under a quarter of its old size). The core quality line stayed intact: correct, complete work in the simplest form that meets the bar, with a higher bar for customer-visible work.

Long reference blocks moved out to linked pages assistants open only when needed. Three retired processes disappeared instead of riding along on every session forever. That same morning, a new checking script scanned for rules written twice, caught 14 duplicated-rule findings, and every one got fixed. A weekly report now runs that check automatically, keeping the merge-approval rule on one page linked everywhere else. Think of it as the prose twin to [My merge tools had eight copies of one rule](/posts/one-rule-eight-copies/).

{{< agent-scene name="rulebook-diet" >}}

| December 15, 2026 change | Before | After | Result |
|---|---|---|---|
| Global instruction file | 26.8 KB | 6.2 KB | Removed over three quarters of startup weight |
| Duplicated-rule checker | No scan | 14 fixed, 0 left | Copies stopped drifting apart |
| Retired processes in file | 3 dead items | Deleted | Agents dropped obsolete steps |
| Size guardrail | None | 7,000-byte warning | Bloat triggers an alert early |

On December 16, 2026, I confirmed that 7,000-byte warning check sits right above the trimmed 6.2 KB baseline. On my main machines, Claude and Cursor both point to that single canonical file instead of keeping separate copies.

## How those three cards stack across tools

Size hurts more once you see how tools stack instruction files. `AGENTS.md` is a standard Markdown file stewarded by the Agentic AI Foundation under the Linux Foundation. Its spec says the closest file to your edited code wins, and explicit chat prompts override everything.

Here is the trap: the spec leaves out whether parent files load alongside the nearest file, so each tool picks its own rule.

Codex uses **concatenation**, gluing every layer together from the top down with blank lines. It reads one global file (an override file beats the base file; only the first non-empty one loads), then walks from the Git root down to your launch folder, taking one file per folder. Closer files appear last and win conflicts. Codex builds that chain once per session, caps it at 32 KiB combined, and skips nested files off your launch path. One published source notes 88 nested files inside the main OpenAI repository.

{{< agent-scene name="layer-stack-by-tool" >}}

| Tool | File read | Layering behavior | Main catch |
|---|---|---|---|
| Codex | `AGENTS.md` | Concatenates global, root, and nested files | 32 KiB cap; launch path only |
| Claude Code | `CLAUDE.md` | Imports `AGENTS.md` via one line | Ignores `AGENTS.md` without import |
| Zed | `AGENTS.md` | Does not walk the tree | Nested folder files do nothing |
| Other tools | Varies | Outermost-first in some tools | One issue cited 6 files / 6,000 chars |

For engineers reading along, this short file lets Claude Code and Codex share one source without copying rules. Everyone else can skip it.

```markdown
# CLAUDE.md

@AGENTS.md

- For database schema edits, read docs/database.md.
- For release steps, read docs/deploy.md.
```

Those last two bullets tell the assistant *when* to open a page instead of hauling every manual into turn one. Both OpenAI and Anthropic docs recommend that pattern.

{{< once title="Where a rule belongs" >}}
- **Global card:** Standing preferences, tone, and cross-project pointers.
- **Project or folder card:** Non-obvious commands and local rules code cannot show.
- **Outside Markdown:** Secrets, production gates, and merge checks belong in real controls.
{{< /once >}}

## Why bloated and auto-generated files backfire

Writing a sprawling instruction file feels thorough, like handing a new hire a binder on day one. Research points the other way.

GitHub analyzed 2,500+ repositories and saw the strongest files cover six basics (commands, testing, structure, style, git workflow, boundaries), with commands near the top. Practitioner guidance suggests starting around 30 to 50 lines, growing from repeated mistakes, and staying under roughly 150 lines.

Auto-generating the file backfires hardest. Secondary summaries of arXiv 2602.11988 report that LLM-generated context files raised cost and reduced task success, while developer-written files helped only modestly and every context file added steps. One summary cites roughly 20% higher cost and worse results in 5 of 8 tests across 4 agents and 438 tasks.

| Practice | Expected upside | Reported evidence or my audit |
|---|---|---|
| Auto-generated files | Free, fast setup | arXiv 2602.11988 summaries cite ~20% higher cost, worse in 5/8 tests |
| Rules copied twice | Extra visibility | December 15 checker flagged 14 drifted copies |
| Dead workflows kept | Helpful history | Bloated startup file; 3 retired items cut |
| Hard rules in prose | Agents obey text | Hanyang report via i10X: 38.1% broken in-file vs. 1.7% restated |
| Linked detail plus cap | Fear of missing rules | Shrank 26.8 KB to 6.2 KB with a 7,000-byte alert |

That Hanyang University study (cited via i10X) sharpens the boundary: a rule buried in the file broke in 38.1% of runs, compared with 1.7% restated right before the task. Cards orient an assistant; real controls lock doors.

## Three questions before your file grows back

1. Does this new line belong on the global card, one project card, or inside an automated check instead?
2. Does your actual tool read nested folder files in that directory, like Codex does, or skip them like Zed?
3. Which stale line can you delete today so every session stays below your size cap?

Keep one home per rule, link outward for detail, and set an alert before the binder grows back. Small cards get read; phone books get skipped.
