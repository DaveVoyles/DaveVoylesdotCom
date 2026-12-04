+++
draft = false
date = "2026-12-31T08:00:00-05:00"
title = 'My pull request was green before its tests had started'
author = 'Dave Voyles'
description = "Over two days my tools got \"is this pull request green?\" wrong three different ways. An old failed run blocked a good change, a check that hadn't started yet counted as a pass, and a test that caught a real problem had no power to stop the merge. Here's the rule I use now, with a small jq sketch you can run against your own repo."
categories = ['Programming', 'AI']
tags = ['How-to', 'CI', 'automation', 'AI agents']
topics = ['Tech', 'AI and Agents']
# Glossary exemption: teaching post with five or more new terms ("Words I use" sits after the story starts).
[cover]
image = "/images/posts/green-before-it-started-cover.png"
social = "/images/posts/green-before-it-started-cover-social.png"
alt = "A green status lamp glows over an empty factory assembly line, with still belts and vacant fixtures and no one at the stations."
caption = "The line had the all-clear. Nothing had started."
+++

My merge tool refused the same pull request twice, and both times it was right, because the wait tool that called it green was looking at a check list where the real tests hadn't started yet. I got the question, is this pull request green, wrong three different ways between November 30 and December 1.

In my setup, agents ask whether the pull request is green all day long, and they act on the answer. One waits for checks. Another lands the change. A person would have glanced at the merge box. When they get it wrong, the process keeps running: a good change sits there refused, or a change moves forward before anything has actually tested it, and every log line along the way looks ordinary.

The rule I ended up with is this: **green means the newest run of every check you require has finished and passed, and nothing is still waiting to start.** Zero checks is not green, skipped is not a pass, cancelled is a failure, and a check you don't require is only a suggestion.

![Three check lists. In the first, an older failed gates run sits above a newer passed gates run, and the merge tool answers no. In the second, only a passed triage row is listed, gates is queued with no row yet, and the wait tool answers green. In the third, a failed content tests row is tagged not required, and merge stays open.](/images/posts/green-before-it-started-fig1-three-mistakes.png)

*Three ways the answer can be wrong: an old failure still listed, a required check with no row yet, and a red check nobody had to respect.*

## Words I use

- A **check run** is one row in a pull request's list of checks: a name like "build," a status (queued, in progress, completed) and, once it's done, a conclusion like success, failure, skipped or cancelled.
- A **required check** is a check the repository's branch rules say has to pass before anyone can merge.
- A **rerun** starts a check again on the same commit. The first try doesn't disappear, which turns out to matter.
- A **queued workflow run** is a job GitHub has accepted but not started yet. Until it starts, it usually has no check run at all.
- My **merge tool** is the script agents use to land a change. It refuses when the checks aren't green.
- A **wait tool** blocks until a pull request's checks settle, then reports green, red or "gave up waiting." I used two of these, in different places.

## The rerun that stayed red

The first mistake was a false red, which is the friendlier kind, since it only wastes time. A pull request failed its main check once, somebody reran it, and the rerun passed. The merge tool still refused, saying a check was failing.

The tool read what it was given correctly. When it asked GitHub for the check runs on that commit, it got both attempts back: the failure from the first try and the success from the second, two rows with the same name. It counted every row, saw a failure, and said no. A change that ever needed a rerun could not land at all. GitHub's list endpoint for check runs has a filter whose default is called "latest." The docs only say it returns "the most recent check runs," and I haven't worked out why my reruns came back twice. I still got both rows back after a rerun or a close and reopen, so I wouldn't lean on that name to do the cleanup for you.

I group the rows by the app that posted them and the check's name, then keep only the newest one in each group. My tools use the highest id as "newest," because in my repos ids have always grown with time. GitHub's docs don't promise that. The ids need a look on the repo where the tool will run. I skip `completed_at` because it's empty while a rerun is going, and `started_at` can tie. A check with the same name from a different app stays its own check.

The part I find funny, in the way only your own bugs are funny, is that the wait tool was brand new that morning, and it shipped with the same double counting. One fix covered both tools that evening.

The "naive" column is the rule I'd guess most of us write first, which is that no failures means green. The "fixed" column is the rule from the top. Each row is a made-up list of check runs, with "gates" as the one required check.

| Case | What the check list holds | Naive rule | Fixed rule |
|---|---|---|---|
| Rerun | old "gates" failure, newer "gates" success | red | green |
| Not started | only "triage" passed, "gates" has no row yet | green | wait |
| Zero checks | nothing at all | green | wait |
| Cancelled | "gates" was cancelled | green | red |
| Skipped only | "gates" was skipped | green | wait |
| Newer failure | old success, newer failure | red | red |
| Done | "triage" and "gates" both passed | green | green |

Two of the seven rows agree. The rerun row is the naive rule being too strict. The other four are the naive rule saying green when nothing useful has passed, and that direction hurts.

## Green before anything ran

The second mistake was the dangerous kind. A different wait tool said a pull request was green while its required check, the one that runs the real test suite, hadn't even started.

When you push a commit, GitHub queues the workflows that should run on it. A workflow that's still in the queue usually has no check run yet. It isn't listed as pending, it just isn't listed, which surprised me. So for a little while the check list held one row, a quick triage check that had already passed. From the wait tool's side that was one check and no failures, which it read as green. It reported green, the merge tool (which does read the required list) refused, and it refused a second time when the agent tried again. An agent that trusts that early green goes around in circles. If the merge tool had been as trusting as the wait tool, the change would have landed before its real tests ran.

{{< motion-figure gif="/images/posts/green-before-it-started-fig2-queued-then-green.webp" still="/images/posts/green-before-it-started-fig2-queued-then-green-final.png" width="1600" height="840" alt="A check list with a passed triage row and an empty gates slot, which the old wait tool reads as green. Then a fixed wait tool answers wait until a gates row appears, runs, and passes, and only then answers green." >}}

*A queued job has no row yet. The old wait tool read one passing check as green. The fixed tool waits until the required check has run and passed.*

Green now also needs that no workflow run for the commit is still queued or running. Every check the branch rules require has to be present and passing, so a required check with no row counts as "not yet," never as fine. When I replayed the fixed tool against that same pull request while its checks were still queued, it said it had timed out waiting, where the old version had said green. That timeout is the correct answer, since at that moment the tool really didn't know yet.

A commit with no checks at all, maybe because a workflow didn't trigger, used to look like a commit with no failures. Now it's never green.

## The test that caught it and couldn't stop it

The third mistake was on my own website, and it's the one I'd bet is sitting in more repos than the other two.

On November 30 the site's content tests caught a real problem on a draft post: an oversized cover image. That's exactly what those tests are for. They ran in a separate workflow, though, and that workflow wasn't a required check. So the tests went red, the required checks stayed green, and nothing stood between that draft and a merge. If it had landed, the same tests would have failed later in the deploy, after the change was already on the main branch. That is an annoying time to learn about it.

The fix, which landed December 1, moved the content checks and tests into the build check the site already requires, so they run before the site renders, the same gates the deploy runs. I raised that check's timeout from five minutes to ten (the tests took about a minute, so ten leaves plenty of room), and I deleted the separate workflow so there was one place to look instead of two that could disagree.

Sometimes a check that isn't required is one you meant to leave optional. The choice should be deliberate, or a red check nobody is required to respect looks exactly like a red check that blocks.

My last post, ["All my checks passed, and the build still broke"](https://davevoyles.com/posts/ci-that-only-checked-what-you-touched/), was about checks that ran the wrong tests. This one is about reading the checks that did run.

## Try it on your own repo

This is a simplified version of the rule. My production tool handles more cases (commit statuses, timeouts, the queued-run check). It reads the check runs for a commit, keeps the newest run of each check, and applies the rule in order.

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

A small wrapper fetches both inputs with the GitHub CLI. The required names come from the rules endpoint for the branch, which lists the checks your rulesets require:

```bash
#!/usr/bin/env bash
# Usage: is-green.sh OWNER/REPO SHA [BRANCH]
set -euo pipefail
repo=$1 sha=$2 branch=${3:-main}
required=$(gh api "repos/$repo/rules/branches/$branch" \
  --jq '[.[] | select(.type == "required_status_checks")
         | .parameters.required_status_checks[].context]')
[ "$required" != "[]" ] || { echo "no required checks found" >&2; exit 2; }
gh api "repos/$repo/commits/$sha/check-runs?per_page=100" --paginate --slurp \
  | jq '{check_runs: [.[].check_runs[]]}' \
  | jq -r --argjson required "$required" -f "$(dirname "$0")/is-green.jq"
```

I ran the jq file against the seven made-up cases from the table above, and it gave the "fixed" column. I also ran the wrapper against a real open pull request on my site's repo, which had a skipped review bot, two runs named the same thing and every required check passing, and it answered green. If your branches still use classic branch protection instead of rulesets, the required names live in the branch protection settings instead, and that one call has to change. Either way, the sketch refuses to answer if it finds no required checks.

My rule differs from GitHub's in one place. GitHub's docs say a required check can be successful, skipped or neutral and still let you merge, and my rule is stricter. If the only thing that "passed" was skipped, nothing ran, and I'd rather wait than land on that.

## What I'd decide before trusting green

If only people read your merge box, these mistakes cost a few confused minutes now and then. Once a script or an agent acts on green, it follows whatever the definition says on every run, ahead of any single check.

Before there was a shared wait tool, agents waited on checks by writing their own polling loops, and some of those loops read a cancelled run as a pass while all of them spent the same shared GitHub rate limit. Now the docs point every wait on checks at the shared wait tool.

I'd keep one definition of green in the function every caller uses. Each check is either required or deleted, unless you label it advice. A pull request isn't green because nothing has failed yet. It's green when the newest run of everything you require has finished and passed, and nothing else is still on its way.
