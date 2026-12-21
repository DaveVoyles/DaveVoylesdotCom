+++
date = '2026-12-21T17:07:00-05:00'
draft = false
title = 'I tested my AI reviewer on mistakes I already made'
author = 'Dave Voyles'
description = "My AI reviewer reads every change my assistants make, and for months my only check on it was whether its comments felt useful. So I built it an exam out of my own history: 19 past changes with real bugs in them and 23 things it should have caught. It found 13. Here is the score, the cost, its weakest subject, and how to build the same exam from your own past bugs."
categories = ['Programming']
tags = ['Build-log', 'AI agents', 'code review', 'testing']
topics = ['Tech']
[cover]
image = '/images/posts/tested-my-reviewer-cover.png'
social = '/images/posts/tested-my-reviewer-cover-social.png'
alt = 'A cheerful little robot teacher holding up a graded exam paper covered in check marks, with a tall stack of old exam papers beside it in bright sunshine'
caption = 'Last year\'s exam, this year\'s reviewer. The answer key was never in doubt.'
+++

My AI reviewer reads every change my assistants make before it lands. On Tuesday, December 15, I finally marked its work properly: I gave it 19 old changes with real bugs in them, 23 things a good reviewer should have caught, and it found 13.

For months before that Tuesday, my whole quality check on the reviewer was a feeling. I would read its comments, nod at the sensible ones, shrug at the odd one, and come away thinking it was probably doing a decent job. That is how most people judge an AI reviewer, and it has a hole in it you could drive through: a reviewer can sound confident, thorough and helpful while quietly missing the exact kind of bug it exists to catch. Feelings cannot tell you which kind that is. Only a test with known answers can.

Think of it the way a teacher would. If you want to know whether a student has learned anything, you do not watch them do new homework and grade on vibes. You sit them down with last year's exam, the one where every question already has an answer key, and you mark what they get right, what they half get, and what they walk straight past. My reviewer had never sat that exam. It had only ever done live homework, where nobody, including me, knew for sure what it had missed.

![The exam on one card: a stack of 19 past changes with real bugs in them, holding 23 things a reviewer should have caught, beside a smaller stack of 9 healthy changes included as controls. Each change was reviewed 3 times: 84 reviews in a full run](/images/posts/tested-my-reviewer-fig1-the-exam.png)

*Nineteen changes that shipped real bugs, nine healthy ones as controls, every one reviewed three times.*

## Building the exam out of my own history

The exam questions came from my own past work, which is the whole point. We went back through changes my assistants had made earlier in the year and picked out the ones where a real bug had shipped and later had to be fixed. A change only made the exam if the bug was provable, and the proof was simple: the fix that came later had touched the same lines the buggy change had written. If the fix lived somewhere else entirely, the change did not count, because then we would only have been guessing it was catchable.

Nineteen changes passed that test, and between them they held 23 findings, meaning 23 separate things a good reviewer should have raised at the time. Two candidate changes got thrown out along the way because, on a closer look, they were deliberate wording changes rather than bugs, and an exam with wrong answers in the key teaches you nothing. Alongside the buggy nineteen we put 9 healthy changes, ones with nothing wrong in them that we knew of. Teachers would call those the control questions. They are there to catch a different failure: a reviewer that finds problems everywhere, including where none exist, is not careful. It is just noisy, and noise has its own cost.

## Three sittings, and what the exam cost

An AI reviewer does not give the identical review twice, any more than a student writes the identical essay twice, so marking it on a single sitting would have measured luck as much as skill. Every change in the exam was reviewed three times: 28 changes, 84 reviews in a full run. The run cost $60.14 at list prices, which works out to about 72 cents a review. That number matters to me almost as much as the score, because an exam this cheap is one you can afford to re-run every time something about the reviewing changes, instead of treating it as a once-a-year ceremony.

![Scorecard: a bar of 23 findings split three ways: 13 caught, 4 raised only as minor notes, 6 not raised at all. Underneath: 84 reviews, $60.14 at list prices, about 72 cents a review](/images/posts/tested-my-reviewer-fig2-scorecard.png)

*13 caught, 4 whispered, 6 walked straight past. At about 72 cents a review, the exam is cheap enough to re-run whenever the reviewing changes.*

## The score, including the noise

Here is the result, all of it. Of the 23 findings, the reviewer caught 13 properly, the way you would want: raised clearly, on the change that introduced the bug. It raised 4 more, but only as minor notes, the kind of comment a busy reader skims past, which is a half mark at best when the thing being noted is a real bug. The remaining 6 it did not raise at all, in any of the three sittings. So the honest headline is not "my reviewer catches most bugs." It is that there are specific kinds of mistake it walks past every single time, and until Tuesday I could not have named one of them.

The healthy changes told their own story. On a change with nothing wrong in it, the reviewer left an average of 3.9 comments it marked as important, per review. I am printing that number with its caveat attached, because the caveat changes what it means: those comments have not all been checked yet, and some of them are real bugs that nobody had spotted, sitting in changes we believed were healthy. So 3.9 is not a false-alarm rate. It is the size of the pile a human still has to sort through, some of which will turn out to be genuine finds. A reviewer that catches 13 and hands you a small sorting pile is a tool I can work with. What I could not work with, before the exam, was not knowing either number.

## Its weakest subject

Every exam has a subject where the student is weakest, and this one was almost funny, because it was the same mistake my own tools had been making all month. The reviewer was worst at spotting changes that read a video's length from the file as a whole instead of from the picture inside it. A video file can honestly report a length its picture does not have, because the sound runs longer, and a tool that trusts the file's number reaches for frames that were never there. That one wrong measurement had already broken a string of my video tools in the weeks before, each in its own quiet way. The reviewer, reading those changes cold, caught the pattern in only 1 case out of 4. Everything else it missed, it missed scattered. This one it missed as a habit, and a habit is exactly the kind of thing an exam exists to expose, because a habit can be taught out.

![Two panels. Left: the weakest subject, a video file with a long sound bar running past a shorter picture bar, caught in 1 of 4 cases. Right: what the misses became, a small stack of cards labelled candidate rules, written down and kept beside the exam, not switched on, with the next change to reviewing marked against the same exam](/images/posts/tested-my-reviewer-fig3-weakest-subject.png)

*Its weakest subject was a habit rather than a scatter of misses, and a habit can be taught out.*

## What the misses turned into

The misses did not go into a drawer. Each kind of bug the reviewer walked past is now written down as a candidate rule, a note to its future self about what to look for, and those candidates sit beside the exam, deliberately not switched on. That last part is the discipline. If we turned the new rules on and the comments simply felt better, we would be back to judging by feel, one level up. Instead, the next change to how the reviewing works, rules included, gets run against the same 28 changes and the same answer key, and the score either moves or it does not. I have written before about [what happens when copies of a rule drift apart](/posts/one-rule-eight-copies/); the exam is the other half of that lesson. One home for the rule, and one fixed test that tells you whether the rule earns its place.

## Build your own exam

If an AI reviews anything for you, code, documents, contracts, anything where being wrong costs more than being slow, you can build a smaller version of this in an afternoon, out of material you already have.

1. **Pick 10 to 20 past changes where something genuinely went wrong.** Bugs that shipped, errors that reached a customer, the incidents you still remember. Recent enough that you have the records, old enough that nobody's ego is riding on them.
2. **Write down, for each one, what a reviewer should have said.** One or two sentences each, in plain words. This is your answer key, and writing it is most of the work and most of the value.
3. **Prove each one was catchable.** If the later fix touched completely different ground, drop the change from the exam. An unfair question teaches you nothing and makes you distrust a fair score.
4. **Add a few healthy changes.** A quarter to a third of the exam. You need to know what your reviewer does when there is nothing to find, and how big a sorting pile it leaves you.
5. **Run it more than once, and write the score down where you will see it again.** Three sittings is fair. Count the clean catches, the half marks raised too quietly, and the clean misses separately, because each one asks for a different fix.
6. **Turn the misses into written candidate rules, but do not switch them on yet.** Change one thing at a time, re-run the same exam, and let the score, not the feeling, tell you whether the change helped.

Keep the exam itself frozen once you have built it. The day you quietly edit the questions to suit the reviewer is the day the number stops meaning anything. My reviewer's report card says 13 of 23, a weak subject it shares with my own tools, and a small pile of comments still to sort. That is not a glowing report. It is something better: a true one, with a date on it, that next month's run has to beat.
