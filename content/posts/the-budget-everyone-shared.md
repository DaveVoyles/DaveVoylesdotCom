+++
title = "All my AI assistants were spending from the same wallet"
date = "2026-12-23T00:05:00-05:00"
draft = false
author = "Dave Voyles"
description = "On the Tuesday before Thanksgiving, none of my coding assistants could merge anything, and the tests were fine. They all spend from one hourly allowance on my GitHub account, and a big job had used it up. Here is what I moved off that allowance, and the rule that keeps it off."
categories = ["Programming", "AI"]
tags = ["AI agents", "GitHub", "rate limits", "automation", "Pattern"]
topics = ["Tech", "AI and Agents"]
[cover]
image = "/images/posts/the-budget-everyone-shared-cover.png"
social = "/images/posts/the-budget-everyone-shared-cover-social.png"
alt = "Rows of small assistant tiles, each with a thin line running into one shared gauge that is almost empty, with a greyed-out merge button beside it, standing for every assistant spending from the same budget."
caption = "Every agent was spending from it."
+++

On Tuesday, November 24, none of my coding assistants could merge a change. The tests were fine, and no reviewer had said no. My GitHub account had used up its hourly allowance, and every assistant was spending from it, because they all talk to GitHub with keys that count against my account. Some of them even reported the empty allowance in a way that looked like broken code.

![Five jobs drawing on one shared card: board scans, the status record, the review checker, the merge tool, and the daily summary. The hourly allowance is used up.](/images/posts/the-budget-everyone-shared-shared-card.svg)

*Five jobs, one card. The card ran out.*

Picture a company card the whole team shares. Everyone swipes it for small things all month and nobody checks the balance. Then one person books a huge group dinner, the card declines, and nobody can buy anything, including the person who only needed a coffee. That card was my GitHub account.

**If several automations act as one account, they share one wallet, and any one of them can empty it for the rest.** If you run more than a couple against one GitHub account, you probably share one too, noticed or not.

## Two wallets, not one

GitHub offers two ways for a program to ask for things. The older way (REST) is like ordering one dish at a time, and each order counts as one request. The newer way (GraphQL) is like ordering a whole tasting menu in one go: every open change, plus its checks, plus its comments. That's convenient, but GitHub bills it in points, and a big nested order costs far more than a small one.

Here's what I'd skimmed past. GitHub's docs say a user gets 5,000 of those points per hour, and that this covers my personal keys and any app acting on my behalf. The older way has its own separate allowance, counted in plain requests. So there are two wallets, and a lot of my tools were crowding into the points one without anyone choosing that. My reviewers and bots looped on everyday GitHub commands that quietly spent from that wallet.

{{< motion-figure gif="/images/posts/the-budget-everyone-shared-fig1-the-hour-the-pool-emptied.webp" still="/images/posts/the-budget-everyone-shared-fig1-the-hour-the-pool-emptied-final.png" width="1200" height="675" alt="A timeline of one hour. A meter for the points wallet starts at 5,000 points per hour and drains as board scans fire, while two small background jobs tick steadily the whole time. At zero, the merge lane turns amber and reads waiting." >}}

*The big scans did the heavy draining, two small background jobs ticked the whole hour, and merging was left waiting. The meter in the picture is the points wallet.*

## Who was swiping the card

The big spender was the project board where my assistants and I track our work. Some jobs read the whole board at once, and on November 24 those full reads drained the hour.

Underneath, two background jobs ran around the clock. One kept a record of where each change stood, every minute, and kept asking about changes that had already merged. The other kept checking for open changes needing review. Neither was costly alone, but together they were the steadiest drain.

Then came the confusing part. The tool that merges a change watched its checks through the points wallet. When the wallet ran dry, it couldn't read the checks, and it reported that as failing checks. An assistant saw "tests are red," which means "go hunt for a bug," in code that was fine. The daily board summary had a cousin of this mistake: when it couldn't read the board, it reported an empty one, which looks just like a calm, healthy one.

## The fix I wanted, and why I couldn't have it

My first plan was to stop reading the board as me. A GitHub app gets its own allowance of at least 5,000 units an hour, so board reads run as an app wouldn't compete with everything else.

That didn't survive my setup. My board belongs to my personal account, not an organization, and the app route couldn't read it. GitHub's docs point the same way: apps get a board permission only for organizations. Some people online say it can be made to work, but I didn't need to settle that day. I needed merges back.

## The changes that worked

![Two wallets side by side. The points wallet has 5,000 points an hour and the other wallet has a separate limit. The review checker, the merge tool, and the merge have moved to the other wallet. Board scans stay on the points wallet behind a floor, and an automatic check guards that side.](/images/posts/the-budget-everyone-shared-fig3-two-budgets.png)

*What moved to the other wallet, and what stayed behind a floor. The "lander" is the small tool that merges a change once its checks pass.*

| What I changed | In plain words |
| :--- | :--- |
| A floor in front of big reads | Check the balance first, and stop if it's low |
| A written rule | Every assistant reads it, so the fix doesn't drift back |
| Lighter background jobs | Stop asking about merged changes, and ask less often |
| An automatic check | Refuses any new script that would spend from the shared wallet |

The floor means big board reads check what's left before they start. The daily summary now reads a saved snapshot, and if it can't, it fails loudly instead of reporting a healthy empty board. Engineers call that **failing closed**: when a tool can't tell, it says so and stops, instead of guessing the happy answer.

The written rule went in as three small updates one morning: read the board one page at a time, bots don't read it at all, and reviewers and bots use the older wallet. Fixing one job helps once. Writing the rule down keeps the next script from drifting back, and the automatic check catches the script that never read it.

The diet is simple too. The status record now runs every five minutes instead of every minute, and it no longer asks about the checks and comments on changes that have already merged. The review checker remembers what the list looked like for each project, and if nothing changed, GitHub says "nothing changed." GitHub's docs say that answer doesn't count against the hourly limit, so checking an unchanged list costs nothing.

## Merging, before and after

![Before and after for the merge tool. Before: it checks status through the points wallet, the budget hits zero, and the result reads checks failed. After: it reads checks through the other wallet with a 20 minute deadline, a rate limit goes to a separate result that means wait, and the merge is one call tied to the exact latest version the checks ran on.](/images/posts/the-budget-everyone-shared-fig2-the-lander-before-and-after-final.png)

*The same merge tool, before and after.*

Before, the tool kept asking through the points wallet, "what are the checks on this change?", until they finished. On November 24 the wallet hit zero partway through. GitHub's docs say that when you're out of points, the reply still arrives looking normal, with an error tucked inside. A tool that isn't looking for that sees "no passing checks," so it reported failing checks, and the assistant went looking for a bug that wasn't there.

After, three things differ. The tool reads checks through the separate wallet and gives up after 20 minutes instead of waiting forever. If GitHub says it's rate limited, the tool reports a result of its own, so the assistant sees "GitHub didn't answer," which means wait, not fix your code. And the merge is one call, tied to the exact latest version the checks ran on, so if someone added something meanwhile, it refuses instead of shipping work nobody checked.

## Questions to ask your own team

- Who shares the wallet? Every personal key and every app acting as you counts against the same one, 5,000 units an hour on a normal account.
- Can anyone see the balance before spending it? Looking is free.
- Does "couldn't read" look different from "empty"? A summary that can't load data should fail, not report a quiet day.
- Does a rate limit have its own result? One that looks like failing tests sends someone to fix tests that aren't broken.
- Is the rule written down, with a check behind it?

## What changes for me

I used to think of a rate limit as a ceiling you hit when you do too much. With assistants sharing one account, it's closer to the shared card that any one job can empty for everybody else. So the question I ask about a new script is "which wallet does this spend, and who else is swiping it?" The merge, the call that matters most, now spends the least, and when the allowance does run out, my assistants can tell "wait an hour" from "your code is broken." That alone would have saved me a lot of that Tuesday.
