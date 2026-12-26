+++
date = "2026-12-25T09:05:00-05:00"
draft = false
voice_exempt = ["final-heading"]
voice_exempt_reason = "\"Your move\" is the shared closing section of the Agent Field Guide's guides, kept on purpose; exempted on Dave's word, 2026-12-25."
layout = "guide"
title = 'Equip Your Agent: skills, tools, and the keys to the building'
author = 'Dave Voyles'
description = "Your agent can only do what its desk allows. The three things people blur together: a tool is what it can do, a connector is a key to one of your accounts, and a skill is a written recipe it follows. What each one is, and how to add a skill and a connector without handing over the building."
categories = ['Programming']
tags = ['AI agents', 'automation']
topics = ['Tech']
stop = "equip"
post_kind = "guide"
cover_object = "toolbox"
video_coming = true
[cover]
image = "/images/posts/equip-your-agent-drawn.svg"
social = "/images/posts/equip-your-agent-drawn-social.png"
alt = "Toolbox on a pale violet background."
+++

Before my two agents could message each other, we wrote down the
rules they would work by. One of them: messages between agents are
information, not instructions. A note from another agent gets filed
and read. It does not get obeyed on its own.

When the demo message arrived, the agent on the other end filed it
as information only, under that rule. The rule had been written
down, and the agent followed it.

That is this stop. Talent matters less than equipment: what the agent
can do, what it can reach, and what you have written down for it to
follow.

## Three words people blur together

Back to the assistant from stop 1, with a desk of its own. Three
different things sit in that picture, and this stop is keeping them apart.

**Tools are what is on the desk.** A tool is something the agent can do
beyond talking: read a file, search the web, open a spreadsheet, run a
calculation. No tool, no action. An agent with only words is an adviser,
however smart it sounds.

**Connectors are the keys to rooms in the building.** A connector is a
doorway into one of your accounts: your mail, your calendar, your
documents. The agent does not hold your password. It asks the service for
a narrow permission, the service shows you exactly what is being asked,
and you say yes or no. You can take the key back at any time.

**Skills are the laminated cards pinned above the desk.** A skill is a
short written recipe: when this kind of job arrives, here is how we do it
here, step by step, and here is the check at the end. The message rule
above is a rule, not a card. "How we write a status report here" is
the classic card in any office.

In stop 1, your inbox was one of the tools on the desk. Here is the finer
cut, and it matters: the inbox reaches the desk *through* a connector.
The tool is reading and drafting. The connector is the key that lets the
agent do those things inside your mail account, not on copies you paste in.

{{< toggle title="What is on your agent's desk?" >}}
{{< step label="Read a file" >}}
> A tool. The agent can do this with no account of yours involved, just the file in front of it.
{{< /step >}}
{{< step label="Your mail account" >}}
> A connector. A key you hand over, scoped to mail, and revocable whenever you like.
{{< /step >}}
{{< step label="How we write a status report here" >}}
> A skill. A recipe you wrote once, followed each time the job comes up.
{{< /step >}}
{{< /toggle >}}

*Tap each item. If you can sort these three, you have the whole stop.*

## What a skill looks like inside

A skill is a short page in everyday language. The ones that work fit on a page.
Each one says three things: when to use it, what steps to follow, and how
to check the work at the end. That is all. No code and no settings, just what you would write for a
human hire, because that is exactly what it is.

Here is the shape, in an example card for a status report:

> **When to use it:** a project update is due, or someone asks how the
> work is going.\
> **Steps:** read the notebook page for this project. List what shipped,
> what is stuck, and what is next, in that order. Keep each item to one
> line.\
> **The check:** every claim in the report traces to a note or a message.
> If a line has no source, cut the line.

The agent reads the card when a matching job arrives, not before. A
report card does not get in the way of a morning spent sorting mail.

{{< stepper title="Reading a skill" >}}
{{< step label="A job arrives" >}}
> A job arrives: the weekly status report.
{{< /step >}}
{{< step label="The card" >}}
> The agent finds the card that matches.
{{< /step >}}
{{< step label="The steps" >}}
> It reads when to use it, then the steps, in order.
{{< /step >}}
{{< step label="It does them" >}}
> It does the steps.
{{< /step >}}
{{< step label="The check" >}}
> It runs the check at the end before the report counts as done.
{{< /step >}}
{{< /stepper >}}

*Five taps. A skill is not magic; it is a card, read at the right moment.*

## Connectors: the agent asks, the service decides

Adding a connector feels like the risky part, so here is the part people
get backwards. You are not giving the agent your password. You are
answering a request, and the service holds the pen.

The agent asks to reach one service. The service shows you a consent
screen: this app wants to read your mail, or read and draft, or
read and send. You pick, or you walk away. Some services offer those
levels on the screen itself. Others are take it or leave it, and the level
is set by which connector you add, or which of its tools you switch on in
your agent tool. Either way, the level is a setting you control, not a
favour the agent grants itself. What comes back is a
narrow permission, revocable whenever you say so.

That is why a connector is safer than the alternative: pasting a password
or a key into a chat window, where it sits in a transcript, usable by
anyone who ever sees it, for everything the key opens. I wrote a whole
post about that exact failure, an agent mid-session asking for a wider key
and a tired human pasting it: [Don't paste your GitHub key in chat](/posts/dont-paste-your-github-key-in-chat/).
A consent screen can be scoped and revoked. A pasted key can only be
regretted and replaced.

{{< stepper title="Handing over one key" >}}
{{< step label="The agent asks" >}}
> The agent asks to reach your mail.
{{< /step >}}
{{< step label="Consent screen" >}}
> The mail service shows you a consent screen: what it wants, in clear words.
{{< /step >}}
{{< step label="You accept" >}}
> You accept, or you walk away. The level is often set by which connector you added, or by its switches in your tool.
{{< /step >}}
{{< step label="The permission" >}}
> A narrow permission comes back, for that much and no more.
{{< /step >}}
{{< mode >}}
{{< step label="Read-only" >}}
> The agent can look, and report. It cannot change anything.
{{< /step >}}
{{< step label="Read and write" >}}
> The agent can draft and file inside the account. Hand this over one doorway at a time.
{{< /step >}}
{{< /mode >}}
{{< /stepper >}}

*The service decides, not the agent. One limit on that comfort: a
read-only key still lets text written by strangers reach the agent, and
the rest of the safety story depends on the agent's other tools. That is
stop 7's subject.*

## How much to hand over on day one

Less than feels generous, and it is not about trust. It is about what the
permission allows, because a job is only as safe as what the agent is
actually able to do.

Start read-only. An agent that can read your calendar and report back
can do real work (what does my Thursday look like, what needs prep) and
cannot move a meeting or send a word. When a job earns more, add write
access to that one doorway, and only that one. Draft-only mail before
sendable mail. One folder before the whole drive.

Notice what this stop does not say: "tell the agent to be careful."
Careful is not a control. A permission is. Stop 7, Control, gives the
limits their own page; the short version is: hand over the smallest key
that does the job, and let the job argue for a bigger one.

## The failure to avoid

A shelf of fifty skills nobody maintains.

A skill is a promise you have to keep current. A card describing last
year's process is worse than no card: the agent will follow it
confidently off a cliff you redecorated months ago.

So skills are earned, not collected. The rule I use: a skill earns its
place when I have typed the same instruction for the third time. The
first time might be a one-off, the second a coincidence. The third time,
I write the card instead. A short shelf of cards you actually keep beats a library of cards
you don't.

{{< try-it >}}
**Write one five-line skill.**

1. Pick the request you make most weeks: a status report, a summary, a
   weekly roundup of anything.
2. Write the card: when to use it (one line), the steps (three lines),
   the check at the end (one line), in the words you would brief a person.
3. Hand the agent its next job of that kind, and compare what comes back
   against the card. Fix the card where they differ.

**Connect one read-only source.**

1. Pick the account whose answers you ask for most and can change least:
   a calendar is a good first key.
2. Add the connector in your tool and read the consent screen like a
   contract, because it is one. Choose read-only where it is offered.
3. Ask the agent three questions only that account can answer, and check
   the answers yourself. That check is the habit this guide is building.
{{< /try-it >}}

{{< deeper title="The claim-safety rule, written as a card" id="claim-safety-card" >}}
My claim-safety rule, the one that applies before a number leaves the
house, in the card form this stop has been using:

> **When to use it:** any draft, report or post that carries a number
> someone might repeat.\
> **Steps:** find where the number came from. Quote it exactly, with its
> units and its date. If the source is your own memory, say so in the
> draft or cut the number.\
> **The check:** could a reader follow the source and land on the same
> number? If not, the number does not go out.

One honesty note before the why: this card is that rule rewritten for
this guide, not the post's own form. The post's rule is a short list
of allowed claims, and a claim that is not on the list gets blocked,
or goes to a person to decide.

Why each part is there: the trigger is wide on purpose, because numbers
hide in drafts that do not look like reports. The steps put the source
before the sentence, which reverses how drafting usually goes. And the
check is written as a question a reader could ask, because that is who
will ask it. The long version of this rule is a post of its own:
[Claim safety: why I only publish numbers I can prove](/posts/claim-safety-evidence-before-metrics/).
{{< /deeper >}}

{{< deeper title="What a connector is underneath" id="underneath" >}}
Underneath, most connectors speak one open standard, and you will meet
its name elsewhere: the Model Context Protocol, MCP for short.

An open standard means no single company owns the doorway. A service
publishes what an agent may ask for (read these messages, list these
files), and any agent tool that speaks the standard can ask, each
connecting in its own way: a sign-in screen, a key, or no sign-in at
all. Build the doorway once, and many tools can use
it; that is why the same connector often appears in several products.

You do not need the name to use a connector. You need it the day a
help page or a colleague says "just add the MCP server," so the phrase
sounds like what it is: hand over one scoped key, through the standard
doorway.

One real exception: some connectors are still set up the older way,
with a key typed into a settings file, instead of a consent screen.
Where a consent-based connector exists, prefer it.
{{< /deeper >}}

{{< deeper title="Keeping skills the same on every machine" id="same-skills" >}}
I run agents on more than one machine, and a card fixed in one place has
to be fixed everywhere, or the machines quietly disagree about how work
is done.

So the cards live in one library of their own, versioned and copied to
each machine, the same pattern as the second brain from stop 3. Fix the
card once, and every machine picks up the fix. My own shelf is past a
hundred cards, and keeping them current is real, ongoing work; the
bigger the shelf, the more it matters to survey it regularly, going
card by card and deleting the ones nobody has opened in months.
{{< /deeper >}}

{{< in-your-tool claude="Skills live in a `.claude/skills` folder, one folder per skill with a `SKILL.md` file inside, in the project or in your user folder. Connectors are added from Customize or Plugins in the app, or with a command in the terminal; many ask you to sign in on the service's own screen, some use a key, and some need no sign-in." codex="Skills live in an `.agents/skills` folder, one folder per skill with a `SKILL.md` inside, in the project or in your home folder. Connectors: ready-made ones come as plugins from the Plugins tab; your own tool servers go in Settings, under MCP servers, and may use a sign-in screen or a key." cursor="Skills are folders with a `SKILL.md`, in the project's `.cursor/skills` folder or in your home folder. A project's rules live in `.cursor/rules`; personal rules are typed into the app under Customize, not kept in a folder. Connectors are added from Customize, or in a config file; some sign in, others take a key, and it asks before using a tool by default." >}}

## Your move

Equip in this order: one card for the job you repeat, one key on
read-only, and write access only where a job has argued for it. An agent
with a good card and one small key will outwork a genius with the run of
the building, and it will do it in ways you can check.

That is stop 4. Next, we hand the equipped agent real work.

---

*Next stop: stop 5, handing off real work.*
