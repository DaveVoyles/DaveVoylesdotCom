+++
date = "2026-10-22T10:00:00-04:00"
draft = false
title = 'The match that came back as no: a tiny yes-or-no check that quietly gave the wrong answer'
author = 'Dave Voyles'
description = 'A merge guard found the author in the commit history and still reported no match. A bash setting called pipefail turned a correct grep into a quiet failure, and the guard read that failure as permission to merge.'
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

Picture a door guard with a guest list. The guard does not hold the list; an assistant reads it aloud, name by name. Halfway down, the guard hears the name they are meant to turn away, says "got it, stop reading," and the assistant is cut off mid-sentence. The assistant reports the interruption to the manager as a failure. The manager reads a failed reading as "nobody on the list," and waves the person in.

Swap the people for small programs and that is what one of my merge guards did. The guard itself got the right answer first.

I run a set of checks around my AI coding assistants. One of them, a script
called `self-merge-guard.sh`, had a single job: if the agent that opened a pull
request tried to merge it, stop it. A **pull request** is a proposed change
waiting for approval, and the author does not get to be the approver. Under a
heavy test run, that guard started getting the wrong answer. It found the
agent's own commit in the session history, then reported that the agent had
written nothing, which is the one answer that lets the merge through. It found
the match and still reported no match.

That guard was retired on 2026-11-24. The landing policy moved to
author-lands-on-green, where the author lands its own pull request once the
checks are green and a code change carries a fresh read from another trusted
login, so the guard no longer exists (`profile/docs/landing.md`). The failure
mode is older than the retirement and is the point of this post.

Nobody was clever here and nothing was hacked. An ordinary line of shell reported the status of the wrong thing. **A guard should fail closed, and "no" because it looked is a different answer from "no" because something broke.**

![Two columns from one question, is the author in the list. Left, what the guard meant: Search, Found yes, Block merge. Right, what the shell reported: grep yes, printf cut off, Pipeline fail, Read as no, Merge passes.](/images/posts/the-match-that-came-back-no-d1.png)

*Same search, two answers. The guard meant "found it, block." The reader of the list was cut off, and the guard took that interruption for "no."*

## How a correct search turns into a wrong answer

In the script, one command prints the commit history and a second searches it. The two are joined with a **pipe**, the vertical bar, which feeds the first command's output to the second. This is the shape:

```bash
set -o pipefail
if printf '%s\n' "$commits" | grep -q "$author"; then
  echo "you wrote this, you don't get to merge it"
  exit 1
fi
```

It reads fine: print the history, search it, block if the author shows up. Take the long-list case. The searcher finds the author on an early line, exits 0, and closes its input, exactly as `grep -q` is written to do. The printer still has thousands of lines to write, gets SIGPIPE on the next one, and dies.

Normally that would not matter, because a pipeline reports only the exit status
of its last command, and the last command exited 0. But I run `set -o pipefail`
in these scripts, on purpose, because I want failures loud. With `pipefail` on,
the pipeline's status is the status of the **rightmost** failing command, so it
reports the SIGPIPE failure from `printf`. The guard saw a non-zero exit, read
it as "no match," skipped the block, and let the merge through.

| Step | What the guard meant | What the shell reported |
| :--- | :--- | :--- |
| Search the history | Is the author in here? | Found, exited 0 |
| Finish printing the history | Not part of the question | Cut off by SIGPIPE, exited non-zero |
| Report the whole pipeline | Yes, block the merge | Failure, so "no match" |
| Decide | Stop the author | Let the author through |

Every piece behaved as documented. The bug lived in the gap: "the reader got interrupted" and "the name wasn't there" arrive as the same answer.

## Why it hid for so long

It mostly does not happen with short lists. A few lines fit into the pipe buffer all at once, so the printer exits before the searcher closes, and nothing is left to receive SIGPIPE. The bug needs long input and the right timing, which is the worst kind, because it passes every quick test.

That is how it surfaced. A test suite that tries to sneak merges past the guard started failing different rows on different runs while the full test gate loaded the machine. A test that passes and fails with nothing else changed usually means the test is wrong. This time the guard was, and a test is a better place to find that than a real merge.

To check I was not telling myself a story, I reran the shape on a stock Linux box with a couple hundred thousand lines and the match on the first one. The piped version said "no match" on all 50 runs. Handing the searcher the same text directly said "match" on all 50. With three lines, the piped version was fine every time.

![Two lanes. Break: grep exits early, printf has no reader, pipefail reports fail, the guard reads no, and the merge passes. Fix: a here-string, one status to read, Block merge, with a lint that keeps the old pattern out.](/images/posts/the-match-that-came-back-no-d2.png)

*The "no" came from the reader of the list, not from the search. Hand the searcher the text directly, read its own exit status, and let an automatic check keep the pipe from coming back. A here-string, `<<<`, is bash handing a command its input directly, with no second process involved.*

## The fix, and the part that keeps it fixed

The first repair is small: stop piping, and give the searcher the text through a here-string. With no second command printing, nothing can be cut off.

Once you know the shape, you go looking, and the same pattern sat in a handful
of other guards: one that decides whether to stay quiet at session start, one
that allows read-only help lookups, a few that check file paths. All of them
were one busy afternoon away from answering the wrong question. The guard in
this story had already moved to `grep -c` (still piped) to avoid the early
exit, while the other hooks in the set moved to here-strings, a safer form. The
change I shipped moved the rest over and added a **lint**, a check that reads
those scripts and fails if anyone writes `| grep -q` again. It carries its own
bad and good examples, so it proves it catches the pattern and leaves the fix
alone. A fix that depends on everyone remembering a blog post has an expiration
date.

## Not found isn't the same as broken

What shipped removed the SIGPIPE problem, but it never followed the rule at the top of this post. `grep` has three exit statuses: 0 for a match, 1 for reading all the input with no match, and 2 for an error. A bare `if grep -q` test folds status 2 into status 1, so a broken search reads as "not found," and not found means allow. A reviewer of this post proved it by setting the author name to a lone bracket, which made `grep` fail with a regex error, and even the fixed version waved the merge through.

The stricter version, the one that reads all three exit statuses and blocks on status 2, was designed but never shipped before the guard was retired on 2026-11-24. That one extra branch is the rule itself: if the search never gave an answer it could stand behind, the guard says no.

![Three grep exit statuses — Status 0 match, Status 1 no match, Status 2 search broke — compared across the shipped if grep -q check that folds Status 2 into allow merge and the strict fail-closed version that blocks on Status 2.](/images/posts/the-match-that-came-back-no-pipefail.png)

*Three answers from a search, and two ways a check can sort them.*

## What to ask your own team

You do not need to read a line of script to use any of this. Any automated gate that decides whether something is allowed through has the same weak spot, and the questions are short.

1. When the check itself breaks, does it let things through or hold them back?
2. Can it tell "I looked and it wasn't there" from "something failed while I was looking"?
3. Did anyone test it with very large input, or only with a tidy example?
4. Is there an automatic check that stops the same mistake from being written again?

Agents will happily write the pattern they have seen a thousand times, and so will I. A safety check that stays quiet when it breaks is waiting for a busy day, so make sure that when it cannot tell, it says no.
