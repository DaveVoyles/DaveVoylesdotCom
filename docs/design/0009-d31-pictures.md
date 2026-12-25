# 0009 D31: story pictures at stop 8, old words and new

Card: issue 323. Seven posts have `post_kind = "story"` and `stop = "run"`.
By post date:

| Post | Date | Body pictures | Redrawn |
|---|---|---|---|
| where-my-agents-live | Aug 4 | 3 | 2 |
| the-silence-that-never-ended | Nov 13 | 3 | 3 |
| merging-one-change-closed-the-next | Nov 17 | 3 | 3 |
| old-is-not-done | Nov 18 | 3 | 3 |
| the-lock-that-outlived-its-owner | Dec 7 | 3 | 3 |
| the-watcher-that-read-zero | Dec 15 | 3 | 3 |
| one-sleep-per-test | Dec 21 | 5 | 5 |

23 body pictures: 22 are redrawn below as `once` figures and one stays.
`Plex.jpg` (where-my-agents-live) stays: it is a screenshot of the real library, shown
as evidence. Nothing was removed.

Old files stay in the repository. Captions under the pictures and all prose are unchanged.
The hover caption of the ops ladder is the new figure's last line.

one-sleep-per-test had a second picture inside an italic caption, after "Final frame:".
The caption keeps its words and the final frame is its own figure under it.

What the old pictures carried that the figures do not, or show another way:

- The ladder card's footer credit line (`Mechanism diagram · davevoyles.com ...`), as in D27 to D30.
- Drawn things with no words: the folder, sign and padlock icons; the bars of the timeline and
  of the two-limits picture (their numbers are all in the text); the branch lines and dots of
  the chain drawing (B's base is now written out); the dashed return arrow of the merge flow
  (now "→ Check mergeable"); the phones; the two placeholder bars and connector lines of the
  old-row picture; the clock faces and the flag.
- The leftover-sleep dots of the cleanup picture. The line that explains them is kept, with
  one dot in front of it.
- Role colours. The role words are there.
- The attempt icons are now ⊘ and ✓.

On a phone the two cards of the chain drawing and of the ops ladder stack, so their captions'
"left" and "right" mean first and second there. The same holds for the plain lock and the
lock with a name tag. When there is room they sit side by side.

Em dashes became colons or commas. Capitals used as styling became sentence case.

Each table lists the old picture's text in order, then the new figure's text in order. Under
it, "missing" is every word or number that occurs in the old list and nowhere in the new one,
and "new" is the reverse. Both are computed, ignoring case, punctuation and repeats. A new
digit is the number of a numbered list, standing where the old picture had arrows or an order.
Other new words are a hover caption, or a label written where the old picture drew a line.

## 1. the-lock-that-outlived-its-owner-fig1-plain-vs-named.png

Post: `the-lock-that-outlived-its-owner`. Old list from the image.

| Old picture | New figure |
|---|---|
| Plain lock vs a lock with a name tag | Plain lock vs a lock with a name tag |
| REVIEW | Review: Holder dies |
| Holder dies | Plain lock |
| Plain lock | 1. Infra |
| INFRA | Directory stays |
| Directory stays | 2. Blocked |
| BLOCKED | Later run refused |
| Later run refused | Lock with a name tag |
| Lock with a name tag | 1. Agent |
| AGENT | Next run reads the pid |
| Next run reads the pid | pid 1421 |
| pid 1421 | 2. Review |
| REVIEW | kill -0 |
| kill -0 | 3. Infra |
| INFRA | Nobody home |
| Nobody home | 4. Verified |
| VERIFIED | Clears the lock and carries on |
| Clears the lock and carries on |  |

Missing: none. New: 1, 2, 3, 4.

## 2. the-lock-that-outlived-its-owner-name-on-the-sign.svg

Post: `the-lock-that-outlived-its-owner`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Name on the sign | Name on the sign |
| In use | 1. In use |
| held by its ID | held by its ID |
| Still there? | 2. Still there? |
| Yes | Yes |
| Waits | Waits |
| No | No |
| Rips the tag off | Rips the tag off |
| Logs cleared | Logs cleared |
| Carries on | Carries on |

Missing: none. New: 1, 2.

## 3. the-lock-that-outlived-its-owner-fig2-pid-handoff.webp

Post: `the-lock-that-outlived-its-owner`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| Hand the lock to the worker | Hand the lock to the worker |
| AGENT | 1. Agent |
| Launcher takes the lock | Launcher takes the lock |
| AGENT | 2. Agent |
| Spawns worker | Spawns worker |
| Without the hand-off | Without the hand-off |
| Launcher pid 1421 | Launcher pid 1421 |
| INFRA | 1. Infra |
| Launcher exits | Launcher exits |
| BLOCKED | 2. Blocked |
| Dead pid | Dead pid |
| REVIEW | 3. Review |
| Second run | Second run |
| BLOCKED | 4. Blocked |
| Barges in | Barges in |
| AGENT | 5. Agent |
| Worker still busy | Worker still busy |
| With the hand-off | With the hand-off |
| Launcher pid 1421 | Launcher pid 1421 → Worker's pid 1488 |
| Worker's pid 1488 | 1. Verified |
| VERIFIED | Pid file points at the worker |
| Pid file points at the worker | 2. Infra |
| INFRA | Launcher exits |
| Launcher exits | 3. Verified |
| VERIFIED | Second run backs off |
| Second run backs off |  |

Missing: none. New: 1, 2, 3, 4, 5.

## 4. one-sleep-per-test-fig1-timeline.png

Post: `one-sleep-per-test`. Old list from the image.

| Old picture | New figure |
|---|---|
| From a six-hour hang to a full process table | From a six-hour hang to a full process table |
| One spine: the November hang, the November 29 limits, and December 6 | One spine: the November hang, the November 29 limits, and December 6 |
| LATE NOVEMBER — THE HANG | 1. Late November: the hang |
| waiting for Docker | waiting for Docker |
| job limit 360 min | job limit 360 min |
| The guard asked Docker if it was alive. Docker never answered, so the job waited out the full six hours — twice. | The guard asked Docker if it was alive. Docker never answered, so the job waited out the full six hours, twice. |
| NOV 29 — THREE TIME LIMITS | 2. Nov 29: three time limits |
| Docker check 20 s | Docker check: 20 s |
| per test 600 s | per test: 600 s |
| whole job 45 min | whole job: 45 min |
| The hang now fails in minutes, with a reason. | The hang now fails in minutes, with a reason. |
| DEC 6 — A DIFFERENT LIMIT | 3. Dec 6: a different limit |
| processes: 475 → about 2,270 after one run | processes: 475 → about 2,270 after one run |
| limit 2,666 — hit 3:32 PM | limit 2,666: hit 3:32 PM |

Missing: none. New: 1.

## 5. one-sleep-per-test-fig2-watchdog.png

Post: `one-sleep-per-test`. Old list from the image.

| Old picture | New figure |
|---|---|
| The sleep that outlived its test | The sleep that outlived its test |
| What bats starts for every test — and what was still there afterwards | What bats starts for every test, and what was still there afterwards |
| TEST RUNNING | Test running |
| test running | test: running |
| watchdog shell started by bats | watchdog shell: started by bats |
| sleep 600 inside the watchdog | sleep 600: inside the watchdog |
| TEST ENDED | Test ended |
| test gone | test: gone |
| watchdog shell gone | watchdog shell: gone |
| sleep 600 — still running | sleep 600: still running |
| parent: 1 (handed to the system) | parent: 1 (handed to the system) |

Missing: none. New: none.

## 6. one-sleep-per-test-two-limits.svg

Post: `one-sleep-per-test`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two limits, one run | Two limits, one run |
| Processes | Processes |
| Usual | Usual: 475 |
| 475 | After one run: about 2,270 |
| After one run | The limit: 2,666 |
| about 2,270 | about 400 short of the limit |
| The limit | Time |
| 2,666 | Sleeps last 10 minutes |
| about 400 short of the limit | A run takes about 5 minutes |
| Time | One run was fine. The second run met the first run's leftovers. |
| Sleeps last 10 minutes |  |
| A run takes about 5 minutes |  |
| One run was fine. |  |
| The second run met the |  |
| first run's leftovers. |  |

Missing: none. New: none.

## 7. one-sleep-per-test-fig3-cleanup.webp

Post: `one-sleep-per-test`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| Two runs, with and without the cleanup | Two runs, with and without the cleanup |
| illustrative, not measured | illustrative, not measured |
| NO CLEANUP | No cleanup |
| processes for runner user: 475, 1,600, 2,270, 2,666 | processes for runner user |
| limit 2,666 | 1. 475 |
| two jobs: could not start | 2. 1,600 |
| WITH THE CLEANUP | 3. 2,270 |
| processes for runner user: 475, 1,600, 610, 640 | 4. 2,666 |
| the cleanup stops about 1,800 leftover sleeps per run — the count stays near its start | limit 2,666 |
| Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes. | two jobs: could not start |
|  | With the cleanup |
|  | processes for runner user |
|  | 1. 475 |
|  | 2. 1,600 |
|  | 3. 610 |
|  | 4. 640 |
|  | the cleanup stops about 1,800 leftover sleeps per run: the count stays near its start |
|  | ● Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes. |

Missing: none. New: 3, 4.

## 8. one-sleep-per-test-fig3-cleanup-final.png

Post: `one-sleep-per-test`. Old list from the image.

| Old picture | New figure |
|---|---|
| Two runs, with and without the cleanup | Both lanes side by side |
| illustrative, not measured | Two runs, with and without the cleanup |
| NO CLEANUP | illustrative, not measured |
| processes for runner user: 2,666 | No cleanup |
| limit 2,666 | processes for runner user: 2,666 |
| two jobs: could not start | limit 2,666 |
| WITH THE CLEANUP | two jobs: could not start |
| processes for runner user: 640 | With the cleanup |
| the cleanup stops about 1,800 leftover sleeps per run — the count stays near its start | processes for runner user: 640 |
| Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes. | the cleanup stops about 1,800 leftover sleeps per run: the count stays near its start |
|  | ● Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes. |

Missing: none. New: both, by, lanes, side.

## 9. landing-closed-the-next-pr-d1-incident-vs-revised-final.png

Post: `merging-one-change-closed-the-next`. Old list from the image.

| Old picture | New figure |
|---|---|
| Observed incident | Observed incident |
| Default branch | Default branch |
| A's head removed | B's head → B's base: A's head |
| B's head | A merges |
| B's base | A's head removed |
| A merges | B closed |
| B closed | Revised land step |
| Revised land step | Default branch |
| Default branch | B's head → B's base: Default branch |
| A's head removed | Merge and delete A's head |
| B's head | A's head removed |
| B's base | B open on default |
| Merge and delete A's head | 1. Check mergeable |
| B open on default | 2. Retarget B before merge |
| Check mergeable | 3. Merge and delete A's head |
| Retarget B before merge | If a retarget fails, stop and refuse to merge. |
| Merge and delete A's head |  |
| If a retarget fails, stop and refuse to merge. |  |

Missing: none. New: 1, 2, 3.

## 10. merging-one-change-closed-the-next-two-questions.svg

Post: `merging-one-change-closed-the-next`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two questions | Two questions |
| Before it merges. | Before it merges. |
| 1 | 1. Can this change be merged cleanly? |
| Can this change be | 2. Has every waiting change been moved to the main line? |
| merged cleanly? | Yes to both |
| 2 | Merge and clean up |
| Has every waiting | Anything else |
| change been moved | Stop |
| to the main line? |  |
| YES TO BOTH |  |
| Merge and |  |
| clean up |  |
| ANYTHING ELSE |  |
| Stop |  |

Missing: none. New: none.

## 11. landing-closed-the-next-pr-d2-merge-decision.gif

Post: `merging-one-change-closed-the-next`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| When the land step proceeds | When the land step proceeds |
| Check mergeable | 1. Check mergeable |
| CONFLICTING | CONFLICTING → Stop |
| Stop | Update from the default branch |
| Update from the default branch | UNKNOWN before merge → Short retry → Check mergeable |
| UNKNOWN before merge | Still UNKNOWN → Stop |
| Short retry | MERGEABLE ↓ |
| Still UNKNOWN | 2. Find open dependents |
| Stop | 3. Retarget to default |
| MERGEABLE | Retarget fails → Stop and refuse to merge |
| Find open dependents | Retarget succeeds ↓ |
| Retarget to default | 4. Merge and delete the head |
| Retarget fails |  |
| Stop and refuse to merge |  |
| Retarget succeeds |  |
| Merge and delete the head |  |

Missing: none. New: 1, 2, 3, 4.

## 12. where-agents-live-house.svg

Post: `where-my-agents-live`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two machines, two jobs | Two machines, two jobs |
| One house. The helpers need both. | One house. The helpers need both. |
| SMALL COMPUTER | Small computer |
| Does the thinking | Does the thinking |
| Mac Mini | Mac Mini |
| Movie night | Movie night |
| The AI helpers | The AI helpers |
| The heavier programs | The heavier programs |
| Boxed apps, run the same way | Boxed apps, run the same way |
| STORAGE BOX | Storage box |
| Holds the files | Holds the files and the front door |
| and the front door | Synology |
| Synology | The household files |
| The household files | One front door |
| One front door | Downloads in a tunnel |
| Downloads in a tunnel | If the tunnel drops, downloads stop |
| If the tunnel drops, downloads stop | A failure on one side stays on that side. |
| A failure on one side stays on that side. |  |

Missing: none. New: none.

## 13. docker-homelab-agent-ops-ladder.png

Post: `where-my-agents-live`. Old list from the image.

| Old picture | New figure |
|---|---|
| “Restart because stuck” is not ops excellence | "Restart because stuck" is not ops excellence |
| ELI10: the false path restarts a healthy stack on vibes. The fix path plans, applies in isolation, passes policy checks, and escalates anything irreversible. | ELI10: the false path restarts a healthy stack on vibes. The fix path plans, applies in isolation, passes policy checks, and escalates anything irreversible. |
| FALSE PATH — VIBES OPS | False path: vibes ops |
| Felt stuck → restart | Felt stuck → restart |
| No plan, no isolation, no gate. Confidence dressed as urgency. | No plan, no isolation, no gate. Confidence dressed as urgency. |
| 1 Something looks slow | 1. Something looks slow |
| Dashboard lag, odd log line, or a chat that wants to “fix it.” | Dashboard lag, odd log line, or a chat that wants to "fix it." |
| Household services still healthy — Plex mid-episode. | Household services still healthy: Plex mid-episode. |
| 2 Restart on vibes | 2. Restart on vibes |
| Agent restarts the stack “because it felt stuck.” | Agent restarts the stack "because it felt stuck." |
| No dry run. No scoped change. No human on irreversible bits. | No dry run. No scoped change. No human on irreversible bits. |
| 3 Blast radius hits movie night | 3. Blast radius hits movie night |
| Healthy services bounce. Trust in agent-ops drops. | Healthy services bounce. Trust in agent-ops drops. |
| Theater: “agent-operated” without the same gates as code. | Theater: "agent-operated" without the same gates as code. |
| Question answered: “How do I look busy right now?” | Question answered: "How do I look busy right now?" |
| FIX — AGENT-OPS LADDER | Fix: agent-ops ladder |
| Plan → isolate → check → escalate | Plan → isolate → check → escalate |
| Same tools. Different rule: routine ops under the gate stack; irreversible always pauses. | Same tools. Different rule: routine ops under the gate stack; irreversible always pauses. |
| 1 Plan the change | 1. Plan the change |
| Concrete, diffable description — not a vague summary of intent. | Concrete, diffable description, not a vague summary of intent. |
| What will change, on which host, and how you roll back. | What will change, on which host, and how you roll back. |
| 2 Apply in isolation | 2. Apply in isolation |
| Dry run or scoped/staged pass before anything touches a live service. | Dry run or scoped/staged pass before anything touches a live service. |
| Smaller blast radius than “restart the whole stack.” | Smaller blast radius than "restart the whole stack." |
| 3 Pass eval / policy checks | 3. Pass eval / policy checks |
| Automated gates the same way a test suite gates a pull request. | Automated gates the same way a test suite gates a pull request. |
| Green means checked — not “the agent felt better.” | Green means checked, not "the agent felt better." |
| 4 Escalate if irreversible | 4. Escalate if irreversible |
| Anything you cannot undo with a config restore or a simple restart waits for a human. | Anything you cannot undo with a config restore or a simple restart waits for a human. |
| Bar: would I have approved this if I’d seen it before it ran? | Bar: would I have approved this if I'd seen it before it ran? |
| Question answered: “Would I approve this before it ran?” | Question answered: "Would I approve this before it ran?" |
| Stealable rule: agent-operated means propose and execute routine ops under the same gate stack as code — not root plus good intentions. | Stealable rule: agent-operated means propose and execute routine ops under the same gate stack as code, not root plus good intentions. |
| Mechanism diagram · davevoyles.com · Docker homelab · agent-ops ladder · light canvas · v1-eli10 | Restarting a healthy stack is not the job. The ladder is. |

Missing: canvas, com, davevoyles, diagram, docker, homelab, light, mechanism, v1. New: job, restarting.

## 14. the-watcher-that-read-zero-fig1.webp

Post: `the-watcher-that-read-zero`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| LAUNCHD · ONE AFTERNOON | Launchd · one afternoon |
| ATTEMPT 1 | ⊘ Attempt 1 |
| wrong Python | wrong Python |
| 3.9 from the CLT shim | 3.9 from the CLT shim |
| ATTEMPT 2 | runs /usr/bin/python3 |
| library not found | shared code wants 3.10+ |
| pinned library off sys.path | ⊘ Attempt 2 |
| ATTEMPT 3 | library not found |
| clean exit | pinned library off sys.path |
| exit code 0, no error | ModuleNotFoundError |
| runs /usr/bin/python3 | library not on sys.path |
| shared code wants 3.10+ | ✓ Attempt 3 |
| ModuleNotFoundError | clean exit |
| library not on sys.path | exit code 0, no error |
| idle_seconds=0.0 | idle_seconds=0.0 |
| logged as an idle machine | logged as an idle machine |
| WHAT IT LOGGED | What it logged |
| 0.0 s | 0.0 s |
| exit 0 · idle_seconds | exit 0 · idle_seconds |
| THE GAP | The gap → What was true |
| WHAT WAS TRUE | 49 s |
| 49 s | real idle, same moment |
| real idle, same moment | Wall clock |
| WALL CLOCK | Three attempts in one afternoon. The third one didn't look like a failure. |
| Three attempts in one afternoon. The third one didn't look like a failure. |  |

Missing: none. New: none.

## 15. the-watcher-that-read-zero-two-readings.svg

Post: `the-watcher-that-read-zero`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two readings | Two readings |
| What the log showed | What the log showed |
| Idle 0 seconds | Idle 0 seconds |
| Lid open | Lid open |
| No runner started | No runner started |
| The safe default | What was true |
| filled the gap | Idle 49 seconds |
| What was true | Lid open |
| Idle 49 seconds | Tool not found |
| Lid open | The safe default filled the gap |
| Tool not found |  |

Missing: none. New: none.

## 16. the-watcher-that-read-zero-fig3.png

Post: `the-watcher-that-read-zero`. Old list from the image.

| Old picture | New figure |
|---|---|
| THE FIX, STEP BY STEP | The fix, step by step |
| 01 Read the plist PATH | 1. Read the plist PATH |
| \~/.local/bin · /opt/homebrew/bin · /usr/bin · /bin | \~/.local/bin · /opt/homebrew/bin · /usr/bin · /bin |
| 02 Run it with env -i | 2. Run it with env -i |
| no shell, no inherited PATH | no shell, no inherited PATH |
| 03 Resolve each tool | 3. Resolve each tool |
| pmset · ioreg · pgrep, by full path | pmset · ioreg · pgrep, by full path |
| 04 Take the real reading | 4. Take the real reading |
| the same script, the plist's PATH only | the same script, the plist's PATH only |
| REAL READING | Real reading: 91.1 s |
| 91.1 s | idle_seconds under env -i |
| idle_seconds under env -i | before the fix: a fail-safe 0 |
| before the fix — a fail-safe 0 | after the fix: 91.1 s, pmset and ioreg |
| after the fix — 91.1 s, pmset and ioreg | ioreg lives in /usr/sbin: a directory the plist PATH never listed. |
| ioreg lives in /usr/sbin — a directory the plist PATH never listed. |  |

Missing: 01, 02, 03, 04. New: 2, 3, 4.

## 17. the-silence-that-never-ended-hang-up.svg

Post: `the-silence-that-never-ended`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Silence or a finish line | Silence or a finish line |
| A call that nobody answers. | A call that nobody answers. |
| hello? | hello? hello? |
| hello? | The clock keeps running. |
| The clock keeps | No finish line |
| running. | No answer. |
| No finish line | Hang up and say why. |
| No answer. | The clock stops |
| Hang up and |  |
| say why. |  |
| The clock stops |  |

Missing: none. New: none.

## 18. the-silence-that-never-ended-d1.png

Post: `the-silence-that-never-ended`. Old list from the image.

| Old picture | New figure |
|---|---|
| How a render ends | How a render ends |
| Render starts | Render starts ↓ |
| Finished | Finished |
| Stopped: deadline hit, tool + wait time named | Stopped: deadline hit, tool + wait time named |
| Old way: hangs forever, no message | ✕ Old way: hangs forever, no message |

Missing: none. New: none.

## 19. the-silence-that-never-ended-d2.png

Post: `the-silence-that-never-ended`. Old list from the image.

| Old picture | New figure |
|---|---|
| One change to the audio step | One change to the audio step |
| Before | Before |
| Pad with no length | 1. Pad with no length |
| Trim later | 2. Trim later |
| Mix | 3. Mix |
| stalled \~3–4 in 100 | stalled \~3–4 in 100 |
| cause unknown | cause unknown |
| After | After |
| Pad to video length | 1. Pad to video length |
| Mix | 2. Mix |
| 0 stalls in 150 · same audio | 0 stalls in 150 · same audio |

Missing: none. New: 1, 2.

## 20. old-is-not-done-d1.gif

Post: `old-is-not-done`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| older than 72h | older than 72h |
| older than 72h | older than 72h |
| re-checked just now? | re-checked just now? ↓ |
| yes | yes |
| still counts | still counts |
| no | no |
| muted | muted |
| re-check before acting | re-check before acting |

Missing: none. New: none.

## 21. old-is-not-done-d2.gif

Post: `old-is-not-done`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| Before | Before |
| blocked for review | blocked for review |
| last updated 80 hours ago | last updated 80 hours ago |
| older than 72h | older than 72h |
| muted | muted |
| dropped out of the count | dropped out of the count |
| After | After |
| blocked for review | blocked for review |
| last updated 80 hours ago | last updated 80 hours ago |
| re-checked within the last minute | re-checked within the last minute |
| counts | counts |

Missing: none. New: none.

## 22. old-is-not-done-two-clocks.svg

Post: `old-is-not-done`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two clocks | Two clocks |
| How old | How old the item is |
| the item is | Flag still raised |
| Flag still raised | How old your information is |
| How old your | A page read a minute ago |
| information is |  |
| A page read |  |
| a minute ago |  |

Missing: none. New: none.
