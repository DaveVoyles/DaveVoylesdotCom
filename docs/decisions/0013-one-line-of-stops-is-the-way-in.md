---
title: "One line of eight stops is the way into the site"
status: accepted
date: 2026-12-24
---

# 0013 — One line of eight stops is the way into the site

## Status

Accepted (Dave, grilling session of 2026-12-24). Takes effect as [plan 0009](../design/0009-agent-field-guide.md) lands: the card that retires the graph and the vault marks ADRs 0005, 0007, 0008 and 0009 as superseded by this one, and amends 0004 and 0010.

## Context and Problem Statement

The site grew five ways to browse: a home dashboard, 157 tags, six topic buckets, a graph of posts joined by shared tags, and a vault of wikilinked notes that holds four stubs. A reading map shipped on 2026-12-22 as a sixth, in the form of a text page with seven themed areas. None of them tells a newcomer where to start or where the subject ends, and a reader who is not an engineer has no reason to trust any one of them over the others.

Dave wants the blog to be a field guide to getting more out of AI agents, with a visible start and a visible end.

## Decision Drivers

- A newcomer must see where to start within ten seconds of landing.
- The path needs an end, so a reader can tell how far they have come.
- Every post should say where it sits without the reader visiting another page.
- Old posts stay reachable at their addresses; nothing is deleted.

## Considered Options

1. **One line, start to end**, with eight stops, each opening with a guide and listing its stories.
2. **Themed areas made visual**: keep the seven areas already live and redraw them as an interactive picture. Least rework, and still no start or end.
3. **Routes by reader**: three shorter lines for a newcomer, a team lead and a builder. Friendly, and three maps to keep current.

## Decision Outcome

Option 1. The eight stops are Meet, Brief, Remember, Equip, Delegate, Check, Control and Let it run. Every agent post records one stop and one kind, guide or story, in its front matter (the kind field is `post_kind`). The menu becomes The Guide, Stories, About, Earlier work and Search.

The graph and the vault leave the site with their addresses redirected to the map. The nine-part series folds into the stops. Agent posts show tags from a short fixed list, and new posts add tags only from it. No tag is removed from any post and every tag page stays, because a static site on this host can redirect a page but not a feed, and 155 tag pages exist. Posts from 2011 to 2024 keep their tags and topics inside a section called Earlier work.

## Consequences

- The site's client-side graph library and the wikilink render hook are removed, which also removes their upkeep. The vault's feed and the graph's data file stop existing; nothing else links to them.
- The `topics` field stays on old posts and stops driving navigation for agent posts, where the stop replaces it.
- A post that fits no stop is a signal that the line is wrong or the post belongs elsewhere; the content gate makes that visible at build time.
- The map cannot go live while a stop has no guide, so the line itself sets the writing list.
