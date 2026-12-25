# 0009 D29: story pictures at stop 6, second half, old words and new

Card: issue 321. The first half is in [0009-d28-pictures.md](0009-d28-pictures.md). This half is
advisory-pr-triage (3 body pictures), ci-that-only-checked-what-you-touched (3),
if-i-cant-watch-it-it-didnt-run (4), tested-my-reviewer (4) and green-before-it-started (4):
18 pictures, all redrawn as `once` figures. Nothing was removed and nothing was kept as a
picture: none was a photograph or a screenshot.

Old files stay in the repository. Captions under the pictures and all prose are unchanged. None
of these pictures had a hover caption.

What the old pictures carried that the figures do not:

- Arrows. Where arrows or a timeline joined steps, the figure uses a numbered list. The
  merge-authority figure also draws the arrows, because its post tells the reader to look for
  the missing one: none leads to the merge button, and the numbers stop before it too. The
  other figures that had arrows or a timeline carry the order as numbers only.
- Where a picture had no order (the four "green" questions, for one), the figure is bulleted.
- The bracket that joined the plain run and the flagged run to "Same pull request either way".
  Its words are there, under both cards.
- The scorecard's split bar is drawn again (13, 4 and 6 of 23). Its words, "13 caught",
  "4 minor" and "6 missed", head the cards under it instead of sitting inside the bar.
- The role colours of the other cards. The role words are there.
- The unlabelled boxes of the two test-map pictures (test steps and their files). The words
  beside them are all there.
- The two bars of the video picture are drawn again (long for sound, shorter for picture).
- The strikethrough and empty boxes of the proof picture are words and a struck line.

On a phone the three cards of the "three mistakes" figure read top to bottom, so its caption's
"Left", "Middle" and "Right" mean first, second and third there. From 640px they sit side by
side. The old picture stacked them at every width.

One fix from the first half: the system-model figure in `green-checks-that-hid-holes` says
"Blue", "Purple" and "Gray" of its three cards. They now have the human (blue), agent (purple)
and infra (gray) token colours. No word changed. Measured text contrast on the three cards is
13.09, 12.98 and 13.21 to 1.

Each table lists the old picture's text in order, then the new figure's text in order. Under it,
"missing" is every word or number that occurs in the old list and nowhere in the new one, and
"new" is the reverse. Both are computed, ignoring case, punctuation and repeats.

## 1. advisory-pr-triage-confidence-floor.png

Post: `advisory-pr-triage`. Old list from the image.

| Old picture | New figure |
|---|---|
| The bot looked busy. Every typed answer was already gone. | The bot looked busy. Every typed answer was already gone. |
| A confidence floor borrowed from another classifier sat under every typed answer. | A confidence floor borrowed from another classifier sat under every typed answer. |
| Broken: floor as shredder | Broken: floor as shredder |
| AGENT | 1. Agent |
| Typed answers | Typed answers |
| Choice, score or slot | Choice, score or slot |
| REVIEW | 2. Review |
| Confidence floor | Confidence floor |
| Cutoff under the line | Cutoff under the line |
| BLOCKED | 3. Blocked |
| Discarded | Discarded |
| Shape thrown away | Shape thrown away |
| BLOCKED | 4. Blocked |
| Public result: unknown | Public result: unknown |
| Busy bot, empty triage | Busy bot, empty triage |
| Fix: floor as annotation | Fix: floor as annotation |
| AGENT | 1. Agent |
| Typed answers | Typed answers |
| Keep the shape | Keep the shape |
| REVIEW | 2. Review |
| Confidence floor | Confidence floor |
| Mark weak guesses | Mark weak guesses |
| VERIFIED | 3. Verified |
| Shape survives | Shape survives |
| Humans can disagree | Humans can disagree |
| VERIFIED | 4. Verified |
| Low-confidence badge | Low-confidence badge |
| Show the doubt | Show the doubt |

Missing: none. New: 1, 2, 3, 4.

## 2. advisory-pr-triage-may-never.svg

Post: `advisory-pr-triage`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Advice is not the merge | Advice is not the merge |
| It helps in the thread. It does not ship. | It helps in the thread. It does not ship. |
| Agent · may | Agent · may |
| Leave a comment | The whole public list |
| Set a label | Leave a comment |
| Post a feed note | Set a label |
| The whole public list | Post a feed note |
| Blocked · never | Blocked · never |
| Start a job | Nothing that ships may read the advice |
| Merge a change | Start a job |
| Nothing that ships | Merge a change |
| may read the advice | Humans merge. The bot advises. |
| Humans merge. The bot advises. |  |

Missing: none. New: none.

## 3. advisory-pr-triage-advisory-vs-authority.png

Post: `advisory-pr-triage`. Old list from the image.

| Old picture | New figure |
|---|---|
| A comment on a PR is not merge authority | A comment on a PR is not merge authority |
| Advisory surface | Advisory surface |
| AGENT | 1. Agent |
| Marker comment | Marker comment |
| AGENT | 2. Agent |
| triage/\* label | triage/\* label |
| AGENT | 3. Agent |
| Feed note | Feed note |
| INFRA | Infra |
| No arrow, on purpose | No arrow, on purpose |
| HUMAN | Human |
| Merge button | Merge button |
| False path | False path |
| AGENT | 1. Agent |
| Marker comment | Marker comment |
| AGENT | 2. Agent |
| triage/\* label | triage/\* label |
| BLOCKED | 3. Blocked |
| Auto-merge job | Auto-merge job |
| BLOCKED | 4. Blocked |
| Change lands | Change lands |
| Signals own the merge | Signals own the merge |
| The bot advises. A human merges. | The bot advises. A human merges. |

Missing: none. New: 1, 2, 3, 4.

## 4. ci-that-only-checked-what-you-touched-fig1-stale-map-skipped-the-step

Post: `ci-that-only-checked-what-you-touched`. Old list from every frame of the moving picture.

| Old picture | New figure |
|---|---|
| Changed file | 1. Changed file |
| Test map | 2. Test map |
| Selected: runs | 3. ✓ ✓ Selected: runs |
| Not selected: skipped | Not selected: skipped |
| Merged | 4. Merged |
| Full run on the default branch | 5. Full run on the default branch |
| Red | ✓ ✓ ✕ Red ✓ ✓ |
| Pushes to this project paused | 6. Pushes to this project paused |

Missing: none. New: 1, 2, 3, 4, 5, 6.

## 5. ci-that-only-checked-what-you-touched-timeline.svg

Post: `ci-that-only-checked-what-you-touched`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| What happened, in order | What happened, in order |
| The fast check never saw the break. | The fast check never saw the break. |
| Infra | 1. Infra |
| 1. Files added | Files added |
| Two new library files, wired in. | Two new library files, wired in. |
| Review | 2. Review |
| 2. Map still old | Map still old |
| It lists only the old files. | It lists only the old files. |
| Review | 3. Review |
| 3. Fast check | Fast check |
| Skipped that step. Showed green. | Skipped that step. Showed green. |
| Human | 4. Human |
| 4. Merged | Merged |
| Reviewed, then merged. | Reviewed, then merged. |
| Blocked | 5. Blocked |
| 5. Full run | Full run |
| The skipped step fails. | The skipped step fails. |
| Blocked | 6. Blocked |
| 6. New work pauses | New work pauses |
| The branch is failing, so new | The branch is failing, so new changes wait. |
| changes wait. |  |

Missing: none. New: none.

## 6. ci-that-only-checked-what-you-touched-fig2-map-entry-before-after

Post: `ci-that-only-checked-what-you-touched`. Old list from every frame of the moving picture.

| Old picture | New figure |
|---|---|
| Map entry (before) | Map entry (before) |
| Changed file | Changed file |
| Not selected: skipped | Not selected: skipped |
| Map entry (after) | Map entry (after) |
| Changed file | Changed file |
| Two new files the step loads | Two new files the step loads |
| Now selected | ✓ Now selected |

Missing: none. New: none.

## 7. if-i-cant-watch-it-it-didnt-run-window-or-proof.svg

Post: `if-i-cant-watch-it-it-didnt-run`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Window or proof | Window or proof |
| One of these, or it did not run. | One of these, or it did not run. |
| I can open it | I can open it |
| Phone app | Phone app |
| Named session in the list | Named session in the list |
| Live view | Live view |
| I can check what it left | I can check what it left |
| Screenshot at phone width | Screenshot at phone width |
| Screenshot at laptop width | Screenshot at laptop width |
| A note of what was tried | A note of what was tried |
| Empty | Empty |
| neither = NOT RUN | neither = NOT RUN |

Missing: none. New: none.

## 8. if-i-cant-watch-it-it-didnt-run-fig1-chain.png

Post: `if-i-cant-watch-it-it-didnt-run`. Old list from the image.

| Old picture | New figure |
|---|---|
| Four hops, three windows | Four hops, three windows |
| Sunday, one window never opened. | Sunday, one window never opened. |
| HUMAN | 1. Human |
| Dave | Dave |
| AGENT | 2. Agent |
| Rex | Rex |
| on Muse | on Muse |
| AGENT | 3. Agent |
| Orchestrator | Orchestrator |
| on the Pro | on the Pro |
| AGENT | 4. Agent |
| Sub-agents | Sub-agents |
| implementer, reviewer, critic, tester | implementer, reviewer, critic, tester |
| Where I watch the work | Where I watch the work |
| VERIFIED | Verified |
| Hermex | Hermex |
| Hermes test session showed | Hermes test session showed |
| BLOCKED | Blocked |
| Claude Remote app | Claude Remote app |
| Sunday: login rejected, no window | Sunday: login rejected, no window |
| AGENT | Agent |
| Ask Rex | Ask Rex |
| No window, no proof: counts as not run. | No window, no proof: counts as not run. |

Missing: none. New: 1, 2, 3, 4.

## 9. if-i-cant-watch-it-it-didnt-run-fig2-hidden-vs-named.png

Post: `if-i-cant-watch-it-it-didnt-run`. Old list from the image.

| Old picture | New figure |
|---|---|
| Same work, same PR, one of them I can see | Same work, same PR, one of them I can see |
| Plain run | Plain run |
| hermes chat -q | 1. hermes chat -q |
| INFRA | 2. Infra |
| Tagged oneshot | Tagged oneshot |
| BLOCKED | 3. Blocked |
| Hidden in Hermex, nothing to watch | Hidden in Hermex, nothing to watch |
| Flagged run | Flagged run |
| --source cli -c "Bender: repo#12" | 1. --source cli -c "Bender: repo#12" |
| AGENT | 2. Agent |
| Named session | Named session |
| VERIFIED | 3. Verified |
| Visible in Hermex | Visible in Hermex |
| REVIEW | Review: Same pull request either way |
| Same pull request either way |  |

Missing: none. New: 1, 2, 3.

## 10. if-i-cant-watch-it-it-didnt-run-fig3-proof-outcomes.png

Post: `if-i-cant-watch-it-it-didnt-run`. Old list from the image.

| Old picture | New figure |
|---|---|
| A note keeps the work moving. A bare "done" doesn't count. | A note keeps the work moving. A bare "done" doesn't count. |
| The same pull request, three ways. Only the Proof section differs. | The same pull request, three ways. Only the Proof section differs. |
| VERIFIED | Verified |
| Proven | Proven |
| Both widths attached | Both widths attached |
| ## Proof | ## Proof |
| 390 | 390 · 1440 |
| 1440 | Counts as Proven |
| COUNTS AS | Review |
| Proven | Honest gap |
| REVIEW | Note, no pictures |
| Honest gap | ## Proof |
| Note, no pictures | No screenshots. What was tried, and why. |
| ## Proof | Counts as Honest gap. Work keeps moving. |
| No screenshots. What was tried, and why. | Blocked |
| COUNTS AS | NOT RUN |
| Honest gap. Work keeps moving. | "Done," nothing else |
| BLOCKED | ## Proof |
| NOT RUN | section missing |
| "Done," nothing else | Counts as NOT RUN |
| ## Proof |  |
| section missing |  |
| COUNTS AS |  |
| NOT RUN |  |

Missing: none. New: none.

## 11. tested-my-reviewer-fig1-the-exam.png

Post: `tested-my-reviewer`. Old list from the image.

| Old picture | New figure |
|---|---|
| The exam, built from my own history | The exam, built from my own history |
| Sat on Tuesday, December 15, and marked against an answer key | Sat on Tuesday, December 15, and marked against an answer key |
| 19 past changes | 19 past changes |
| with real bugs in them, holding 23 things a good reviewer should have caught | with real bugs in them, holding 23 things a good reviewer should have caught |
| Every bug proven: the later fix touched the same lines. | Every bug proven: the later fix touched the same lines. |
| 9 healthy changes | 9 healthy changes |
| nothing wrong in them that we knew of, included as controls | nothing wrong in them that we knew of, included as controls |
| There to catch a reviewer that finds problems where none exist. | There to catch a reviewer that finds problems where none exist. |
| Each change reviewed 3 times: | Each change reviewed 3 times: 84 reviews in a full run |
| 84 reviews in a full run |  |

Missing: none. New: none.

## 12. tested-my-reviewer-fig2-scorecard.png

Post: `tested-my-reviewer`. Old list from the image.

| Old picture | New figure |
|---|---|
| The score: 23 findings | The score: 23 findings |
| What the reviewer did with each one, over three sittings | What the reviewer did with each one, over three sittings |
| 13 caught | 13 caught |
| 4 minor | Caught |
| 6 missed | raised clearly, on the change that introduced the bug |
| Caught | 4 minor |
| raised clearly, on the change that introduced the bug | Minor notes only |
| Minor notes only | mentioned, but too quietly for a real bug: a half mark at best |
| mentioned, but too quietly for a real bug: a half mark at best | 6 missed |
| Not raised at all | Not raised at all |
| in any of the three sittings | in any of the three sittings |
| 84 reviews · $60.14 at list prices · about 72 cents a review | 84 reviews · $60.14 at list prices · about 72 cents a review |

Missing: none. New: none.

## 13. tested-my-reviewer-fig3-weakest-subject.png

Post: `tested-my-reviewer`. Old list from the image.

| Old picture | New figure |
|---|---|
| Its weakest subject, and what the misses became | Its weakest subject, and what the misses became |
| One habit it missed, and where every miss went next | One habit it missed, and where every miss went next |
| The weakest subject | The weakest subject |
| Reading a video's length from the file instead of the picture | Reading a video's length from the file instead of the picture |
| Sound | Sound |
| Picture | Picture |
| Caught in 1 of 4 cases | Caught in 1 of 4 cases |
| What the misses became | What the misses became |
| Every missed kind written down as a candidate rule | Every missed kind written down as a candidate rule |
| The candidates sit beside the exam, deliberately not switched on. | The candidates sit beside the exam, deliberately not switched on. |
| The next change to reviewing gets marked against the same exam, and the score either moves or it does not. | The next change to reviewing gets marked against the same exam, and the score either moves or it does not. |

Missing: none. New: none.

## 14. tested-my-reviewer-build-the-exam.svg

Post: `tested-my-reviewer`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Build the exam | Build the exam |
| Six steps. Keep the questions frozen. | Six steps. Keep the questions frozen. |
| 1 · Human | 1. Human |
| Pick 10 to 20 past changes | Pick 10 to 20 past changes |
| 2 · Review | 2. Review |
| Write the answer key | Write the answer key |
| 3 · Verified | 3. Verified |
| Prove each one catchable | Prove each one catchable |
| 4 · Agent | 4. Agent |
| Add healthy controls | Add healthy controls |
| 5 · Human | 5. Human |
| Run it three times | Run it three times |
| 6 · Review | 6. Review |
| Keep the misses as written rules | Keep the misses as written rules you have not switched on |
| you have not switched on |  |

Missing: none. New: none.

## 15. green-before-it-started-green-means.svg

Post: `green-before-it-started`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| What green means | What green means |
| Only one answer is a pass. | Only one answer is a pass. |
| Blocked | Blocked |
| Any required check failed | Any required check failed or was cancelled? |
| or was cancelled? | Red |
| Red | Review |
| Review | Any still queued or running? |
| Any still queued | Wait |
| or running? | Verified |
| Wait | Every required check passed? |
| Verified | Green |
| Every required check passed? | Review |
| Green | Zero checks, or only skipped ones? |
| Review | Wait |
| Zero checks, or only |  |
| skipped ones? |  |
| Wait |  |

Missing: none. New: none.

## 16. green-before-it-started-fig1-three-mistakes.png

Post: `green-before-it-started`. Old list from the image.

| Old picture | New figure |
|---|---|
| Rerun | Rerun |
| gates failed older required | ✕ gates · failed · older · required |
| gates passed newer required | ✓ gates · passed · newer · required |
| merge tool: no | merge tool: no |
| Not started | Not started |
| triage passed | ✓ triage · passed |
| gates queued, no row yet required | ◌ gates · queued, no row yet · required |
| wait tool: green | wait tool: green |
| Not required | Not required |
| content tests failed not required | ✕ content tests · failed · not required |
| merge still open | merge still open |

Missing: none. New: none.

## 17. green-before-it-started-three-mistakes.svg

Post: `green-before-it-started`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Three wrong answers | Three wrong answers |
| What the tool answered. | What the tool answered. |
| Old failure still on the sheet | Old failure still on the sheet |
| The newest try had passed. | The newest try had passed. |
| Answered | Answered No |
| No | Should have said Green |
| Should have said | Blocked, friendlier kind |
| Green | Required check not started |
| Blocked, friendlier kind | It had no line on the sheet yet. |
| Required check not started | Answered Green |
| It had no line on the sheet yet. | Should have said Wait |
| Answered | Review, not a pass |
| Green | Red check nobody had to respect |
| Should have said | Answered Green |
| Wait | The failure was not required, so it could not stop the merge. |
| Review, not a pass |  |
| Red check nobody had |  |
| to respect |  |
| Answered |  |
| Green |  |
| The failure was not required, |  |
| so it could not stop the merge. |  |

Missing: none. New: none.

## 18. green-before-it-started-fig2-queued-then-green

Post: `green-before-it-started`. Old list from every frame of the moving picture.

| Old picture | New figure |
|---|---|
| Green before anything ran | Green before anything ran |
| triage passed | 1. ✓ triage · passed |
| gates queued, no row yet required | ◌ gates · queued, no row yet · required |
| old wait tool: green | old wait tool: green |
| fixed wait tool: wait | 2. fixed wait tool: wait |
| gates in progress required | 3. gates · in progress · required |
| gates passed required | 4. ✓ gates · passed · required |
| fixed wait tool: green | fixed wait tool: green |

Missing: none. New: 1, 2, 3, 4.
