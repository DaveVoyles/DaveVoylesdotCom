+++
draft = false
date = "2026-12-31T00:05:00-05:00"
title = 'My pull request was green before its tests had started'
author = 'Dave Voyles'
description = "Over two days my tools called a pull request \"green\" the wrong way three times. An old failed run blocked a good change, a check that hadn't started counted as a pass, and a test that caught a real problem had no power to stop the merge. Here's the one rule I use now."
categories = ['Programming', 'AI']
tags = ['How-to', 'CI', 'automation', 'AI agents']
topics = ['Tech', 'AI and Agents']
stop = "check"
post_kind = "story"
cover_object = "traffic-light"
[cover]
image = "/images/posts/green-before-it-started-drawn.svg"
social = "/images/posts/green-before-it-started-drawn-social.png"
alt = "Traffic light on a pale pink background."
caption = "The line had the all-clear. Nothing had started."
+++

Between November 30 and December 1, the tool that does the merge for us refused the same pull request twice, and both times it was right. Another tool of mine had called that pull request "green" while the real tests hadn't even started. (A pull request is a proposed change waiting for approval.) Over those two days I got the question "is this pull request green?" wrong three different ways.

Picture a half-printed pre-flight checklist. One tick, no crosses, and someone calls the plane ready. That was my tool.

AI agents ask it all day long and act on the answer, where a person would have glanced at the merge button. When the answer is wrong, everything keeps running: a good change sits there refused, or a change moves ahead before anything has tested it.

A required check is one your team has marked as the one that must pass before a change can merge. The rule I ended up with is this: **green means the newest run of every check you require has finished and passed, and nothing is still waiting to start.** Zero checks isn't green, skipped isn't a pass, cancelled is a failure, and a check you don't require is only a suggestion.

{{< once title="What green means" >}}
Only one answer is a pass.

- {blocked}\
  Blocked\
  Any required check failed or was cancelled?\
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
  Zero checks, or only skipped ones?\
  **Wait** {review}
{{< /once >}}

*Only one of these is green.*

> In short: green should mean every required check has run and passed on its newest try, with nothing still waiting to start.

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
    - **merge still open**
{{< /once >}}

*Three ways the answer can be wrong. In each list, "gates" is the required check that runs the real tests, and "triage" is a quick early one. Left: an old failure still on the sheet. Middle: a required check that hasn't shown up yet. Right: a red check nobody had to respect.*

{{< once title="Three wrong answers" >}}
What the tool answered.

- **Old failure still on the sheet**\
  The newest try had passed.\
  Answered **No** {blocked}\
  Should have said **Green** {verified}\
  Blocked, friendlier kind
- **Required check not started**\
  It had no line on the sheet yet.\
  Answered **Green** {verified}\
  Should have said **Wait** {review}\
  Review, not a pass
- **_Red_ {blocked} check nobody had to respect**\
  Answered **Green** {verified}\
  The failure was not required, so it could not stop the merge.
{{< /once >}}

*What the tool answered, and what it should have answered.*

## The old failure that wouldn't leave the sheet

The first mistake said no when the answer was yes, which is the friendlier kind of red, since it only wastes time. A pull request failed its main check once, somebody ran it again, and the second try passed. The tool that does the merge for us still refused, saying a check was failing.

GitHub keeps both tries, the failure and the later success, as two lines with the same name. The tool counted every line, saw a failure, and said no. A change that ever needed a second try could never merge. The fix is to keep only the newest line for each check and ignore its older attempts.

The wait tool, the helper that sits until every check has settled and then answers, was brand new that morning, and it shipped with the same mistake. One fix covered both tools that evening.

Here's the rule most of us would write first ("no failures means green") next to the rule from above. Each row is a made-up sheet, and "gates" is the one required check.

| Case | Naive rule | Fixed rule |
|---|---|---|
| Second try: old gates failure, newer gates success | red | green |
| Not started: only triage passed, gates has no line yet | green | wait |
| Zero checks: nothing at all | green | wait |
| Cancelled: gates was cancelled | green | red |
| Skipped only: gates was skipped | green | wait |
| Newer failure: old success, newer failure | red | red |
| Done: triage and gates both passed | green | green |

The second-try row is the first rule being too strict. Four others are it saying green when nothing useful has passed, and that direction hurts.

## Green before anything ran

The second mistake was the dangerous kind. A different wait tool said a pull request was green while its required check, the one that runs the real group of tests, hadn't even started.

When you send a change to GitHub, it lines up the jobs that should run on it. A job still in line usually has no line on the sheet yet. It isn't listed as waiting, it just isn't listed. For a little while the only line was a quick triage check that had already passed, so the wait tool reported green. The tool that does the merge for us knows which checks are required, so it refused, and refused again when the agent tried a second time. If it had been as trusting, the change would have merged before its real tests ran.

{{< once title="Green before anything ran" >}}
1. ✓ triage · passed\
   ◌ gates · queued, no row yet · required\
   **old wait tool: *green* {verified}**
2. **fixed wait tool: *wait* {review}**
3. gates · in progress · required
4. ✓ gates · passed · required\
   **fixed wait tool: *green* {verified}**
{{< /once >}}

*A queued job has no line yet. The old wait tool read one passing check as green. The fixed tool waits until the required check has run and passed.*

Now every required check has to be on the sheet and passing, and nothing for that change can still be queued or running. When I replayed the fixed tool against that same pull request while its checks were still queued, it said it had timed out waiting, where the old version had said green. That's right, since the tool really didn't know yet. A change with no checks at all, maybe because a job never triggered, used to look like a change with no failures. Now it's never green.

## The test that caught it and couldn't stop it

The third mistake was on my own website.

On November 30 the site's content tests caught a real problem on a draft post: an oversized cover image. They ran as a separate job, though, and that job wasn't a required check. So the tests went red, the required checks stayed green, and nothing stood between that draft and a merge. If it had merged, the same tests would have failed later in the deploy, after the change was already on the main branch. That's an annoying time to learn about it.

The fix, which went in on December 1, moved the content tests into the build check the site already requires, so they run before the site is built, the same gates the deploy runs. I raised that check's time limit from five minutes to ten (the tests took about a minute), and I deleted the separate job so there was one place to look instead of two that could disagree.

Sometimes a check that isn't required is one you meant to leave optional. Make that choice on purpose, because a red check nobody must respect looks just like one that blocks. My last post, ["All my checks passed, and the build still broke"](https://davevoyles.com/posts/ci-that-only-checked-what-you-touched/), was about checks that ran the wrong tests. This one is about reading the checks that did run.

## For the engineers: the rule as code

Everyone else can skip the box. It is the rule written for a computer to follow. It keeps the newest run of each check and applies the rule in order. I ran it against the seven made-up cases from the table above, and it gave the "fixed" column.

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
#    Then drop checks that aren't required, so a suggestion can't turn it red.
[.check_runs[]] | group_by([.app.id, .name]) | map(max_by(.id))
| map(select(($required | length) == 0 or (.name as $n | any($required[]; . == $n))))
| . as $runs
| ($runs | map(state)) as $states
# 2. If the newest run of a required check failed or was cancelled, it's red.
| if any($states[]; . == "fail") then "red"
# 3. Anything still queued or running means not yet.
  elif any($states[]; . == "wait") then "wait"
# 4. Every required check has to be there and passing. A check that
#    hasn't started has no row at all, so a missing name means wait.
  elif any($required[]; . as $n
         | ($runs | map(select(.name == $n and (state) == "pass")) | length) == 0)
    then "wait"
# 5. Zero checks, or only skipped ones, is not green.
  elif ($states | map(select(. == "pass")) | length) == 0 then "wait"
  else "green" end
```

My rule is stricter than GitHub's in one place. GitHub's docs say a required check can be successful, skipped or neutral and still let you merge. If the only thing that "passed" was skipped, nothing ran, and I'd rather wait than merge on that.

## Questions before you trust a green light

If only people read your merge button, these mistakes cost a few confused minutes. Once a script or an agent acts on green, it follows whatever the definition says on every run. Before there was a shared wait tool, my agents each wrote their own repeated checks, and some of those checks read a cancelled run as a pass. Now the docs point every wait on checks at the shared tool.

Questions worth asking, no code required:

1. Who decided what "green" means, and is it written down in one place that every script and agent uses?
2. When a check is run twice, which result counts?
3. If a required check hasn't started yet, does the answer say "wait" or "fine"?
4. Does a change with zero checks, or only skipped ones, ever count as passing?
5. Is every test you care about a required check, or is some of it advice that looks like a gate?

A pull request isn't green because nothing has failed yet. It's green when the newest run of everything you require has finished and passed, and nothing else is still on its way.
