+++
date = '2026-12-21T17:06:00-05:00'
draft = false
title = 'I asked my software for help and it nearly started spending money'
author = 'Dave Voyles'
description = "Asking a tool how it works should be the safest call an AI assistant makes. In December 2026, twelve of my video and audio tools answered a help request by running, crashing, or erroring, and one audio engine started a paid voice, music and sound job when a request file sat in the folder. The fix, the tests that had to fail first, and the gate that now runs the help flag on 83 top-level video CLIs."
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

I want to be straight about that headline before anything else, because what actually happened is more useful than the dramatic version. I do not have a receipt to show you. What we found, on Sunday, December 13, was an open door: a tool that ignored the question "how do I use you?" and, if a request file, a file that lists the job to do, happened to be sitting in the folder, went ahead and ran the full job anyway. The job makes voice, music and sound for my videos, and the services behind it bill for that work. Nobody had to make a mistake for money to move. Somebody only had to ask for help in the wrong folder.

Think of it like a coffee counter. You lean in and ask how the big machine works, because you are about to order and you want to get it right. A good barista explains the machine. Mine started making the drink, and reached for your card, while you were still asking the question.

## Why my assistants ask first

My AI assistants help me make videos, write, and keep my home computers in shape, using tools I have built for them: little programs that cut film, record a screen, generate a voiceover, lay music under a scene. Each one is a command-line script. Before an assistant uses one, it runs the script with a help flag, the same way you would read the menu before ordering. Programmers call that asking the tool for "help," and a well-behaved tool prints a short page of instructions, exits 0, and stops. Nothing runs, nothing changes, nothing bills. That is exactly why nobody had looked at it closely, including me. We audit the steps that spend money, not the step that asks for directions.

That assumption held until the second week of December, when it fell apart in three places, one after another.

## A week of tools that would not answer

It started small, and a little funny. On Tuesday night, December 8, four of my film commands learned to answer a help request with their instructions. Before that night, one responded by starting its verifier, the script that checks a film project, like a barista answering your question with a full machine inspection. The others crashed or complained. Annoying, but harmless. Nobody gets billed by a crash.

Early on Wednesday, December 9, three more commands got the same treatment: screen recording, media recipes and voiceover, each of which had been answering a help request with an error. Still harmless. An assistant asking for directions and getting shouted at is a wasted minute, not a wasted dollar.

Then came Sunday, December 13, and the joke stopped being funny. Five audio and media tools were fixed that day, and the worst of them was the shared audio engine, the one my own guide points my assistants at when a video needs sound. It had no answer for a help request at all. It simply ignored the flag. And if a request file was sitting in the folder, the kind of file that describes the voice, music and sound a video needs, it ran the whole job: voiceover, music, sound effects, through services that charge for each of those. Asking how it worked and telling it to work were, to that tool, the same sentence.

The smaller tools around it had their own versions of the habit. One waited around and wrote files. One complained about missing credentials before it would explain itself. One flatly rejected the question, and a settings tool crashed with a raw error message. None of those would have billed me. All of them shared the root problem: the safest step had never been tested, because everyone assumed it was safe.

## The fix, and how we know it held

The fix itself is almost embarrassingly simple, which is usually the sign that the problem was never technical. Each of the twelve tools now checks one thing before it does anything else: was I just asked for help? If yes, print the instructions and stop, before reading any request file, before checking any credentials, before touching the network. The usage text is hard-coded in a `USAGE` constant in each script, next to the code that reads the flags.

![Two lanes through the same audio command-line tool. Before: the tool ignored --help, opened the request file, loaded provider credentials, and called the billing provider for voice, music and sound. After: the tool checks the help flag first; on --help it prints USAGE and exits 0 before opening any file, keys, or network; on a real request it runs the normal job path.](/images/posts/help-that-nearly-spent-money-order.png)

*The help answer now comes before the request file, the credentials and the network.*

What I care about more is how the fix was proven, because a guard you have not tested is a hope, and [I have written before about what hopes are worth](/posts/prove-hook-before-floor/). The new tests recreated the exact dangerous setup, not a tidy version of it: a real request file and its metadata in a temporary folder, a network rigged to throw so any attempt to reach a billing service would blow up loudly, and a check afterward that the folder came out byte for byte identical, with nothing added. The new tests ran against the old tools first, where they failed, and only then against the fixed ones. All 61 audio tests passed after the change. The same audio test folder runs 203 tests today, and all of them pass.

That last detail, failing first, is the one I would steal for any team. A test that has only ever passed proves very little. A test you have watched catch the real failure is a guard you can lean on.

Then the sweep became a gate. On December 17 a check landed in my skills library. It finds the command-line tools in the video skills and runs each one's help flag in a sealed sandbox with no API keys and a ten-second limit; each tool has to exit 0, print usage, and leave the sandbox unchanged. Its scope is narrow: it scans only the top-level `scripts/` folder of each skill, 83 tools today, which covers 4 of the twelve tools in this post (verify, obs-record, recipe and prefs). The other 8, the audio engine included, sit in nested folders the gate does not walk yet, so the gate would not have caught the bug this post is about. The first sweep failed 39 of the 83, all of them on the help flag. Thirty-two were fixed in the same change and seven went on an allow list with a written reason: all seven were film scripts whose imports fail in CI before their help guard can run, and 3 of them are still on the list today. The invented-flag check arrived later, on December 21, along with 2 forwarders added to the allow list, both commands that pass their arguments to another tool that owns the flags. An allow-list entry that starts passing fails the check, but the list has grown as well as shrunk. I ran the gate this week: 83 tools, ok.

I also print the gap, because there was one. The first version of this post said at least one more tool in my collection, a maintainer's tool that no guide points my assistants at, still ran its job when asked for help. That was true on the day we found the bug and it is not the state of things now: the tool that ran a whole evaluation and wrote a report file on a help request was fixed on December 17, before the post went up on December 21, so the published line was already out of date. The gate covers it. I would rather leave the sequence visible than quietly edit the earlier sentence out.

## What I would check on your setup

If you let AI assistants run tools on your behalf, and especially if any of those tools can spend money, send messages, or delete things, here is the short list I would work through. It is ordered cheapest first, and the first item takes about a minute.

1. **Ask each tool for help, in a folder that looks like real work.** Not an empty folder. The dangerous version of my bug needed a request file sitting there, and an empty-folder test would have sailed right past it. Put the kind of file the tool normally acts on in the folder, then ask it how it works, and watch what it does.
2. **Check the tools your guides point at first.** The riskiest tool in my setup was not obscure. It was the one my own instructions told my assistants to use. Whatever your equivalent of that guide is, the tools named in it are where an assistant will actually go.
3. **Make the help answer come before everything.** Before credentials, before reading files, before the network. If asking for instructions can fail because a password is missing, the order is wrong.
4. **Prove it with a test that fails on the old behavior.** Rig the test so the bad outcome is loud: a network that refuses, a folder whose contents must not change. Then watch it catch the failure once before you trust it.
5. **Ask the same question about every "safe" step.** Help was mine. Yours might be a preview, a dry run, a status check, a list command. The pattern to hunt for is a step everyone trusts because it only reads, that nobody has ever verified only reads.

The lesson I am keeping is a simple one, and it reaches well past my video tools. We tend to guard the steps that look dangerous: the purchase, the send, the delete. But the step that asks for directions runs first, runs often, and runs unsupervised, and for a while mine was quietly capable of starting a paid job all by itself. Twelve tools from that week answer the question and stop. The gate covers the 83 top-level video CLIs, not every tool I have, the way a good barista explains the machine before anyone reaches for a card. Go ask your tools how they work, in a folder that looks like Tuesday, and make sure all they do is answer.
