+++
title = "Claim safety: why I only publish numbers I can prove"
date = "2026-08-11T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "An agent writes words that sound finished. A claim is a number, a title, or who made a thing. Evidence is the proof you can point at. If the proof is missing, the number does not ship."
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

This is **part 5** of the [Agent production system](/posts/agent-production-system/) series. Previous: [From Xbox SLAs to agent fleets](/posts/what-xbox-taught-me-about-ai-agents/).

Agents sound finished. Sounding finished is not the same as true, and that gap is where public trust goes if you let a fluent draft decide what ships.

Claim safety is the habit of tying every public number, title, and authorship line to evidence. Authorship here means who made a thing. Running someone else's tool is not the same as making it. If an agent can write a blog post, open a change, or rewrite a résumé (a one-page story of your work for a job), it can also print a confident lie in the same calm tone it uses for a careful truth. The fix is not "please be careful" in the instructions. The fix is a gate: **block, or stop for a person**. Do not ship.

## Four words, then the point

A **claim** is a sentence that says a number, a job title, or who made a thing, true or false. **Evidence** is the proof you can point at: a file, a date, a source. An **allowlist** is the short list of numbers I may print in public. If it is not on the list, it does not ship. A **gate** is a check that can say no. A wish in the instructions is not a gate.

## Why agents fail this by default

An agent is built to finish the sentence. A résumé, the page that introduces a project, and a blog post all reward a sentence that sounds impressive, so the draft sounds sure and nobody can point at a source.

The collision usually looks like this:

- A dollar figure rounded up, or a speed win with no "before."
- "Led" where the honest word was "helped," and "built" where the honest phrase was "extended and operates," the phrase I use for running a tool someone else wrote.
- A tool other people wrote, claimed as yours because you run it hard.
- A number with no date and no source. It dies when someone says "show me."
- "Senior Technical Program Manager (TPM) at Xbox" as a current job when the true line is **former**.

None of that needs a bad person. It needs a system that wants to sound done. If your agents can publish, this has to be a gate, not a preference you can skip on a Friday.

{{< once title="Sounds finished is not a ship decision" >}}
ELI10: a fluent draft can invent a round win. The false path ships on confidence. The fix path runs the same draft through an allowlist gate: evidence before metrics.

- **False path: ship the shine**\
  **"It sounds done"**\
  Confidence finishes the sentence. Nobody asks for a source.
    1. **Agent drafts a public line**\
       Résumé, About page, or blog beat that needs to impress.\
       Same calm tone for careful truth and confident lie.
    2. **Round metric appears**\
       "90% faster," "dozens of teams," "I built the framework."\
       No before. No after. No authorship check.
    3. **Ship because it sounds finished**\
       Human skims. Model is sure. Page goes live.\
       Theater: instructions said "don't invent": nothing blocked.
    - **Question answered:** "Does this sentence sound impressive?"
- **Fix: evidence before metrics**\
  **Allowlist can say no**\
  Same draft. Different rule: if it is not on the list, it does not ship.
    1. **Same agent draft**\
       Still wants a round win and a strong verb.\
       Fluency is unchanged. The gate is new.
    2. **Hit claim-safe allowlist**\
       Numbers, titles, authorship verbs checked against a short public list.\
       Prefer "12h → 30m" over invented "90%." Prefer "former."
    3. **Publish · or block + escalate**\
       On the list → publish. Missing evidence → rewrite or ask a person.\
       Gate does not soften 90% into "almost 90%." It throws it out.
    - **Question answered:** "Can we point at evidence for every clause?"

**Stealable rule:** if your agents can publish, claim safety must be a gate that can block, not a wish in the prompt. Evidence before metrics. Confidence is not a ship decision.

> Sounds finished is the false path. Evidence before metrics is the fix.
{{< /once >}}

*In plain words: the left path ships because it sounds done. The right path asks the allowlist, then publishes, or blocks and stops for a person.*

## The same sentence, two outcomes

An agent drafts a line for a public page:

> "I built a multi-agent framework used in production across dozens of teams, cutting publish time by 90%."

That sentence sounds finished. It is also a liability if you cannot defend every clause, and sounding finished is how a wrong number gets through.

{{< once title="A number you can defend" >}}
Round is not the same as measured.

- **Blocked**\
  ~~90% faster~~\
  No before.\
  No after.\
  No scope.
- **Verified**\
  12 hours → 30 minutes\
  Before.\
  After.\
  Measured.
{{< /once >}}

*In plain words: "90% faster" has no before, no after, and no scope. Twelve hours down to thirty minutes does.*

If the number is not on the allowlist, or the verb overclaims who made the thing, the path is stop. Rewrite inside the evidence, or ask a person. Same muscle I used as a former Senior Technical Program Manager at Xbox.

**The 90% sentence.** The agent wanted a round win. "90% faster" has no before, no after, and no scope. The honest Xbox line is already on the allowlist: publish went from **12h → 30m**. That is a before and an after. It can survive "show me." The 90% line cannot. The gate does not soften 90% into "almost 90%." It throws the number out.

**The job that is not current.** The same draft wants "Senior TPM at Xbox" in the present tense. That used to be true. It is not true now. The allowlist says **former**. A gate that only hunts for fake dollars will miss this. A real gate also hunts for a job you do not have anymore. I caught it because the title sits on the same short list as the numbers. A chat that says it sounds better in the present tense is not evidence.

## Rules I actually use

These are the same rules that bound [About](/about/) and this series. They live in one [public page](https://github.com/DaveVoyles/DaveVoylesdotCom/blob/main/docs/claim-safe-facts.md) in this site's repository. Agents and humans argue with that page, not with memory.

1. **Verified figures only.** **10+** years at Microsoft, **~$50M** commerce program, **12h → 30m** publish target, **20+** containers. No vanity counters without a source.
2. **Who made it, said honestly.** Prefer "**extended and operates**" (or "integrated and operates") for agent platforms. Do not claim you invented a tool other people wrote.
3. **Past tense where it is true.** Former Xbox / Microsoft TPM. Not a fake current employer.
4. **No logo soup.** I will name Azure and Docker as things I actually run. I will not list fashion-statement tools I do not stand behind.
5. **Public is stricter.** If it is on davevoyles.com or a résumé, the bar is higher than a private scratch note.
6. **Stop and ask when sources disagree.** If two sources conflict, do not silently pick the more impressive one.

The allowlist is short on purpose. Where a hard number does not exist yet, the words stay soft ("high-stakes platform work," "cross-team delivery"). That is the list refusing to invent a precision it does not own.

{{< once title="The Claim Safety Validation Workflow" >}}
1. **AI agent** drafts\
   "Project Delta improved speed by 90%"
2. **Source of truth**
    - 10+ years at Microsoft
    - ~$50M commerce program
    - 20+ containers
3. **Eval gate**\
   "Project Delta cut latency by [90%]"
    - **Publish**
    - **No evidence:** Block / Escalate → Human approval

> The draft meets the allowlist at the check. Publish only when the evidence holds.
{{< /once >}}

## The same habit, on a résumé and at home

[Resume Builder](https://github.com/DaveVoyles/resume-builder) exists because a job search is a place claims get made. An agent that edits a résumé without evidence writes faster bullets with weaker truth. Matching a role, and writing the words, stay attached to what you can defend. A tailored résumé that invents impact is a lie that looks like productivity. The About numbers, the Xbox post, and this post follow the same rule: if a number is not allowed, it does not appear as a hard claim. A soft paraphrase is fine. Inflation is not.

The homelab, the computers I run at home, is the same test. I run **20+** containers. That is on the list. It is not Xbox. It does not become "enterprise scale" because the sentence would land harder. The résumé does not get a bigger number than the site. Public is public.

## Where the check lives

On the [About page](/about/), the diagram shows where these checks sit. When the model is sure and the evidence is thin, a person owns the last call. Search still has to prefer a source, a writer still has to stop at a number with no source, and a gate still has to block a job title stuck in the present.

## A wish, or a list that can say no

| A wish | Real claim safety |
|--------|-------------------|
| "Don't make things up" in the instructions | An allowlist the agent cannot waive |
| Numbers that "sound about right" | Numbers on the list, with context |
| "I built X" for every tool you run | "Extended and operates" when that is the truth |
| Always-impressive résumé drafts | Drafts that stop when evidence is missing |
| Fixing one bad sentence after it is live | Checks that catch the pattern before it goes live |

{{< once title="Theater vs real claim safety" >}}
ELI10: a polite wish in the prompt is decoration. An allowlist the agent cannot waive is a gate.

- **Theater**\
  **Sounds careful**
    - **"Don't make things up"**\
      Lives only in the instructions. Agent can still waive it by rephrasing.
    - **Numbers that "sound about right"**\
      Round wins for rhythm. No date. No source. Dies at "show me."
    - **"I built X" for every tool you run**\
      Verb inflation. Running hard ≠ authorship.
    - **Fix after publish**\
      Catch one bad sentence in public. Pattern keeps shipping.
- **Real claim safety**\
  **Can say no**
    - **Allowlist the agent cannot waive**\
      Short public list. If it is not on the list, it does not ship.
    - **Numbers on the list, with context**\
      10+ years · ~$50M · 12h → 30m · 20+ containers, or soft paraphrase.
    - **"Extended and operates" when true**\
      Honest authorship verb. Prefer humility over invention.
    - **Gate before live**\
      Block unsupported metrics, title drift, stolen authorship; then a person on the edge cases.

**Stealable rule:** if your claim check never fails, you have decoration. A real system stops when the draft wants a metric that is not on the list.

> Instructions are not a check. A short list that can block is.
{{< /once >}}

*In plain words: a polite wish in the instructions is not a check. Real claim safety is a short list that can say no.*

If your claim check never fails, you do not have claim safety. You have decoration. When a draft wants a number that is not on the list, a real system stops. A decorative one rephrases until it sounds softer and ships anyway.

## What this is not

Not a ban on storytelling. Stories without invented numbers are fine. Not a claim that my home setup equals Xbox global traffic. Not permission to invent "N agents in production," or dollar figures outside the allowlist. Not a claim that I wrote every open-source stack I run hard.

Claim safety is boring on purpose. Boring is how public trust survives a model that always sounds done.

**Bottom line:** impressive is easy. **Defensible** is the product. If your agents can publish, your gates must be able to say "show me the source."
