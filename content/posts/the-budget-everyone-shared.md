+++
date = '2026-12-23T00:05:00-05:00'
draft = false
title = 'All my AI assistants were spending from the same wallet'
author = 'Dave Voyles'
description = 'On Tuesday, November 24, none of my coding assistants could merge a change and the tests were green. Most of the fleet acted as one GitHub user, so every personal token spent the same 5,000 GraphQL points per hour. Here is which jobs spent them, the REST limit that sits beside them, and the floor, written rule and automatic check that keep a board scan from stalling a merge.'
categories = ['Programming', 'AI']
tags = ['AI agents', 'GitHub', 'rate limits', 'automation', 'Pattern']
topics = ['Tech', 'AI and Agents']
stop = "control"
post_kind = "story"
cover_object = "credit-card"
[cover]
image = '/images/posts/the-budget-everyone-shared-drawn.svg'
social = '/images/posts/the-budget-everyone-shared-drawn-social.png'
alt = 'Credit card on a pale coral background.'
caption = 'Every agent was spending from it.'
+++

On Tuesday, November 24, none of my coding assistants could merge a
change. The tests were green and no reviewer had asked for anything. My
GitHub account had used up its hourly GraphQL points, and every
assistant spent that one allowance, because they all talked to GitHub
with keys that counted against my user. Some of them reported the refusal
in a form that looked like failing code, so an assistant went hunting
for a bug in a change that was fine.

The stack is a set of agents and background jobs on my own hardware,
which on that Tuesday all acted as the GitHub user `DaveVoyles`. The
points for the hour were gone early in the day: projects-board scans and
two pollers had spent them, and the tool that merges a change was left
with nothing to read its checks with. The board scans still read the
board with a personal token, so they still draw on that pool; the merge
tool now mints a bot token, which GitHub meters on its own allowance.
This post names the two GitHub limits,
which jobs were spending it, and what I changed so a board
scan cannot stall a merge again.

## Two limits, not one

GitHub meters API calls in two separate primary limits. Both are per
hour, and they reset on their own clocks.

The REST API allows 5,000 requests per hour for an authenticated user.
Each request costs one, however large the reply. The GraphQL API has a
separate bucket of 5,000 points per hour per user, and there a call can
cost far more than one. Points are the size of the query: add up the
requests needed to resolve every connection it touches, divide by 100,
round to a whole number, minimum 1. GitHub's own example query over
repositories, issues and labels lands at 5,101 internal requests, which
is 51 points. A board snapshot that nests items, field values, labels
and linked pull requests inside each other is that shape of query. A
flat REST read of the same data is many requests, each counted against
the REST limit instead of the points pool.

Two parts of that cost me the Tuesday. For a user, the GraphQL
limit counts requests made with a personal access token and requests a
GitHub App or OAuth app makes on the user's behalf in the same 5,000.
And the GraphQL bucket is not the REST bucket: a job that moves from
GraphQL to REST stops spending points, and a job that stays on GraphQL
can empty the hour for everything else on the account.

{{< motion-figure gif="/images/posts/the-budget-everyone-shared-fig1-the-hour-the-pool-emptied.webp" still="/images/posts/the-budget-everyone-shared-fig1-the-hour-the-pool-emptied-final.png" width="1200" height="675" alt="A timeline of one hour. A meter labeled GraphQL budget starts at 5,000 points per hour and drains as board scan blocks fire, while two small poller drips tick steadily the whole time. At zero, the merge lane turns amber and reads waiting." >}}

*On November 24 the big board scans did the heavy draining, two small
background jobs ticked the whole hour, and merging was left waiting.
The meter in the picture is the GraphQL points pool.*

## Who was spending the points

The big spender was my projects board, a GitHub Projects v2 board on my
personal account where the assistants and I track work. Some jobs read
the whole board at once, and on November 24 those full scans drained the
hour.

Underneath, two background jobs ran around the clock. The status record
for each change ran every minute, asking GraphQL about changes that had
already merged, including their check rollups and comments. The review
checker polled GraphQL for open changes that needed a review. Neither
was expensive alone, and together they were the steadiest drain.

Then came the confusing part. The lander, the small tool that merges a
change once its checks pass, polled the checks over GraphQL. When the
points ran out, the reply still came back looking normal to a caller
that was not reading for the error inside it, so the lander reported
failing checks. An assistant read that as "tests are red", which means
"go find a bug", in a diff that was fine. The daily board summary had a
cousin of the same mistake: when it could not read the board it
reported an empty one, which reads exactly like a quiet, healthy day.

## The fix I wanted, and why it could not work

My first plan was to stop reading the board as the user. A GitHub App
installation token gets its own allowance, at least 5,000 points an
hour, so board reads running as an installation would not compete with
the rest of the fleet.

That did not survive my setup. My board belongs to a personal account,
not an organization, and an App installation cannot read it. GitHub's
docs point the same way: an installation gets the projects permission
only for organizations. Some people online say it can be made to work,
and I did not need to settle that day. I needed merges back.

## The changes that worked

![Connection diagram showing five jobs routed across two GitHub rate-limit buckets. Projects board scans hit the 5,000 points per hour GraphQL API only when remaining points are above an 800-point floor, while an automatic check blocks new GraphQL scripts. The review checker and lander use the separate 5,000 requests per hour REST API, and the lander merges with one REST PUT pinned to the head SHA.](/images/posts/the-budget-everyone-shared-quota.png)

*The review checker and the lander moved to REST; the board scan that stayed on GraphQL has to clear a floor before it runs.*

| What I changed | What it does now |
| :--- | :--- |
| A floor in front of big reads | Live board scans read the remaining GraphQL points first and skip the scan below 800 |
| A written rule | Board reads go one page at a time, bots do not read the board, reviewers and bots use REST |
| Lighter background jobs | The status record runs every five minutes instead of every minute and skips merged changes; the review checker lists over REST and caches per repo |
| An automatic check | Refuses a new script that would spend GraphQL points |

The floor means a live board scan asks what is left before it starts. A
script probes the live GraphQL limit and, below 800 points remaining,
logs what was there and exits without scanning. It does not read the
cheap `rate_limit` endpoint, because that endpoint can report a
different counter from the one refusing calls; it sends three small
GraphQL probes instead, about one point each.
The daily summary now reads a saved snapshot, and if it cannot read
that, it fails loudly instead of reporting a healthy empty board.
Engineers call that **failing closed**: when a tool cannot tell, it says
so and stops instead of guessing the answer it prefers.

The written rule went into the shared profile's AGENTS.md as three small
lines one morning: read the board one page at a time, bots do not read it
at all, reviewers and bots use REST. Three pull requests, not one: the
first two landed on November 24, the third on December 26. Fixing one
job helps once. Writing
the rule down keeps the next script from drifting back, and the
automatic check catches the script that never read the rule.

The pollers got cheaper too. The status record runs every five minutes
instead of every minute and no longer asks about the check rollups and
comments on changes that have already merged. The review checker lists
open changes over REST and keeps the `ETag` each repo returned; if
nothing changed, GitHub answers `304 Not Modified`. GitHub's docs say a
conditional request that returns 304 and carries an `Authorization`
header does not count against the primary limit, so checking an
unchanged list costs nothing.

## Merging, before and after

![Before and after for the lander. Before: it checks status over GraphQL, the points run out, and the result reads checks failed. After: it reads checks over REST with a 20 minute deadline, a rate limit goes to its own exit code, and the merge is one REST call pinned to the head commit.](/images/posts/the-budget-everyone-shared-fig2-the-lander-before-and-after-final.png)

*The same lander, before and after.*

Before, the lander polled GraphQL for the checks on a change until they
finished. On November 24 the points hit zero partway through. GitHub's
GraphQL docs say that when the primary limit is exceeded the response
status is still 200 and the error is in the body, with
`x-ratelimit-remaining` at 0. A caller that is not reading for that
error sees "no passing checks", so the lander reported failing checks
and an assistant looked for a bug that was not there.

After, three things differ. The lander polls check runs over REST,
which spends requests from the other bucket, and gives up after 20
minutes instead of waiting forever. A rate limit or API error exits
with its own code, so the assistant sees "GitHub did not answer", which
means wait, not fix the code. And the merge is one REST call pinned to
the head commit, so if someone pushed something in the meantime, it
refuses instead of shipping a version nobody checked.

## Questions to ask your own team

- Who shares the allowance? Every personal token and every app acting
  for a user counts against the same 5,000 GraphQL points an hour.
- Can anyone see what is left before spending it? A live read costs a
  little, so a check has to be cheap enough to run before every scan.
- Does "could not read" look different from "empty"? A summary that
  cannot load data should fail, not report a quiet day.
- Does a rate limit have its own result? One that looks like failing
  tests sends someone to fix tests that are not broken.
- Is the rule written down, with a check behind it?

## What changes for me

I used to treat a rate limit as a ceiling you hit when you do too much.
With a fleet on one account, it is a pool that any one job can empty
for everybody else. So the question I ask about a new script is "which
limit does this spend, and who else is in that pool?" The merge, the
call that matters most, now spends the cheapest unit in the system, a
single REST request, on an allowance of its own, and when a limit does
run out the assistants can
tell "wait for the reset" from "your code is broken". That alone would
have saved me most of that Tuesday.
