+++
date = '2026-12-21T17:07:00-05:00'
draft = false
title = 'I tested my AI reviewer on mistakes I already made'
author = 'Dave Voyles'
description = "My AI reviewer reads every change my assistants make, and for months my only check on it was whether its comments felt useful. So I built it an exam out of my own history: 19 past changes with real bugs in them and 23 things it should have caught. It found 13. Here is the score, the cost, its weakest subject, and how to build the same exam from your own past bugs."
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

My AI reviewer reads every change my assistants make before it goes in. On Tuesday, December 15, I finally marked its work properly: I gave it 19 old changes with real bugs in them, 23 things a good reviewer should have caught, and it found 13.

For months before that Tuesday, my whole quality check was a feeling. A reviewer can sound confident and thorough while missing the exact kind of bug it exists to catch. Only a test with known answers can.

Think of it the way a teacher would. You sit them down with last year's exam, where every question already has an answer key, and you mark what they get right, what they half get, and what they walk straight past. My reviewer had never sat that exam. It had only done live homework, where nobody knew what it had missed.

{{< once title="The exam, built from my own history" >}}
Sat on Tuesday, December 15, and marked against an answer key

- **19 past changes**\
  with real bugs in them, holding 23 things a good reviewer should have caught\
  Every bug proven: the later fix touched the same lines.
- **9 healthy changes**\
  nothing wrong in them that we knew of, included as controls\
  There to catch a reviewer that finds problems where none exist.

> Each change reviewed 3 times: **84 reviews in a full run**
{{< /once >}}

*Nineteen changes that went out with real bugs, nine healthy ones as controls, every one reviewed three times.*

## Building the exam out of my own history

The exam questions came from my own past work. We went back through changes my assistants had made earlier in the year and picked out the ones where a real bug had gone out and later had to be fixed. A change only made the exam if the bug was provable: the fix that came later had touched the same part of the file the buggy change had written. If the fix lived somewhere else, the change did not count, because then we would only have been guessing it was catchable.

Nineteen changes passed that test, holding 23 findings a good reviewer should have raised. Two candidate changes got thrown out along the way, deliberate wording rather than bugs, and an exam with wrong answers in the key teaches you nothing. Alongside them we put 9 healthy changes, the control questions. A reviewer that finds problems where none exist is not careful. It is just noisy.

## Three sittings, and what the exam cost

An AI reviewer does not give the identical review twice, so one sitting would have measured luck as much as skill. Every change in the exam was reviewed three times: 28 changes, 84 reviews in a full run. The run cost $60.14 at the published price, which works out to about 72 cents a review.

{{< once title="The score: 23 findings" tint="score" >}}
What the reviewer did with each one, over three sittings

- **13 caught**\
  **Caught**\
  raised clearly, on the change that introduced the bug
- **4 minor**\
  **Minor notes only**\
  mentioned, but too quietly for a real bug: a half mark at best
- **6 missed**\
  **Not raised at all**\
  in any of the three sittings

> 84 reviews · $60.14 at list prices · about 72 cents a review
{{< /once >}}

*13 caught, 4 whispered, 6 walked straight past. At about 72 cents a review, the exam is cheap enough to re-run whenever the reviewing changes.*

## The score, including the noise

Here is the result, all of it. Of the 23 findings, the reviewer caught 13 properly, the way you would want: raised clearly, on the change that introduced the bug. It raised 4 more, but only as minor notes, the kind of comment a busy reader skims past, which is a half mark at best when the thing being noted is a real bug. The remaining 6 it did not raise at all, in any of the three sittings. So the honest headline is not "my reviewer catches most bugs." It is that there are specific kinds of mistake it walks past every single time, and until Tuesday I could not have named one of them.

The healthy changes told their own story. On a change with nothing wrong in it, the reviewer left an average of 3.9 comments it marked as important, per review. I am printing that number with its caveat attached, because the caveat changes what it means: those comments have not all been checked yet, and some of them are real bugs that nobody had spotted, sitting in changes we believed were healthy. So 3.9 is not a false-alarm rate. It is the size of the pile a human still has to sort through, some of which will turn out to be genuine finds. A reviewer that catches 13 and hands you a small sorting pile is a tool I can work with. What I could not work with, before the exam, was not knowing either number.

## Its weakest subject

Every exam has a subject where the student is weakest, and this one was almost funny, because it was the same mistake my own tools had been making all month. The reviewer was worst at spotting changes that read a video's length from the file as a whole instead of from the picture inside it. A video file can honestly report a length its picture does not have, because the sound runs longer, and a tool that trusts the file's number reaches for frames that were never there. That one wrong measurement had already broken a string of my video tools in the weeks before, each in its own quiet way. The reviewer, reading those changes cold, caught the pattern in only 1 case out of 4. Everything else it missed, it missed scattered. This one it missed as a habit, and a habit is exactly the kind of thing an exam exists to expose, because a habit can be taught out.

{{< once title="Its weakest subject, and what the misses became" tint="bars" >}}
One habit it missed, and where every miss went next

- **The weakest subject**\
  Reading a video's length from the file instead of the picture
    - Sound
    - Picture

  **Caught in 1 of 4 cases**
- **What the misses became**\
  Every missed kind written down as a candidate rule

  The candidates sit beside the exam, deliberately not switched on.

  The next change to reviewing gets marked against the same exam, and the score either moves or it does not.
{{< /once >}}

*Its weakest subject was a habit rather than a scatter of misses, and a habit can be taught out.*

## What the misses turned into

The misses did not go into a drawer. Each kind of bug the reviewer walked past is now written down as a candidate rule, a note to its future self about what to look for, and those candidates sit beside the exam, deliberately not switched on. That last part is the discipline. If we turned the new rules on and the comments simply felt better, we would be back to judging by feel, one level up. Instead, the next change to how the reviewing works, rules included, gets run against the same 28 changes and the same answer key, and the score either moves or it does not. I have written before about [what happens when copies of a rule drift apart](/posts/one-rule-eight-copies/); the exam is the other half of that lesson. One home for the rule, and one fixed test that tells you whether the rule earns its place.

## Build your own exam

If an AI reviews anything for you, whether code, documents or contracts, you can build a smaller version of this in an afternoon, out of material you already have.

{{< once title="Build the exam" >}}
Six steps. Keep the questions frozen.

1. Human\
   **Pick 10 to 20 past changes**
2. Review\
   **Write the answer key**
3. Verified\
   **Prove each one catchable**
4. Agent\
   **Add healthy controls**
5. Human\
   **Run it three times**
6. Review\
   **Keep the misses as written rules you have not switched on**
{{< /once >}}

*Six steps. Then leave the questions alone.*

1. **Pick 10 to 20 past changes where something genuinely went wrong.** Bugs that went out, errors that reached a customer, the incidents you still remember.
2. **Write down, for each one, what a reviewer should have said.** One or two sentences each, in plain words. This is your answer key.
3. **Prove each one was catchable.** If the later fix touched completely different ground, drop the change from the exam. An unfair question teaches you nothing.
4. **Add a few healthy changes.** A quarter to a third of the exam, so you can see what your reviewer does when there is nothing to find.
5. **Run it more than once, and write the score down where you will see it again.** Three sittings is fair. Count the clean catches, the half marks, and the clean misses separately.
6. **Turn the misses into written candidate rules, but do not switch them on yet.** Change one thing at a time, re-run the same exam, and let the score, not the feeling, decide.

Keep the exam itself frozen once you have built it. The day you quietly edit the questions to suit the reviewer is the day the number stops meaning anything. My reviewer's report card says 13 of 23, a weak subject it shares with my own tools, and a small pile of comments still to sort. That is not a glowing report. It is a true one, with a date on it, that next month's run has to beat.
