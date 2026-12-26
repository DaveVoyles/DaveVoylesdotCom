+++
date = '2026-12-21T17:07:00-05:00'
draft = false
title = 'I tested my AI reviewer on mistakes I already made'
author = 'Dave Voyles'
description = 'The /code-review skill in Claude Code is optional in my setup and deliberately left out of the landing gate, so my only check on it was whether its comments felt useful. I built it an exam out of my own past bugs: 19 changes, 23 findings, 13 caught, 84 reviews at list prices. The score, its weakest subject, and how to build the same exam.'
categories = ['Programming']
tags = ['Build-log', 'AI agents', 'code review', 'testing']
topics = ['Tech']
stop = "check"
post_kind = "story"
cover_object = "report-card"
[cover]
image = "/images/posts/tested-my-reviewer-drawn.svg"
social = "/images/posts/tested-my-reviewer-drawn-social.png"
alt = "Report card on a pale pink background."
caption = "Last year's exam, this year's reviewer. The answer key was never in doubt."
+++

Claude Code's `/code-review` skill is optional in my setup. I run it when I
want a second read on a change, on Opus 5.5 at high effort, and I have left it
out of the landing gate on purpose: the gate asks for one fresh read on code
and none on prose or config, and the older automated reviewer was retired on
November 24 and December 2. Nothing waits on `/code-review`.

On Tuesday, December 15, I gave it a measurement instead: 19 old changes with
real bugs in them, 23 findings a good reviewer should have raised, three
reviews per change at high effort, and it caught 13.

Until then my only check on it was a feeling. I would read its comments, nod
at the sensible ones, shrug at the odd one, and come away thinking it was
probably doing a decent job. That is how most people judge an AI reviewer, and
it has a hole in it you could drive through: a reviewer can sound confident,
thorough and helpful while quietly missing the exact kind of bug it exists to
catch. Feelings cannot tell you which kind that is. A fixed set of changes
with known answers can.

A live review has no answer key. I see the comments it posts, not the bugs it
walked past, so I could measure how much it said and never how much it caught.
The 19 changes supply one: every bug they shipped was fixed later, so there is
a written record of what a good reviewer should have said at the time.

![The exam on one card: a stack of 19 past changes with real bugs in them, holding 23 things a reviewer should have caught, beside a smaller stack of 9 healthy changes included as controls. Each change was reviewed 3 times: 84 reviews in a full run](/images/posts/tested-my-reviewer-fig1-the-exam.png)

*Nineteen changes that shipped real bugs, nine healthy ones as controls, every one reviewed three times.*

## Building the exam out of my own history

The exam questions came from my own past work, which is the whole point. We
went back through changes my assistants had made earlier in the year and
picked out the ones where a real bug had shipped and later had to be fixed. A
change only made the exam if the bug was provable, and the proof was simple:
the fix that came later had touched the same lines the buggy change had
written. If the fix lived somewhere else entirely, the change did not count,
because then we would only have been guessing it was catchable.

Nineteen changes passed that test, and between them they held 23 findings,
meaning 23 separate things a good reviewer should have raised at the time. Two
candidate changes got thrown out along the way because, on a closer look, they
were deliberate wording changes rather than bugs, and an exam with wrong
answers in the key teaches you nothing. Alongside the buggy nineteen we put 9
healthy changes, ones with nothing wrong in them that we knew of. Those are
the controls. They are there to catch a different failure: a reviewer that
finds problems everywhere, including where none exist, is not careful. It is
just noisy, and noise has its own cost.

## Three sittings, and what the exam cost

An AI reviewer does not give the identical review twice, so marking it on a
single run would have measured luck as much as skill. Every change in the
exam was reviewed three times: 28 changes, 84 reviews in a full run. The run
cost $60.14 at list prices, which works out to about 72 cents a review. That
number matters to me almost as much as the score, because an exam this cheap
is one you can afford to re-run every time something about the reviewing changes,
instead of treating it as a once-a-year ceremony.

![The scorecard: 23 real findings across 19 past bugs split three ways — 13 caught in at least 2 of 3 sittings, 4 single-sitting or minor (PRs 885, 910, 1310 important in 1 of 3; PR 881 minor-only in 2 of 3), and 6 never raised. Full run: 84 reviews, $60.14 at list prices, about 72 cents a review, 3.9 important comments per review on 9 healthy controls](/images/posts/tested-my-reviewer-scorecard-v2.png)

*13 caught in at least 2 of 3 sittings, 4 single-sitting or minor, 6 never raised. At about 72 cents a review, the exam is cheap enough to re-run whenever the reviewing changes.*

## The score, including the noise

Here is the result, all of it. A finding counts as caught when the reviewer
flagged it as important in at least 2 of the 3 sittings. That happened for 13
of the 23. Four more were flagged important in only 1 of 3 sittings: three of
those (the changes behind PRs 885, 910 and 1310) were also raised as a minor
note in one sitting, and the fourth (881) was raised only as a minor note, in
2 of 3. The remaining 6 were not raised at all, in any sitting. So the result
is not "my reviewer catches most bugs." It is that there are specific kinds of
mistake it walks past every single time, and until that Tuesday I could not
have named one of them.

The healthy changes told their own story. On a change with nothing wrong in
it, the reviewer left an average of 3.9 comments it marked as important, per
review. I am printing that number with its caveat attached, because the caveat
changes what it means: those comments have not all been checked yet, and some
of them are real bugs that nobody had spotted, sitting in changes we believed
were healthy. So 3.9 is not a false-alarm rate. It is the size of the pile a
human still has to sort through, some of which will turn out to be genuine
finds. A reviewer that catches 13 and hands you a small sorting pile is a tool
I can work with. What I could not work with, before the exam, was not knowing
either number.

## Its weakest subject

The weakest area was almost funny, because it was the same mistake my own
tools had been making all month. The reviewer was worst at spotting changes
that read a video's length from `format.duration`, the container's longest
stream, instead of from the video stream inside it. A video file can report a
length its picture does not have, because the sound runs longer, and a tool
that trusts `format.duration` reaches for frames that were never there. That
one wrong measurement had already broken a string of my video tools in the
weeks before, each in its own quiet way. The reviewer, reading those changes
cold on Opus 5.5 at high effort, caught the pattern in only 1 case out of 4.
Everything else it missed, it missed scattered. This one it missed as a habit,
and a habit can be fixed in the rule set, which is why the misses went into a
candidate rules file.

![Weakest subject and what the misses became: on the left, container audio duration running longer than the video stream, caught in only 1 of 4 cases; on the right, 5 candidate rules in review-candidates.md including media duration and redaction/secret-scan completeness, with PR 918 merge-overwrite having no candidate rule yet](/images/posts/tested-my-reviewer-misses-v2.png)

*Its weakest area was a habit rather than a scatter of misses. Five candidate rules sit in `review-candidates.md` beside the exam, not switched on yet; the PR 918 merge-overwrite miss has no candidate rule.*

## What the misses turned into

The misses did not go into a drawer. Five candidate rules were written from
them, in `review-candidates.md` beside the eval set, covering media duration,
redaction and secret-scan completeness (the misses in PRs 1151 and 910), an
external API payload shape, skill-routing heuristics, and CLI flags. Not every
miss has one: the merge-overwrite bug in PR 918 has no candidate rule. The
candidates sit beside the exam, deliberately not switched on, and `/code-review`
ignores them until one is copied into a root `REVIEW.md`. That last part is
the discipline. If we turned the new rules on and the comments simply felt
better, we would be back to judging by feel, one
level up. Instead, the next change to how the reviewing works, rules
included, gets run against the same 28 changes and the same answer key, and
the score either moves or it does not. I have written before about [what
happens when copies of a rule drift apart](/posts/one-rule-eight-copies/); the
exam is the other half of that lesson. One home for the rule, and one fixed
test that tells you whether the rule earns its place.

## Build your own exam

If an AI reviews anything for you, code, documents, contracts, anything where
being wrong costs more than being slow, you can build a smaller version of
this in an afternoon, out of material you already have.

1. **Pick 10 to 20 past changes where something genuinely went wrong.** Bugs
   that shipped, errors that reached a customer, the incidents you still
   remember. Recent enough that you have the records, old enough that nobody's
   ego is riding on them.
2. **Write down, for each one, what a reviewer should have said.** One or two
   sentences each, in your own words. This is your answer key, and writing it
   is most of the work and most of the value.
3. **Prove each one was catchable.** If the later fix touched completely
   different ground, drop the change from the exam. An unfair question teaches
   you nothing and makes you distrust a fair score.
4. **Add a few healthy changes.** A quarter to a third of the exam. You need
   to know what your reviewer does when there is nothing to find, and how big
   a sorting pile it leaves you.
5. **Run it more than once, and write the score down where you will see it
   again.** Three sittings is fair. Count the clean catches, the half marks
   raised too quietly, and the clean misses separately, because each one asks
   for a different fix.
6. **Turn the misses into written candidate rules, but do not switch them on
   yet.** Change one thing at a time, re-run the same exam, and let the score,
   not the feeling, tell you whether the change helped.

Keep the exam itself frozen once you have built it. The day you quietly edit
the questions to suit the reviewer is the day the number stops meaning
anything. My reviewer's report card says 13 of 23, a weak subject it shares
with my own tools, and a small pile of comments still to sort. That is not a
glowing report. It is a measured one, with a date on it, that next month's
run has to beat.
