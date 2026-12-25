+++
date = "2026-12-07T08:00:00-05:00"
draft = false
title = 'One stuck lock nearly froze all my work'
author = 'Dave Voyles'
description = "My merge tool put up an \"in use\" sign and had no way to take it down if it crashed. One restart at the wrong moment would have blocked that change forever. The fix was to write a name on the sign."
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

Picture a meeting room with a sign on the door that flips to "in use." Now picture someone flipping it, walking in, and later leaving by the back door without flipping it back. The room is empty, the sign says it's taken, and everybody walks past it for the rest of the day.

I had that exact problem in my own tools, and I didn't see it until a reviewer pointed at it. Nothing had broken yet. It would have taken one badly timed restart.

Here's the setup. My AI coding assistants don't merge their own work by hand. They run a small program of mine that checks a change, merges it, and tidies up afterwards. The assistants are only allowed to wait about two minutes on any one step, and a careful merge can take longer than that, so the program learned to work in the background. An assistant starts it, walks away, and checks back later to ask whether the change was merged.

Background work needs an "in use" sign, because you never want two copies merging the same change at once. Programmers call that sign a **lock**. Mine was the simplest kind there is. The program created an empty folder, and any other copy that saw the folder knew to stay out. When the work finished, the program deleted the folder.

That works until the program dies before it can clean up. If the computer restarts in the middle of a merge, the folder stays behind with nobody working behind it. From then on, every attempt to merge that change would be turned away, politely and forever, by a sign nobody was coming back to flip.

**A lock should say who is holding it, so the next one in line can check whether that someone is still there.**

{{< once title="Plain lock vs a lock with a name tag" tint="arrows" across="true" pair="true" >}}
Review {review}\
**Holder dies**

↓

- Plain lock {blocked}\
  {art folder} {art sign}
    1. Infra {infra}\
       **Directory stays**
    2. Blocked {blocked}\
       **Later run refused**
- Lock with a name tag {verified}\
  {art lock-tag} {art sign-named}
    1. Agent {agent}\
       **Next run reads the pid**\
       `pid 1421`
    2. Review {review}\
       **`kill -0`**
    3. Infra {infra}\
       **Nobody home**
    4. Verified {verified}\
       **Clears the lock and carries on**
{{< /once >}}

*On the left, the sign stays up after its owner is gone, and every later attempt is refused. On the right, the sign carries a name, so the next attempt can check and carry on. The "pid" in the picture is the ID number a computer gives each running program.*

## Put a name on the sign

The fix is small. When the program puts up its sign, it also writes down its own ID number, the pid in the picture, the one the computer hands to every running program. Think of it as signing the "in use" sheet instead of only ticking a box.

Now when another copy finds the sign up, it has something to check. It reads the number and asks the computer a yes or no question: is that program still running? If the answer is yes, it waits its turn, same as before. If the answer is no, it knows the sign is stale. It takes the sign down, makes a note of what it did and whose sign it was, and gets on with the job.

That note matters more than it sounds. On the day something odd happens, I can see that a sign was cleared and why, instead of guessing.

{{< once title="Name on the sign" tint="chain" abreast="true" >}}
1. In use\
   **held by its ID**
2. **Still there?** {verified}

- Yes {verified}\
  Waits
- No {blocked}\
  Rips the tag off\
  Logs&nbsp;cleared\
  Carries on
{{< /once >}}

*The next arrival reads the name and asks whether that program is still there.*

| What's going on | The old sign | The sign with a name |
| :--- | :--- | :--- |
| Someone really is working | Wait | Wait, and say who you're waiting for |
| The worker died, or the computer restarted | Wait forever | See that nobody's there, clear it, carry on |
| The sign went up but the name never got written | Wait forever | Treat it as abandoned, clear it, carry on |

For the engineers reading along, this is the heart of it, trimmed from the real program. Everyone else can skip the box.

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

## The detail I almost missed

One part of this fooled me at first.

When the program runs in the background, the copy that puts up the sign isn't the copy that does the work. The first one is a starter. It puts up the sign, kicks off a worker, and leaves straight away, because getting out of the way is the whole point of background work.

If the sign carried the starter's name, the very next check would look for the starter, find it gone, and decide the sign was abandoned, all while the real worker was still in the middle of a merge. So right after the worker starts, the program crosses out the starter's name and writes in the worker's.

{{< once title="Hand the lock to the worker" tint="arrows" across="true" pair="true" >}}
- Agent {agent}\
  **Launcher takes the lock**

↓

- Agent {agent}\
  **Spawns worker**

↓

- Without the hand-off {blocked}\
  Launcher pid 1421
    1. Infra {infra}\
       **Launcher exits**
    2. Blocked {blocked}\
       **Dead pid**
    3. Review {review}\
       **Second run**
    4. Blocked {blocked}\
       **Barges in**
    5. Agent {agent}\
       **Worker still busy**
- With the hand-off {verified}\
  ~~Launcher pid 1421~~ → Worker's pid 1488
    1. Verified {verified}\
       **Pid file points at the worker**
    2. Infra {infra}\
       **Launcher exits**
    3. Verified {verified}\
       **Second run backs off**
{{< /once >}}

*The starter puts up the sign and leaves. Unless the sign is handed over to the worker, the next arrival thinks the room is empty and walks in on a job that's still running.*

## What this doesn't fix

I'd rather tell you than have you find out. While the fix was being reviewed, a reviewer found a smaller gap inside it. If two copies show up at the same moment and both see an abandoned sign, both can decide it's theirs to clear. The gap is tiny, and it's written down as follow-up work, but it isn't closed. For something that many jobs use at once, I'd reach for a ready-made locking tool from the operating system, instead of a folder with a name in it.

There's also an assumption baked in. Every copy of my program runs under the same user account on the same computer. If that weren't true, the "is that program still running?" question could come back with a wrong no, and a second copy would walk in on a job that was still going.

And then there were the tests. The fix came with four of them, and only one covers the normal case where someone really is busy. The other three are about a worker that left a mess behind. One thing I noted at the time: those tests weren't yet part of the checks that run automatically, so they only ran when somebody remembered to run them. That's its own small lesson.

## What to ask your own team

You don't need to read a line of script to use this. Any system that does work in the background has "in use" signs somewhere, and the questions are the same.

1. When a job dies halfway, what takes its sign down?
2. Does the sign say who put it up, or only that someone did?
3. Can the next job tell a busy owner from one that's gone?
4. If a job hands its work to a helper, does the sign follow the work?
5. When a stale sign gets cleared, is that written down anywhere?
6. Are the failure cases tested automatically, or only when someone remembers?

A sign that only says "in use" will eventually be wrong, and the fix costs one small note. Write down who's holding it, and the next one in line can tell the difference between someone working and someone who left the light on.
