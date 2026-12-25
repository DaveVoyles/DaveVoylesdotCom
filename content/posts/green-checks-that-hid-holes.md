+++
date = '2026-09-22T09:00:00-04:00'
draft = false
title = 'Green checks that hid holes: when every check says "fine" and the work is still broken'
author = 'Dave Voyles'
description = 'A green check can look like health while a real hole stays open, until you plant a failure on purpose and watch whether the alarm actually rings.'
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

I have shipped groups of tests that were **green** for the life of a project and still left a hole on my home network.

By **green** I mean the dashboard color everyone treats as "safe to ship." The check passed, the badge is cheerful, nobody is being paged. **CI** (continuous integration) is the automatic check-runner that usually paints that color. When someone sends a change, it runs a group of tests and jobs, then reports pass or fail. Engineers call that group a suite. Green CI is valuable when it asked the hard questions. It is dangerous when it only asked the easy ones, or never ran the group that looked like coverage.

Not because anyone was careless in a dramatic way. Because the suite asked the easy version of the question, CI never ran the suite that *looked* like coverage, a job waited forever for a machine that was never online, and a "ship it" checklist treated a missing pre-check as "gates okay." The badges stayed cheerful. The machine disagreed.

The pattern worth keeping is not "write more tests." It is honest gates. Plant a failure that must go **red**, fail loudly, and say which step broke. Refuse to treat "we skipped that check" as a pass. Verify the boring pairings your operating system will never notice for you: a service listening on the whole network when you thought it was local-only, a scheduled job still aimed at a folder you deleted, a job that never starts because no machine claims its tag.

If you get this wrong, you buy false confidence. Teams stop looking. Executives read green CI as readiness and schedule the next feature. Implementers learn not to trust the dashboard. The hole stays open while the system looks operated.

{{< once title="Green badge vs unchecked LAN hole (ELI10)" sides="bad-good" pair="true" >}}
Left: teal PASS on a gray box while a coral hatch stays open. Right: planted failure names the phase.

- **False path**\
  **Comforting green**\
  Suite tests the happy spelling. Badge stays teal.\
  {art lan-hatch}
    - {verified}\
      Teal PASS sticker on the closed gray box\
      ↓ suite never asked the hard bind form
    - {infra}\
      Gray infra: listener on the LAN\
      ↓ OS still accepts bind-all
    - {blocked}\
      Coral LAN hatch open behind the box
- **Fix**\
  **Planted failure**\
  A deliberate bad case must go red and name the phase.
    - {review}\
      Amber gate: plant a bind-all / swallowed return\
      ↓ must go coral and name the phase
    - {blocked}\
      Coral: phase named (bind helper / smoke phase)\
      ↓ only then may the real suite go teal
    - {verified}\
      Teal only after the planted case failed honestly
{{< /once >}}

*Green can mean "we never asked." Plant a failure that must go red and name the step. If it stays green, the check is decoration.*

## Five words for the rest of this

- **CI.** The automatic checks on a project. They paint the badge people glance at.
- **Green.** The jobs that ran did not fail. Useful when they asked the hard question. Misleading when they skipped it, never started, or treated "missing" as "okay."
- **Red.** The gate refused to pass. An honest system can go red on purpose, so you trust it when it stays green.
- **Smoke.** A short live check that something still answers. Proof today's alarm still rings, not a full security audit.
- **Planted failure.** A bad case you create on purpose, which the gate must catch and name. If the report still says pass, the gate is decoration. It is the same idea as holding a match under a fire alarm.

## What the cheerful badges were hiding

I extend and operate a small fleet of machines for agents and for the chores around them: the automatic checks, the live health checks, the closeouts, and the scheduled jobs. In one hardening pass we fixed a set of related lies.

A feed server accepted a form that opens the service on every network address, including ones that look local-only. A helper elsewhere already rejected that form. The self-tests only tried the spelling that already worked. Groups of tests looked like coverage, and the automatic checks never ran them. Notes were saved to the wrong folder because a setting was read when the program started instead of when it saved. That looked green when the automatic checks had supplied the setting, and it broke when a scheduled job or a person ran the same program by hand.

We split one enormous live health check into named steps, and nearly shipped a version where the helpers hid the failure, the count of checks stayed the same, and the report still said pass. The fix was to let the failure surface, plus a planted failure that must go red and name the step.

The same theme, in other corners. Jobs that waited forever for a machine that was never switched on. A closeout that treated a missing pre-check as the gates being okay. Scheduled jobs aimed at a deleted folder, or at a second working copy of the project. A lock that assumed one hidden folder was always a real directory, and then lied about another copy already running. A check that printed pass when it had checked nothing.

No private repo URLs, runner ids, or invented uptime hours here — just the failure mode and the design rule.

{{< once title="Failure modes: coral false path, teal fix" tint="fix" >}}
Seven named lies. Night-console only on the fail-closed missing-as-pass row.

1. - **Coral false path:** Green while bind-all: self-test only tries localhost
   - **Teal fix:** Shared helper + dangerous-spelling fixtures
2. - **Coral false path:** Phase split that cannot go red: helpers swallow return 1
   - **Teal fix:** Raise + planted-failure gate that names the phase
3. - **Coral false path:** Queued forever: labels match no online runner
   - **Teal fix:** Allowlist; loud skip when unverifiable
4. - **Coral false path:** *Missing-as-pass closeout: no preflight, still push*
   - **Teal fix:** Missing = blocked; explicit WIP flag only
5. - **Coral false path:** LaunchAgent ghost path: plist aims at a deleted checkout
   - **Teal fix:** Enumerate plist paths; fail on missing targets
6. - **Coral false path:** Sweeper blind to worktrees: assumes .git is a directory
   - **Teal fix:** Lock on the shared git dir
7. - **Coral false path:** PASS that checked nothing: PASS (0/2)
   - **Teal fix:** PASS requires verification; else SKIP or red
{{< /once >}}

*Each of those is a false green. Each fix is the pairing that makes the next green mean something.*

## Why the badge costs you

People hear "the checks are green" and hear readiness, so the next thing can ship. The people doing the work hear "the jobs that ran did not fail," which is narrower and sometimes empty. Those are not the same sentence. When humans, coding agents, and machines keep running with nobody watching, the second sentence is what you bought.

Closeouts that run themselves, machines you host yourself, and scheduled jobs that stay in place a long time make the dashboards prettier and the holes quieter. Treating a missing check as a pass, printing pass when nothing was checked, and reading "waiting in line" as "running" train people to stop looking in dark corners. If a suite cannot go red on a planted failure, it cannot protect you from the unplanted ones.

## The decision

**Prefer honest gates over comforting greens.** Plant failures that name the broken step. Treat a missing pre-check as blocked. Require every job's tag to map to a machine that is online, and say so out loud when you could not verify that. List the scheduled-job paths and fail when a target is missing, or when it points at a second working copy. PASS only when the claimed surface was checked.

| Approach | What it optimizes | What breaks |
| :--- | :--- | :--- |
| Tests only the safe spelling of the listen address | A fast green | Forms that open the service on the whole network, which the operating system still accepts |
| One huge health check with a stable count | One number to watch | The helpers hide a failure, and pass still prints |
| Assume a waiting job is a running job | Less anxiety | Jobs that never start |
| A missing pre-check means continue | A closeout that looks finished | Unfinished work on the shared copy |
| A planted failure, and missing means stop | A red and a green you can trust | A little more ceremony, and it is worth it |

{{< once title="Decision: planted failure and fail-closed (ELI10)" >}}
Teal only if the planted case went coral and named the phase. Missing script is coral, never teal by default.

{review}\
**Amber review: did we plant failure, and did that case go red with a named phase?**

- **Planted and named** {verified}\
  **Honest gate**\
  Planted bind-all / swallowed return went coral. Report names the phase.\
  **Teal: suite may PASS** {verified}
- **Planted but still green** {blocked}\
  **Theater**\
  PASS still prints. Assertion counts match. Helpers swallowed return 1.\
  **Coral: gate is a costume** {blocked}
- **Missing script / preflight** {infra}\
  **Fail-closed**\
  {art cubby} Gray empty cubby. No file is not a passed gate. WIP only with an explicit flag.\
  **Coral: never teal by default** {blocked}
{{< /once >}}

*A comforting green optimizes for a quiet dashboard. A planted failure, where missing means stop, optimizes for a red you can trust.*

## Who has to ask

The gates ask narrow questions. Did the helper reject a form that listens on every address? Did the planted step get named? Is every job's machine online? Is every scheduled-job path real? Was the pre-check present, and did it pass?

The operating system notices a dead process. It does not notice a stale path written inside a scheduled job. GitHub leaves the job waiting when no machine claims it. A group of tests stays green if it never tries the dangerous form of the listen address. The gates exist to check the pairings the machines will not check for you.

{{< once title="System model: humans, agents, infra, honesty gates" tint="roles" >}}
OS notices a dead process. It does not notice stale pairings. Gates check what infra will not.

- **Human**\
  **Merges and installs**\
  Workflows, LaunchAgent plists, dashboards. Blue reads green as readiness.
- **Agent**\
  **Smokes and closeouts**\
  Purple automation runs suites, sweepers, planted-failure gates.
- **Infra**\
  **Interfaces, launchd, runners, LAN**\
  Gray and indifferent to badge color. Bind-all still binds. Unmatched jobs stay queued.

* **Amber: bind helper** {review}
    - {blocked}\
      Coral if bind-all accepted
    - {verified}\
      Teal if dangerous spellings rejected
* **Amber: planted phase** {review}
    - {blocked}\
      Coral until the report names it
    - {verified}\
      Teal after named red
* **Amber: runner labels** {review}
    - {blocked}\
      Coral / skip if none online
    - {verified}\
      Teal if every label maps
* **Amber: plist + preflight** {review}
    - {blocked}\
      Coral on missing / worktree path
    - {verified}\
      Teal when path real and present
{{< /once >}}

*People and automation both depend on the same checks: where the service listens, whether a machine is online, whether the scheduled-job path is real, and whether the pre-ship list passed. The operating system will not check those pairings for you.*

## Three questions for a green dashboard

{{< once title="Three questions" >}}
A *green* {verified} dashboard still has to answer.

- **Ask · 1**\
  Did a planted failure turn it *red* {blocked}?
- **Ask · 2**\
  Does a missing check count as a pass?
- **Ask · 3**\
  Does every job have a machine that is online?
{{< /once >}}

*In plain words: if a planted failure does not turn the board red, if a missing check counts as a pass, or if a job has no machine that is on, the green is not news.*

If your agents are smart and your machines are politely lying, you still have folklore, just folklore with a status page.

**Bottom line:** false confidence is worse than no check: plant failure, refuse missing-as-pass, and verify the pairings your OS will never notice.
