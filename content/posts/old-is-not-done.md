+++
date = "2026-11-18T08:00:00-05:00"
draft = false
title = 'Old is not the same as done: how old dashboards and alerts fool you into thinking work is finished'
author = 'Dave Voyles'
description = 'My dashboard was crying wolf about two old alarms and one idle change, so we told it to hide anything old. That also hid a live change that was blocked and still needed me. How old something is tells you nothing about whether it is finished.'
categories = ['Programming', 'AI']
tags = ['Build-log', 'dashboards', 'alerts', 'ops', 'AI agents']
topics = ['Tech', 'AI and Agents']
[cover]
image = '/images/posts/old-is-not-done-cover.png'
social = '/images/posts/old-is-not-done-cover-social.png'
alt = 'A to-do list where an old card has been muted to gray while a red flag on it is still raised.'
caption = 'Muted because it was old. Still needs action.'
+++

One morning the strip at the top of my agent dashboard told me I had three things waiting, and as far as I could tell I had none. The strip is there so I can glance at it over coffee and know whether my AI coding assistants need anything from me, and a strip that cries wolf three times before breakfast is a strip I'll stop reading.

Think of the pile of mail on a kitchen counter. Some of it is junk that's been sitting there for weeks, and it's tempting to announce a rule: anything older than three days goes in the bin. The counter looks great afterwards. It also looks great because the electricity bill, the one that's been there longest and matters most, is gone too. My dashboard rule did that to me, and my agents and I added it ourselves.

The three items were two alarms and one pull request. An **alarm**, in my setup, is a ticket that opens by itself when the full nightly test run fails (we call that run red, and passing is green). A **pull request** is a proposed change waiting for someone to review it and fold it into the project. The two alarms were noise. The pull request, it turned out, really was stuck.

My agents fixed the mistake within a couple of hours, but I think it's one of the most common ones in any alert system, so here's the rule I'd write on the counter: **how old something is tells you when you last looked at it, not whether it's finished. Hide a row because you couldn't check it, never because it's old.**

![Two old rows enter a filter. Old and re-checked just now: still counts. Old and not re-checked: muted with a note to re-check before acting.](/images/posts/old-is-not-done-d1.gif)

*Where the fix ended up: old and verified still counts, old and unverified goes quiet with a note.*

## Two alarms that should have closed themselves

Both alarms had the same story. A nightly run failed, an alarm opened, and the next night the run passed. One of those projects had passed every night for more than a week. Nothing ever closed the alarm, because the system had a job for opening alarms when a run went red and no matching job for closing them when it went green. The alarms sat there, true about one night long ago, and the strip counted them as today's problem.

The pull request looked like the same thing in a different costume. Nobody had touched it in days, and every minute the page looked at it, saw how old it was, and called it stuck again. I read all three as old news dressed up as current news. For the two alarms, I was right.

So the first cleanup had two parts, and both sounded reasonable. When a later nightly run of the same test on the same copy of the project passes, close the alarm and leave a note linking the passing run. And on the strip, hide any row older than 72 hours that hasn't been re-checked, sort it below the live ones, and stop counting it. That second rule shipped with a note saying, more or less, that a blocked pull request nobody has touched in 72 hours will also look stale, that this is intended, and that you should re-check before acting.

The bug was sitting in that note, written down as a feature.

## The bill in the bin

My reviewer agent's review arrived after the automation had already merged the change, and it found the hole. The dashboard rebuilds its list of open pull requests every minute, so every open pull request on it had been re-checked within the last minute. But the hiding rule looked at when a pull request was last *updated*, not when it was last *checked*. A live pull request that the reviewer had blocked, and that still needed action, aged past 72 hours, went gray, and dropped out of the count.

That's close to the worst case for a strip whose whole job is to say "this needs you." A blocked change that has sat for days needs action *because* it has sat, and the rule hid it for exactly that reason.

![Before: a blocked pull request last updated 80 hours ago goes gray and is not counted. After: the same row stays red and counts, because it was re-checked within the last minute.](/images/posts/old-is-not-done-d2.gif)

*Same row, same age. Whether it counts should depend only on whether the data is fresh.*

The next change was small. Rows for live pull requests now count as verified, because the page just read them, and verified rows count however old they are. The test uses the reviewer's own example: an open pull request blocked for review, last updated 80 hours ago, on a page built just now. Before the change it came back hidden as "older than 72h." After, it counts. The same test checks that a row still goes quiet when its copy is left over from a failed refresh, or when the whole page has stopped updating.

| Situation | Old rule | Rule now |
| :--- | :--- | :--- |
| Old, and the page just re-read it | Hidden | Counts |
| Old, and the page couldn't refresh it | Hidden | Hidden, with a note to re-check |

## The stuck rule got the same fix

The next change left one thing alone on purpose. Stuck rows older than 72 hours still went quiet, because that was my original complaint, the pull request that showed up as stuck on every refresh. A second change a few minutes later reversed that too. A live pull request that has sat past its limit for a stage stays on the strip however old it is, and it goes quiet only when the page couldn't refresh it. The test that used to demand the opposite was replaced with one saying age alone never hides anything.

I find that part a little funny, the way your own bugs get funny once they're fixed. The pull request I'd complained about was the strip working. It *was* stuck. What I really wanted was for it to stop being stuck, which is a job for me and not for a filter.

## The auto-close was too eager

The reviewer also caught a problem in the job that closes alarms. The first version closed every open alarm created before a green run, and in the test cases a passing run from one nightly check closed an alarm that belonged to a different one. Now an alarm closes only when its red run names the same workflow and the same branch as the green one. If the alarm doesn't name a run, or the run can't be read, it stays open for the next check, and if the green run itself can't be read, nothing closes. When in doubt, it stays loud.

## Questions for your own needs-attention list

Whether yours is an agent dashboard or an on-call page, these are the questions I'd ask whoever owns it:

![Two clocks. The first is how old the item is, and its red flag is still raised. The second is how old your information about it is: a page read a minute ago.](/images/posts/old-is-not-done-two-clocks.svg)

*Age of the item is not the same thing as age of the page that reported it.*

- Do you separate how old an item is from how old your information about it is? The first is often the reason it matters. The second is the only good reason to doubt it.
- When a row goes quiet, is it because the data couldn't be refreshed, and does the row say so?
- Does a failure only close when a newer success answers that same failure, same check and same branch?
- Does any rule come with a "this is intended" note? If the note describes the list hiding the exact kind of item it exists for, the note is the bug report.

## Quieter, for the right reason

The strip is calmer now, and for a better reason. Old alarms close themselves when a later run proves them over. Live work stays on the list for as long as it's live, and the only things that go gray are things the page honestly couldn't check. I'd rather have a dashboard I can trust than one that's tidy, and those turned out to be different requests.

Go read the hide rules on your own list tonight, especially any with a note saying the hiding is intended, and tell me what you find. The filter version of this mistake, a privacy rule that quietly threw away almost everything it touched, is in [A private repo is not private work](/posts/private-repo-not-private-work/).
