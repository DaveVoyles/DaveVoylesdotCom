+++
date = "2026-11-23T08:00:00-05:00"
draft = false
title = "A private repo is not private work: my nightly recap hid 10 of its 12 items that weren't secret"
author = 'Dave Voyles'
description = 'The first time my nightly recap ran on its own, it marked 10 of its 12 items as too private to write about, though nothing in them was secret. The rule said "private work," and the run read that as "lives in a private folder." Every check still passed.'
categories = ['Programming', 'AI']
tags = ['Build-log', 'privacy', 'automation', 'AI agents', 'checks']
topics = ['Tech', 'AI and Agents']
stop = "control"
post_kind = "story"
cover_object = "folder"
[cover]
image = '/images/posts/private-repo-not-private-work-drawn.svg'
social = '/images/posts/private-repo-not-private-work-drawn-social.png'
alt = 'Folder on a pale coral background.'
caption = 'Ten of twelve stamped private. Nothing in them was secret.'
+++

The first time my nightly recap ran on its own, it marked 10 of its 12 items as too private to write about. Nothing in them was secret.

Think of a mailroom clerk who's told to stamp "confidential" on anything private. The company's building is a private building, so the clerk stamps nearly every envelope, lunch menu included. Nothing leaks, which is the good news. Nothing gets read either, which is the part nobody checks for.

> In short: my unattended recap read "private work" as "private folder" and hid almost everything. The fix was a concrete list of what's sensitive and a warning when too little survives.

Here's my version. Every night, a file gets written that sums up what my AI coding assistants shipped that day. I call it the **recap**, and it has one row per piece of work. Each row carries a yes or no flag for whether it's safe to write about in public. That flag matters because it's where this blog's ideas come from: once a week, my blog bot reads the recap, throws out every row marked private, and turns what's left into a short list of post ideas.

If the flag errs on the cautious side, nothing leaks and nothing gets written. The first part is nice. The second part is less nice.

For a while I built the recap by hand at the end of a long session. Then I set it up to run on its own after midnight, and before I trusted it, I had it do a practice run on a day I had already recapped by hand. Same day, same 27 changes I had accepted that day, same seven projects.

| | Hand-built recap | Unattended run |
| :--- | :--- | :--- |
| Rows | 17 | 12 |
| Marked safe to write about | 16 | 2 |
| Marked private | 1 | 10 |

The unattended version had decided that almost all of my work was too private to talk about. I fixed it that night, and the lesson is one I expect to keep relearning: **a privacy rule has to say what's sensitive, not where it lives, and a filter that throws away almost everything will pass every check you wrote for a filter that leaks.**

{{< once title="One day" tint="split" >}}
27 merged changes

- **Hand-built** {verified}\
  16 of 17 public {94%}\
  *✓ check passed*
- **Unattended run** {review}\
  2 of 12 public {17%}\
  *✓ check passed*
{{< /once >}}

*Same day, same 27 changes I had accepted. The hand-built recap kept 16 of 17 rows public; the unattended run kept 2 of 12. Both passed the checker.*

## What the rule actually said

This one was easy to diagnose because the inputs were identical, and every row in both recaps had valid links. The unattended run grouped the work into fewer, larger rows, which is a fair editorial choice. The only real difference was the flag.

The run even explained itself, and it applied the rule exactly as written.

When I wrote that, I meant private as in personal or sensitive: a hostname on my home network, a key, something about my kids. But six of my seven projects live in private repositories on GitHub, which just means code only I can see. Mine are private because they're personal tooling, not because they hold secrets. So the run had a perfectly reasonable second reading available, "anything in a private folder," and it took it.

## Why every check stayed green

The recap has a checker that runs before the file is saved. It confirms that every row is filled in and every link goes to a real change. Both files passed. Every check I had was written to stop the recap from saying too much. None of them could notice the recap saying too little, because a file with 2 usable rows out of 12 is perfectly well formed. It just doesn't do its job.

{{< once title="Checker" >}}
shape, fields, links

- **Too much** {blocked}\
  broken link\
  ✕ **blocked**
- **Too little** {review}\
  2 of 12 usable {17%}\
  ✓ **passes**
{{< /once >}}

*Every check stopped the recap from saying too much. Nothing stopped it from saying too little. "Usable" here means a row marked safe to write about that links to at least one change I had accepted.*

The cautious failure was cheap this time, because I caught it on a practice run. If it had shipped, the likely outcome wasn't a leak. It was that my weekly idea list would quietly get thinner for a few weeks, I'd assume I'd had a slow stretch, and I'd never find out the recap had been throwing most of my work away.

## The fix

The change had two small parts.

The first was the wording. The rule now starts from the opposite default: my own engineering work is public, whether the folder it lives in is private or public, and where it lives is never the test. A row gets marked private only when writing about it would expose something from a short list: hostnames, addresses or internal links; passwords or keys; family, child or personal data; client or employer confidential material; or unpublished drafts.

{{< once title="The test is what’s sensitive" sides="bad-good" >}}
Where the work lives is not the test.

- *Old test*\
  **Private work**\
  ↓\
  **Anything in a private folder**
- *New test*\
  **A short list of what's&nbsp;sensitive**

> A row is private only when the writing would expose that list.
{{< /once >}}

*The old test was where the work lives. The new test is a short list.*

The second part was a guard for the failure that had no guard. After the checker runs, the recap now counts its rows and how many are usable. If there are at least five rows and fewer than half are usable, it warns me. It's a warning and not a refusal, on purpose. Some days really are mostly sensitive, and I'd rather the recap still land and tell me it looks thin than refuse to save.

I re-ran the practice on the same day. It wrote 14 rows, marked 13 public, and all 13 were usable, which is close enough to the hand-built 16 of 17 for me to stop worrying.

## Two jobs that looked like one

"Is this private" was really two questions sharing one flag. One is whether a piece of work should be written about at all, a judgment about content that belongs on the row. The other is whether the writing will leak names or links that should stay internal. That's a separate black-out step, and in my setup it happens later, when the blog bot turns a row into a post idea and strips out private project names and internal links before anything is drafted. The unattended run folded the second question into the first: it saw a private folder name and marked the whole row private. With the two jobs split, the flag can be generous and the redaction step can be strict.

{{< once title="Two questions, one flag" >}}
They looked like one decision. They are two jobs.

- On the row {human}\
  **Safe to write about?**
- Later {review}\
  **Anything internal in the text?**

↓

- Shared {blocked}\
  **One flag**

The flag can be generous. The black-out step can be strict.
{{< /once >}}

*Two questions were sharing one flag. The flag can stay generous once the black-out is its own step.*

## Signs your filter is too careful

Over-caution is still the cheaper mistake, but it's a quiet one. Nothing alarms, and the cost shows up as posts and fixes you never notice are missing. If you have an automated step that filters for privacy, safety or anything else where "when in doubt, leave it out" sounds responsible, a few habits help:

- **Ask what counts as sensitive, in concrete terms.** "Private work" invites a second meaning. A list of kinds of data doesn't.
- **Ask what's never the test.** Naming the wrong reading is cheaper than hoping nobody picks it.
- **Count what comes out the other end.** If the output drops well below a normal day, someone should hear about it.
- **Practice on a day you already know the answer to.** I only saw 2 of 12 because I had a hand-built 16 of 17 to compare against.

This post came out of that recap, by the way, from a row marked public. If you run a filter that errs on the safe side, go count what survives it this week, and tell me what you find. The opposite failure, a dashboard muting live work just because it was old, got its own post: [Old is not the same as done](/posts/old-is-not-done/).
