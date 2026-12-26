+++
title = "Claim safety: why I only publish numbers I can prove"
date = "2026-08-11T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "A claim is a number, a job title, or a line saying who made a thing. Evidence is the file, date, or source you can point at. Every public figure on this site is checked against one allowlist page: 10+ years at Microsoft, ~$50M commerce program, 12h to 30m publish time, 20+ containers. When the evidence is missing, the allowlist rule stops the number and a person owns the last call."
categories = ["Programming", "AI"]
tags = ["claim safety", "AI agents", "resume", "TPM", "writing"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 5
stop = "check"
post_kind = "story"
cover_object = "balance-scale"
[cover]
image = "/images/posts/claim-safety-evidence-before-metrics-drawn.svg"
social = "/images/posts/claim-safety-evidence-before-metrics-drawn-social.png"
alt = "Balance scale on a pale pink background."
caption = "Agents sound finished. Sounding finished is not the same as true."
+++

Agents sound finished. Sounding finished is not the same as true, and that gap is where public trust goes if you let a fluent draft decide what ships.

Claim safety is the habit of tying every public number, title, and authorship line to evidence: the file, the date, the source you can point at. A **claim** is a sentence that says a number, a job title, or who made a thing. An **allowlist** is the short list of numbers I may print in public; if it is not on the list, it does not ship. A **gate** is a check that can say no, and a wish in the instructions is not a gate. If an agent can write a blog post, open a change, or rewrite a résumé, it can also print a confident lie in the same calm tone it uses for a sourced figure. The fix is not "please be careful" in the instructions. The fix is a gate: **block, or stop for a person**. Do not ship. The allowlist lives in one public page in this site's repository.

## Why agents fail this by default

An agent is built to finish the sentence. A résumé, a README, and a blog post all reward a sentence that sounds impressive, and once you put those surfaces next to a model that never runs out of confidence, the draft sounds sure and nobody can point at a source.

The collision usually looks like this:

- **Round numbers that feel right:** a dollar figure rounded up, a speed win with no "before," a "lots of agents in production" counter invented for rhythm
- **Verb inflation:** "led" where "helped" was the fact, "built" where the phrase I use is "extended and operates"
- **Implied invention:** treating a tool other people wrote as if I authored it, because I run it hard
- **Metrics with no date and no source:** numbers that die when someone says "show me"
- **Present-tense title drift:** "Senior Technical Program Manager (TPM) at Xbox" as a current job when the line is **former**

None of that needs a bad person. It needs a system that wants to sound done. If your agents can publish, claim safety has to be a **gate**, not a writing preference, because preferences evaporate the first time a draft needs to look finished by Friday.

## The same sentence, two outcomes

A hypothetical draft line, the kind an agent writes when it wants a paragraph to land:

> "I built a multi-agent framework used in production by 60 engineers, cutting publishing costs by $2M a year."

That sentence sounds finished. It is also a liability if you cannot defend every clause, and sounding finished is how a wrong number gets through:

| Fragment | What evidence would need to exist |
|----------|-----------------------------------|
| "I built" | You made the thing. You did not only plug it in. |
| "multi-agent framework" | A named system you own, not one you **extend and operate** |
| "60 engineers" | A headcount you can count |
| "$2M a year" | A source for the spend or the saving, and the date it was measured |

Neither 60 nor $2M is on the allowed list, so this is where the rule stops
it: rewrite inside the evidence, or ask a person. The site's own content
test is narrower than this rule sounds. `scripts/check-content.sh` bans a
short list of authorship patterns (claiming to have built OpenClaw, Hermes
or firstmate) and bans Terraform or Kubernetes on the About page. It does
not read metrics or past-tense job titles. Those are caught by the
allowlist rule and by a reviewer, a critic or a person, not by the script.
Same muscle I used as a **former** Senior Technical Program Manager at
Xbox. Confidence is not a gate. Checks are.

**Example: an invented figure against a sourced one.** The allowlist holds
a before and an after: publish time went from **12h → 30m**, and the
thirty minutes was reached, not only a target. That one survives "show
me." "Cutting publishing costs by $2M a year" cannot, because no file, no
date and no source sits behind it. A real rule does not soften it into
"nearly $2M." It throws the number out, which is less romantic than a
rewrite and much more useful.

**Example: the job that is not current.** Say the same draft wants
"Senior TPM at Xbox" in the present tense. That used to be true. It is not
true now. The allowlist says **former**, and no pattern check catches a
tense on its own, so a person or a critic has to read the line. A rule
that only hunts for fake dollars will miss this, which is how you end up
with a polished line about employment. Chat saying "it sounds better in
the present tense" is not evidence, and neither is the model's tone of
polite certainty.

## Rules I actually use

These are the same rules that bound [About](/about/) and this series. They live in one [public page](https://github.com/DaveVoyles/DaveVoylesdotCom/blob/main/docs/claim-safe-facts.md) in this site's repository. Agents and humans argue with that page, not with memory.

1. **Verified figures only.** **10+** years at Microsoft, **~$50M** commerce program, **12h → 30m** publish time (reached), **20+** containers. No vanity counters without a source.
2. **Authorship, named accurately.** Prefer "**extended and operates**" (or "integrated and operates") for agent platforms. Do not claim you invented a tool other people wrote.
3. **Past tense where it is true.** Former Xbox / Microsoft TPM. Not a fake current employer.
4. **No logo soup.** I will name Azure and Docker as things I actually run. I will not list fashion-statement tools I do not stand behind.
5. **Public is stricter.** If it is on davevoyles.com or a résumé, the bar is higher than a private scratch note.
6. **Stop and ask when sources disagree.** If two sources conflict, do not silently pick the more impressive one.

The allowlist is short on purpose. Where a hard number does not exist yet, the words stay soft ("high-stakes platform work," "cross-team delivery"). That is the list refusing to invent a precision it does not own.

## The same habit, on a résumé and at home

[Resume Builder](https://github.com/DaveVoyles/resume-builder) exists because a job search is a place claims get made. An agent that edits a résumé without evidence writes faster bullets with weaker claims, which is a productivity story only if you measure words per minute instead of sentences you can still defend next month.

Matching a role, and writing the words, stay attached to what you can defend. A tailored résumé that invents impact is not "optimized." It is a lie that looks like productivity.

The About numbers, the Xbox post, and this post follow the same rule: if a number is not allowed, it does not appear as a hard claim. A soft paraphrase is fine. Inflation is not.

The homelab, the computers I run at home, is the same test. I run **20+** containers. That is on the list. It is not Xbox. It does not become "enterprise scale" because the sentence would land harder. The résumé does not get a bigger number than the site. Public is public.

## Where the check lives

Claim safety is not one checkbox at the end. It is a job at every layer that touches language or numbers:

| Layer | Claim-safety job |
|-------|------------------|
| Search | Prefer sources over invention. Cite when the system can. |
| Writer agents | Draft only inside evidence. Refuse to "finish" a metric that has no source. |
| Gates | `check-content.sh` blocks a short list of authorship patterns and bans Terraform/Kubernetes on About; unsupported metrics and present-tense job titles are stopped by the allowlist rule, a critic, and a person. |
| A person | Still owns the go / no-go on public claims that survive the checks. |
| The live site | Publish only what survived the funnel. |

![Five layers between a draft and the live site: Search, Writer agents, Gates, A person, and The live site, with a block-and-escalate path from Gates to A person.](/images/posts/claim-safety-evidence-before-metrics-layers.png)

*A claim passes five layers, and every one of them can stop it.*

On the [About page](/about/), the diagram shows where these checks sit. Start at [Eval gates](/about/?node=eval) and [Search](/about/?node=search). Public claims also sit under [Human approval](/about/?node=human) for a reason: when the model is sure and the evidence is thin, a person owns the last call, which is less exciting than full autonomy and much harder to fake.

## A wish, or a list that can say no

| A wish | Real claim safety |
|--------|-------------------|
| "Don't make things up" in the instructions | An allowlist the agent cannot waive |
| Numbers that "sound about right" | Numbers on the list, with context |
| "I built X" for every tool you run | "Extended and operates" when that is the case |
| Always-impressive résumé drafts | Drafts that stop when evidence is missing |
| Fixing one bad sentence after it is live | Checks that catch the pattern before it goes live |

If your claim check never fails, you do not have claim safety. You have decoration. The tell is what happens when a draft wants a metric that is not on the list. A real system stops. A decorative one rephrases until it sounds softer and ships anyway, which is how you get a site full of almost-true numbers and a résumé that collapses under one "show me."

## What this is not

- Not a ban on storytelling: stories without invented metrics are fine
- Not a claim that my home setup equals Xbox global traffic
- Not permission to invent "N agents in production" or dollar figures outside the allowlist
- Not original authorship of every open-source stack I run hard

Claim safety is boring on purpose. Boring is how public trust survives a model that always sounds done.

**Bottom line:** impressive is easy. **Defensible** is the product. If your agents can publish, your gates must be able to say "show me the source."
