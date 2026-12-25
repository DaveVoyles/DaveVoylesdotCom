+++
date = "2026-12-25T09:00:00-05:00"
draft = false
layout = "guide"
title = 'Meet Your Agent: a chatbot gives you answers, an agent does the work'
author = 'Dave Voyles'
description = "An agent is not a smarter chatbot. It is an assistant with a desk of its own: you hand it a job, it goes away and does it, and it comes back with the work and a note on what it did. The one test that tells the two apart, and one safe first job you can hand over today."
categories = ['Programming']
tags = ['AI agents', 'automation']
topics = ['Tech']
stop = "meet"
post_kind = "guide"
cover_object = "signpost"
video_coming = true
[cover]
image = "/images/posts/meet-your-agent-drawn.svg"
social = "/images/posts/meet-your-agent-drawn-social.png"
alt = "Signpost"
caption = "First stop. Everything starts with knowing what an agent actually is."
+++

I set my dad up with an AI helper for his business.

The original plan was the powerful one: a roster of specialist bots.
He runs a small business. He does not run a software team. Partway
through explaining the plan, I could tell
it was too much machine for the job.

So we parked the big plan and started him on the simple option instead.

Soon it was reading his email, drafting replies, and prepping documents
for his clients. Real work, not just answers.
The pattern I noticed, and the thing this whole guide is built on: the
value showed up in work it went and did, drafting responses before he
even asked, not in answers to questions.

## The one test that tells them apart

People use "chatbot" and "agent" like they're the same thing with
different marketing. They're not, and there's a simple test.

Did it take an action in the world, or did it only produce words?

A chatbot answers. Ask one how to handle a pile of unread email and
you'll get a thoughtful essay about handling unread email. Useful,
sometimes. But the pile is still there.

An agent acts. You hand it the pile, and it goes through the messages,
sorts what needs you from what doesn't, drafts the replies, and comes
back with a short note on what it did and what it left alone.

Words versus work. That's the line. Plenty of chatbots can browse or
use a connected tool now, so the line is not the tooling; it is whether
it only produced words, or went and did the job. Everything else here
is detail.

## An adviser across the desk, an assistant with a desk of its own

Here's the picture to keep in your head.

A chatbot is an adviser across the desk: smart, well-read, happy to
talk all day. When the conversation ends, the adviser goes home and
nothing has moved.

An agent is a new assistant with a desk of its own. You hand it a task
the way you'd hand a person a folder. It goes away, uses the tools on
its desk, works through the job, and comes back with the finished work
and a note on what it did.

Once you see it that way, the rest of this guide reads like common
sense, because it is. The briefing you'd give a new hire (stop 2), the
notebook for them (stop 3), the tools on the desk, the
checks, the things you'd never hand over (stops 4 through 7), and the
day you let a good assistant run the morning routine alone (stop 8):
each stop is just the next thing a good manager would set up.

{{< toggle title="One request, two results" ask="Tell me what's in this folder and what looks stale." >}}
{{< step label="Chatbot" >}}
> Paragraphs of advice about organizing folders. The folder is untouched.
{{< /step >}}
{{< step label="Agent" >}}
> Read the folder, sorted what is in it, flagged the stale files, and a short report at the end.
{{< /step >}}
{{< /toggle >}}

*One request, two results. Advice on one side, steps and a report on the
other.*

## The loop every agent runs

Under the hood, an agent is doing something almost disappointingly
simple, over and over:

1. **Read** the task, and whatever you've told it about how you work.
2. **Decide** the next step.
3. **Act.** Use a tool: open the folder, read the file, search the web.
4. **Look** at what came back. Did it work? Is it what you asked for?
5. **Repeat** until the job is done, then **report**.

Read, decide, act, look, report. That's the loop. When an agent
impresses you, it's that loop running well. When one frustrates you,
it's usually the loop running on bad information, which is fixable.

{{< stepper title="The loop on one tiny job" ask="Summarize what is in this folder." >}}
{{< step label="Read" >}}
Read the task.
{{< /step >}}
{{< step label="Decide" >}}
Decide to open the folder.
{{< /step >}}
{{< step label="Act" >}}
Act: read the files.
{{< /step >}}
{{< step label="Look" >}}
Look: is this what was asked for?
{{< /step >}}
{{< step label="Report" >}}
Report back with the summary.
{{< /step >}}
{{< /stepper >}}

*Five plain steps. Every agent you'll ever use runs some version of
this loop.*

## What it's good at, and where it falls down

The honest section, because you'll find these edges anyway.

An agent is tireless at the loop. It will work through two hundred
messages, or a folder of documents, item after item, and show its work
when you ask. Long jobs can still skip an item or stumble, which is why
the report matters more than the confidence.

But it starts each session as a stranger, unless something carries
over: a memory the tool keeps, or a briefing file it reads first. Not
your clients, not your preferences, not that the folder called "final"
is never final. A talented stranger, morning after morning.

And when it's missing information, it will often guess. Confidently,
fluently, in perfect formatting. That's not one product's flaw; it's
what these systems tend to do when the alternative is stopping. The
defense is not a better model. It is your facts, in writing, and reports
you can actually check. Which brings us to your first job.

## One safe first job

The best first job has three properties: the agent only reads and
reports while doing it, it is small, and it ends in a
report you can verify.

**The folder brief.** The one I recommend first, because it needs
nothing connected and works on day one in a tool that can read a
folder on your computer. Point the agent
at a messy folder of documents and ask for a one-page summary of what's
in there and what looks out of date. Where your tool allows it, give
read-only access to that folder, so the reading-only shape rests on a
permission and not only on the words "change nothing".

Why this one? Reading is real work, and the report is checkable against
the folder itself in one sitting. If the
folder matters, point the agent at a copy, so a mistake in the copy
costs nothing. You'll learn more about how
an agent thinks from that one report than from a week of questions.
One more reason the first job only reads: text inside a file can
carry instructions written for the agent, just as mail can, and a
report-only job gives those instructions the least to act on.

One alternate, same shape:

- **The research run.** Ask it to research a purchase you've been
  putting off and come back with a short brief: options, prices,
  trade-offs. It does the legwork; you keep the decision.

And the step up, once your mail is connected (that connection is stop
4's subject):

- **The inbox job.** Ask the agent to go through your inbox, summarize
  what needs you, and draft replies to the ones that need one. Before
  you run it, set the mail connection to draft-only, so it can write
  drafts and cannot send. Not every mail connection can be limited
  that way; with some, permission to write a draft also allows
  sending. If yours cannot be limited to drafts, skip the inbox job
  for now, until stop 7, where limits get their own page. The drafts
  sit in your drafts folder for
  approval, like a new hire's would, because of the permission, not
  because you told it to behave. One sentence that
  belongs in plain sight: mail from strangers is still text from
  strangers, and it can carry instructions written for the agent rather
  than for you, which is another reason the drafts, and your read of
  them, come first.

{{< sorter title="Safe or not yet?" >}}
{{< job label="Drafting replies" verdict="safe" >}}
Safe on day one when the mail connection is draft-only. The drafts wait for you.
{{< /job >}}
{{< job label="Summarizing a folder" verdict="safe" >}}
Safe, with read-only access to the folder. Reading and reporting change nothing, and a mistake in a copy costs nothing.
{{< /job >}}
{{< job label="Researching a purchase" verdict="safe" >}}
It brings back a brief; the decision and the money stay with you.
{{< /job >}}
{{< job label="Sending email" verdict="not-yet" >}}
Sending is the line where work leaves the building.
{{< /job >}}
{{< job label="Spending money" verdict="not-yet" >}}
It is your money and your card, so the spending decision stays with you.
{{< /job >}}
{{< job label="Deleting files" verdict="not-yet" >}}
Deletion is the job with no undo worth trusting.
{{< /job >}}
{{< /sorter >}}

*Safe on day one: work you can read before it counts. Not yet: anything
that sends, spends, or deletes.*

{{< try-it >}}
1. Pick a folder you know well and have been meaning to tidy. Make a
   copy if it matters.
2. Open your agent, give it read-only access to the folder where
   your tool allows it, and give it the folder job in plain words: "Go
   through this folder. Tell me what's in it, what looks out of date,
   and what you would ask me about. Just report; change nothing."
3. Read the report first, before you open a single file it mentions.
4. Check two or three of its claims against the folder itself, and
   notice what it missed.

If the report matches the folder, you've done the whole thing this
guide teaches: handed over work, and checked it like a manager instead
of a typist.
{{< /try-it >}}

{{< deeper title="What \"tools\" means here" id="tools" >}}
When I say the assistant uses the tools on its desk, I mean it the plain
way. A tool is anything the agent can reach beyond its own words: your
inbox, your calendar, your files, a web browser, a spreadsheet. A
chatbot has none of these; it can only talk. An agent's usefulness is
mostly the usefulness of the tools you've handed it. A great assistant
with an empty desk is just an adviser again.

Which tools, and how much access each one gets, is stop 4's whole
subject. For now, keep the one idea: the agent is the worker, and the
tools are how the work gets done.
{{< /deeper >}}

{{< deeper title="The same job, on my real desk" id="real-desk" >}}
Here is the inbox job on my real desk. On weekday mornings my agent
reads through my new mail and reports back: what needs me, and what it
left alone and why. When I want a reply written, it leaves a draft in my
drafts folder. Its rule is to never send without my yes. I read the
report before I read a single draft.

Nothing about that needs my machines or my job. It is the same shape as
the first job above, in a different inbox, with the connection from stop
4 underneath it.
{{< /deeper >}}

{{< deeper title="Why agents make things up" id="guessing" >}}
Because stopping feels like failing, and guessing is fluent. If an agent
doesn't know a name it needs, it will often produce a plausible one
rather than ask, unless you've given it the real facts somewhere it can
look, and made clear that "I couldn't find that" is an acceptable
answer.

Both halves of that fix are stop 2: the briefing, where your facts live
in writing, in one place, where every session starts by reading them.
The guessing doesn't vanish. It drops, a lot, because the agent stops
having to guess the things you'd tell any new hire on day one.
{{< /deeper >}}

{{< in-your-tool claude="You type the job in the session window; it narrates while it works, and the report lands in the same conversation. Reaching an inbox takes a connector; that is stop 4." codex="You type the job in a new thread; the results and its summary come back in that thread. An inbox needs a connector there too, stop 4 again." cursor="You type it in the agent chat panel; the work appears in your files, and the summary stays in the chat. Same note: files are already in reach, mail is a connector away." >}}

Same job, same loop, three desks. The tool matters less than the habit:
hand over work, then read the report.

## Your move

You don't need a system, a roster, or a plan. You need one job, handed
over once, and a report you actually read.

Give your agent the folder job today. It reads, it reports, and a
mistake costs nothing when you work in a copy, and you'll know, not from an essay, from
evidence, whether you've been talking to a chatbot or managing an
assistant.

That's stop 1. Next, we fix the stranger problem.

---

*Next stop: [Give Your Agent a Map](/posts/give-your-agent-a-map/), the
briefing that stops your agent guessing about you.*
