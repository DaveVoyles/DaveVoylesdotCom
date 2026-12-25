+++
date = '2026-12-21T17:06:00-05:00'
draft = false
title = 'I asked my software for help and it nearly started spending money'
author = 'Dave Voyles'
description = "Asking a tool how it works should be the safest step my AI assistants take. In December, twelve of my own tools answered that question by running, crashing, or erroring, and the worst one could start a paid voice, music and sound job. Here is what we found and what I would check on your setup."
categories = ['Programming']
tags = ['Build-log', 'AI agents', 'safety', 'video']
topics = ['Tech']
aliases = ['/posts/help-that-spent-money/']
stop = "equip"
post_kind = "story"
cover_object = "coffee-cup"
[cover]
image = '/images/posts/help-that-nearly-spent-money-drawn.svg'
social = '/images/posts/help-that-nearly-spent-money-drawn-social.png'
alt = 'Coffee cup on a pale violet background.'
+++

Asking a tool how it works should be the safest thing my AI assistants do all day. For one of my audio tools, it was a way to start spending money.

I want to be straight about that headline before anything else, because the honest version is more useful than the dramatic one. I do not have a receipt to show you. What we found, on Sunday, December 13, was an open door: a tool that ignored the question "how do I use you?" and, if a request file, a file that lists the job to do, happened to be sitting in the folder, went ahead and ran the full job anyway. The job makes voice, music and sound for my videos, and the services behind it bill for that work. Nobody had to make a mistake for money to move. Somebody only had to ask for help in the wrong folder.

Think of it like a coffee counter. You lean in and ask how the big machine works, because you are about to order and you want to get it right. A good barista explains the machine. Mine started making the drink, and reached for your card, while you were still asking the question.

{{< once title="Asking for help should be the safest step" >}}
What one audio tool did with that request, before Sunday, December 13

**An assistant asks:** "How do I use you?" (the help request)

- **What should happen**\
  It prints its instructions and stops. Nothing runs, nothing bills.
- **What could happen instead**\
  If a request file was sitting in the folder, it ran the full voice, music and sound job, with providers that bill for the work.
{{< /once >}}

*Asking how it works should print instructions and stop. Before December 13, one of my tools could run the whole paid job instead.*

## Why my assistants ask first

My AI assistants help me make videos, write, and keep my home computers in shape, using tools I have built for them: little programs that cut film, record a screen, generate a voiceover, lay music under a scene.

Good assistants do not guess. Before using one of these tools, an assistant checks its instructions, the same way you would read the menu before ordering. Programmers call that asking the tool for "help," and a well-behaved tool answers with a short page of instructions and stops. Nothing runs, nothing changes, nothing bills. That is exactly why nobody had looked at it closely, including me. We audit the steps that spend money, not the step that asks for directions.

That assumption held until the second week of December, when it fell apart in three places, one after another.

## A week of tools that would not answer

It started small, and a little funny. On Tuesday night, December 8, four of my film tools learned to answer a help request with their instructions. Before that night, one responded by starting to run its own checks. The others crashed or complained. Nobody gets billed by a crash.

Early on Wednesday, December 9, three more tools got the same treatment: screen recording, media recipes and voiceover, each of which had been answering a help request with an error. Still harmless.

Then came Sunday, December 13, and the joke stopped being funny. Five audio and media tools were fixed that day, and the worst of them was the shared audio tool, the one my own guide points my assistants at when a video needs sound. It had no answer for a help request at all. It simply ignored the question. And if a request file was sitting in the folder, the kind of file that describes the voice, music and sound a video needs, it ran the whole job: voiceover, music, sound effects, through services that charge for each of those. Asking how it worked and telling it to work were, to that tool, the same sentence.

The smaller tools around it had their own versions of the habit. None of those would have billed me. All of them shared the root problem: the safest step had never been tested, because everyone assumed it was safe.

{{< once title="One week, twelve tools taught to answer" >}}
Each one had answered a help request by running, crashing, or erroring

- **Tue, Dec 8: 4 film commands**\
  One started its checker. The others crashed or complained.
- **Wed, Dec 9: 3 more commands**\
  Screen recording, media recipes and voiceover errored instead of answering.
- **Sun, Dec 13: 5 audio and media tools**\
  The worst could start a paid voice, music and sound job.

> 4 + 3 + 5 = 12 tools that now print instructions and stop.
{{< /once >}}

*Twelve tools in one week, each taught the same lesson: answer the question, then stop.*

## The fix, and how we know it held

The fix itself is simple. Each of the twelve tools now checks one thing before it does anything else: was I just asked for help? If yes, print the instructions and stop, before reading any request file, before checking any credentials, before touching the network. The instructions come from each tool's own notes, so they cannot drift away from what the tool actually does.

{{< once title="Order of steps" >}}
- **Before**
    1. Reads the request file
    2. Checks passwords
    3. Runs the job
- **After**
    1. Answers the question
    2. Stops
    3. Only then, on a real request, reads the file
{{< /once >}}

*The help answer now comes first.*

What I care about more is how the fix was proven, because a guard you have not tested is a hope, and [I have written before about what hopes are worth](/posts/prove-hook-before-floor/). The new tests recreated the exact dangerous setup, not a tidy version of it: a real request file in the folder, a network rigged to fail so any attempt to reach a billing service would blow up loudly, and a check afterward that the files came out byte for byte identical, with nothing added. The new tests ran against the old tools first, where they failed, and only then against the fixed ones. All 61 audio tests passed after the change.

A test you have watched catch the real failure is a guard you can lean on.

{{< once title="How we know help is safe now" >}}
The test was built to catch the exact failure, not a tidy version of it

- **A real request file**\
  sat in the folder during the test, the same setup that used to start the job.
- **The network was rigged to fail**\
  so any attempt to call a billing provider would blow up loudly.
- **Nothing changed**\
  The files came out byte for byte identical, with nothing added.
- **61 of 61**\
  audio tests passed after the fix. The new ones failed on the old tools first.
{{< /once >}}

*The test recreated the dangerous setup on purpose, so the fix had to prove itself where the bug actually lived.*

I will also print the gap, because there is one. There is at least one more tool in my collection, an internal tool I use to keep things running, that no guide points my assistants at, which still runs its job when asked for help. It is on the list, it is not fixed yet, and the only reason it worries me less is that nothing in my setup sends an assistant to it. That is a thinner defense than I would like, and I would rather say so here than pretend the sweep was total.

## What I would check on your setup

If you let AI assistants run tools on your behalf, and especially if any of those tools can spend money, send messages, or delete things, here is the short list I would work through.

{{< once title="What to check" >}}
1. Ask for help in a folder that looks like real work
2. Check the tools your guides point at first
3. Make the help answer come before everything
4. Prove it with a test that fails on the old behavior
5. Ask the same question about every safe step
{{< /once >}}

1. **Ask each tool for help, in a folder that looks like real work.** Not an empty folder. The dangerous version of my bug needed a request file sitting there, and an empty-folder test would have sailed right past it. Put the kind of file the tool normally acts on in the folder, then ask it how it works, and watch what it does.
2. **Check the tools your guides point at first.** The riskiest tool in my setup was not obscure. It was the one my own instructions told my assistants to use. Whatever your equivalent of that guide is, the tools named in it are where an assistant will actually go.
3. **Make the help answer come before everything.** Before credentials, before reading files, before the network. If asking for instructions can fail because a password is missing, the order is wrong.
4. **Prove it with a test that fails on the old behavior.** Rig the test so the bad outcome is loud: a network that refuses, a folder whose contents must not change. Then watch it catch the failure once before you trust it.
5. **Ask the same question about every safe step.** Help was mine. Yours might be a preview, a dry run, a status check, a list of what the tool would do. The pattern to hunt for is a step everyone trusts because it only reads, that nobody has ever verified only reads.

Now twelve of my tools answer the question and stop, the way a good barista explains the machine before anyone reaches for a card. Go ask your tools how they work, in a folder that looks like Tuesday, and make sure all they do is answer.
