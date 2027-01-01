# 0009 - Stops, kinds, tracks and cover objects

Plan: [0009](0009-agent-field-guide.md), deliverable D8 (refreshed 2027-01-01 to match live `content/posts/`). Front matter is authoritative; run `make list-stops` to inspect live counts, tracks, order, and guide-link coverage. Field names and allowed values are in the [authoring guide](../authoring-guide.md).

## Posts per stop (2027-01-01)

Live corpus: **46 posts dated 2026+** = **8 guides + 37 visible stories + 1 hidden relaunch note** (`we-re-back.md`, `stop_hidden: true`, URL stays live).

Two earlier posts were retired on 2026-12-28 (PR #412): `the-brief-that-never-landed` and `dont-paste-your-github-key-in-chat`. On 2027-01-01 (`feat/stop-sub-stories`), `merging-one-change-closed-the-next` moved from `run` to `control` (coral cover re-rendered).

| Stop | Id | Guides | Visible stories | Hidden | Visible total | Sub-tracks (`data/stops.yaml`) |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | `meet` | 1 | 2 | 1 | 3 | `first-steps`, `week-one` |
| 2 | `brief` | 1 | 2 | 0 | 3 | `scoping`, `keeping-it-true` |
| 3 | `remember` | 1 | 2 | 0 | 3 | `session-memory`, `vault-hygiene` |
| 4 | `equip` | 1 | 2 | 0 | 3 | `safe-starts`, `tool-safety` |
| 5 | `delegate` | 1 | 6 | 0 | 7 | `blueprints`, `splitting-work`, `isolation-and-comms` |
| 6 | `check` | 1 | 10 | 0 | 11 | `false-greens`, `testing-the-guards`, `reviewers-and-bots`, `proof-and-claims` |
| 7 | `control` | 1 | 7 | 0 | 8 | `approvals-and-rules`, `privacy-and-keys`, `budgets-and-caps` |
| 8 | `run` | 1 | 6 | 0 | 7 | `where-it-runs`, `stalls-and-cleanup`, `alerts-and-sensors` |
| **All** | | **8** | **37** | **1** | **45** | **21 tracks** |

## Live inventory

| Post | Stop | Track | Order | Kind / `story_type` | Notes |
| --- | --- | --- | ---: | --- | --- |
| [meet-your-agent](../../content/posts/meet-your-agent.md) | `meet` | `first-steps` | 0 | `guide` | Stop 1 guide (`layout = "guide"`). |
| [trying-a-new-ai-assistant-beside-my-old-one](../../content/posts/trying-a-new-ai-assistant-beside-my-old-one.md) | `meet` | `first-steps` | 1 | `story` / `on-ramp` | Pilot comparison. |
| [when-an-agent-goes-off-the-rails](../../content/posts/when-an-agent-goes-off-the-rails.md) | `meet` | `week-one` | 1 | `story` / `pattern` | Week-one failures and recovery. |
| [we-re-back](../../content/posts/we-re-back.md) | `meet` | — | — | `story` / `field-note` | `stop_hidden: true` (URL stays live; excluded from curriculum grids). |
| [give-your-agent-a-map](../../content/posts/give-your-agent-a-map.md) | `brief` | `scoping` | 0 | `guide` | Stop 2 guide. |
| [when-to-plan-before-an-agent-codes](../../content/posts/when-to-plan-before-an-agent-codes.md) | `brief` | `scoping` | 1 | `story` / `pattern` | Undo-threshold planning rule. |
| [i-checked-2234-written-commands](../../content/posts/i-checked-2234-written-commands.md) | `brief` | `keeping-it-true` | 1 | `story` / `field-note` | Auditing written command options. |
| [the-second-brain-i-own](../../content/posts/the-second-brain-i-own.md) | `remember` | `vault-hygiene` | 0 | `guide` | Stop 3 guide. |
| [why-a-long-chat-gets-foggy](../../content/posts/why-a-long-chat-gets-foggy.md) | `remember` | `session-memory` | 1 | `story` / `pattern` | Context windows and handoffs. |
| [i-cleaned-up-my-notes-and-the-count-fell-nearly-in-half](../../content/posts/i-cleaned-up-my-notes-and-the-count-fell-nearly-in-half.md) | `remember` | `vault-hygiene` | 1 | `story` / `field-note` | Vault lint cleanup. |
| [equip-your-agent](../../content/posts/equip-your-agent.md) | `equip` | `safe-starts` | 0 | `guide` | Stop 4 guide. |
| [start-read-only-two-small-tools-that-paid-off](../../content/posts/start-read-only-two-small-tools-that-paid-off.md) | `equip` | `safe-starts` | 1 | `story` / `on-ramp` | Read-only starter tools. |
| [help-that-nearly-spent-money](../../content/posts/help-that-nearly-spent-money.md) | `equip` | `tool-safety` | 1 | `story` / `field-note` | `--help` triggering paid jobs. |
| [delegate-your-work](../../content/posts/delegate-your-work.md) | `delegate` | `blueprints` | 0 | `guide` | Stop 5 guide (replaced `agent-production-system`). |
| [agent-production-system](../../content/posts/agent-production-system.md) | `delegate` | `blueprints` | 1 | `story` / `deep-dive` | Whole-system overview kept in Stop 5. |
| [what-xbox-taught-me-about-ai-agents](../../content/posts/what-xbox-taught-me-about-ai-agents.md) | `delegate` | `blueprints` | 2 | `story` / `deep-dive` | Critical-path coordination mindset. |
| [two-ai-helpers-two-jobs](../../content/posts/two-ai-helpers-two-jobs.md) | `delegate` | `splitting-work` | 1 | `story` / `pattern` | Engineering vs assistant roles. |
| [why-i-use-a-different-companys-model-as-my-critic](../../content/posts/why-i-use-a-different-companys-model-as-my-critic.md) | `delegate` | `splitting-work` | 2 | `story` / `pattern` | Cross-company cold critic & lean prompts. |
| [two-agents-one-scratch-folder](../../content/posts/two-agents-one-scratch-folder.md) | `delegate` | `isolation-and-comms` | 1 | `story` / `field-note` | Per-checkout scratch isolation. |
| [i-gave-my-agents-a-phone-system](../../content/posts/i-gave-my-agents-a-phone-system.md) | `delegate` | `isolation-and-comms` | 2 | `story` / `field-note` | Cross-host agent message bus. |
| [eval-gates-not-theater](../../content/posts/eval-gates-not-theater.md) | `check` | `proof-and-claims` | 0 | `guide` | Stop 6 guide. |
| [green-checks-that-hid-holes](../../content/posts/green-checks-that-hid-holes.md) | `check` | `false-greens` | 1 | `story` / `field-note` | Nine false greens. |
| [tests-that-never-ran](../../content/posts/tests-that-never-ran.md) | `check` | `false-greens` | 2 | `story` / `field-note` | Unwired test suite. |
| [ci-that-only-checked-what-you-touched](../../content/posts/ci-that-only-checked-what-you-touched.md) | `check` | `false-greens` | 3 | `story` / `field-note` | Stale test step map. |
| [green-before-it-started](../../content/posts/green-before-it-started.md) | `check` | `false-greens` | 4 | `story` / `field-note` | Queued check aggregation. |
| [the-match-that-came-back-no](../../content/posts/the-match-that-came-back-no.md) | `check` | `testing-the-guards` | 1 | `story` / `field-note` | Guard returning wrong false. |
| [prove-hook-before-floor](../../content/posts/prove-hook-before-floor.md) | `check` | `testing-the-guards` | 2 | `story` / `pattern` | Testing safety checks first. |
| [advisory-pr-triage](../../content/posts/advisory-pr-triage.md) | `check` | `reviewers-and-bots` | 1 | `story` / `field-note` | Triage bot confidence floor. |
| [tested-my-reviewer](../../content/posts/tested-my-reviewer.md) | `check` | `reviewers-and-bots` | 2 | `story` / `field-note` | Frozen exam for AI reviewer. |
| [if-i-cant-watch-it-it-didnt-run](../../content/posts/if-i-cant-watch-it-it-didnt-run.md) | `check` | `proof-and-claims` | 1 | `story` / `pattern` | Watchable runs and proof outcomes. |
| [claim-safety-evidence-before-metrics](../../content/posts/claim-safety-evidence-before-metrics.md) | `check` | `proof-and-claims` | 2 | `story` / `pattern` | Public allowlist & evidence. |
| [what-i-will-not-automate](../../content/posts/what-i-will-not-automate.md) | `control` | `approvals-and-rules` | 0 | `guide` | Stop 7 guide. |
| [human-approval-merge-button](../../content/posts/human-approval-merge-button.md) | `control` | `approvals-and-rules` | 1 | `story` / `pattern` | Human approval boundaries. |
| [landing-floor-without-a-github-app](../../content/posts/landing-floor-without-a-github-app.md) | `control` | `approvals-and-rules` | 2 | `story` / `deep-dive` | Fresh-read merge gate. |
| [one-rule-eight-copies](../../content/posts/one-rule-eight-copies.md) | `control` | `approvals-and-rules` | 3 | `story` / `field-note` | Single approval decider. |
| [merging-one-change-closed-the-next](../../content/posts/merging-one-change-closed-the-next.md) | `control` | `approvals-and-rules` | 4 | `story` / `field-note` | Moved from `run` to `control` (2027-01-01). |
| [private-repo-not-private-work](../../content/posts/private-repo-not-private-work.md) | `control` | `privacy-and-keys` | 1 | `story` / `field-note` | Privacy vs private repos. |
| [my-cheap-ai-plan-ran-out-in-one-night](../../content/posts/my-cheap-ai-plan-ran-out-in-one-night.md) | `control` | `budgets-and-caps` | 1 | `story` / `field-note` | Cached tokens hitting plan cap. |
| [the-budget-everyone-shared](../../content/posts/the-budget-everyone-shared.md) | `control` | `budgets-and-caps` | 2 | `story` / `field-note` | Shared hourly API allowance. |
| [let-it-run](../../content/posts/let-it-run.md) | `run` | `where-it-runs` | 0 | `guide` | Stop 8 guide. |
| [where-my-agents-live](../../content/posts/where-my-agents-live.md) | `run` | `where-it-runs` | 1 | `story` / `deep-dive` | Always-on homelab host inventory. |
| [the-silence-that-never-ended](../../content/posts/the-silence-that-never-ended.md) | `run` | `stalls-and-cleanup` | 1 | `story` / `field-note` | Deadlines for hanging renders. |
| [the-lock-that-outlived-its-owner](../../content/posts/the-lock-that-outlived-its-owner.md) | `run` | `stalls-and-cleanup` | 2 | `story` / `pattern` | Stale background lock recovery. |
| [one-sleep-per-test](../../content/posts/one-sleep-per-test.md) | `run` | `stalls-and-cleanup` | 3 | `story` / `field-note` | Leaked sleeps on shared host. |
| [old-is-not-done](../../content/posts/old-is-not-done.md) | `run` | `alerts-and-sensors` | 1 | `story` / `pattern` | Dashboard age vs freshness. |
| [the-watcher-that-read-zero](../../content/posts/the-watcher-that-read-zero.md) | `run` | `alerts-and-sensors` | 2 | `story` / `field-note` | Minimal scheduler environment trap. |
