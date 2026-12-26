+++
date = "2026-11-23T08:00:00-05:00"
draft = false
title = "A private repo is not private work: my nightly recap hid 9 of its 12 items that weren't secret"
author = 'Dave Voyles'
description = 'The first time my nightly recap ran on its own, it marked 10 of its 12 items as too private to write about. Nine were ordinary engineering work that should have stayed visible; the tenth was an unpublished draft post, right to keep private. The rule said "private work," and the run read that as "lives in a private repository." Every check still passed.'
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
caption = 'Ten of twelve stamped private. Nine of them should not have been.'
+++

The first time my nightly recap ran on its own, it marked 10 of its 12 items as too private to write about. Nine of those ten should not have been: ordinary engineering work of mine. The tenth was an unpublished draft post, which was right to keep private.

Think of a mailroom clerk who's told to stamp "confidential" on anything private. The company's building is a private building, so the clerk stamps nearly every envelope, lunch menu included. Nothing leaks, which is the good news. Nothing gets read either, which is the part nobody checks for.

Here's my version. Every night, a file gets written that sums up what my AI coding assistants shipped that day. I call it the **recap**: a JSON file with one row per piece of work, and on each row a `public` flag saying whether that row is safe to write about. The flag matters because it is where this blog's ideas come from. Once a week, my blog bot reads the recap, drops every row with `public: false`, and turns what is left into a short list of post ideas.

If the flag errs on the cautious side, nothing leaks and nothing gets written. The first part is nice. The second part is less nice.

For a while I built the recap by hand at the end of a long session. Then I set it up to run on its own after midnight, and before I trusted it, I had it do a practice run on a day I had already recapped by hand: October 27, 2026. Same day, same 27 merged pull requests, same seven repositories.

| | Hand-built recap | Unattended run |
| :--- | :--- | :--- |
| Rows | 17 | 12 |
| Marked safe to write about | 16 | 2 |
| Marked private | 1 | 10 |

The unattended version had hidden 10 of the 12 rows, and 9 of those were work I would happily have written about. I fixed it that night, and the lesson is one I expect to keep relearning: **a privacy rule has to say what's sensitive, not where it lives, and a filter that throws away almost everything will pass every check you wrote for a filter that leaks.**

![One day of work, 27 merged pull requests, splits into two recaps. The hand-built recap marks 16 of 17 rows public. The unattended run marks 2 of 12 public. Both pass the check.](/images/posts/private-repo-not-private-work-d1.webp)

*Same day, same 27 merged pull requests. The hand-built recap kept 16 of 17 rows public; the unattended run kept 2 of 12. Both passed the checker.*

## What the rule actually said

The nightly job builds the recap by running a headless Claude Code session over the day's merged pull requests, with a prompt that sets the flag. At the time, the prompt said one thing about it: `public:false for private work`.

This one was easy to diagnose because the inputs were identical, and every row in both recaps had valid links. The unattended run grouped the work into fewer, larger rows, which is a fair editorial choice. The only real difference was the flag. The run even explained itself. Its reading of the rule was not consistent, though: the 2 rows it kept public came from private repositories too (studio and Dvoyles-Skills), so the flag tracked its own judgment rather than a straight test of repository visibility.

When I wrote "private work," I meant private as in personal or sensitive: a hostname on my home network, a key, something about my kids. But six of my seven projects live in private repositories on GitHub, which just means code only I can see. Mine are private because they are personal tooling, not because they hold secrets. So the run had a perfectly reasonable second reading available, "anything in a private repository," and it took it.

## Why every check stayed green

The recap has a checker that runs before the file is saved. It confirms that each row has the fields it should and that the links point at real merged changes. Both files passed. Every check I had was written to stop the recap from saying too much. None of them could notice the recap saying too little, because a file with 2 usable rows out of 12 is perfectly well formed. It just doesn't do its job. Usable here means a row marked safe to write about that links to at least one merged change.

The cautious failure was cheap this time, because I caught it on a practice run. If it had shipped, the likely outcome wasn't a leak. It was that my weekly idea list would quietly get thinner for a few weeks, I'd assume I'd had a slow stretch, and I'd never find out the recap had been throwing most of my work away.

## The fix

The change had two small parts.

The first was the wording. The rule now starts from the opposite default: my own engineering work is public, whether its repository is private or public, and repository visibility is never the test. A row gets marked private only when writing about it would expose something from a short list: hostnames, IPs or internal URLs; secrets or credentials; family, child or personal data; client or employer confidential material; or unpublished drafts.

The second part was a guard for the failure that had no guard. After the checker runs, the nightly script counts the rows and how many are usable. If there are at least five rows and fewer than half are usable, it raises a warning. It is a warning and not a refusal, on purpose. Some days really are mostly sensitive, and I'd rather the recap still land and tell me it looks thin than refuse to save.

I re-ran the practice on the same day. It wrote 17 rows, marked 16 public, and all 16 were usable, the same counts as the hand-built recap, which was enough for me to stop worrying.

## Two jobs that looked like one

"Is this private" was really two questions sharing one flag. One is whether a piece of work should be written about at all, a judgment about content that belongs on the row. The other is whether the writing will leak names or links that should stay internal. That is a redaction job, and in my setup it happens later: the blog bot sweeps private project names out before every handoff and before any pull request, not at the idea stage. The unattended run folded the second question into the first: a private repository name was enough to mark the whole row private. With the two jobs split, the flag can be generous and the redaction step can be strict.

![Pipeline diagram showing two gates on one path. Nightly recap JSON writes rows with a public flag to Gate 1, then the weekly blog-bot reads the JSON, drops public: false rows, turns surviving rows into post ideas and drafts, and Gate 2 runs a private-name sweep before handoff and before any PR. A dashed callout marks the old rule where private-repo rows were dropped early at Gate 1 before the name sweep ever ran.](/images/posts/private-repo-not-private-work-pipeline.png)

*Two gates on one path: the row's `public` flag decides whether a piece of work can be written about at all, and the name sweep decides which names have to come out before a handoff or a PR. The old rule collapsed both into the first gate.*

## Signs your filter is too careful

Over-caution is still the cheaper mistake, but it's a quiet one. Nothing alarms, and the cost shows up as posts and fixes you never notice are missing. If you have an automated step that filters for privacy, safety or anything else where "when in doubt, leave it out" sounds responsible, a few habits help:

- **Ask what counts as sensitive, in concrete terms.** "Private work" invites a second meaning. A list of kinds of data doesn't.
- **Ask what's never the test.** Naming the wrong reading is cheaper than hoping nobody picks it.
- **Count what comes out the other end.** If the output drops well below a normal day, someone should hear about it.
- **Practice on a day you already know the answer to.** I only saw 2 of 12 because I had a hand-built 16 of 17 to compare against.

This post came out of that recap, by the way, from a row marked public. If you run a filter that errs on the safe side, go count what survives it this week, and tell me what you find. The opposite failure, a dashboard muting live work just because it was old, got its own post: [Old is not the same as done](/posts/old-is-not-done/).
