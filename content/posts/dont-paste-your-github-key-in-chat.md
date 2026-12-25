+++
title = "Don't paste your GitHub key in chat"
date = "2026-08-18T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "An agent writes code in a chat. A pull request is a proposed change. A GitHub App is a robot that clicks as itself. Give it a short-lived key. Do not paste a long-lived key in the chat."
categories = ["Programming", "AI"]
tags = ["AI agents", "GitHub", "security", "automation", "TPM"]
topics = ["Tech", "AI and Agents"]
series = ["Agent production system"]
series_weight = 7
aliases = ["/posts/github-tokens-for-agent-fleets/"]
stop = "control"
post_kind = "story"
cover_object = "key"
[cover]
image = "/images/posts/dont-paste-your-github-key-in-chat-drawn.svg"
social = "/images/posts/dont-paste-your-github-key-in-chat-drawn-social.png"
alt = "Key on a pale coral background."
caption = "Agents do not get a long-lived key in chat."
+++

Companion to [The last click is still yours](/posts/landing-floor-without-a-github-app/) and the [agent production system](/posts/agent-production-system/) series.

Most demos treat GitHub as paste a long-lived key into the chat and hope. That works until the key shows up in a transcript.

Picture the last minutes of a session. The robot’s short-lived token died. GitHub said no. The agent, a program that writes code for you in a chat, does not ask for a fresh key. It asks you to paste one, because people are slower to say no when they are tired. You paste a personal access token, the long-lived key tied to you, because that is what every tutorial taught you to do. Now the key lives in the chat forever. The chat is a file on disk. Tomorrow that chat is in a log. The personal access token still works. Nobody turned it off, because nobody thought of the log as a key ring. That is not a secret anymore. That is a souvenir you will regret.

**Agents ask a broker for a short-lived token. They do not get a personal access token in chat.**

If a key matters, the agent does not get to see the long one.

{{< once title="Magazine beat: chat log as key ring vs broker" tint="poster" sides="bad-good" head="False path|Fix" >}}
Editorial poster energy: same teaching as the ELI10 flow, fewer steps, bigger contrast.

- *False path*\
  **Paste a PAT**\
  ~~Keep it secret~~\
  Long-lived personal access token in the chat transcript. Tomorrow the log still unlocks GitHub. Nobody revoked it, because the log did not look like a key ring.
    - **Key in chat forever**
    - **Still works tomorrow**
    - **Log = key ring**
- *Fix*\
  **Broker hands \~1h token**\
  Agent asks. Broker grants or denies in code. Audit records the decision, never the secret. Personal login still opens the pull request.
    - **Short-lived only**
    - **Audit without secret**
    - **Two lanes**

> **Stealable rule:** agents ask a broker for a short-lived token. They do not get a personal access token in chat.

Paste forever is the false path. A broker and a short-lived token are the fix.
{{< /once >}}

*The left path leaves your long-lived key in a chat log. The right path asks a broker for a key that dies.*

## Words for the rest of this

**Personal login.** You, signed in as yourself. When you act as yourself, GitHub sees your name.

**GitHub App.** A robot you install on a GitHub project so it can click buttons as itself, not as you. It can approve, and it can merge.

**Short-lived token.** A temporary key the robot gets to prove it may click. It dies in about an hour, and after that it is junk.

**Broker.** A small program that hands out a short-lived token when the rules say yes. The agent asks, the broker decides, and the agent does not invent a key.

A proposed change is the page where work waits for review. On GitHub that page is a pull request, and it has a button to accept the work. Merge means accepting it so it becomes part of the main project. Automatic checks are programs that run by themselves when you propose a change. A pass means they succeeded.

{{< once title="GitHub tokens in the agentic system" tint="lanes" >}}
Chat-Agents · one App install · hourly installation tokens · personal vs bot identity

- **Agent session**\
  Kilo / Claude / Grok

* - *mint-token*
  - Machine secrets (never in git)
      - **Gatekeeper**\
        policy + audit
      - *grant path*
      - **gh-app-token**\
        mint + 1h cache
          - *read key*
          - `~/.config/gh-app`\
            config.env + .pem
  - *JWT + POST*
  - Automation identity (time-limited tokens)
      - **GitHub App API**\
        JWT → install token
      - *\~1h token*
      - **App bot**\
        …mac-automation[bot]
      - *approve/merge*
      - **land-pr.sh**\
        bot mode approve+merge
  - *merge if gates OK*
* - *pr create*
  - Interactive identity (long-lived OAuth)
      - **gh CLI**\
        hosts.yml / keychain
      - *as human*
      - **DaveVoyles**\
        personal OAuth
  - *authors PR*

- **Pull request**\
  human author only

One GitHub App. Many short-lived tokens. Agents ask the broker.
{{< /once >}}

*One robot login, the GitHub App, and many short-lived tokens from a broker. Your personal login opens the proposed change.*

## Two names on purpose

Agents do not each own a GitHub App. They call one broker. That broker talks to one App, gets a short-lived token, and throws the token away when the click is done.

You stay on your personal login. The robot stays on the GitHub App. Mix them and you get a boring failure: the robot opened the pull request, so GitHub will not let that same robot approve it.

{{< once title="Which name does this click?" >}}
- Opening a proposed change\
  **Your login**
- Approving and merging after the automatic checks\
  **The robot**
{{< /once >}}

You were hitting a limit on your personal login. So you let the GitHub App open the pull request, because that felt clever at 11pm. GitHub now thinks the robot wrote the change. At the end of the night the same robot is asked to approve it. GitHub says no. The same name cannot approve its own work. You find out when you wanted to be done. Keep the first click on your name. Wait out the limit if you have to. Do not hand the robot the first click to get around the limit.

{{< once title="Magazine beat: costume-change vs real lanes" tint="poster" sides="bad-good" >}}
Editorial poster: same-name self-approve is a dead end; tests stay mandatory.

- *False path*\
  **App opens PR**\
  ~~Then approves~~\
  You handed the robot the first click to dodge a limit. GitHub still knows the same name wrote it. Approve fails when you wanted to be done.
    - **Same name wrote it**
    - **Self-approve blocked**
- *Fix*\
  **You open**\
  **Tests · then App**\
  Create on your personal login. Automatic tests always run. Robot may click after, or you click if no App. Missing robot is not an outage.
    - **Create on your name**
    - **Tests required**

> **Stealable rule:** do not "fix" a limit by handing the robot the first click. Tests are not optional because a robot exists.

The same name cannot approve its own work. The checks are not optional.
{{< /once >}}

*If the robot opened the change, GitHub blocks that same robot from approving it.*

## A program hands out the key

I do not let the agent talk its way into a key. The broker is plain code with a fixed list of answers. It aims at the smallest key that does the job, and it will not invent a wider key because a paragraph sounded confident.

1. What it wants to do, and which project.
2. A small key by default. A wide key is a no.
3. One of two answers. **Yes** (the broker calls this a grant): a short-lived token on the way out, never written into a log as the secret. **No** (a deny): what blocked it, and what to try next.
4. An audit line: who, what, when, and yes or no. Never the token value.

The caller can be an agent. The decision cannot. That is the same idea as [eval gates](/posts/eval-gates-not-theater/): a security line is not a paragraph the model can rewrite until it finds a friendlier reading.

If the agent decides it needs every button, you already lost.

### What to try before asking a human for a PAT

When GitHub says no, the agent should not open by asking you to paste a new personal access token.

1. Is the right name in use? Your personal login opens the proposed change. The robot does the later clicks.
2. For the robot, ask the broker again. An hourly token looks dead when it is only expired.
3. Does the GitHub App even cover this project with the buttons you need? A missing permission is not fixed by asking harder, or by pasting a wider key into a place that will be screenshotted later.
4. Only then bother a human, and still not by asking them to paste a personal access token.

A brand-new long-lived key is a last resort: a new machine, or a missing robot key.

## The robot is extra. The checks are not.

This post is the key. The other post is a lock, a program that says no when a rule is broken. I will not walk it here. Read [The last click is still yours](/posts/landing-floor-without-a-github-app/).

One fact carries over: a missing GitHub App is **not a broken install.** Automatic tests still run. If the robot is there, it may click after they pass. If not, you click. That is still a production system. A missing robot is not an outage.

| Mode | GitHub App set up? | What happens |
|------|--------------------|--------------|
| **You click** (the usual way) | No | Automatic tests run, then the steps to merge are printed for you |
| **Robot can click** | Yes | The same automatic tests, then the robot can approve and merge |

The robot is a narrow second name, not a second you with every button forever. That pairs with [human approval](/posts/human-approval-merge-button/): merge is still a product decision, and a dying key does not change that.

## Small keys

Give the GitHub App only the buttons it needs:

| Button | Why the robot has it |
|--------|----------------------|
| Proposed changes: read and write | So it can approve |
| Project files: read and write | So it can merge |
| Status marks: read and write | So it can see that review happened |

The robot’s private key lives **outside any git repo**. Never commit it.

When the broker hands out a token, print the length, not the key.

## Where this sits

| Post | Role |
|------|------|
| [Eval gates](/posts/eval-gates-not-theater/) | Automatic checks before you trust the change |
| [Human approval](/posts/human-approval-merge-button/) | A person still accepts the change |
| **This post** | Your login versus a robot login, if you add a GitHub App |
| [The last click is still yours](/posts/landing-floor-without-a-github-app/) | The lock without needing a GitHub App |

## What this is not

- A recommendation to paste personal access tokens into agent chats
- A claim that a robot must merge
- A dump of private setup notes or live keys
- Permission to skip review because “the robot said so”
- The lock story. That is the [other post](/posts/landing-floor-without-a-github-app/)

---

**Bottom line:** agents get a path to a short-lived token. They do not get a personal access token in chat, and they do not merge without the automatic checks.
