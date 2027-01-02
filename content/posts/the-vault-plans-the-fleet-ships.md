+++
title = "The Vault Plans, the Fleet Ships: Why the Planning Repo Has Almost No Code"
date = "2027-01-01T19:10:00-05:00"
draft = false
author = "Dave Voyles"
description = "Out of 8,211 pull requests merged across my repositories in 2026, the planning vault logged 193, about 2%, while 8,018 merged across every other repository. Most vault edits commit straight to main without pull requests, and keeping planning separate from application code lets one instruction layer guide high-volume agent work."
topics = ["AI and Agents"]
tags = ["AI agents", "agent tooling", "automation", "GitHub", "Pattern"]
stop = "remember"
post_kind = "story"
cover_object = "plan-scroll"
stop_track = "vault-hygiene"
stop_order = 3
story_type = "pattern"
[cover]
image = "/images/posts/the-vault-plans-the-fleet-ships-drawn.svg"
social = "/images/posts/the-vault-plans-the-fleet-ships-drawn-social.png"
alt = "Plan scroll on a pale indigo background."
+++

Out of 8,211 pull requests merged across my GitHub repositories in 2026, the planning vault logged 193, which is about 2% of the total. Every other repository combined merged 8,018 more.

Read carelessly, 193 merged pull requests makes the vault look quiet. Two facts explain what that number measures. First, most routine edits to the vault commit straight to the main branch without opening a pull request, so 193 counts pull-request merges in the vault, not total planning edits. Second, the vault holds instructions and plans, not application code, so the repositories where agents build software absorb the pull-request traffic.

{{< stat value="193" label="PRs merged in the vault in 2026, out of 8,211 across all repos" >}}

## What the vault holds

When I write "the vault," I mean a private, Git-backed repository of Markdown files that every agent in my fleet reads before it starts work. Routine notes and small updates commit directly to the main branch without a pull request, keeping shared context current across sessions; some changes still go through pull requests.

Four kinds of material sit inside that vault: background context on who I am and how I work (a former Xbox technical program manager and currently an evangelist at Salesforce), standing operating rules that apply across projects, active project plans, and a log of settled decisions. Putting all four in one shared repository keeps every agent session reading from the same record instead of guessing based on whichever chat thread happened to be open. I covered how I decide when an idea deserves a written plan before coding starts in [When to plan before an agent writes a line (and when to skip it)](/posts/when-to-plan-before-an-agent-codes/).

## 193 merges in the vault, 8,018 everywhere else

The January 1, 2027 REST pull shows how sharply pull-request merges concentrate outside the planning vault.

| Project | Merged PRs (2026) | Role |
|---|---|---|
| Agent chat system | 2,170 | Messaging workflows |
| Fleet repo | 1,333 | Launches helper agents and gates merges |
| Skills library | 1,011 | Reusable task instructions |
| Agent harness | 820 | Shared rulebook, hooks, and playbooks |
| Docker on a Mac mini | 614 | Compose stack for household services |
| The vault | 193 | Plans, rules, and decisions |
| All non-vault repos (including the five above) | 8,018 | Merges outside the vault |

Four repository creation dates from 2026 sit in the dataset: the vault on July 9, my blog repo on July 18, the fleet repo and shared configuration repo on August 24, and my skills library on August 27. Across January through June 2026, only 30 pull requests merged; from July through December, 8,181 merged (99.6% of the year).

Separating the planning layer from the execution repositories keeps rules portable. Writing a clear standing rule once in the shared vault replaces repeating the same correction across code reviews in my agent chat system, my fleet repo, and my skills library. One rule edit changes how future sessions behave across every downstream repository that reads it.

## How a repeated mistake turns into a check

A core habit that emerged in 2026 is simple to remember: **corrected twice becomes a check**.

When an agent makes a mistake once inside a chat session, fixing it in that conversation is the right move. Turning every one-off hiccup into a global rule bloats the instruction files and makes every future run slower to orient and easier to confuse.

When the same class of mistake appears a second time, chat advice stops working as a durable fix. At that point, the lesson leaves the chat window and becomes a short written rule inside the vault so every new session reads it before starting. Keeping that rule narrow matters too: cross-project habits belong in the shared vault, while quirks specific to one codebase belong in that repository's own instruction file.

Once a rule proves durable and mechanical enough to evaluate deterministically, it graduates one step further into an automated check that the fleet runs on itself before a pull request can merge. Written prose guides an agent's judgment; an automated check catches the mistake even when a session skips over a paragraph or runs late into an overnight backlog.

A real example from my reusable instruction library shows that sequence in action. When an instruction names a command option that a tool does not actually have, an agent follows the text literally and trips over the error. Fixing one line in chat rescues one run; treating written commands as instructions that must match live tools turns that fix into a standing rule; promoting it into an automated checker that verifies written options against the real tools before an edit merges stops stale switches from reaching any session. I wrote up the full run in [I checked 2,234 written commands for options that do not exist](/posts/i-checked-2234-written-commands/).

| Stage | Where the fix lives | Why it stops here or advances |
|---|---|---|
| First mistake | Inside the active chat session | Might be a one-off edge case |
| Second occurrence | Written standing rule in the vault | Every new session reads it first |
| Proven mechanical rule | Automated check in the fleet | Enforced deterministically in checks |

That progression is the most transferable pattern in the entire setup. You do not need my repositories or tooling to use it: pick one mistake your agents repeated this month, write the rule in a file every session reads, and automate the check once the rule stabilizes.

## Decisions move up, execution moves down

Separating planning from code creates a two-way contract that keeps me out of routine task chatter. When planning notes mix into scattered threads across code repositories, one person ends up skimming status updates just to locate the single choice that needs approval.

In this split, **decisions move up** and **execution moves down**. Open questions that require human judgment (scope calls, spending, or irreversible changes) are packaged for me in one place so I can answer them cleanly without digging through parallel agent threads. Once I make a call, the settled decision is recorded in the vault, and written briefs flow downward to agents working in the execution repositories.

| Up to me | Down to the fleet |
|---|---|
| Scope and priority calls | Repo-specific briefs |
| Spending approvals | Standing rules |
| Public-facing drafts | Settled decisions |
| Irreversible edge cases | Automated check requirements |

I read summaries, standing rules, and drafts carrying external risk. Agents read the full context before editing code. That division keeps my attention on judgment calls while sessions handle implementation and checks across the other repositories.

## What gardening the vault costs

This architecture does not maintain itself. Someone still has to garden the vault, and skipping that upkeep creates a sharp failure mode: stale rules mislead agents faster than missing rules. When a person hits an outdated note, skepticism kicks in; an agent reading a standing file follows the outdated instruction literally and repeats the old mistake across new pull requests.

Writing a durable rule also takes more time than typing a quick correction in chat. You have to generalize accurately without bloating the file, remove contradictions when a workflow changes, and delete instructions that no longer match reality. A rule file that only ever grows eventually hides its most important boundaries under paragraphs of old advice, forcing readers and agents alike to guess which line still governs today's work.

| Setup shape | Where rules live | Gardening tradeoff |
|---|---|---|
| One person, one chat session | Inside chat history | Dedicated vault is pure overhead |
| Multi-agent, multi-repo work | Shared Markdown vault | Slow rule edits pay back across runs |
| Overnight unattended jobs | Vault rules plus automated checks | Stale rules amplify fast without pruning |

For a single developer running one chat session on an afternoon task, a dedicated planning vault is overhead. The cost starts paying off once one person directs multiple agents across multiple repositories, especially when scoped jobs run overnight without anyone watching the terminal. Even in December 2026, when 1,260 pull requests merged across all repositories, keeping the rule set accurate remained deliberate human gardening work.

## Fix the shared file, not the prompt

When your agents keep making the same mistake across sessions, typing a sterner prompt in chat rarely changes next week's result. The reliable fix is a shared Markdown file that every agent reads before it touches a repository, paired with the discipline to promote repeated corrections into automated checks.

Start small with one file holding your standing rules, prune it whenever a workflow shifts, and keep planning separate from the repositories where agents write code. For the full 2026 dataset behind these counts, see [8,211 Pull Requests: What One Person and a Fleet of Agents Shipped in 2026](/posts/year-of-agents-2026/); for the review rules and sampled merge times, see [Review Is Not the Bottleneck: When the Reviewer Is Also an Agent](/posts/review-is-not-the-bottleneck/).
