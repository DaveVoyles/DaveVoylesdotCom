+++
date = "2026-12-29T16:00:00-05:00"
draft = false
title = "I cleaned up my notes and the count fell nearly in half"
author = "Dave Voyles"
description = "Every assistant I run reads the same shared notebook before it acts. A clean-up pass cut 2,349 note findings to 1,255 that night, an independent re-check scored it 3 of 11, and the next morning's red light went unanswered."
categories = ["Programming", "AI"]
tags = ["AI agents", "ops", "Build-log", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "remember"
post_kind = "story"
cover_object = "binder"
stop_track = "vault-hygiene"
stop_order = 1
story_type = "field-note"
[cover]
image = "/images/posts/i-cleaned-up-my-notes-and-the-count-fell-nearly-in-half-drawn.svg"
social = "/images/posts/i-cleaned-up-my-notes-and-the-count-fell-nearly-in-half-drawn-social.png"
alt = "Binder on a pale indigo background."
+++

I thought the clean-up was done, and then an independent re-check scored it 3 of 11. On the evening of December 21, 2026, I had just watched my automated note checker drop from 2,349 findings to 1,255 in one night, clearing my pre-set target of 1,700 or fewer with room to spare. It felt like a clean sweep. Then a separate review graded the notebook against all 11 goals in the plan, and only 3 passed.

That score stung because every AI assistant I run reads the same shared notebook before it acts, a setup I call my **vault** and wrote about in [the second brain I own](/posts/the-second-brain-i-own/). Think of it like a shared office binder on the front desk. If page four says refunds over fifty dollars go to Sarah, and a yellowed sheet three tabs back says Marcus, nobody notices until two new hires do opposite things the same afternoon. AI assistants do the exact same thing, only faster, because they follow whichever page they open first without stopping to ask which sheet is current.

**Shared notes only stay reliable when one layout governs the binder, an alarm fires after a broken edit lands, and someone actually answers the alarm.**

## What 2,349 findings actually looked like

Before the clean-up, I ran an automated quality check across the notebook, the kind of pass programmers call a **lint** check. The checker listed 2,349 findings, mostly housekeeping: 1,027 header problems, 714 summary problems, 454 pages nothing linked to, 121 duplicate titles, and 33 broken links. Separately, a review had found nine places where two notes disagreed. The nine disagreements were the landmines that actively sent assistants in opposite directions, while the 2,349 housekeeping issues made the binder noisy, repetitive, and easy to misread.

Instead of hand-editing hundreds of pages one by one, I gave the binder three shared rules it had been missing. First, one **schema**, a standard header layout so every note answers the same basic questions at the top. Second, one folder map, so an assistant looking for an active project or weekly update knows which tab to open. Third, one **retention table**, a simple rule for what stays active, what moves to the archive, and when.

With those rules in place, the December 21 pass closed all nine contradictions, archived finished projects out of the active folders, and backfilled weekly ship notes for weeks 35 to 51. We also wired an automated alarm onto the shared copy of the notebook: whenever a new or changed page breaks the rules, the shared copy's health light turns red after the edit lands. By the end of that night, the checker's count had dropped from 2,349 to 1,255, cutting 1,094 findings (46.6%, nearly half) and beating the pre-set target of 1,700 or fewer.

{{< agent-scene name="findings-drop" >}}

| Area | Before clean-up | End of December 21 |
| :--- | :--- | :--- |
| Automated findings | 2,349 (mostly housekeeping) | 1,255 that night (46.6% removed; target was 1,700 or fewer) |
| Binder rules | Mixed folder layouts | One schema, folder map, and retention table |
| Contradictions | Nine disagreements | All nine closed |
| Finished projects | Beside active work | Archived out of active folders |
| Weekly ship notes | Gaps across the fall | Backfilled for weeks 35 to 51 |
| Broken edits | Unnoticed for weeks | Health light turns red after an edit lands |

## What the clean-up left behind

Cutting the count nearly in half in one evening looked great on paper, until you looked at the 1,255 findings still sitting in the binder that night and the 3-of-11 re-check score. Moving tabs around feels like crossing the finish line, so it is easy to assume a goal is done just because you touched its folder. Having someone outside the clean-up grade all 11 goals stripped away that illusion fast.

That first score forced a second round of fixes. Once those landed, the independent re-check came back with 7 goals fully met, 3 partly met, and 1 not met as written. For that last goal, I looked at why it kept failing and agreed to new wording that matched what the notebook actually needed. The count did not freeze at 1,255 either: more fixes landed on December 22, including all 314 remaining header gaps.

December 22 also delivered the sharpest lesson of the week. At 8:14 AM ET, the shared copy's health light turned red after a broken edit landed, and it stayed red until that afternoon. Nobody acted on it, so we counted it as a miss. An alarm is not a lock on the front cover: it warns you after a bad page slips into the binder, and if nobody walks over to fix it, the binder drifts anyway.

{{< agent-scene name="alarm-unanswered" >}}

| Milestone | Result | What it showed |
| :--- | :--- | :--- |
| Re-check, pass 1 | 3 of 11 goals met | Touching a folder is not meeting the bar |
| Re-check, pass 2 | 7 met, 3 partly met, 1 reworded | Independent grading catches gaps |
| Dec 22 fixes | All 314 header gaps cleared | 1,255 was only that first night |
| Dec 22 alarm | Red 8:14 AM ET to afternoon | Nobody acted (a miss); alarms need owners |

## Why the unfinished work matters

It is tempting to stop the story at midnight on December 21 with 1,094 findings gone. I think the unfinished work is the part that actually helps other teams. A shared office binder almost never becomes spotless in one weekend. Old sheets linger, edge cases show up the next morning, and a goal written on paper sometimes needs new wording once it meets real work.

What changes day to day is whether drift stays invisible. Before December 21, anyone or any assistant could slip a rough page into the binder and nobody would notice until another assistant followed the wrong rule weeks later. Once the shared copy's health light turns red after a broken edit, you at least know when a new problem arrives, and the December 22 miss made it obvious that assigning someone to answer the light matters just as much as wiring the light itself.

## How to tell if your shared notes are drifting

Any team running a company wiki, playbook, or shared folder of operating docs hits this same wall whenever old pages stay clipped in beside new ones.

1. Where do our shared rules live, and how do we catch two pages that disagree?
2. When a project wraps up, who archives its notes so new hires stop treating old decisions as current?
3. Does every shared note follow one basic layout, or does each author invent their own?
4. When a new or edited page breaks those basics, what alarm goes off, and who owns answering it the same day?
5. After a clean-up, does someone who didn't do the work grade the result against the original goals?

A shared office binder stays trustworthy only when every page follows the same house rules, a visible light warns you after a broken edit slips in, and someone answers that warning. Cutting the mess nearly in half in one night is a good start, as long as an independent check keeps the score and nobody walks past a red light.
