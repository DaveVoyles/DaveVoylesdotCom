+++
draft = false
date = "2026-12-31T00:05:00-05:00"
title = 'My pull request was green before its tests had started'
author = 'Dave Voyles'
description = "Over two days in November and December my merge tool refused a pull request whose rerun had passed, a wait tool called one green before its required check had started, and a content test went red with no power to stop the merge. The rule I use now: the newest run of every required check has finished and passed, and nothing is still waiting to start. A jq sketch of it is at the end."
categories = ['Programming', 'AI']
tags = ['How-to', 'CI', 'automation', 'AI agents']
topics = ['Tech', 'AI and Agents']
stop = "check"
post_kind = "story"
cover_object = "traffic-light"
stop_track = "false-greens"
stop_order = 4
story_type = "field-note"
[cover]
image = "/images/posts/green-before-it-started-drawn.svg"
social = "/images/posts/green-before-it-started-drawn-social.png"
alt = "Traffic light on a pale pink background."
caption = "The line had the all-clear. Nothing had started."
+++

Between November 30 and December 1, 2026, my merge tool refused the same
pull request twice, and both times it was right. A wait tool of mine had
called that pull request "green" while its required check, the one that
runs the real test suite, had not even started. Over those two days I got
the question "is this pull request green?" wrong in three different ways.

A check list with one passing row and no failures reads as complete. A
check that has not started yet has no row at all, so the list does not say
anything is missing. That gap is what the wait tool walked into.

AI agents ask whether a pull request is green all day and act on the
answer, where a person would have glanced at the merge button. When the
answer is wrong the run keeps going: a good change sits there refused, or
a change merges before anything has tested it.

A required check is one the branch's rules say must pass before a change
can merge. The rule I ended up with is this: **green means the newest run
of every check you require has finished and passed, and nothing is still
waiting to start.** Zero checks is not green, a skipped required check is
not a pass, cancelled is a failure, and a red check you do not require is
only a suggestion to GitHub's merge button, which would still let it
through. The two tools that enforce this rule read every check, so neither
of them calls a non-required red green either.

The rule lives in two places: the merge tool (`bin/land`) that refuses, and the shared
wait tool (`bin/ci-wait`) that blocks until the checks settle and then reports green, red
or timed out.

{{< once title="What green means" >}}
Only one answer is a pass.

- {blocked}\
  Blocked\
  Any required check failed, was cancelled or was skipped?\
  **Red** {blocked}
- {review}\
  Review\
  Any still queued or running?\
  **Wait** {review}
- {verified}\
  Verified\
  Every required check passed?\
  **Green** {verified}
- {review}\
  Review\
  Zero checks?\
  **Not green** {review}
{{< /once >}}

{{< once across="true" pair="true" >}}
- **Rerun**
    - {blocked}\
      ✕ gates&nbsp;· failed&nbsp;· older&nbsp;· required
    - {verified}\
      ✓ gates&nbsp;· passed&nbsp;· newer&nbsp;· required
    - **merge tool: no**
- **Not started**
    - {verified}\
      ✓ triage&nbsp;· passed
    - {review}\
      ◌ gates&nbsp;· queued, no row yet&nbsp;· required
    - **wait tool: *green* {verified}**
- **Not required**
    - {blocked}\
      ✕ content tests&nbsp;· failed&nbsp;· not required
    - **GitHub: open; tools: no**
{{< /once >}}

*Three ways the answer can be wrong. In each list, "gates" is the required
check that runs the real tests, and "triage" is a quick early one. Left: an
old failure still on the sheet. Middle: a required check that hasn't shown
up yet. Right: a red check GitHub does not block on, which the tools still refuse.*

## The old failure that wouldn't leave the sheet

The first mistake was a false red, the friendlier kind, since it only
wastes time. A pull request failed its main check once, somebody reran it,
and the rerun passed. The merge tool still refused, saying a check was
failing.

GitHub keeps both attempts, the failure and the later success, as two
check runs with the same name. The tool counted every row, saw a failure,
and said no. A change that ever needed a rerun could never merge. The fix
is to keep only the newest run of each check and ignore its superseded
attempts.

The wait tool was brand new that morning and it shipped with the same
double count. One fix covered both tools that evening.

Here is the rule most of us would write first ("no failures means green")
next to the rule from above. Each row is a made-up check list, and "gates"
is the one required check.

| Case | Naive rule | Fixed rule |
|---|---|---|
| Second try: old gates failure, newer gates success | red | green |
| Not started: only triage passed, gates has no line yet | green | wait |
| Zero checks: nothing at all | green | wait |
| Cancelled: gates was cancelled | green | red |
| Skipped only: gates was skipped | green | wait |
| Newer failure: old success, newer failure | red | red |
| Done: triage and gates both passed | green | green |

The second-try row is the first rule being too strict. Four others are it
saying green when nothing useful has passed, and that direction hurts.

The sketch's "wait" on skipped and zero checks is not the whole story in
my live tools. A skipped required check fails in the wait tool and is
refused by the merge tool, and with zero checks the merge tool refuses at
once while the wait tool keeps waiting. Neither is ever green.

GitHub's merge button would still let a red check through when you do not
require it. The tools I run read every check, so neither of them calls a
non-required red green.

## Green before anything ran

The second mistake was the dangerous kind. A different wait tool (`bin/pr-wait`) said a
pull request was green while its required check, the one that runs the
real test suite, had not even started.

When you push a change, GitHub queues the jobs that should run on it. A
job still in the queue usually has no row on the check list yet. It is not
listed as pending; it is not listed at all, which surprised me. For a
little while the only row was a quick triage check that had already
passed, so the wait tool reported green. The merge tool knows which checks
are required, so it refused, and refused again when the agent tried a
second time. If it had been as trusting, the change would have merged
before its real tests ran.

{{< motion-figure gif="/images/posts/green-before-it-started-fig2-queued-then-green.webp" still="/images/posts/green-before-it-started-fig2-queued-then-green-final.png" width="1600" height="840" alt="A check list with a passed triage row and an empty gates slot, which the old wait tool reads as green. Then a fixed wait tool answers wait until a gates row appears, runs, and passes, and only then answers green." >}}

*A queued job has no row yet. The old wait tool read one passing check as
green. The fixed tool waits until the required check has run and passed.*

Now every required check has to be on the check list and passing, and nothing
for that change can still be queued or running. When I replayed the fixed
tool against that same pull request while its checks were still queued, it
said it had timed out waiting, where the old version had said green. That
is right, since the tool really did not know yet. A change with no checks
at all, maybe because a job never triggered, used to look like a change
with no failures. Now it is never green.

The wait tool behind that story got its fix at 09:30 ET on December 1: a
queued workflow run has no check run yet, so green now also needs no
unfinished workflow run for that head and a pass on every check the base
branch's rulesets require.

## The test that caught it and couldn't stop it

The third mistake was on my own website.

On November 30 the site's content tests caught a real problem on a draft
post: an oversized cover image. They ran as a separate job, though, and
that job was not a required check. So the tests went red, the required
checks stayed green, and nothing stood between that draft and a merge. If
it had merged, the same tests would have failed later in the deploy, after
the change was already on main. That is an annoying time to learn about
it.

The fix, which went in on December 1, moved the content tests into the
build check the site already requires, so they run before the site is
built, the same gates the deploy runs. I raised that check's time limit
from five minutes to ten (the tests took about a minute), and I deleted
the separate job so there was one place to look instead of two that could
disagree.

Sometimes a check that is not required is one you meant to leave optional.
Make that choice on purpose, because a red check nobody must respect looks
just like one that blocks. My last post, ["All my checks passed, and the
build still broke"](https://davevoyles.com/posts/ci-that-only-checked-what-you-touched/),
was about checks that ran the wrong tests. This one is about reading the
checks that did run.

## For the engineers: the rule as code

Everyone else can skip the box. This is a simplified version of the rule,
written for a computer to follow. It keeps the newest run of each check
and applies the rule in order. My production tools also read legacy commit
statuses, wait on unfinished workflow runs, and time out. I ran this file
against the seven made-up cases from the table above, and it gave the
"fixed" column.

```jq
# is-green.jq
# Input: the JSON from GET /repos/OWNER/REPO/commits/SHA/check-runs
# Arg:   $required, a JSON array of check names the branch requires
# Output: "green", "red" or "wait"
def state:
  if .status != "completed" then "wait"
  elif .conclusion == "success" then "pass"
  elif .conclusion == "neutral" or .conclusion == "skipped" then "skip"
  else "fail" end;  # failure, cancelled, timed_out, stale, action_required

# 1. Keep only the newest run of each check (the highest id wins).
[.check_runs[]] | group_by([.app.id, .name]) | map(max_by(.id))
| . as $all
| ($all | map(state)) as $all_states
# 2. Anything still queued or running means not yet, even a check you do
#    not require: a queued required job can have no row at all, so a
#    passing suggestion beside a running check is not green.
| if any($all_states[]; . == "wait") then "wait"
  else
    # 3. Drop checks that aren't required, so a suggestion can't turn it red.
    ($all | map(select(($required | length) == 0
                       or (.name as $n | any($required[]; . == $n))))) as $runs
    | ($runs | map(state)) as $states
    # 4. If the newest run of a required check failed or was cancelled, it's red.
    | if any($states[]; . == "fail") then "red"
    # 5. Every required check has to be there and passing. A check that
    #    hasn't started has no row at all, so a missing name means wait.
      elif any($required[]; . as $n
             | ($runs | map(select(.name == $n and (state) == "pass")) | length) == 0)
        then "wait"
    # 6. Zero checks, or only skipped ones, is not green.
      elif ($states | map(select(. == "pass")) | length) == 0 then "wait"
      else "green" end
  end
```

My rule is stricter than GitHub's in two places. GitHub's docs say a
required check can be successful, skipped or neutral and still let you
merge. If the only thing that "passed" was skipped, nothing ran, and I'd
rather wait than merge on that. GitHub's button also lets a red check
through when you do not require it; the tools I run read every check.

## Questions before you trust a green light

If only people read your merge button, these mistakes cost a few confused
minutes. Once a script or an agent acts on green, it follows whatever the
definition says on every run. Before there was a shared wait tool, my
agents each wrote their own polling loops, and some of those loops read a
cancelled run as a pass while all of them spent the same GitHub API quota.
Now the docs point every wait on checks at the shared tool.

Questions worth asking, no code required:

1. Who decided what "green" means, and is it written down in one place
   that every script and agent uses?
2. When a check is run twice, which result counts?
3. If a required check hasn't started yet, does the answer say "wait" or
   "fine"?
4. Does a change with zero checks, or only skipped ones, ever count as
   passing?
5. Is every test you care about a required check, or is some of it advice
   that looks like a gate?

A pull request isn't green because nothing has failed yet. It's green when
the newest run of everything you require has finished and passed, and
nothing else is still on its way.
