+++
date = "2026-12-25T09:10:00-05:00"
draft = false
layout = "guide"
title = 'Let It Run: what has to be true before your agent works overnight'
author = 'Dave Voyles'
description = "The last stop. Letting an agent work while you are away is not a leap of faith; it is a checklist. A bounded job, a way to watch what it did, a way to stop it, and a cap on what it can spend or change. Plus one small scheduled job you can start this week."
categories = ['Programming']
tags = ['AI agents', 'automation']
topics = ['Tech']
stop = "run"
post_kind = "guide"
cover_object = "lantern"
video_coming = true
[cover]
image = "/images/posts/let-it-run-drawn.svg"
social = "/images/posts/let-it-run-drawn-social.png"
alt = "Lantern on a pale amber background."
+++

For six nights in a row this December, I went to bed with a list of work
queued for my agents, and woke up to a report. Each night the run
finished clean: five changes made, checked, and merged, and the main
copy still passing its checks in the morning. Nothing about that was
luck. It worked because the seven stops before
this one had already happened.

Nobody leaves a new hire alone in the building on day one. By stop 8,
your assistant has a briefing (stop 2), a notebook (stop 3), tools and
keys (stop 4), real work handed over properly (stop 5), checks on the
work (stop 6), and house rules with limits (stop 7). What is left is the
shift itself, and the four things that have to be true before it starts.

## The four conditions

**Bounded.** The job has edges: this list of tasks, this folder, this
much time, and nothing else. A bounded job can finish. An unbounded one
can only stop, usually at the worst moment and for the worst reason. The
briefing habits from stop 2 are what make a job boundable; a task you
cannot describe in a paragraph is not ready to run alone.

**Watchable.** You can see what it did afterwards, step by step, not
just the result it claims. A run you cannot replay is a story you are
choosing to believe. Stop 6 built this: the checks, the evidence, the
report. At night it matters more, not less, because you were not there
for any of it.

**Stoppable.** One action halts the run, and you have tested that action
on a quiet afternoon, not during the incident. Stop 7's house rules
include the stop; this stop adds the rehearsal. A stop you have not
practiced is a hope wearing a uniform.

**Capped.** There is a hard limit on what the run can spend and what it
can change, enforced by the setup itself, not by the agent's good
intentions. Caps that live in an instruction ("do not spend much") fail
the first night the job gets enthusiastic. Caps that live in the
settings hold. The budget side of this has two stories of its own, in
the fold-out below.

{{< switches title="The night shift checklist" >}}
{{< switch label="Bounded" >}}
The job wanders into work nobody approved.
{{< /switch >}}
{{< switch label="Watchable" >}}
You get a result and no way to check it.
{{< /switch >}}
{{< switch label="Stoppable" >}}
Your only brake is unplugging something and hoping.
{{< /switch >}}
{{< switch label="Capped" >}}
One enthusiastic night can spend the month's allowance.
{{< /switch >}}
{{< all-on >}}
> All four on: it can run while you are away.
{{< /all-on >}}
{{< /switches >}}

*Four switches. A run with one of them off is a story at this stop
waiting to be written.*

## Two ways to let it run

**On a schedule.** A small job at a set time: the morning summary, the
nightly tidy, the weekly roundup. Scheduled jobs are the training wheels
and, in practice, where most of the value lives. They are small, frequent,
and easy to check, so trust builds on evidence.

**A long shift.** A list of tasks worked through while you are away,
with the report at the end. This is the December shape above. It earns
its place after the scheduled jobs have run clean for a while, because
the failure modes multiply with the list: one stuck task can hold the
whole queue, and one wrong assumption can repeat across ten tasks before
anyone sees it.

**Which one first?** The schedule, almost always. A scheduled job is
the same small promise kept at the same time every day, which makes it
the easiest work in this guide to check: yesterday's report and today's
sit side by side, and any drift shows. The long shift is a promotion the
setup earns, not a starting point. When the scheduled jobs have run
clean for a week and the reports have stopped surprising you, the
list version is ready to try, with the same four switches on.

## The morning report

The report is the product. A good one fits on a screen and answers three
questions in order: what got done, what got skipped and why, and what
needs you. Here is an example in the shape mine take:

> **Verdict:** clean night.\
> **Done:** five changes, each checked and merged. The main copy
> passes its checks.\
> **Skipped:** one task, because the file it needed is one only I can
> unlock. It is listed, untouched, for tonight if I unlock it.\
> **Needs you:** one decision, on the parked idea from Tuesday. Nothing
> else is waiting.

Read yours the same way every morning: verdict first, then the skipped
list, because skipped-with-a-reason is health and skipped-silently is
how trouble hides. If a report ever reads "nothing to report," ask what
it could not see. That sentence has a story at this stop, and it is not
a comforting one.

{{< toggle title="The morning report" >}}
{{< step label="Done" >}}
> What finished, each with its check beside it.
{{< /step >}}
{{< step label="Skipped" >}}
> What was left alone, and the reason, in one line each.
{{< /step >}}
{{< step label="Needs you" >}}
> The decisions only a person can make. Nothing else should be on this list.
{{< /step >}}
{{< /toggle >}}

*Done, skipped, needs you. If a report cannot be sorted into those
three, it is not finished.*

## What goes wrong at night

Three lessons, one line each, each with its story at this stop:

- A lock nobody released can turn away every later attempt to merge
  that one change, and a lock should say who is holding it.
  [One stuck lock nearly froze all my work](/posts/the-lock-that-outlived-its-owner/)
- A guard you add for one limit can quietly spend another.
  [The timeout that left a sleep behind: how a timed-out test left 1,800 sleeping programs running on my server](/posts/one-sleep-per-test/)
- A watcher that cannot see will report a calm, confident zero.
  [My computer thought I never left my desk](/posts/the-watcher-that-read-zero/)

{{< scrubber title="One night, 11 PM to 7 AM" >}}
{{< step label="11:00 PM" >}}
> 11:00 PM, the list is set and the caps are on.
{{< /step >}}
{{< step label="11:20 PM" >}}
> 11:20 PM, first task done and checked.
{{< /step >}}
{{< step label="1:00 AM" >}}
> 1:00 AM, one task waits: it needs a file only you can unlock.
{{< /step >}}
{{< step label="3:00 AM" >}}
> 3:00 AM, one task skipped, reason logged.
{{< /step >}}
{{< step label="6:30 AM" >}}
> 6:30 AM, the report is written.
{{< /step >}}
{{< step label="7:00 AM" >}}
> 7:00 AM, you read it with coffee.
{{< /step >}}
{{< /scrubber >}}

*Drag through the night. Notice what the night produces besides work: a
trail you can walk back along.*

## Start smaller than feels useful

One job. One week. Read every report.

The instinct is to hand over the whole list the first night the small
job works. Resist it for a week. A scheduled job that runs clean seven
mornings in a row, with reports you actually read, teaches you more
about your setup than a month of daytime use, because it shows you the
edges: what it skips, what it misreads, where your briefing was thinner
than you thought. Widen one notch at a time, and let each notch earn the
next.

{{< try-it >}}
One scheduled, read-only job: a summary of yesterday's changes in one
folder, waiting for you each morning.

1. Pick one folder whose changes you would like reviewed, and write the
   job in one paragraph: what changed yesterday, grouped, with anything
   surprising flagged.
2. Give the agent read-only access to that folder. The job is safe
   because of that permission, not because you asked it to be careful;
   there is nothing in reach for it to change.
3. Set the schedule for early morning, and set where the report lands:
   somewhere you already look, not a new place you will forget.
4. Next morning, check the report against the folder yourself. Three
   mornings of matching reports is your first piece of evidence that
   unattended work can be trusted, a little, on this job.
{{< /try-it >}}

{{< deeper title="How my overnight runs are set up" id="overnight-setup" >}}
Simply, with no machine names: the runs start on a schedule in the
evening. The run works in a separate copy of the project, on a dated
branch, apart from the day's work; one run a night. The
caps are enforced by the runner
that starts the work, not by the agent doing it; when a cap is reached,
the run stops and the report says so. The report lands where my morning
briefing is assembled, so the night's verdict is one of the first things
I read.

The shape arrived through small failures, and some pieces of it are
scars from the stories at this stop.
{{< /deeper >}}

{{< deeper title="The stop switch" id="stop-switch" >}}
One action halts the run. It is tested before it is needed, on a calm
day, the way you test a fire
alarm, and the test is part of the setup, not a chore for later.

Why insist on this in a guide for beginners? Because the time to learn
where the brake is happens to be before the first night you need it. If
your tool has no single stop, the fallback is turning the jobs off at
the source. Know what that does and does not stop: it stops the next
runs from starting, and it does not stop the run already in flight.
Keep the in-flight run small enough that the gap cannot hurt much.
{{< /deeper >}}

{{< deeper title="Budgets: what capped means with an allowance" id="budgets" >}}
Two of my posts carry the budget version of this stop, and they are
shorter than the lesson was expensive. A cheap plan with a weekly
allowance can be emptied by one busy night:
[My bargain AI plan ran out in a single night](/posts/my-cheap-ai-plan-ran-out-in-one-night/).
And several assistants can quietly draw on one shared allowance, in
that case an hourly request allowance on GitHub, so the pot empties
faster than any one of them would empty it alone:
[All my AI assistants were spending from the same wallet](/posts/the-budget-everyone-shared/).
What fixed each one was not a promise to be careful. The first post
lists four fixes: a helper that falls back to a second and third
model, tested with the plan empty; a usage report that counts in the
cap's own unit; phone alerts at 50 and 80 percent of a cap; and a
move to the plan's next tier, with five times the weekly input, plus
compressing conversations sooner. The second post lists four
changes: a floor in front of big reads; a written rule every
assistant reads; lighter background jobs; and an automatic check
that refuses a new script that would spend from the shared wallet.
It also moved the merge tool and the review checker to the other
allowance. The floor alone did not fix it.

None of those fixes is itself a hard limit. The hard limit is the
cap the plan enforces. The fixes are what keep a run from reaching
that cap blind, in the dark, at full speed, which is how the two
stories above started.
{{< /deeper >}}

{{< in-your-tool claude="A schedule is set in the desktop app, which runs the job on your computer while the app is open and the computer is awake, or with `/schedule` in the CLI, which makes one that runs in Anthropic's cloud. Each run opens its own session, and the report lands there." codex="The schedule is set as a scheduled task in the ChatGPT desktop app or on the web, and runs are managed in the Scheduled view; each run reports into a new chat, or back into the same chat if you set it that way." cursor="The schedule is set as an automation, at cursor.com/automations, where you pick a schedule trigger; a cloud agent runs the job away from your machine, and the results go where you choose, such as Slack or a pull request." >}}

## Your move, and the end of the line

That is the whole guide. You met the agent, gave it a map, a notebook,
tools, real work, checks, limits, and finally a night shift. None of
the eight stops asks you to trust the machine. Every one of them asks
you to set things up so trust is beside the point, because the work can
be checked.

Start with one small scheduled job this week. Read its report tomorrow.
That is the entire habit, and it compounds.

---

*This is the last stop. New guides follow the same map; follow along for
the next one.*
