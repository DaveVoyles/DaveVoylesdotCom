+++
date = "2026-12-11T08:00:00-05:00"
draft = false
title = 'My bargain AI plan ran out in a single night'
author = 'Dave Voyles'
description = "I moved my AI coding assistants' helpers onto a cheap model with a weekly allowance, and one night of work used it all up. Almost all of it was text the model had already seen, which barely cost anything but still counted in full. Here's what I measure now."
aliases = ["/posts/cheap-tokens-still-count/"]
categories = ['Programming', 'AI']
tags = ['AI agents', 'automation', 'agent tooling', 'ops', 'Build-log']
topics = ['Tech', 'AI and Agents']
stop = "control"
post_kind = "story"
cover_object = "fuel-gauge"
[cover]
image = "/images/posts/cheap-tokens-still-count-cover.png"
social = "/images/posts/cheap-tokens-still-count-cover-social.png"
alt = 'A fuel gauge reading empty next to a receipt that shows almost nothing spent'
caption = 'The bill said almost nothing. The gauge said empty.'
+++

The day after I moved my agents' helpers onto a cheap model, the model started turning them away. Every call came back with the same message, saying I had used 125.2 million of my 125 million input units for the rolling week. The allowance counts each of those units at full weight. A unit here is a small chunk of text, roughly a word. It was the first full day on the new plan, and the week was already gone.

The odd part was the money. The model was cheap, and almost everything I'd sent it was the cheapest kind of unit it sells. So how do you use up a week's allowance while barely spending anything?

The answer is that the allowance and the bill were counting different things. The bill gave a big discount for units the provider had already seen. The allowance didn't care, and counted every one of them at full weight. Ninety-eight percent of what my agents sent that night was cheap on the bill and full weight on the allowance.

![The same 124.9 million units, measured twice. A short bar for what the bill charged, marked tiny. A full bar for what the allowance counted, marked full weight. Ninety-eight percent was cheap on the bill and full weight on the allowance.](/images/posts/my-cheap-ai-plan-ran-out-in-one-night-two-rulers.svg)

*Same units, two rulers. The bill charged a tiny amount. The allowance counted them at full weight.*

**Before you trust a budget, find out what unit it actually counts, because the price of a unit and its weight against a cap can be very different numbers.**

> In short: my agents re-send their whole conversation on every call, the provider caches most of it, and the cache made the bill tiny. The weekly cap counted each cached unit in full, so one night of normal work used the week. I now track the cap's unit, alert at 50 and 80 percent, and keep a tested fallback for when it runs dry.

{{< motion-figure gif="/images/posts/cheap-tokens-still-count-fig1-burst-fills-the-cap.webp" still="/images/posts/cheap-tokens-still-count-fig1-burst-fills-the-cap-final.png" width="1600" height="1216" alt="One agent conversation growing call by call. Each call re-sends everything before it: a thin fresh-input slice on top of a growing block of cached re-read. Two meters underneath, the bill moving a hair per call while the weekly cap moves by the whole block, ending with the bill near zero and the cap full." >}}

## How the night went

I run a main agent that hands smaller jobs to helpers: one reviews a change, another explores a project, another writes a test. The main agent stayed on a stronger model. On a Saturday, every helper moved to a cheap, fast model through the discount plan, with a fixed allowance of 125 million input units in any rolling seven days.

That sounded like plenty, and on paper it was. Then I looked at a seven-hour overnight window. Almost all of the usage below landed in a burst of two hours and eighteen minutes:

| What | Amount |
|---|---|
| Calls to the model | 1,700 |
| Agent sessions | 53 |
| Input units, total | 124.9 million |
| Of which were cache reads | 122.7 million |
| Average input per call | about 73,000 |

That's 98 percent of the input coming from the cache. The next day, helper calls started being refused, with a message saying the 7-day input cap was used up.

## Why agents re-read so much

A language model doesn't remember anything between calls. Each time an agent takes a turn, it sends the whole conversation again: the instructions, the files it read, the tool output, every earlier step. A long agent session is mostly re-sending, with a thin slice of new text on top.

Providers know this, so they keep a copy of text they have already seen. The model's documentation says this is on by default, and when a new request starts with the same text as an earlier one, that overlapping part is a cheap re-read. The table above calls these cache reads. On the model's price list, a cheap re-read costs a tiny fraction of reading it fresh, where the text has to be processed from scratch.

On price, that works in your favor. A helper that has already read about 73,000 units of a project pays the cheap rate to re-read them on its next turn. My mistake was assuming the allowance would follow the price. The discount plan counts cached input against the cap at full weight, and I hadn't done the multiplication: 73,000 units a call, times 1,700 calls.

![Two columns for the same night. On the left, what the bill sees: a short bar for fresh input and a sliver for the cheap re-read. On the right, what the cap sees: the same fresh bar plus the re-read bar at full height. Same numbers, two rulers.](/images/posts/cheap-tokens-still-count-fig2-bill-vs-cap.png)

## What I changed

There were four fixes, and they came in the order you'd expect from someone who just got locked out.

When the cheap model refuses a call, the helper now moves to a second model, then a third. I didn't want to trust this on paper, so it got tested with the plan actually empty. The log shows the rate-limit error, then the switch to the next model about a hundredth of a second later.

My usage report counts in the cap's unit. A small report only reads and adds the two numbers the cap adds. A second report breaks the numbers down by service, model, and kind of helper, so I can see which kind of helper is doing the heavy re-reading.

That second report can push a notification to my phone at 50 percent and 80 percent of any cap, once per level, and resets when usage drops. Changing plans meant editing one line in a list.

I moved to the discount plan's next tier, which has five times the weekly input. I also told helpers to compress their conversation sooner, at about 35 percent of the context window (the amount of text the model can hold at once), with a target of under 85,000 units of input per call on average. I didn't cap how many turns an agent gets. Cutting turns would save tokens by making agents quit halfway through a job, and then I'd pay again to redo it.

## What I check before trusting a budget

If you're putting agents on any plan with an allowance, the order I'd go in starts with the plan's terms, which answer one question in a sentence: does the cap count cached input, and at what weight? From there it's one real session, measured fresh and cached separately, multiplied by how many sessions you run in a week. If that number is near the cap, you'll hit it, no matter how small the bill looks.

Then build the boring parts before you need them: a report in the cap's own unit, an alert well before the limit, and a fallback you've watched work with the plan empty. I have all three now because I skipped them the first time.

The price tells you what a unit costs. The cap tells you how many you get.
