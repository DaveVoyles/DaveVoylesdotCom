+++
date = "2026-12-11T08:00:00-05:00"
draft = false
title = 'My bargain AI plan ran out in a single night'
author = 'Dave Voyles'
description = "I moved my subagents onto DeepRelay's cheap tier, with a rolling weekly cap of 125 million input tokens. One night of work spent the week. The provider cached 98 percent of it and the bill stayed tiny, because the cap counts cached input at full weight. What I changed: a tested model fallback, a usage report in the cap's own tokens, alerts at 50 and 80 percent, and a bigger plan."
aliases = ["/posts/cheap-tokens-still-count/"]
categories = ['Programming', 'AI']
tags = ['AI agents', 'automation', 'agent tooling', 'ops', 'Build-log']
topics = ['Tech', 'AI and Agents']
stop = "control"
post_kind = "story"
cover_object = "fuel-gauge"
[cover]
image = "/images/posts/my-cheap-ai-plan-ran-out-in-one-night-drawn.svg"
social = "/images/posts/my-cheap-ai-plan-ran-out-in-one-night-drawn-social.png"
alt = 'Fuel gauge on a pale coral background.'
caption = 'The bill said almost nothing. The gauge said empty.'
+++

The day after I moved my subagents onto a cheap model through DeepRelay, the
relay started refusing them. Every call came back with the same message:
125.2 million of my 125 million weighted input tokens for the rolling week
were gone. It was the first full day on the plan and the week was already
spent.

The odd part was the money. The model was cheap, and almost everything I had
sent it was the cheapest kind of token it sells. So how do you use up a
week's allowance while barely spending anything?

The answer is that the allowance and the bill were counting different things.
The bill gives a large discount for tokens the provider has already seen. The
allowance does not care, and counts every one of them at full weight.
Ninety-eight percent of what my agents sent that night was cheap on the bill
and full weight against the cap.

**Before you trust a budget, find out what it actually counts, because the
price of a token and its weight against a cap can be very different
numbers.**

{{< motion-figure gif="/images/posts/cheap-tokens-still-count-fig1-burst-fills-the-cap.webp" still="/images/posts/cheap-tokens-still-count-fig1-burst-fills-the-cap-final.png" width="1600" height="1216" alt="A seven-hour window, a burst bar marking the short run inside it, and a cap bar filled to the top." >}}

## How the night went

I run a main agent that hands smaller jobs to subagents: one reviews a
change, another explores a codebase, another writes a test. The main agent
stayed on a stronger model. On a Saturday in November, every subagent moved to
a cheap, fast model through DeepRelay's base tier, which carried a fixed
allowance of 125 million input tokens in any rolling seven days.

That sounded like plenty, and on paper it was. Then I looked at a seven-hour
overnight window. Almost all of the usage below landed in a burst of two
hours and eighteen minutes:

| What | Amount |
|---|---|
| Calls to the model | 1,700 |
| Agent sessions | 53 |
| Input tokens, total | 124.9 million |
| Of which were cache reads | 122.7 million |
| Average input per call | about 73,000 |

That is 98 percent of the input coming from the cache. The next day, subagent
calls started coming back with an HTTP 429, the "too many requests" error,
and a message saying the 7-day input cap was used up.

## Why agents re-read so much

A language model does not remember anything between calls. Each time an agent
takes a turn, it sends the whole conversation again: the instructions, the
files it read, the tool output, every earlier step. A long agent session is
mostly re-sending, with a thin slice of new text on top.

Providers know this, so they cache it. The model's documentation says its
context caching is on by default, and when a new request starts with the same
text as an earlier one, that overlapping part is read from the cache and
counted as a "cache hit." On the model's price list, a cache hit costs a
tiny fraction of a "cache miss," where the text has to be processed from
scratch.

On price, that works in your favor. A subagent that has already read about
73,000 tokens of a codebase pays the cache rate to re-read them on its next
turn. My mistake was assuming the allowance would follow the price. The
relay's plan counts cached input against the cap at full weight, and I had
not done the multiplication: 73,000 tokens a call, times 1,700 calls.

![Two-part comparison of the 124.9M overnight burst. Top: the bill sees 2.2M fresh tokens plus 122.7M discounted cached tokens as a tiny bill, while the cap counts all 124.9M at full weight. Bottom: DeepRelay Base (125M per 7 days) hits 100 percent and locks out with HTTP 429 in 2 hours 18 minutes, while DeepRelay Plus (625M per 7 days, 5x) puts the same burst at 20 percent with alerts at 50 and 80 percent.](/images/posts/my-cheap-ai-plan-ran-out-in-one-night-cap.png)

*Same overnight burst (124.9M tokens, 98% cached): tiny on the bill, 100% of the 125M Base cap, and 20% of the 625M Plus cap.*

## What I changed

There were four fixes, and they came in the order you would expect from
someone who had just been locked out.

When the cheap model returns that 429, the subagent now moves to a second
model, then a third. I did not want to trust this on paper, so it got tested
with the plan actually empty. The log shows the rate-limit error, then the
switch to the next model about a hundredth of a second later.

My usage report counts in the cap's tokens. A small read-only script prints
calls, fresh input, cache reads and output for the last day and the last seven
days, and adds fresh input and cache reads together before comparing them to
the cap, since that is the sum the cap counts. A second report breaks usage
down by provider, model and role, so I can see which kind of subagent is
doing the heavy re-reading.

That second report can push a notification to my phone at 50 percent and 80
percent of any cap, once per level, and re-arms when usage drops. The caps
live in one table in the docs, not in the code, so changing plans means
changing one row.

I moved to DeepRelay's next tier, which has five times the weekly input. I
also told subagents to compress their conversation sooner, at 35 percent of
the context window (the amount of text the model can hold at once), with a
target of under 85,000 tokens of input per call on average. That threshold
was a real config value when I set it; the live profiles now use 50 percent.
I did not cap how many turns an agent gets. Cutting turns would save tokens by
making agents quit halfway through a job, and then I would pay again to redo
it.

## What I check before trusting a budget

If you are putting agents on any plan with a token allowance, the order I
would go in starts with the plan's terms, which answer one question in a
sentence: does the cap count cached input, and at what weight? From there it
is one real session, measured fresh and cached separately, multiplied by how
many sessions you run in a week. If that number is near the cap, you will
hit it, no matter how small the bill looks.

Then build the boring parts before you need them: a report in the cap's own
tokens, an alert well before the limit, and a fallback you have watched work
with the plan empty. I have all three now because I skipped them the first
time.

The price tells you what a token costs. The cap tells you how many you get.
