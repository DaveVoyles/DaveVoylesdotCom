+++
date = "2027-01-01T17:00:00-05:00"
draft = false
title = "How an agent finds one note without vector search"
author = "Dave Voyles"
description = "Two notes sat unread for 14 days beside 385 tags and 231 one-off labels. Here is how a three-layer Markdown card catalog, a 4-second mailbox check, and weekly shelf sweeps keep AI memory sharp without vector search."
categories = ["Programming", "AI"]
tags = ["AI agents", "agent tooling", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "remember"
post_kind = "story"
stop_track = "vault-hygiene"
stop_order = 2
story_type = "pattern"
cover_object = "card-drawer"
[cover]
image = "/images/posts/how-an-agent-finds-one-note-without-vector-search-drawn.svg"
social = "/images/posts/how-an-agent-finds-one-note-without-vector-search-drawn-social.png"
alt = "Card drawer on a pale indigo background."
+++

On November 17, 2026, a routine audit of my shared notebook turned up two notes from a cloud assistant that had sat unread since November 3. Right beside them sat 385 distinct tags, 231 used once, next to a rules page listing two tags that had not changed since July. Nothing crashed. My AI assistants walked right past the notes because startup only checked active handoffs and skipped the inbox.

I picture shared AI notes like a library card catalog paired with a weekly shelf tidy-up. Dumping loose pages into a black-box search box and hoping keywords match rarely ages well. **A maintained card catalog and a weekly tidy-up let an assistant find the right note before you pay for a search server.**

## How the three-layer card catalog works

In 2026, Andrej Karpathy sketched a Markdown-and-git pattern built for this scale. Instead of stuffing raw documents into a search engine and hoping the right paragraph surfaces later, the assistant maintains a linked wiki across three layers: immutable raw sources on one shelf, a maintained wiki (summaries, a one-line-per-page index, and an append-only chronological log stamping every update), and a short house-rules page covering conventions.

Notice what stays out of the box: **vector search**. Programmers call that vector search when software turns text into long lists of numbers and guesses which paragraphs sound alike. Vector databases earn their keep on huge archives of messy PDFs. Around roughly 100 sources and a few hundred pages, an index-first catalog works well with zero embeddings. The assistant reads the index, opens two or three matching notes from disk, and moves on. Git underneath supplies edit history and diffs without running a database.

{{< agent-scene name="catalog-lookup-without-vectors" >}}

| Approach | Everyday picture | Best fit | Main trade-off |
|---|---|---|---|
| Loose folder + keywords | Unsorted paper stack | Small scratchpads | Old drafts hide answers |
| Markdown + git wiki | Library card catalog | ~100 sources, small team | Needs weekly upkeep |
| Vector search / memory API | Warehouse retrieval | Many users, strict access | Extra service and cost |

Strong counterarguments exist. Mem0, which sells a memory product, notes that flat Markdown works for one person and one assistant, while multi-user systems with strict access controls eventually outgrow text folders. Obsidian skeptic Sebastien Dubois warns that pointing AI at uncurated notes turns clutter into faster chaos. Both critiques are fair: a card catalog only helps if somebody weeds the cards.

## Three shelf cleanups that cut the noise

My broader December 21 cleanup sits in [I cleaned up my notes and the count fell nearly in half](/posts/i-cleaned-up-my-notes-and-the-count-fell-nearly-in-half/), and live message delivery sits in [I gave my agents a phone system](/posts/i-gave-my-agents-a-phone-system/). Between those posts, three targeted cleanups fixed how assistants find and trust notes inside the notebook.

First came the November 17 tag rewrite. The earlier audit counted 385 distinct tags, with 231 single-use labels. The live in-scope rewrite started at 368 tags (skipping archives and exempt logs) and collapsed them to **77** distinct live tags, backed by a vocabulary of 52 canonical tags, 26 kept proper names (78 defined), and 295 mapped aliases. A Sunday report flags stray tags weekly without blocking pushes.

Second came one mailbox folder per assistant. With six assistants trading notes pairwise, outside assistants had nowhere dependable to leave mail. Each recipient got a dedicated folder, keeping the existing note format intact, and session startup gained a second reader capped at a **4-second budget**. Slow lookups or missing logins report unavailable instead of stalling startup. All four cross-assistant routes passed round-trip tests by November 30, 2026: two replied November 18, the cloud personal assistant answered November 21, and the cloud chat assistant answered November 30 (with one caveat: it only reads its folder during notebook sessions, so urgent items still go through a person).

Third came four December memory sweeps (December 8, December 15, December 20, and December 26 to 27). Moving old war stories into an archive shrank one assistant's active rulebook from 32.8 KB to 27.8 KB. Open checkboxes in people-and-groups notes stood at 162, cluttered with overdue reminders and finished events from September. One sweep closed 29 in a single pass; December 20 set a baseline of 133, and the December 26 to 27 rounds cut 136 to 124 and then **120** after an approved dedup. Tracked work items followed the same rhythm, closing nine the first week and three more on December 26. Standing rules locked in the gain: every new checkbox carries an expiry date, only real obligations get a checkbox, and each thread lives in one file.

{{< agent-scene name="tag-and-checkbox-sweep" >}}

| Cleanup piece | Before | After | Guardrail that stuck |
|---|---|---|---|
| In-scope live tags | 368 (385 audit total) | 77 live (78-tag vocab: 52 + 26) | Weekly Sunday report |
| Cross-assistant inbox | 2 notes unread 14 days | 4 of 4 routes proven Nov 30 | 4-second startup budget |
| Assistant rulebook | 32.8 KB | 27.8 KB active rules | Stories archived |
| Open checkboxes | 162 pending | 120 pending (Dec 27) | Expiry date on each box |

## Gaps that still need a person

Flat files leave real edges open. Parallel edits from several assistants can still trigger merge conflicts; separate branches and claim markers only shrink that risk, and no independent benchmark settles flat files against dedicated memory services. In my own notebook, three ambiguous duplicate pairs still wait on a human call, and weekly sweeps only enter the history when someone remembers to log them.

{{< once title="Weekly shelf check for shared AI notes" >}}
- **Open the index first.** Keep one short catalog page pointing to active topics before adding search software.
- **Count single-use tags.** Fold one-off labels into a shared list and report strays weekly.
- **Check mail at startup.** Any folder invisible during the first four seconds turns into an attic.
- **Expire every checkbox.** Give each reminder a close-after date when you write it.
- **Archive stories, keep rules.** Move old anecdotes out while keeping the source history reachable.
{{< /once >}}

A good card catalog is boring by design, and that is why it holds up. Before paying for vector search on a hundred notes, label the drawers, check the inbox at startup, and sweep last season's reminders once a week.
