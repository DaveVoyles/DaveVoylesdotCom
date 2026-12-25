+++
title = "Start Here: a map of agents, in plain English"
url = "/start-here/"
# With params.guideMap on, this page is the drawn map and the text below is not
# shown (plan 0009 D16).
guide_map = true
# The graph and the vault are retired; their addresses redirect here (plan 0009).
aliases = [
  "/graph/",
  "/vault/",
  "/vault/hello-vault/",
  "/vault/unity/",
  "/vault/uwp/",
  "/vault/wikilinks/",
  "/vaulttopics/",
  "/vaulttopics/meta/",
  "/vaulttopics/meta/page/1/",
  "/vaulttopics/reference/",
  "/vaulttopics/reference/page/1/",
]
description = "Every post on this site about AI agents, organised into one numbered map: where to start, what each neighbourhood covers, and what to read next. No programming background needed."
+++

This site has a problem, and it is my fault. For six months I have been
writing about AI agents (programs that do work for you, not just chat with
you) as if every reader already ran a small fleet of them. If you do not,
most of these posts land in the middle of a story you never got the start
of.

So here is the start. This page is the map for everything about agents on
this site, organised the same way I organise my own notes: **the number is
the neighbourhood, the name is what it covers.** 00 is where beginners
start. 10 is agents doing everyday work. 20 is staying in control of them,
30 is checking their work, 40 is what happens when things break. 50 is
making things with them, like video. 60 is giving them a memory.

Inside each neighbourhood, posts are listed in reading order, not publish
order. Start at the top of a list and each post assumes only the ones above
it. You can also ignore the order completely and jump straight to the
neighbourhood that matches your problem. That is what the numbers are for.

![A map of this guide: Start Here leads to Agents at Work, then Stay in Control, Check the Work, and When It Breaks. Make Things and Remember Everything branch off Agents at Work](/images/start-here-map.svg)
*The whole guide on one picture. Read left to right, and branch off when something catches your eye.*

## The neighbourhoods at a glance

| # | Name | What it covers |
|---|---|---|
| 00 | Start Here (2, more coming) | Plain-English foundations |
| 10 | Agents at Work (7) | What agents do all day |
| 20 | Stay in Control (8) | Approvals, boundaries, privacy, cost |
| 30 | Check the Work (10) | Tests, checks, reviewers, evidence |
| 40 | When It Breaks (9) | True stories of things going wrong |
| 50 | Make Things (new, first posts coming) | Video and creative work |
| 60 | Remember Everything (2) | Notes, vaults, and maps agents read |

## 00 · Start Here

Plain-English foundations. What an agent is, how it differs from a chatbot,
and one safe first job to give it. This neighbourhood is new and still
being built, on purpose: it should have existed first.

**00.1 · [We're Back](/posts/we-re-back/)**
Why this site went quiet for about six years, and what it is about now.

**00.2 · [Give Your Agent a Map](/posts/give-your-agent-a-map/)**
The one file that stops your AI helper guessing: what to put in it, what
ruins it, and a template you can steal.

**00.3 · What is an agent, actually?** *(planned)*
The true first post in this guide. What an agent is in plain words, how it
differs from a chatbot, and a first task small enough to be safe.

## 10 · Agents at Work

What agents actually do all day once they are past the demo stage: who does
which job, how they hand work to each other, and the machines they live on.

**10.1 · [How I run an agent production system](/posts/agent-production-system/)**
The whole setup on one page: who does what, and where the human still
decides. Read this one first in this neighbourhood.

**10.2 · [From Xbox SLAs to agent fleets](/posts/what-xbox-taught-me-about-ai-agents/)**
What running Xbox-scale launches taught me about running AI helpers:
deadlines, risk, and knowing who owns what.

**10.3 · [Two brains, two jobs: why I split my AI helpers into an engineer and an assistant](/posts/two-ai-helpers-two-jobs/)**
Why one do-everything agent blurred coding and calendar work, and why
splitting the roles fixed it.

**10.4 · [Piloting Muse beside Grok Bot (and why Dad started on Muse)](/posts/trying-a-new-ai-assistant-beside-my-old-one/)**
Trying a new AI assistant next to the one I already run, and what my dad's
first run showed about friendly on-ramps.

**10.5 · [I gave my agents a phone system](/posts/i-gave-my-agents-a-phone-system/)**
My two agents had no way to message each other, so I was carrying notes
between them by hand. This is the fix.

{{< scheduled "10.6" "the-brief-that-never-landed" "coming December 27" >}}My AI waited 27 minutes for a message I never sent{{< /scheduled >}}
My script reported "sent" and the task never arrived. On checking the
receipt instead of trusting the report.

**10.7 · [Twenty-plus containers and agent-operated ops](/posts/where-my-agents-live/)**
The back room where my agents live: twenty-plus small programs, kept tidy,
watched, and restarted safely.

## 20 · Stay in Control

The neighbourhood most people should read second, whatever their job.
Keeping a human in charge: what agents may never do alone, where the
approval lines sit, what stays private, and what the whole thing costs.

**20.1 · [What I will not automate](/posts/what-i-will-not-automate/)**
The lines I will not cross, even when the agent could do the job. If you
read one post in this neighbourhood, read this one.

**20.2 · [Human approval: the merge button still matters](/posts/human-approval-merge-button/)**
Why some steps always wait for a person's yes, and how that yes gets
earned.

**20.3 · [The last click is still yours: why a person, not a program, gives the final approval](/posts/landing-floor-without-a-github-app/)**
The final approval before work goes out, and why a program does not get to
give it.

**20.4 · [A private repo is not private work: my nightly recap hid 10 of its 12 items that weren't secret](/posts/private-repo-not-private-work/)**
A locked project folder is not the same as private work. What my nightly
recap taught me about the difference.

**20.5 · [Don't paste your GitHub key in chat](/posts/dont-paste-your-github-key-in-chat/)**
Why you never paste a password-like key into a chat window, and what to do
instead.

**20.6 · [I asked my software for help and it nearly started spending money](/posts/help-that-nearly-spent-money/)**
Asking a tool how it works should be the safest step there is. On mine, it
nearly started a paid job.

**20.7 · [My bargain AI plan ran out in a single night](/posts/my-cheap-ai-plan-ran-out-in-one-night/)**
A cheap AI plan, one busy night, and the whole week's allowance gone. What
I measure now.

**20.8 · [All my AI assistants were spending from the same wallet](/posts/the-budget-everyone-shared/)**
Every assistant I run was quietly spending from the same pot, so when the
limit hit, it hit everyone at once.

## 30 · Check the Work

The biggest neighbourhood, because this is the part everyone skips. An
agent's work always looks finished. These posts are about how you know
whether it actually is: tests, automated checks, reviewers, and evidence.

**30.1 · [Claim safety: why I only publish numbers I can prove](/posts/claim-safety-evidence-before-metrics/)**
Why I only publish numbers I can prove, and how I check them before they
go out. Start here; it explains the mindset behind the rest.

**30.2 · [Eval gates are not optional theater: how I check an AI's work before I trust it](/posts/eval-gates-not-theater/)**
The checks an AI's work has to pass before I trust it, and why skipping
them is false economy.

**30.3 · [Green checks that hid holes: when every check says "fine" and the work is still broken](/posts/green-checks-that-hid-holes/)**
Every check said fine while a real hole stayed open, until I planted a
failure on purpose to see whether the alarm would ring.

**30.4 · [Tests that never ran now run](/posts/tests-that-never-ran/)**
A broken test sat unnoticed for hours because the file it lived in was
never on the list of things the checks run.

**30.5 · [All my checks passed, and the build still broke](/posts/ci-that-only-checked-what-you-touched/)**
The checks only ran the tests a change seemed to touch, and a stale list
let a real break through.

{{< scheduled "30.6" "green-before-it-started" "coming December 31" >}}My pull request was green before its tests had started{{< /scheduled >}}
My tools called work "green" three times before the tests had even run.
Green is a claim, and claims need evidence.

**30.7 · [Prove the guard before it becomes the floor: test the safety check itself before you rely on it](/posts/prove-hook-before-floor/)**
A safety check nobody has tested is a sticky note with better branding.
How I test the check itself.

**30.8 · [My triage bot was busy and said nothing](/posts/advisory-pr-triage/)**
My sorting bot labelled everything and answered nothing, because a cutoff
was quietly throwing its answers away.

**30.9 · [I tested my AI reviewer on mistakes I already made](/posts/tested-my-reviewer/)**
I stopped judging my AI reviewer by whether its comments felt useful, and
gave it old mistakes to catch instead.

**30.10 · [The match that came back as no: a tiny yes-or-no check that quietly gave the wrong answer](/posts/the-match-that-came-back-no/)**
A safety check found the problem and still reported all clear.

## 40 · When It Breaks

True stories. Something went wrong with agents working on real work, I
wrote down what actually happened, and each story ends with the one rule I
took from it. Most of this site lives here and in section 30, because that
is where the useful lessons are.

**40.1 · [If I can't watch it, it didn't run: why I only trust AI work I can watch happen, or replay](/posts/if-i-cant-watch-it-it-didnt-run/)**
My agent wrote down that I had watched work I never saw. Why I only trust
work I can watch, or replay afterwards.

**40.2 · [One stuck lock nearly froze all my work](/posts/the-lock-that-outlived-its-owner/)**
An "in use" sign with no way to take it down when the tool crashed, and
the work that froze behind it.

**40.3 · [My computer thought I never left my desk](/posts/the-watcher-that-read-zero/)**
A small script that should hand my laptop over to the test machinery when
I walk away, failing quietly three times in one afternoon.

**40.4 · [Old is not the same as done: how old dashboards and alerts fool you into thinking work is finished](/posts/old-is-not-done/)**
Old alarms on a dashboard look exactly like new ones. How we taught it to
stop crying wolf.

**40.5 · [Two agents, one shared scratch folder, and a receipt that lied: why AI helpers working at the same time need separate workspaces](/posts/two-agents-one-scratch-folder/)**
Two assistants, one shared scratch folder, and proof of work that
overwrote itself.

**40.6 · [Merging one proposed change closed the next: why our merge tool now moves the waiting changes first](/posts/merging-one-change-closed-the-next/)**
One change merged cleanly, and the next in line closed anyway. The merge
tool now moves the waiting changes first.

**40.7 · [My merge tools had eight copies of one rule, and they disagreed eleven ways](/posts/one-rule-eight-copies/)**
One rule, copied into eight files, disagreeing in eleven places. Why a
rule needs one home, not eight.

**40.8 · [One render in 25 just stopped talking](/posts/the-silence-that-never-ended/)**
About one video render in 25 stopped mid-job with no error at all. This
one is also filed under 50, because it is the closest this guide gets to
video, for now.

**40.9 · [The timeout that left a sleep behind: how a timed-out test left 1,800 sleeping programs running on my server](/posts/one-sleep-per-test/)**
A fix that ended six-hour hangs, and quietly left 1,800 sleeping programs
behind it.

## 50 · Make Things

Using agents to create things: video first, then writing and images. For
people who make things rather than run systems.

This neighbourhood is new, and nearly empty, and the map is supposed to
show that. I use agents to make videos every week, planning, scripting,
voicing, and editing, and almost none of that has been written up for the
person who wants to do the same. The first posts here will fix that.

**50.1 · [One render in 25 just stopped talking](/posts/the-silence-that-never-ended/)**
Cross-filed from 40.8: what a video render that fails silently teaches
about trusting automated media work.

**50.2 · Making a video with agents, end to end** *(planned)*
The first real post in this neighbourhood: one short video, planned,
scripted, voiced, and edited with agents, written for the maker, not the
engineer.

## 60 · Remember Everything

Giving agents a memory that lasts longer than one conversation: notes,
folders, and maps they read before they start and write back to when they
finish. My own notes live in a vault organised with these same numbers,
which is where this guide borrowed them from.

**60.1 · [The second brain I own (and why chat memory is not enough)](/posts/the-second-brain-i-own/)**
Why chat memory is not enough, and how a folder of plain notes that my
agents read and write became my second brain.

**60.2 · [Give Your Agent a Map](/posts/give-your-agent-a-map/)** *(also listed at 00.2)*
The one file that gives an agent the tour of a project before it starts,
so it guesses less.

## Where to go next

- **Brand new to agents?** Read 00, then 20.1, then 10.1. That is the
  whole idea in three posts, and everything else can wait.
- **You make videos or other creative work?** Start with 40.8, and watch
  50. It exists because of readers like you.
- **You run a team?** Start with 10.2, then work through 20 and 30. That
  is the order the problems will reach you in, too.

However you arrived here, welcome. The map will keep growing, and the
numbers will stay where they are, so a link to a neighbourhood will still
make sense a year from now.
