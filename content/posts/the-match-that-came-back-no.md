+++
date = "2026-10-22T10:00:00-04:00"
draft = false
title = 'The match that came back as no: a tiny yes-or-no check that quietly gave the wrong answer'
author = 'Dave Voyles'
description = 'A safety check found the problem and still reported all clear. One bash setting turned a correct search into a quiet "no", and the check could have let through the very merge it was built to stop.'
categories = ['Programming', 'AI']
tags = ['Build-log', 'bash', 'shell', 'guards', 'ops', 'AI agents']
topics = ['Tech', 'AI and Agents']
thumb = '/images/posts/the-match-that-came-back-no-thumb.png'
stop = "check"
post_kind = "story"
cover_object = "velvet-rope"
[cover]
image = '/images/posts/the-match-that-came-back-no-drawn.svg'
social = '/images/posts/the-match-that-came-back-no-drawn-social.png'
alt = 'Velvet rope on a pale pink background.'
caption = 'The check found the name. The report that reached the guard said something else, and the guard believed the report.'
+++

Picture a door guard with a guest list. Instead of holding the list, the guard has an assistant read it aloud, name by name. Halfway down, the guard hears the name of the person they're supposed to turn away, says "got it, stop reading," and the assistant is cut off mid-sentence. The assistant then tells the manager, "I was interrupted, something went wrong." The manager hears that as "nobody on the list," and waves the person in.

Swap the people for small programs and that's very nearly what one of my safety checks did. The strange part is that the guard did everything right.

I run a handful of small checks around my AI coding assistants, and one has a simple job: if the assistant that wrote a pull request tries to merge it, stop it. A **pull request** is a proposed change waiting for approval, and the whole point is that the author doesn't get to be the approver. Under a heavy test run, that check started getting the wrong answer. It found the assistant's own work right there in the session's history, then reported that the assistant had written nothing, which is the one answer that lets the merge through. The check had found the problem and still reported all clear.

Nobody was clever here and nothing was hacked. An ordinary line of script was telling the truth about the wrong thing. **A guard should stop rather than guess, and "no" because it looked is a very different answer from "no" because something broke.**

{{< once title="Meant vs reported" >}}
**Is author in list?**

- **What it meant**
    1. Search
    2. Found: yes
    3. Block merge
- **Shell reported**
    1. grep: yes
    2. printf: cut off
    3. Pipeline: fail
    4. Read as no
    5. Merge passes
{{< /once >}}

*Same search, two answers. The guard meant "found it, block." The reader of the list was cut off, and the guard took that interruption for "no."*

## How a correct search turns into a wrong answer

In the script, the assistant is a command that prints the commit history, and the guard is a second command that searches it. Programmers connect two commands like that with a **pipe**, the vertical bar character, which feeds whatever the first one prints straight into the second, like a hose between two buckets. If you're an engineer, this is the shape. Everyone else can skip the box.

```bash
set -o pipefail
if printf '%s\n' "$commits" | grep -q "$author"; then
  echo "you wrote this, you don't get to merge it"
  exit 1
fi
```

It reads fine: print the history, search it, block if the author shows up. Now take the long-list case. The searcher finds the author on an early line, answers "yes," and stops listening, exactly as it was asked to. The printer still has thousands of lines to go, finds nobody on the other end, and dies with a failure.

Normally that wouldn't matter, because a chain of steps like that reports only how its last step did, and the last step said yes. But I had turned on a setting in the scripting language that makes any failed step count as a failure, on purpose, because I want failures to be loud. With it on, the chain reports a failure if any step failed. The guard saw "failure," read it as "no match," skipped the block, and let the merge through.

| Step | What the guard meant | What the shell reported |
| :--- | :--- | :--- |
| Search the history | Is the author in here? | Found, and said yes |
| Finish printing the history | Not part of the question | Cut off, and failed |
| Report the whole chain | Yes, block the merge | Failure, so "no match" |
| Decide | Stop the author | Let the author through |

Every piece behaved as documented. The bug lived in the gap, where "the reader got interrupted" and "the name wasn't there" come out of the same door.

## Why it hid for so long

It mostly doesn't happen with short lists. A few lines fit into the pipe all at once, so the printer is finished before the searcher even reads the match, and nobody is left to cut off. The bug only shows up with long text and the right timing, which is the worst kind, because it passes every quick test.

That's how it surfaced for me. A set of tests that tries to sneak merges past the guard started failing different cases on different runs while the machine was busy. Tests that pass and fail with nothing else changed usually mean the test is wrong. This time the guard was, and a test is a much better place to find that than a real merge.

To check I wasn't telling myself a story, I reran the same setup on a plain Linux box with a couple hundred thousand lines and the match on the first one. The piped version said "no match" on all 50 runs. Handing the searcher the same text directly said "match" on all 50. With three lines, the piped version was fine every time.

{{< once title="Where the no came from" >}}
- **Break**
    1. grep exits early
    2. printf: no reader
    3. pipefail: fail
    4. Guard reads no
    5. Merge passes
- **Fix**
    1. Here-string
    2. One status
    3. Block merge
    - Lint
{{< /once >}}

*The "no" came from the reader of the list, not from the search. Hand the searcher the text directly, listen to its own answer, and let an automatic check keep the pipe from coming back. (A "here-string" is bash's way of handing a command some text directly, with no second command involved.)*

## The fix, and the part that keeps it fixed

The first repair is small: stop piping, and give the searcher the text directly. With no second command printing, nobody gets cut off.

Once you know the shape, you go looking, and the same habit sat in a handful of other safety checks: one that runs when a session starts, one that allows lookups, a few that check file paths. All of them were one busy afternoon away from answering the wrong question. The check in this story had already been switched to a safer form, so the change I shipped moved those others over and added a **lint**, a small automatic check that reads those scripts and fails if anyone writes the old pattern again. It carries its own bad and good examples, so it proves it catches the habit and leaves the fix alone. A fix that depends on everyone remembering a blog post has an expiration date.

## Not found isn't the same as broken

I want to be straight about what shipped. It removed the cut-off problem, but it doesn't yet follow the rule at the top of this post. The search command really has three answers: it found a match, it read everything and found nothing, or it broke. A plain "if it matched" test folds the third answer into the second, so a broken search reads as "not found," and not found means allow. A reviewer of this post proved it by setting the author name to a lone bracket, which made the search fail outright, and even the fixed version waved the merge through.

The stricter version is the next step, not something my checks do today. It listens to all three answers and blocks on the third. That one extra branch is the rule itself: if the check never gave an honest answer, the guard says no.

{{< once title=`Broke is not "not found"` >}}
The search has three answers.

- Found a match
- Read it all, found nothing
- Broke

**Today · broke falls into "not found"**

* **Not found means allow**\
  A broken search is waved through\
  This is what the check does now

**Next step · not running yet**

- **Listen to all three**\
  Block when the search breaks\
  Not something the checks do today

When it cannot tell, it should say no.

> Today, a broken search is treated as not found, and not found means allow. The next step listens to all three and blocks when the search breaks. That step is not running yet.
{{< /once >}}

## What to ask your own team

You don't need to read a line of script to use any of this. Any automated gate that decides whether something is allowed through has the same weak spot, and the questions are short.

1. When the check itself breaks, does it let things through or hold them back?
2. Can it tell "I looked and it wasn't there" from "something failed while I was looking"?
3. Did anyone test it with very large input, or only with a tidy example?
4. Is there an automatic check that stops the same mistake from being written again?

Agents will happily write the habit they've seen a thousand times, and so will I. A safety check that stays quiet when it breaks is just waiting for a busy day, so make sure that when it can't tell, it says no.
