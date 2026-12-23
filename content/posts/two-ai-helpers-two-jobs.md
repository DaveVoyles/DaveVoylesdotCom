+++
date = "2026-09-26T20:17:41-04:00"
draft = false
title = 'Two brains, two jobs: why I split my AI helpers into an engineer and an assistant'
author = 'Dave Voyles'
description = 'One helper that does the code and the calendar blurs both jobs. I split them, give each its own door, and prove both still answer with a one-time code.'
aliases = ['/posts/two-brains-bender-maya/']
categories = ['Programming', 'AI']
tags = ['Pattern', 'Build-log', 'agents', 'role-split', 'Hermes', 'OpenClaw', 'CI', 'smoke-tests']
topics = ['Tech', 'AI and Agents']
[cover]
image = '/images/posts/two-brains-bender-maya-cover.png'
alt = 'Two separate computer desks, a coding laptop and a personal-assistant planner, each with its own door and a shared one-time check stamp'
caption = 'Two jobs, two doors. One brain that does everything is a coordination problem dressed as convenience.'
+++

I used to want one helper that could do everything.

Write the proposed change (engineers call that a pull request, then just "the change"), tidy the calendar, answer Slack, review the line-by-line code difference, remind me about lacrosse pickup. One chat, one brain, one place to yell. It felt efficient until the failures started rhyming. Coding work leaned on personal-assistant shortcuts. A calendar reminder interrupted a code review. A front door that looked helpful became a noisy hallway where every request sounded the same. "The helper is up," meaning the process is running and the light is on, stopped meaning either job was actually done.

**Two helpers, one job each.** One does the engineering. One does the personal assistant work. Different computers when what breaks if this breaks is different. Each job gets its own door, not one shared hallway. And each door has to prove it answered today.

| One helper that does everything | Two helpers, one job each |
| --- | --- |
| The calendar, reminders, and the code change share one chat | The calendar and reminders stay on one helper. The code change stays on the other |
| A reminder can interrupt the review | The reminder cannot reach the review |
| "It is running" counts as done | A fresh code word, said back, counts as done |
| One door for every request | Each job has its own door |

The code word is a nonce, said "nonse." Think of the restaurant buzzer that only buzzes for your table, or whispering a fresh word through a closed door and needing the person inside to repeat it. Yesterday's word does not count. A process that is merely running can still ignore you. A correct echo proves this door answered today.

## The two jobs have names

**Bender** is the engineering helper. The platform under it is Hermes, which I extend and operate. I did not build Hermes. Bender runs on the smaller home computer, the Mini-class host. I named it after the Futurama robot people already recognize. The name and the job are mine.

**Maya** is the personal assistant. The platform under it is OpenClaw, also not mine to claim as an author. Maya runs on the larger home computer, the Pro-class host. Calendar, reminders, life logistics. No authority to merge a change.

![Bender, the engineering helper's name, after the Futurama robot](/images/posts/two-brains-bender-maya-bender.png "sm")

*Bender, my engineering helper's name, after the Futurama robot. Character art used under Dave's draft override; not a licensed still.*

If you get this wrong, you buy one helper that is busy and still incoherent. People hear "we have helpers." What they inherit is one process that cannot stop on the right job, because nobody agreed which job it was.

![One helper at a laptop, versus a coding desk and a calendar desk, each with its own door and a one-time code said back](/images/posts/two-brains-bender-maya-two-doors.png)

*Left is the hallway. Right is two doors.*

## What I actually changed

I extend and operate a small fleet on a homelab, roughly the same 20-plus container world I write about elsewhere, plus coding helpers and an assistant. The temptation was one stack, one identity, one place to configure tools. Docs drifted. Names drifted. "Hermes" meant engineering on one machine and something softer on another. Review jobs borrowed runner labels that belonged to nobody. A convenience hallway started answering for both jobs badly.

The settling move was boring on purpose. Bender is the engineering coordinator on the smaller computer. Maya is the assistant on the larger one. I parked the noisy shared hallways. Each brain got a direct door. A short live check, a smoke, pings both with a fresh code word and requires the echo.

On the engineering side, unattended review of a proposed change runs on its own runner, a machine labeled for that job and no other. A label that matches nothing does not fail fast. It sits in a queue and looks merely slow. The automatic checks fail out loud when the review credential is missing, so "no secret" and "review passed" never look the same. A named exception is allowed only when it is named. Silence is a choice. The reviewer never merges. I keep the authority to merge. A separate, narrower run lands work that was already approved.

No private hostnames, private network addresses, or credential values on a public post. The pattern is the point: split the roles, separate the doors, prove each one answered, and fail loudly on review without giving it the merge.

![Two jobs, coding and the rest of the day, each with its own door and its own one-time check](/images/posts/two-brains-bender-maya-decision.png)

*Coding and the rest of the day do not share a door.*

## Where this goes wrong

Three misses cover the rest.

1. A longer prompt on one helper is the same blur. Two names and two doors are the fix.
2. "The process is running" is not "the right brain answered." A fresh code word from the door you meant is the fix. Silence, or the wrong echo, fails the check.
3. A missing review secret that looks like a pass, or a reviewer that also ships the change, both lie. Fail out loud when the credential is missing. Approval is a signal. A narrower run lands the change. If a calendar request hits the engineering door, that is a visible fail, not a clever recovery.

**Bottom line:** Bender engineers, Maya assists, each through its own door, each proven with a code word from today, and the reviewer can fail loudly without ever owning the merge.
