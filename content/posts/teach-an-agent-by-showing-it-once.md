+++
date = "2027-01-01T15:00:00-05:00"
draft = false
title = "Teach an agent by showing it once: a read-only fantasy football brief"
author = "Dave Voyles"
description = "A mid-season fantasy football pilot taught an assistant where my lineup lives through a live browser walkthrough instead of a video clip, caught two broken shortcut links early, and kept the job read-only and on demand until one clean week passes."
categories = ["Programming", "AI"]
tags = ["AI agents", "How-to"]
topics = ["Tech", "AI and Agents"]
stop = "meet"
post_kind = "story"
stop_track = "first-steps"
stop_order = 3
story_type = "on-ramp"
cover_object = "playbook-card"
[cover]
image = "/images/posts/teach-an-agent-by-showing-it-once-drawn.svg"
social = "/images/posts/teach-an-agent-by-showing-it-once-drawn-social.png"
alt = "Playbook card on a pale sky-blue background."
+++

Imagine hiring a new gameday assistant and pointing at the locker-room whiteboard before kickoff. You do not hand them a marker on day one. You walk over together, point at the right board instead of last spring's draft chart, let them take one photo, and keep the actual lineup sheet locked behind glass.

That is the idea behind **teach-by-demonstration**: show an assistant a real screen path once instead of writing a brittle manual from memory. Between September 28 and October 2, 2026, I tested that on a low-stakes job: reading my fantasy football lineup from ESPN and sending me a short pre-game brief. If an assistant fumbles a bench note on Sunday morning, nobody loses a paycheck or emails a customer.

**Show the assistant the live screen once, read only what you need, and earn the schedule after a clean week of manual runs.**

## Showing the path live beats recording a clip

My first instinct for teaching a browser task is recording a video walkthrough and hoping the assistant copies the steps. For this pilot, we skipped video. Between September 28 and October 2, 2026, we ran a **live browser path capture**, where the assistant watched the real clicks as they happened and saved two reference screenshots of the lineup overview and team header.

That choice immediately fixed a mid-season mistake that trips up humans too. Open a fantasy team through the wrong bookmarked link in September, and ESPN drops you onto the draft-strategy page from August. That page looks official, lists player names, and answers none of your Sunday questions. Walking through the site live pointed straight at the right screen: the My Team lineup overview, where starters, bench players, injuries, and game locks actually live.

A recorded clip invites guesswork about which corner of the screen matters. A live capture pins the exact doorway and the exact panel to read. If you saw how [two small read-only tools paid off](/posts/start-read-only-two-small-tools-that-paid-off/), this applies the same window-not-a-key rule to a live website.

{{< agent-scene name="demo-capture-replay" >}}

## Two wrong turns the pilot caught early

Even a simple fantasy site hides trap doors when you jump in with a half-built link. Two shortcuts broke right away.

The first was a bare team link missing the team ID. Rather than guessing whose roster I wanted, ESPN threw an invalid-team-ID error and stopped. The second was opening the bare football section directly on that browser setup, which returned a page-not-found error instead of forwarding to the league hub. Catching both early saved me from blaming the model later.

| Path tried | What appeared on screen | Lesson |
|---|---|---|
| Draft-strategy screen | August prep chart, not weekly roster | Capture the live lineup overview |
| Bare team link (no team ID) | Invalid-team-ID error | Carry both league ID and team ID |
| Bare football section link | Page-not-found error on that browser | Start at the full link or league hub |
| Full team link, checked header | Starters, bench, injuries, and locks | Verify the header before reading |

Half of "my assistant got confused" really means "I handed it a hallway door that locks from the outside."

## Five steps, read-only, in order

Once the walkthrough worked, we turned it into a five-step recipe accepting a league ID, a team ID, and an optional week number. Programmers call that a **parameterized recipe**: fixed steps where team details swap in like blanks on a form.

1. Open the direct team link, or open the league hub and click My Team.
2. Confirm the team header matches my fantasy team before reading a single row.
3. Read the lineup overview only: starters, notable bench players, injuries, and lock indicators if visible.
4. Deliver a clean, readable brief before kickoff.
5. Stop there and never submit lineup changes.

Step two stops silent mix-ups. Websites redirect, sessions expire, and multi-league accounts love loading last year's roster. Checking the team header prevents a confident summary of the wrong locker room. Step five draws the glass wall: reading takes seconds and changes nothing, while editing a lineup belongs to me.

{{< once title="Where the glass wall sits" >}}
- **Allowed:** Open the direct link, verify the team header, and read the weekly lineup overview.
- **Allowed:** Note injured starters, bench options, and lock times visible on screen.
- **Blocked:** Dropping players, submitting trades, or changing starters automatically.
- **Paused:** Login walls or mismatched team headers stop the run and report back.
{{< /once >}}

## Earning the Sunday morning schedule

Once a recipe works once, it is tempting to wire up a clock and forget it. I wrote down the schedule I eventually want: pre-lock checks around 6 PM ET on Thursdays and around 10 AM ET on Sundays, paired with three automatic brakes. It pauses on a login wall, shuts off after the 2026 season and playoffs end, and stops if the league or team IDs change.

That schedule is still turned off. **On-demand** means I trigger the brief manually rather than letting a timer run unattended. Under my rule for any new workflow, it stays strictly on-demand until one full manual week passes without surprises. A clean Wednesday test proves the path exists; a clean week proves it survives real game-day quirks.

{{< agent-scene name="earn-the-schedule" >}}

| Guardrail | Proposed automatic rule | Status |
|---|---|---|
| Timing | Thu ~6 PM ET and Sun ~10 AM ET | Held on-demand only |
| Login wall | Pause and alert me | Active rule |
| End of season | Turn off after 2026 playoffs | Built into plan |
| ID change | Stop the schedule | Active rule |
| Graduation bar | One clean manual week | Not earned yet |

One gap remains open. If ESPN redesigns the lineup layout or a sign-in cookie expires overnight, the run still stops and waits for a person to sign back in or show it the new board. Read-only design keeps that failure harmless, yet no browser recipe freezes a live website in place.

## Before you teach your first browser task

To test this on your own routine, borrow from [Chat, Cowork, or Claude Code](/posts/claude-code-vs-cowork-vs-chat/) and start in the smallest room that can view the screen. Ask four questions before setting a clock:

1. Which screen holds today's answer, and did you walk there live instead of guessing from a bookmark?
2. What header on the page proves the assistant landed on the right account?
3. What action stays behind glass so a wrong click cannot alter real data?
4. Has the on-demand run passed one quiet week before you automate the schedule?

Show the right whiteboard once, photograph only the lineup you need, and keep the marker in your pocket until the routine earns its Sunday slot.
