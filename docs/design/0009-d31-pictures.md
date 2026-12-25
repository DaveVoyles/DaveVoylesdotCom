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
as evidence. No picture was removed.

Old files stay in the repository. Captions under the pictures and all prose are unchanged.
The hover caption of the ops ladder is the new figure's last line.

one-sleep-per-test had a second picture inside an italic caption, after "Final frame:".
The caption keeps its words and the final frame is its own figure under it, with the old
picture's title. Its alt text is logged in [removed captions](0009-removed-captions.md).

## How the figures show what the words name

The old pictures' colours are the site's role colours: teal `verified`, red `blocked`,
amber `review`, blue `human`, purple `agent`, gray `infra`. A card or row takes the border
(a nested row also a light fill), and marked words take the text colour. Role words the old
pictures set as capitals are capital labels again.

Drawn things with no words are drawn again where they carry meaning:

- The folder, sign, padlock and name tag of the two locks; the phones; the two clocks and
  the flag; the wall clock (`{art name}`, shapes in `layouts/partials/figure-art.html`).
- The branch drawings of the merge picture, with the dashed move to A's head (red) or to
  the default branch (teal).
- The leftover-sleep dots, as many as each frame of the old picture had (`{12 tokens}`).
- The bars of the timeline and of the two limits.
- The lines between the watchdog's processes, the struck rows, and the fork arrows.

Where the words say left, right or side, two cards sit side by side from 640px. Stacked on
a phone, two small squares on each card show which is first (left filled) and which second
(right filled). The two short forks (the sign, the two questions) stay side by side at
every width.

What the old pictures carried that the figures do not, or show another way:

- The ladder card's footer credit line (`Mechanism diagram · davevoyles.com ...`), as in D27 to D30.
- The dashed loop from the merge flow's retry back to the check (now "→ Check mergeable"),
  and its other connector lines (now arrows between the steps).
- The connector lines from the two old rows to the question (now one arrow), and the
  dashed line to "no".
- The timeline's purple bar is amber, the colour of its date. Its three time limits are three
  lines of one card, not three boxes.
- The one bar of the two limits, with its mark at 475, is two bars, for 475 and for 2,270, on
  a track that stands for 2,666. The arrow to the limit is the empty end of the second.
- The cleanup picture drew its "limit 2,666" line in every frame. The figure says it at the
  step that reaches it.
- The connecting line and circles beside the fix's four numbered steps, and the timeline
  under the three attempts. The order is in the numbers and names.
- The large type of the readings `0.0 s`, `49 s` and `91.1 s` is bold body type.
- The attempt icons are now ⊘ and ✓.
- The "Green means checked" row of the ladder was a blue box. It is teal, so the colour
  its words name is the one on screen.

Em dashes became colons or commas.

Each table lists the old picture's text in order, then the new figure's text in order. Under
it, "missing" is every word or number that occurs in the old list and nowhere in the new one,
and "new" is the reverse. Both are computed from the built pages, ignoring case, punctuation
and repeats. A new digit is a list number written another way (`01` is now `1`). Other new
words are a hover caption.

## 1. the-lock-that-outlived-its-owner-fig1-plain-vs-named.png

Post: `the-lock-that-outlived-its-owner`. Old list from the image.

| Old picture | New figure |
|---|---|
| Plain lock vs a lock with a name tag | Plain lock vs a lock with a name tag |
| REVIEW | Review Holder dies |
| Holder dies | Plain lock |
| Plain lock | Infra Directory stays |
| INFRA | Blocked Later run refused |
| Directory stays | Lock with a name tag |
| BLOCKED | Agent Next run reads the pid |
| Later run refused | pid 1421 |
| Lock with a name tag | Review kill -0 |
| AGENT | Infra Nobody home |
| Next run reads the pid | Verified Clears the lock and carries on |
| pid 1421 |  |
| REVIEW |  |
| kill -0 |  |
| INFRA |  |
| Nobody home |  |
| VERIFIED |  |
| Clears the lock and carries on |  |

Missing: none. New: none.

## 2. the-lock-that-outlived-its-owner-name-on-the-sign.svg

Post: `the-lock-that-outlived-its-owner`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Name on the sign | Name on the sign |
| In use | In use |
| held by its ID | held by its ID |
| Still there? | Still there? |
| Yes | Yes Waits |
| Waits | No Rips the tag off |
| No | Logs cleared |
| Rips the tag off | Carries on |
| Logs cleared |  |
| Carries on |  |

Missing: none. New: none.

## 3. the-lock-that-outlived-its-owner-fig2-pid-handoff.webp

Post: `the-lock-that-outlived-its-owner`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| Hand the lock to the worker | Hand the lock to the worker |
| AGENT | Agent Launcher takes the lock |
| Launcher takes the lock | Agent Spawns worker |
| AGENT | Without the hand-off Launcher pid 1421 |
| Spawns worker | Infra Launcher exits |
| Without the hand-off | Blocked Dead pid |
| Launcher pid 1421 | Review Second run |
| INFRA | Blocked Barges in |
| Launcher exits | Agent Worker still busy |
| BLOCKED | With the hand-off Launcher pid 1421 → Worker's pid 1488 |
| Dead pid | Verified Pid file points at the worker |
| REVIEW | Infra Launcher exits |
| Second run | Verified Second run backs off |
| BLOCKED |  |
| Barges in |  |
| AGENT |  |
| Worker still busy |  |
| With the hand-off |  |
| Launcher pid 1421 |  |
| Worker's pid 1488 |  |
| VERIFIED |  |
| Pid file points at the worker |  |
| INFRA |  |
| Launcher exits |  |
| VERIFIED |  |
| Second run backs off |  |

Missing: none. New: none.

## 4. one-sleep-per-test-fig1-timeline.png

Post: `one-sleep-per-test`. Old list from the image.

| Old picture | New figure |
|---|---|
| From a six-hour hang to a full process table | From a six-hour hang to a full process table |
| One spine: the November hang, the November 29 limits, and December 6 | One spine: the November hang, the November 29 limits, and December 6 |
| LATE NOVEMBER — THE HANG | Late November: the hang waiting for Docker |
| waiting for Docker | job limit 360 min The guard asked Docker if it was alive. Docker never answered, so the job waited out the full six hours, twice. |
| job limit 360 min | Nov 29: three time limits Docker check: 20 s |
| The guard asked Docker if it was alive. Docker never answered, so the job waited out the full six hours — twice. | per test: 600 s |
| NOV 29 — THREE TIME LIMITS | whole job: 45 min |
| Docker check 20 s | The hang now fails in minutes, with a reason. |
| per test 600 s | Dec 6: a different limit processes: 475 → about 2,270 after one run limit 2,666: hit 3:32 PM |
| whole job 45 min |  |
| The hang now fails in minutes, with a reason. |  |
| DEC 6 — A DIFFERENT LIMIT |  |
| processes: 475 → about 2,270 after one run |  |
| limit 2,666 — hit 3:32 PM |  |

Missing: none. New: none.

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
| Processes | Processes Usual: 475 After one run: about 2,270 The limit: 2,666 |
| Usual | about 400 short of the limit |
| 475 | Time Sleeps last 10 minutes |
| After one run | A run takes about 5 minutes |
| about 2,270 | One run was fine. The second run met the first run's leftovers. |
| The limit |  |
| 2,666 |  |
| about 400 short of the limit |  |
| Time |  |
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
| NO CLEANUP | No cleanup processes for runner user |
| processes for runner user: 475, 1,600, 2,270, 2,666 | 475 |
| limit 2,666 | 1,600 |
| two jobs: could not start | 2,270 |
| WITH THE CLEANUP | 2,666 limit 2,666 |
| processes for runner user: 475, 1,600, 610, 640 | two jobs: could not start |
| the cleanup stops about 1,800 leftover sleeps per run — the count stays near its start | With the cleanup processes for runner user |
| Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes. | 475 |
|  | 1,600 |
|  | 610 |
|  | 640 the cleanup stops about 1,800 leftover sleeps per run: the count stays near its start |
|  | Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes. |

Missing: none. New: none.

## 8. one-sleep-per-test-fig3-cleanup-final.png

Post: `one-sleep-per-test`. Old list from the image.

| Old picture | New figure |
|---|---|
| Two runs, with and without the cleanup | Two runs, with and without the cleanup |
| illustrative, not measured | illustrative, not measured |
| NO CLEANUP | No cleanup processes for runner user: 2,666 limit 2,666 |
| processes for runner user: 2,666 | two jobs: could not start |
| limit 2,666 | With the cleanup processes for runner user: 640 the cleanup stops about 1,800 leftover sleeps per run: the count stays near its start |
| two jobs: could not start | Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes. |
| WITH THE CLEANUP |  |
| processes for runner user: 640 |  |
| the cleanup stops about 1,800 leftover sleeps per run — the count stays near its start |  |
| Each token is a leftover sleep 600. A run leaves about 1,800 of them; each lives up to ten minutes. |  |

Missing: none. New: none.

## 9. landing-closed-the-next-pr-d1-incident-vs-revised-final.png

Post: `merging-one-change-closed-the-next`. Old list from the image.

| Old picture | New figure |
|---|---|
| Observed incident | Observed incident Default branch |
| Default branch | B's head → B's base: A's head |
| A's head removed | A merges |
| B's head | A's head removed |
| B's base | B closed |
| A merges | Revised land step Default branch |
| B closed | B's head → B's base: Default branch |
| Revised land step | Merge and delete A's head |
| Default branch | A's head removed |
| A's head removed | B open on default |
| B's head | Check mergeable |
| B's base | Retarget B before merge |
| Merge and delete A's head | Merge and delete A's head |
| B open on default | If a retarget fails, stop and refuse to merge. |
| Check mergeable |  |
| Retarget B before merge |  |
| Merge and delete A's head |  |
| If a retarget fails, stop and refuse to merge. |  |

Missing: none. New: none.

## 10. merging-one-change-closed-the-next-two-questions.svg

Post: `merging-one-change-closed-the-next`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two questions | Two questions |
| Before it merges. | Before it merges. |
| 1 | 1. Can this change be merged cleanly? |
| Can this change be | 2. Has every waiting change been moved to the main line? |
| merged cleanly? | Yes to both Merge and clean up |
| 2 | Anything else Stop |
| Has every waiting |  |
| change been moved |  |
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
| Check mergeable | Check mergeable |
| CONFLICTING | CONFLICTING → Stop |
| Stop | Update from the default branch |
| Update from the default branch | UNKNOWN before merge → Short retry → Check mergeable |
| UNKNOWN before merge | Still UNKNOWN → Stop |
| Short retry | MERGEABLE ↓ |
| Still UNKNOWN | Find open dependents |
| Stop | Retarget to default |
| MERGEABLE | Retarget fails → Stop and refuse to merge |
| Find open dependents | Retarget succeeds ↓ |
| Retarget to default | Merge and delete the head |
| Retarget fails |  |
| Stop and refuse to merge |  |
| Retarget succeeds |  |
| Merge and delete the head |  |

Missing: none. New: none.

## 12. where-agents-live-house.svg

Post: `where-my-agents-live`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two machines, two jobs | Two machines, two jobs |
| One house. The helpers need both. | One house. The helpers need both. |
| SMALL COMPUTER | Small computer Does the thinking |
| Does the thinking | Mac Mini |
| Mac Mini | Movie night |
| Movie night | The AI helpers |
| The AI helpers | The heavier programs |
| The heavier programs | Boxed apps, run the same way |
| Boxed apps, run the same way | Storage box Holds the files and the front door |
| STORAGE BOX | Synology |
| Holds the files | The household files |
| and the front door | One front door |
| Synology | Downloads in a tunnel |
| The household files | If the tunnel drops, downloads stop |
| One front door | A failure on one side stays on that side. |
| Downloads in a tunnel |  |
| If the tunnel drops, downloads stop |  |
| A failure on one side stays on that side. |  |

Missing: none. New: none.

## 13. docker-homelab-agent-ops-ladder.png

Post: `where-my-agents-live`. Old list from the image.

| Old picture | New figure |
|---|---|
| “Restart because stuck” is not ops excellence | "Restart because stuck" is not ops excellence |
| ELI10: the false path restarts a healthy stack on vibes. The fix path plans, applies in isolation, passes policy checks, and escalates anything irreversible. | ELI10: the false path restarts a healthy stack on vibes. The fix path plans, applies in isolation, passes policy checks, and escalates anything irreversible. |
| FALSE PATH — VIBES OPS | False path: vibes ops Felt stuck → restart |
| Felt stuck → restart | No plan, no isolation, no gate. Confidence dressed as urgency. |
| No plan, no isolation, no gate. Confidence dressed as urgency. | 1. Something looks slow |
| 1 Something looks slow | Dashboard lag, odd log line, or a chat that wants to "fix it." |
| Dashboard lag, odd log line, or a chat that wants to “fix it.” | Household services still healthy: Plex mid-episode. |
| Household services still healthy — Plex mid-episode. | 2. Restart on vibes |
| 2 Restart on vibes | Agent restarts the stack "because it felt stuck." |
| Agent restarts the stack “because it felt stuck.” | No dry run. No scoped change. No human on irreversible bits. |
| No dry run. No scoped change. No human on irreversible bits. | 3. Blast radius hits movie night |
| 3 Blast radius hits movie night | Healthy services bounce. Trust in agent-ops drops. |
| Healthy services bounce. Trust in agent-ops drops. | Theater: "agent-operated" without the same gates as code. |
| Theater: “agent-operated” without the same gates as code. | Question answered: "How do I look busy right now?" |
| Question answered: “How do I look busy right now?” | Fix: agent-ops ladder Plan → isolate → check → escalate |
| FIX — AGENT-OPS LADDER | Same tools. Different rule: routine ops under the gate stack; irreversible always pauses. |
| Plan → isolate → check → escalate | 1. Plan the change |
| Same tools. Different rule: routine ops under the gate stack; irreversible always pauses. | Concrete, diffable description, not a vague summary of intent. |
| 1 Plan the change | What will change, on which host, and how you roll back. |
| Concrete, diffable description — not a vague summary of intent. | 2. Apply in isolation |
| What will change, on which host, and how you roll back. | Dry run or scoped/staged pass before anything touches a live service. |
| 2 Apply in isolation | Smaller blast radius than "restart the whole stack." |
| Dry run or scoped/staged pass before anything touches a live service. | 3. Pass eval / policy checks |
| Smaller blast radius than “restart the whole stack.” | Automated gates the same way a test suite gates a pull request. |
| 3 Pass eval / policy checks | Green means checked, not "the agent felt better." |
| Automated gates the same way a test suite gates a pull request. | 4. Escalate if irreversible |
| Green means checked — not “the agent felt better.” | Anything you cannot undo with a config restore or a simple restart waits for a human. |
| 4 Escalate if irreversible | Bar: would I have approved this if I'd seen it before it ran? |
| Anything you cannot undo with a config restore or a simple restart waits for a human. | Question answered: "Would I approve this before it ran?" |
| Bar: would I have approved this if I’d seen it before it ran? | Stealable rule: agent-operated means propose and execute routine ops under the same gate stack as code, not root plus good intentions. |
| Question answered: “Would I approve this before it ran?” | Restarting a healthy stack is not the job. The ladder is. |
| Stealable rule: agent-operated means propose and execute routine ops under the same gate stack as code — not root plus good intentions. |  |
| Mechanism diagram · davevoyles.com · Docker homelab · agent-ops ladder · light canvas · v1-eli10 |  |

Missing: canvas, davevoyles.com, diagram, docker, homelab, light, mechanism, v1. New: job, restarting.

## 14. the-watcher-that-read-zero-fig1.webp

Post: `the-watcher-that-read-zero`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| LAUNCHD · ONE AFTERNOON | Launchd · one afternoon |
| ATTEMPT 1 | ⊘ Attempt 1 wrong Python |
| wrong Python | 3.9 from the CLT shim |
| 3.9 from the CLT shim | runs /usr/bin/python3 |
| ATTEMPT 2 | shared code wants 3.10+ |
| library not found | ⊘ Attempt 2 library not found |
| pinned library off sys.path | pinned library off sys.path |
| ATTEMPT 3 | ModuleNotFoundError |
| clean exit | library not on sys.path |
| exit code 0, no error | ✓ Attempt 3 clean exit |
| runs /usr/bin/python3 | exit code 0, no error |
| shared code wants 3.10+ | idle_seconds=0.0 |
| ModuleNotFoundError | logged as an idle machine |
| library not on sys.path | What it logged |
| idle_seconds=0.0 | 0.0 s |
| logged as an idle machine | exit 0 · idle_seconds |
| WHAT IT LOGGED | The gap → What was true |
| 0.0 s | 49 s |
| exit 0 · idle_seconds | real idle, same moment |
| THE GAP | Wall clock |
| WHAT WAS TRUE | Three attempts in one afternoon. The third one didn't look like a failure. |
| 49 s |  |
| real idle, same moment |  |
| WALL CLOCK |  |
| Three attempts in one afternoon. The third one didn't look like a failure. |  |

Missing: none. New: none.

## 15. the-watcher-that-read-zero-two-readings.svg

Post: `the-watcher-that-read-zero`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two readings | Two readings |
| What the log showed | What the log showed Idle 0 seconds |
| Idle 0 seconds | Lid open |
| Lid open | No runner started |
| No runner started | The safe default filled the gap ↓ |
| The safe default | What was true Idle 49 seconds |
| filled the gap | Lid open |
| What was true | Tool not found |
| Idle 49 seconds |  |
| Lid open |  |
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

Missing: 01, 02, 03, 04. New: 1, 2, 3, 4.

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
| Pad with no length | Pad with no length |
| Trim later | Trim later |
| Mix | Mix |
| stalled \~3–4 in 100 | stalled \~3–4 in 100 |
| cause unknown | cause unknown |
| After | After |
| Pad to video length | Pad to video length |
| Mix | Mix |
| 0 stalls in 150 · same audio | 0 stalls in 150 · same audio |

Missing: none. New: none.

## 20. old-is-not-done-d1.gif

Post: `old-is-not-done`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| older than 72h | older than 72h |
| older than 72h | older than 72h |
| re-checked just now? | re-checked just now? ↓ |
| yes | yes still counts |
| still counts | no muted |
| no | re-check before acting |
| muted |  |
| re-check before acting |  |

Missing: none. New: none.

## 21. old-is-not-done-d2.gif

Post: `old-is-not-done`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| Before | Before blocked for review |
| blocked for review | last updated 80 hours ago |
| last updated 80 hours ago | older than 72h |
| older than 72h | muted |
| muted | dropped out of the count |
| dropped out of the count | After blocked for review |
| After | last updated 80 hours ago |
| blocked for review | re-checked within the last minute |
| last updated 80 hours ago | counts |
| re-checked within the last minute |  |
| counts |  |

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
