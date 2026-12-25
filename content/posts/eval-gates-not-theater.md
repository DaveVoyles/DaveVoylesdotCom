+++
title = "Eval gates are not optional theater: how I check an AI's work before I trust it"
date = "2026-07-28T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "Automated checks before a change goes in, the tests, the safety list, and claim safety, are the product, not a checkbox. How that check fits an agent production system."
categories = ["Programming", "AI"]
tags = ["AI agents", "evals", "CI", "claim safety", "TPM"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 1
stop = "check"
post_kind = "guide"
cover_object = "gate"
layout = "guide"
video_coming = true
[cover]
image = "/images/posts/eval-gates-not-theater-drawn.svg"
social = "/images/posts/eval-gates-not-theater-drawn-social.png"
alt = "Gate on a pale pink background."
caption = "Green continues. Amber pauses. Decoration is when everything is green by default."
+++

Start with the [system map](/posts/agent-production-system/) if you haven't read it yet.

Demo agents look smart until they touch a real project. In a demo, the agent writes the code, the code runs once, everyone claps. Nobody checks what happens the second time, or the tenth, or the time the agent decides the fastest way past a failing test is to delete the test. Then you learn the hard lesson: **intelligence without a gate is just a faster way to ship a bad change.**

In my agent production system, the check that must pass sits after the work is done and **before** anything is trusted as done. People in this series call that check an eval gate. It is not a bullet on a slide, and it is not a "we'll add tests later" afterthought. It is the part that turns "the agent tried" into "this is allowed to go in." If you strip out the routing, the skills, and the fancy dashboards, and keep only that check, you still have a system you can trust more than the model's own confidence.

## What a gate is for

A gate answers one question:

> Given this change, under our rules, is it safe enough to proceed, or must a human decide?

That is a question about the program, not only about the code.

{{< deeper title="The same at Xbox" id="xbox-pipeline" open="true" >}}
It's the same muscle I used running an Xbox publishing pipeline, and getting a game package from ready to live was a deadline problem: it used to take twelve hours and we got it to thirty minutes (**12h → 30m**). Every step either had a hard, automatable pass/fail check, or it stopped and waited for a human with the authority to say yes. Nobody shipped on "looks fine to me." The gate didn't care how confident the person submitting the change felt, or how confident the agent feels now. It cared what the checks said.
{{< /deeper >}}

Agents make that discipline more important, not less. A person who cuts a corner usually knows they cut it. An agent that cuts a corner will describe the result in the same confident tone as a job done right. It has no inner signal that says this one is shaky. The gate supplies that signal from the outside, because the agent will not supply it from the inside.

## What runs in the gate

I keep the list boring on purpose. Boring is the point. A gate that needs a specialist to understand is a gate nobody will trust in a 2am incident.

- **Tests and lint.** The change does what it claims when the checks run, not only in chat. If the agent says "I fixed it," the group of tests is what gets to agree or disagree, not the agent's own summary.
- **A safety list.** Destructive or irreversible kinds of action (force-pushes, dropped tables, secret rotation, anything the system calls forced) do not sneak through as just another change. They are sent to a person by rule, not because we hope the agent remembers to ask.
- **Claim safety.** Public numbers and words about who made a thing stay lined up with the evidence, not with whatever sounds most impressive in the moment. A later post in this series is about that.
- **Checks finished.** A pass means the automatic checks ran to the end, not that someone started them and walked away. People call that pass green: the board's color for "the checks we asked for have passed." A run that is still going is not a pass. It is an open question.

{{< stepper title="Work, then the check" >}}
{{< step label="Work" >}}
> The agent finishes the work.
{{< /step >}}
{{< step label="Check" >}}
- Tests and lint
- Safety list
- Claim safety
- Checks finished

> The check that must pass runs, and waits until the checks finish.
{{< /step >}}
{{< step label="Three ways out" >}}
> Green proceeds, amber pauses, or red stops.
{{< /step >}}
{{< /stepper >}}

*In plain words: the work finishes, the check runs, and only then does the change proceed, pause, or stop.*

None of that requires a magic model. It requires treating agents like junior engineers with infinite energy and imperfect judgment: **verify, then trust.**

{{< deeper title="On my homelab" id="homelab" >}}
The same 20+-container homelab I run agents against day to day has this same shape at a smaller scale. Nothing an agent does to that host counts as done until the check that watches it says so, because the host doesn't get a do-over if the check is wrong.
{{< /deeper >}}

## When the answer is unclear, stop

Letting unclear work through feels productive for a week. Everything moves fast, the agent looks brilliant, and you start believing the gate was mostly ceremony. Then one unclear result slips through. A test that silently skipped instead of failing, a check that returned "unknown" and got treated as "fine". You spend a month rebuilding trust that took years to build the first time. That path doesn't announce itself as a mistake. It quietly wears down the thing you actually needed, which was confidence that green means green.

Stopping on an unclear answer flips that bet:

- If validation is **ambiguous**, escalate. Do not invent a green. An unclear result is not a passing result wearing a disguise.
- If the action is on a **hard-gated list**, stop for a human, full stop, no matter how routine the agent thinks the change is.
- If two agents are working on the same files at once, each needs its own copy. Keeping them apart is part of the gate.

## Three states, in practice

Not every result is a simple pass or fail. In my system it is closer to a traffic light, and the middle state does most of the real work.

{{< toggle title="Three answers from the check" ask="What did the check say?" >}}
{{< step label="Green" >}}
**What it means:** Every automatic check passed, and nothing is on the hard-gated list.

> Proceeds without a person in the loop.
{{< /step >}}
{{< step label="Amber" >}}
**What it means:** A check is ambiguous, missing, or borderline.

> Pauses for a human decision, and never auto-resolves to green.
{{< /step >}}
{{< step label="Red" >}}
**What it means:** A check failed, or the action hit a hard-gated policy.

> Stops. The agent gets the failure back, a human gets notified.
{{< /step >}}
{{< /toggle >}}

*In plain words: green goes on, amber waits for a person, and red stops.*

The whole point of amber is that it exists at all. A system with only green and red will eventually get pushed, by an agent chasing speed, into calling a genuinely ambiguous result green, because red felt too harsh. Amber is an honest place to put "I don't know," instead of rounding it up.

## Decoration, or a real check

| Decoration | Real gate |
|--------|-----------|
| A checkbox the agent ticks itself | A check the agent cannot waive |
| "Looks good to me" in the same sitting | An independent re-run, or a separate approval |
| Numbers without evidence | Numbers tied to a source of truth |
| Dashboards that stay green | Amber and red that actually block |

If your eval never fails, you do not have evals. You have decoration.

The same shape is on the [About page](/about/), if you want the one-line picture. Work comes in, the check runs, and a person still owns the cases the check will not decide.

{{< in-your-tool claude="A `Stop` hook runs when Claude finishes responding, and can send it back to work if your check fails. `ask` and `deny` permission rules hold the actions on your safety list." codex="A `Stop` hook can send Codex back to work when your check fails, once you have reviewed and trusted the hook. Rules can make Codex ask before, or refuse, a command it wants to run outside its sandbox." cursor="A `stop` hook can send the agent back with a follow-up message when your check fails. A `beforeShellExecution` hook can deny a command or ask you first." >}}

**Bottom line:** agents move work; **gates decide whether work counts.** If you only invest in smarter models and never in harder gates, you are optimizing the wrong half of the system.

{{< try-it >}}
Pick one job you give your agent. Write down the check it has to pass and the actions it must stop and ask you about, then run the job.
{{< /try-it >}}
