+++
date = '2026-09-22T09:00:00-04:00'
draft = false
title = 'Green checks that hid holes: when every check says "fine" and the work is still broken'
author = 'Dave Voyles'
description = 'CI green means the jobs that ran did not fail, not that the hard question was asked. One hardening pass over the machines I run agents on turned up nine false greens: a bind-all listener, suites no workflow invoked, a job queued for a runner that was never online, LaunchAgents aimed at deleted checkouts, and a closeout that read a missing preflight as passed. The fix is a planted failure that must go red and name the phase.'
categories = ['Programming', 'AI']
tags = ['Build-log', 'CI', 'fleet', 'fail-closed', 'LaunchAgents', 'self-hosted runners', 'ops']
topics = ['Tech', 'AI and Agents']
aliases = ['/posts/green-suites-that-hid-holes/']
stop = "check"
post_kind = "story"
cover_object = "fire-alarm"
[cover]
image = "/images/posts/green-checks-that-hid-holes-drawn.svg"
social = "/images/posts/green-checks-that-hid-holes-drawn-social.png"
alt = 'Fire alarm on a pale pink background.'
caption = 'False confidence is worse than no check: green can mean we never asked the hard question.'
+++

I have shipped test suites that stayed **green** for the life of a repo and still
left a hole on the LAN. The suite asked the easy spelling of the question. CI
never ran the suite that looked like coverage. A job waited for a machine that
was never online. A pre-ship checklist read a missing pre-check as "gates
okay." The badges stayed cheerful and the machine disagreed.

**Green** is the dashboard color everyone treats as "safe to ship." **CI**
(continuous integration) is the automatic check runner that paints it: on every
push or pull request, GitHub Actions or an equivalent runs a set of jobs and
reports pass or fail. So green means the jobs that ran did not fail. That is a
narrower sentence than readiness, and the whole post sits in the gap between
the two. **Red** is the gate refusing to pass. A suite that can go red on a
planted failure is one you can trust when it stays green.

That is the state of things after one hardening pass over the machines I run
agents and chores on: self-hosted GitHub Actions runners registered as launchd
services on a Mac mini, the live health checks I call smokes, the automated
closeouts, and the LaunchAgents that schedule them. Nine of the fixes were
false greens, and they converged on one rule: **a gate that cannot fail is
decoration.**

## The nine false greens

A feed server accepted a **bind-all** listen address, one the operating system
treats as every network interface, including the forms that look local-only. A
helper elsewhere in the fleet already rejected that spelling. The self-tests
only tried localhost, the spelling that already worked.

A set of suites sat in the repo, looked like coverage, and no workflow job
invoked them.

Receipts were written to the wrong tree because an environment variable was
read at **import time** instead of at **write time**. Green under CI, which
exported the var; broken under `launchd` and a hand run.

We split one enormous smoke into named phases and nearly shipped a version
where the helpers swallowed `return 1`: assertion counts stayed equal and PASS
still printed. The fix was to let the exception raise, plus a planted-failure
gate that must go red and name the phase.

Workflows carried **runner labels** that no registered runner had. GitHub left
those jobs queued until they expired. Queued is not failed and it is not
healthy.

A closeout treated a missing **preflight** as gates okay and pushed unfinished
work to the shared copy.

LaunchAgents, the per-user **plist** files `launchd` loads at login, pointed at
a deleted checkout or at a **worktree** root. And the sweeper lock that was
meant to stop two invocations running at once assumed `.git` is a directory. In
a worktree `.git` is a file, so the lock lied about a copy already running. A
last check printed PASS when it had checked nothing: PASS (0/2).

No private repo URLs, runner ids, or invented uptime hours here, just the
failure mode and the design rule.

## Failure modes and their fixes

| False green | What produced it | Fix |
| :--- | :--- | :--- |
| Green while bind-all | Self-test only tries localhost | One shared helper, plus fixtures that use the dangerous spellings |
| Suites no workflow ran | Suite sits in the repo, looks like coverage | Trace each suite to a workflow job that invokes it |
| Env var read at import time | Receipts land in the wrong tree under `launchd` | Read env at write time, not import time |
| Phase split that cannot go red | Helpers swallow `return 1` | Raise, plus a planted-failure gate that names the phase |
| Queued until expired | Labels match no online runner | Runner allowlist; skip loudly when a label cannot be verified |
| Missing-as-pass closeout | No preflight, then push | Missing means blocked; WIP only behind an explicit flag |
| LaunchAgent ghost path | Plist aims at a deleted checkout | Enumerate plist paths; fail on missing or worktree-rooted targets |
| Sweeper blind to worktrees | Assumes `.git` is a directory | Lock on the shared git dir |
| PASS that checked nothing | PASS (0/2) | PASS requires verification; otherwise SKIP or red |

Each row is a false green, and each fix is the pairing that makes the next green
mean something.

## The decision

**Prefer gates that can fail over greens that only look quiet.** Plant failures
that name the broken phase. Treat a missing preflight as blocked. Require every
runner label in a workflow to map to an online registered runner, and skip
loudly when that could not be verified. Enumerate LaunchAgent plist paths and
fail on missing or worktree-rooted targets. PASS only when the claimed surface
was checked.

| Approach | What it optimizes | What breaks |
| :--- | :--- | :--- |
| Suite tests only the safe spelling of the listen address | A fast green | Bind-all forms the OS still accepts |
| One huge smoke with a stable assertion count | One number to watch | Helpers swallow `return 1` and PASS still prints |
| Assume a queued job is a running job | Less anxiety | Jobs that never start |
| Missing preflight means continue | Closeouts that look finished | Unfinished work on the shared copy |
| Planted failure, and missing means stop | A red and a green you can trust | A little more ceremony, and it is worth it |

**Fail-closed** is the default in every row: a missing or unverifiable input
stops the run instead of smiling through it.

## Implementation detail

You do not need my fleet to steal the shape.

1. **One bind helper, every listener.** Test the dangerous spellings on
   purpose.
2. **Coverage CI actually runs.** Orphan suites are set dressing.
3. **Read env at write time.** Import-time paths are green under CI and break
   under `launchd`.
4. **Named phases plus a planted failure.** Raise; assert the report names the
   broken phase.
5. **Runner allowlist.** Map every label set to an online runner.
   Could-not-verify is not verified.
6. **Closeout fail-closed.** Missing is not passed; WIP only behind an explicit
   flag.
7. **LaunchAgent path gate.** Fail on missing or worktree-rooted targets.
8. **Sweeper lock on the shared git dir.** Refuse install contexts that make
   the lock lie.
9. **PASS means checked.** Zero checks is SKIP or an error, not PASS (0/2).

## Put it into practice

1. Confirm one bind helper and bind-all fixtures on every listener.
2. Trace each coverage suite to a workflow job that runs it.
3. Add one planted failure; require the phase name in the report.
4. Inventory workflow labels against online registered runners.
5. Block push on a missing or failing preflight unless WIP is explicit.
6. Enumerate LaunchAgent or systemd paths; fail on missing targets.
7. Audit locks for "`.git` is a directory" assumptions.
8. Ban PASS when zero checks ran.
9. Write the operator rule: false confidence is worse than no check.

## Who has to ask

The gates ask narrow questions. Did the helper reject a form that listens on
every address? Did the planted step get named? Is every job's runner online? Is
every LaunchAgent path real? Was the preflight present, and did it pass?

The operating system notices a dead process. It does not notice a stale
`ProgramArguments` path written inside a plist. GitHub leaves a job `queued`
when no runner claims its label. A suite stays green if it never spells the
dangerous bind form. The gates exist to check the pairings the machine will not
check for you.

![Human and Agent automation feed work through four fail-closed gates — Bind helper, Runner allowlist, Plist path check, and Preflight — in front of four infra pairings, with a red block-or-skip exit naming the broken phase.](/images/posts/green-checks-that-hid-holes-gates.png)

*Four pairings the operating system will not check for you, and the gate that blocks on each one.*

## Next in the system

This is the machine and fleet layer: CI, runners, LaunchAgents, bind.
[Prove the guard before it becomes the floor](/posts/prove-hook-before-floor/)
asks whether a hook works before it becomes policy. [Eval gates are not
optional theater](/posts/eval-gates-not-theater/) is the guide to checking an
AI's work before you rely on it. This post asks whether green means the hard
question was asked at all.

## Three questions for a green dashboard

1. Did a planted failure turn it **red**?
2. Does a missing check count as a pass?
3. Does every job have a runner that is online?

If your agents are smart and your machines are politely lying, you still have
folklore, just folklore with a status page.

**Bottom line:** false confidence is worse than no check: plant failure, refuse
missing-as-pass, and verify the pairings your OS will never notice.
