# 0009 - Stops, kinds and cover objects

Plan: [0009](0009-agent-field-guide.md), deliverable D8. One row for each of the 37 agent posts
and the 3 planned guides. Each post was placed after reading its body. The same values sit in the
posts' front matter, which the content gate checks; names and allowed values are in the
[authoring guide](../authoring-guide.md). This table records the first placement; where it and a
post's front matter later differ, the front matter wins.

## Posts per stop

Counts of existing posts, without the planned guides, beside the first sort in plan finding F2.

| Stop | Id | F2 first sort | This table |
|---|---|---|---|
| 1 | `meet` | 1 | 2 |
| 2 | `brief` | 1 | 1 |
| 3 | `remember` | 1 | 1 |
| 4 | `equip` | 0 | 1 |
| 5 | `delegate` | 8 | 6 |
| 6 | `check` | 11 | 11 |
| 7 | `control` | 8 | 8 |
| 8 | `run` | 7 | 7 |
| All | | 37 | 37 |

F2 does not list which post it put where, so these differences are read from the totals:

- **Meet, 1 to 2.** The piece about which assistant a newcomer started with joins the welcome note.
- **Equip, 0 to 1.** One story is about what agents are given to work with: tools that ran a paid
  job when asked for help.
- **Delegate, 8 to 6.** Only posts about handing out, splitting or passing work stay here, the
  message bus between two agents included: a newcomer at stop 4 has one agent. Several other posts
  with more than one agent are mainly about proof, cost or unattended jobs and sit there.
- Brief, Remember, Check, Control and Run match F2.

Drawing notes: `door-sign` is a hanging tag with no door, and `signpost` is arrow-shaped, unlike
`stop-sign`.

## Table

| Post | Stop | Kind | Cover object | Reason |
|---|---|---|---|---|
| [we-re-back](../../content/posts/we-re-back.md) | `meet` | story | `welcome-mat` | The welcome note: says what agents are in one line and points to the start. |
| [trying-a-new-ai-assistant-beside-my-old-one](../../content/posts/trying-a-new-ai-assistant-beside-my-old-one.md) | `meet` | story | `front-door` | Choosing a first personal helper, and why a newcomer started with the simpler one. |
| Planned guide, stop 1 | `meet` | guide | `signpost` | Planned. |
| [give-your-agent-a-map](../../content/posts/give-your-agent-a-map.md) | `brief` | guide | `folded-map` | Existing guide: how to write the instruction file. |
| [the-second-brain-i-own](../../content/posts/the-second-brain-i-own.md) | `remember` | guide | `notebook` | Existing guide: the notes agents read and write. |
| Planned guide, stop 4 | `equip` | guide | `toolbox` | Planned. |
| [help-that-nearly-spent-money](../../content/posts/help-that-nearly-spent-money.md) | `equip` | story | `coffee-cup` | About the tools handed to assistants: asking one for help could run a paid job. |
| [agent-production-system](../../content/posts/agent-production-system.md) | `delegate` | guide | `conveyor-belt` | Existing guide: how work is handed out across agents. |
| [i-gave-my-agents-a-phone-system](../../content/posts/i-gave-my-agents-a-phone-system.md) | `delegate` | story | `telephone` | Two agents pass work to each other over a message bus. |
| [the-brief-that-never-landed](../../content/posts/the-brief-that-never-landed.md) | `delegate` | story | `parcel` | A task handed to another agent never arrived; the title says brief but it is not about instruction files. |
| [two-agents-one-scratch-folder](../../content/posts/two-agents-one-scratch-folder.md) | `delegate` | story | `whiteboard` | Running agents side by side: each needs its own workspace. |
| [two-ai-helpers-two-jobs](../../content/posts/two-ai-helpers-two-jobs.md) | `delegate` | story | `pager` | Splitting work between two helpers, one job each. |
| [what-xbox-taught-me-about-ai-agents](../../content/posts/what-xbox-taught-me-about-ai-agents.md) | `delegate` | story | `game-controller` | A coordinator owns the path to done across specialist agents. |
| [eval-gates-not-theater](../../content/posts/eval-gates-not-theater.md) | `check` | guide | `gate` | Existing guide: the check that must pass before work counts. |
| [advisory-pr-triage](../../content/posts/advisory-pr-triage.md) | `check` | story | `wristband` | A review bot's answers were thrown away while it looked busy. |
| [ci-that-only-checked-what-you-touched](../../content/posts/ci-that-only-checked-what-you-touched.md) | `check` | story | `bookmark` | Checks passed because the list of tests to run was stale. |
| [claim-safety-evidence-before-metrics](../../content/posts/claim-safety-evidence-before-metrics.md) | `check` | story | `balance-scale` | Weighs every public claim against evidence before it ships. |
| [green-before-it-started](../../content/posts/green-before-it-started.md) | `check` | story | `traffic-light` | A pull request read as passing before its tests had started. |
| [green-checks-that-hid-holes](../../content/posts/green-checks-that-hid-holes.md) | `check` | story | `fire-alarm` | Checks that stayed green without asking the hard question. |
| [if-i-cant-watch-it-it-didnt-run](../../content/posts/if-i-cant-watch-it-it-didnt-run.md) | `check` | story | `window` | Delegated work counts only with a live view or proof left behind. |
| [prove-hook-before-floor](../../content/posts/prove-hook-before-floor.md) | `check` | story | `padlock` | Test the safety check itself before relying on it. |
| [tested-my-reviewer](../../content/posts/tested-my-reviewer.md) | `check` | story | `report-card` | Marks an AI reviewer against mistakes with known answers. |
| [tests-that-never-ran](../../content/posts/tests-that-never-ran.md) | `check` | story | `clipboard` | A failing test was on no list, so the checks stayed green. |
| [the-match-that-came-back-no](../../content/posts/the-match-that-came-back-no.md) | `check` | story | `velvet-rope` | A small guard check gave the wrong yes-or-no answer. |
| [what-i-will-not-automate](../../content/posts/what-i-will-not-automate.md) | `control` | guide | `stop-sign` | Existing guide: what stays with a person. |
| [dont-paste-your-github-key-in-chat](../../content/posts/dont-paste-your-github-key-in-chat.md) | `control` | story | `key` | Keys: agents get short-lived tokens, never a personal one. |
| [human-approval-merge-button](../../content/posts/human-approval-merge-button.md) | `control` | story | `push-button` | Approval: a person owns the steps that are hard to undo. |
| [landing-floor-without-a-github-app](../../content/posts/landing-floor-without-a-github-app.md) | `control` | story | `rubber-stamp` | Approval: a person keeps the last click. |
| [one-rule-eight-copies](../../content/posts/one-rule-eight-copies.md) | `control` | story | `pinned-note` | About who may approve a change, and one home for that rule. |
| [private-repo-not-private-work](../../content/posts/private-repo-not-private-work.md) | `control` | story | `folder` | Privacy: what an unattended recap may treat as private. |
| [my-cheap-ai-plan-ran-out-in-one-night](../../content/posts/my-cheap-ai-plan-ran-out-in-one-night.md) | `control` | story | `fuel-gauge` | Cost: the plan's cap counted differently from the bill. |
| [the-budget-everyone-shared](../../content/posts/the-budget-everyone-shared.md) | `control` | story | `credit-card` | Cost: every assistant spent from one hourly allowance. |
| Planned guide, stop 8 | `run` | guide | `lighthouse` | Planned. |
| [merging-one-change-closed-the-next](../../content/posts/merging-one-change-closed-the-next.md) | `run` | story | `dominoes` | An automatic merge tool broke the next waiting change. |
| [old-is-not-done](../../content/posts/old-is-not-done.md) | `run` | story | `envelope` | Alerts and dashboards for work that runs while nobody watches. |
| [one-sleep-per-test](../../content/posts/one-sleep-per-test.md) | `run` | story | `alarm-clock` | Leftover processes from unattended test runs filled a shared machine. |
| [the-lock-that-outlived-its-owner](../../content/posts/the-lock-that-outlived-its-owner.md) | `run` | story | `door-sign` | Background work left a lock behind. |
| [the-silence-that-never-ended](../../content/posts/the-silence-that-never-ended.md) | `run` | story | `hourglass` | Unattended jobs need a deadline and must say why they stopped. |
| [the-watcher-that-read-zero](../../content/posts/the-watcher-that-read-zero.md) | `run` | story | `motion-sensor` | A scheduled background job reported zero when it could not measure. |
| [where-my-agents-live](../../content/posts/where-my-agents-live.md) | `run` | story | `house` | The always-on machines at home where agents keep running. |
