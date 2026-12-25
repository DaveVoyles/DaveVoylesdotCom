+++
date = "2026-09-26T20:17:41-04:00"
draft = false
title = 'Two brains, two jobs: why I split my AI helpers into an engineer and an assistant'
author = 'Dave Voyles'
description = 'One helper that does everything blurs coding and calendar work. Split the jobs, give each its own door, and prove both still answer with a one-time check code.'
categories = ['Programming', 'AI']
tags = ['Pattern', 'Build-log', 'agents', 'role-split', 'Hermes', 'OpenClaw', 'CI', 'smoke-tests']
topics = ['Tech', 'AI and Agents']
aliases = ['/posts/two-brains-bender-maya/']
stop = "delegate"
post_kind = "story"
cover_object = "pager"
[cover]
image = "/images/posts/two-ai-helpers-two-jobs-drawn.svg"
social = "/images/posts/two-ai-helpers-two-jobs-drawn-social.png"
alt = 'Pager on a pale orchid background.'
caption = 'Two jobs, two doors. One helper that does everything is a coordination problem dressed as convenience.'
+++

I used to want one AI helper that could do everything.

Write the proposed change, tidy the calendar, answer Slack, review what changed, and remind me about lacrosse pickup. A proposed change is a suggested edit someone else can accept or send back. One chat, one brain, one place to yell when something was wrong. It felt efficient until the failures started rhyming.

Coding work leaned on personal-assistant shortcuts. Calendar noise interrupted the engineering. A front door that looked helpful became a noisy hallway, where every request sounded the same. And "the helper is up," which only means the program is running and the light is on, stopped meaning either job was actually done.

The useful move is not a bigger model. It is **two helpers, one job each**. One does the engineering. One is the personal assistant. They sit on different computers, because what breaks if one breaks is not what breaks if the other breaks. Each has its own door, instead of one shared lobby that answers in a single voice. A longer set of instructions for the same helper does not make that split. And each door gets a short live check: I send a fresh code word, and that helper has to say it back.

| One helper that does everything | Two helpers, one job each |
|---|---|
| The same chat writes code and reminds me about lacrosse pickup | One helper writes and reviews code. The other keeps the calendar |
| Coding leans on the assistant's shortcuts, and calendar noise interrupts the engineering | Each job stays on its own computer, so one kind of noise does not drown the other |
| "The program is running" is the only status | Each door says today's code back, or the check fails |
| The same identity can review a change and also ship it | The reviewer can say yes. A separate step is what ships the change |

That code word is the whole proof. Think of the restaurant buzzer that only buzzes for your table, or a fresh word whispered through a closed door that the person inside has to repeat. Yesterday's word does not count. A program that is merely running can still ignore you. A correct answer proves this door answered today.

In my house the two jobs have names. **Bender** is the engineering helper. **Maya** is the personal assistant. The software under Bender is called Hermes, and the software under Maya is called OpenClaw. I did not build either platform. I extend and operate them, and I will not let one name pretend it owns both jobs. Bender is my name for the engineering job, after the robot in Futurama.

Bender runs on one computer at home, the one I call the Mini. Maya runs on a different computer at home, the one I call the Pro. Both sit in roughly the same home setup of 20-plus containers I write about elsewhere. A container is a small program in its own box. I parked the shared front desks. A front desk is useful until every request leaves in one voice, and then the desk has become the product. Each helper has a direct door now. A silent door fails the check. A calendar request that hits the engineering door, or engineering work that hits the assistant, stops rather than guesses.

{{< once title="Two jobs, two doors" >}}
Each helper has its own door. Today's code has to come back.

- **Engineering: Bender**\
  On the computer called the Mini\
  Writes and reviews code\
  Says today's code back\
  Approves, but does not ship
- **Assistant: Maya**\
  On the computer called the Pro\
  Calendar and reminders\
  Says today's code back

> You still decide what ships. Reminders stay up if review fails.
{{< /once >}}

*Bender engineers, on the Mini. Maya assists, on the Pro. Each door has to answer with today's code, and the person still decides what ships.*

The engineering helper has one more limit, and it is the one a single chat blurs. Review of a proposed change runs on its own machine, set aside for that job. If the review is aimed at a machine that is not really there, the work just waits, and the wait looks like slowness instead of a broken setup.

The automatic checks, which run without anyone clicking, go red when the review login is missing. A missing password and a real pass must never look the same. A named exception can skip, and the skip has to say why. Silence is a choice, not a pass.

The reviewer never ships the change. Approval is a signal. A separate, narrower step lands the work that was approved. A failed review does not take the reminders down with it, and a clean calendar check says nothing about whether the engineering door answered.

![Bender, the name of my engineering helper, after the robot in Futurama](/images/posts/two-brains-bender-maya-bender.png "sm")

*Bender, my engineering helper's name, after the robot in Futurama. The character art is here under my draft override. It is not a licensed still.*

People hear "we have helpers" and picture one busy chat that covers the week. What they inherit, when the jobs were never split, is one process that cannot stop on the right job, because nobody agreed which job it was. Busy is not the same as being on the path that matters.

I do not put private computer names, private network addresses, or passwords in a public post. This is the layer about splitting jobs and doors. It sits beside two other habits, honest checks and proving a rule before it becomes a requirement. It is not a status dashboard, and it is not a home screen for the whole system.

If you only take one sentence: name the engineering helper and the assistant, give each its own door, and make each one prove it answered today.

Before I would trust one helper with both jobs, I would want answers to a few questions.

- If the engineering helper is down, do the reminders still work, and the reverse?
- What happens when a calendar request hits the engineering door?
- Does "running" mean someone answered, or only that a light is on?
- If the review login is missing, does the check fail in the open, or does it look like a pass?
- Can the helper that reviews a change also ship it?

Two helpers, two jobs. Bender engineers and Maya assists, each through its own door, and the review can fail in the open without ever shipping the change.
