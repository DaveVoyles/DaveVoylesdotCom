+++
date = "2026-12-07T08:00:00-05:00"
draft = false
title = 'One stuck lock nearly froze all my work'
author = 'Dave Voyles'
description = "My merge tool took its lock as an empty directory and had no way to release it if it crashed. One restart at the wrong moment would have blocked that change forever. The fix was to record the holder's pid in the lock and check whether that process is still alive."
categories = ['Programming', 'AI']
tags = ['AI agents', 'automation', 'agent tooling', 'ops', 'Pattern']
topics = ['Tech', 'AI and Agents']
stop = "run"
post_kind = "story"
cover_object = "door-sign"
[cover]
image = "/images/posts/the-lock-that-outlived-its-owner-drawn.svg"
social = "/images/posts/the-lock-that-outlived-its-owner-drawn-social.png"
alt = "Door sign on a pale amber background."
caption = "A lock that only says \"busy\" can't tell you whether anyone is still busy."
+++

A lock that only records that someone is holding it cannot tell you whether
that someone is still there. Mine was an empty directory, and nothing had
broken yet: it would have taken one badly timed restart to freeze every merge
in my tools until a reviewer pointed at the gap.

Here's the setup. My AI coding assistants don't merge their own work by hand. They run a small script of mine that checks a change, merges it, and tidies up afterwards. The assistants are only allowed to wait about two minutes on any one command, and a careful merge can take longer than that, so the script learned to work in the background. An assistant starts it, walks away, and checks back later to ask whether the change was merged.

Background work needs a lock, because you never want two copies merging the same change at once. Programmers call that a **lock**. The merge script then took the simplest kind there is. It created an empty directory with `mkdir`, and any other copy that saw the directory knew to stay out. When the work finished, the script deleted the directory. That `mkdir` lock with a pid file is still what three fleet tools use today: `agent-push.sh`, `stranded-work` and `worktree-sweeper`, all through `lib/mkdir-lock.sh`. `fleet/bin/land` takes no lock of its own.

That works until the script dies before it can clean up. If the computer restarts in the middle of a merge, the directory stays behind with nobody working under it. From then on, every attempt to merge that change would be refused, politely and forever, by a lock nobody was coming back to remove.

**A lock should record who is holding it, so the next process in line can check whether that process is still alive.**

![Three states of a mkdir lock with a pid file: live holder exits 5, dead holder clears and retries, and missing pid file clears or waits out the stale window](/images/posts/the-lock-that-outlived-its-owner-states.png)

*The lock is one directory and one pid file. The liveness question is one `kill -0` against the process table.*

## Put the pid in the lock

The fix is small. When the script takes the lock, it also writes its own process ID into `$lock/pid`, the number the computer hands to every running program. The next process that finds the lock held reads that file.

Now when another copy finds the lock held, it has something to check. It reads the number and asks the computer a yes or no question with `kill -0`: is that process still running? If the answer is yes, it prints `already running` and exits with code 5, and the caller comes back later. If the answer is no, it knows the lock is stale. It removes the lock, writes a line to stderr saying what it cleared and whose pid was in it, and gets on with the job. A lock whose pid file was never written is cleared the same way, straight away.

That log line matters more than it sounds. On the day something odd happens, I can see that a lock was cleared and why, instead of guessing.

| What's going on | Lock with no pid | Lock with a pid file |
| :--- | :--- | :--- |
| Someone really is working | Wait | Print `already running`, exit 5, retry later |
| The holder died, or the computer restarted | Wait forever | See that the pid is gone, clear it, carry on |
| The lock directory exists but the pid file was never written | Wait forever | Clear it at once and carry on |

The table describes the code box below. The current library, `lib/mkdir-lock.sh`, differs on the last row: with no pid file to judge, it waits out the stale window before clearing the lock.

For the engineers reading along, this is the heart of it, trimmed from the real script. Everyone else can skip the box.

```bash
take_lock() { mkdir "$lock" 2>/dev/null && echo $$ > "$lock/pid"; }

if ! take_lock; then
  held=$(cat "$lock/pid" 2>/dev/null)
  case "$held" in ''|*[!0-9]*) held='';; esac      # not a number? treat as unknown
  if [ -n "$held" ] && kill -0 "$held" 2>/dev/null; then
    echo "already running (pid $held)" >&2; exit 5
  fi
  echo "clearing a stale lock (pid ${held:-unknown} is gone)" >&2
  rm -f "$lock/pid"; rmdir "$lock" 2>/dev/null
  take_lock || { echo "already running" >&2; exit 5; }
fi
```

## The hand-off I almost missed

One part of this fooled me at first.

When the script runs in the background, the process that takes the lock isn't the process that does the work. The first one is a starter. It takes the lock, kicks off a worker, and exits straight away, because getting out of the way is the whole point of background work.

If the lock carried the starter's pid, the very next check would look for the starter, find it gone, and decide the lock was stale, all while the real worker was still in the middle of a merge. So right after the worker starts, the script rewrites `$lock/pid` from the starter's pid to the worker's.

{{< motion-figure gif="/images/posts/the-lock-that-outlived-its-owner-fig2-pid-handoff.webp" still="/images/posts/the-lock-that-outlived-its-owner-fig2-pid-handoff-final.png" width="1440" height="700" alt="Two lanes comparing a background lock without and with pid hand-off. Without hand-off, the launcher exits and a second run reads a dead pid while the worker is still merging. With hand-off, the pid file is rewritten to the worker's pid and the second run backs off." >}}

*The starter takes the lock and exits. Unless the pid file is rewritten to the worker's pid, the next run reads a dead pid and enters a merge that is still running.*

## What this doesn't fix

I'd rather tell you than have you find out. While the fix was being reviewed, a reviewer found a smaller gap inside it. If two copies show up at the same moment and both see a stale lock, both can decide it's theirs to clear. The window for that is tiny, and it's written down as follow-up work, but it isn't closed. For something that many jobs use at once, I'd reach for a kernel lock, such as Python's `fcntl.flock`, instead of a directory with a pid file in it. macOS has no `flock` command-line tool, which is why the fleet's Python tools call the library function directly.

There's also an assumption baked in. Every copy of my script runs under the same user account on the same computer. If that weren't true, the "is that process still running?" question could come back with a wrong no, and a second copy would start a merge that was still going. The current library now reads another user's live process as alive, so that gap is closed there.

And then there were the tests. The fix came with four of them, and only one covers the normal case where someone really is busy. The other three are about a worker that left a mess behind. At the time those tests weren't part of the checks that run automatically, so they only ran when somebody remembered. Both lock test files, `test-mkdir-lock.sh` and `test-parity-mkdir-lock.sh`, are in `run-gates.sh` today, so the automatic suite runs them now.

## What to ask your own team

You don't need to read a line of script to use this. Any system that does work in the background holds locks somewhere, and the questions are the same.

1. When a job dies halfway, what releases its lock?
2. Does the lock record who holds it, or only that someone does?
3. Can the next job tell a live holder from one that is gone?
4. If a job hands its work to a helper, does the lock follow the work?
5. When a stale lock gets cleared, is that written down anywhere?
6. Are the failure cases tested automatically, or only when someone remembers?

A lock that only records "held" will eventually be wrong, and the fix costs one pid file. Write down who holds it, and the next process in line can tell the difference between a holder that is working and one that is gone.
