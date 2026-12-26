+++
title = "Don't paste your GitHub key in chat"
date = "2026-08-18T09:00:00-04:00"
draft = false
author = "Dave Voyles"
description = "Agents ask a broker for a short-lived GitHub App installation token scoped to one repository. The key that signs it stays in a vault or a 0600 file, most pull requests are opened on my personal login with bots opening others, and a long-lived personal access token never goes into a chat."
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

Most demos treat GitHub access the same way: paste a long-lived key into the chat and hope. In my setup the agent asks a broker, and the broker hands back a short-lived GitHub App installation token scoped to one repository and good for about an hour. For a job that needs a personal login's own view, the broker can hand back a classic personal access token from the vault instead, still without a key pasted in chat. The bot behind the App approves and merges only after the automatic checks pass. Most pull requests are opened on my personal login; the bots open their share alongside it.

I wrote the first version of this in August 2026. Three mechanics have moved since then, and one has not. The key that signs the landing bot's tokens now comes from Infisical, the vault service my agents query at runtime, and is written to a file outside any repository on each of the four Macs that land or review. The landing step now mints a fresh bot token per pull request, and that pull request's file list decides one thing only: whether a workflow-file permission is added. The base permissions are fixed. And a code pull request now merges only after a fresh read from a login other than its author. The part that has not moved is the one this post is about: a long-lived personal access token never goes into a chat.

## Two keys, two lanes

As a rule you can steal into a runbook without rewriting it into poetry, there are two lanes and they do not cross:

| Lane | Who GitHub sees | How long the key lasts | Used for |
|------|-----------------|------------------------|----------|
| **You** | Your personal login | Until you sign out | Work *you* are doing: poke around, push as yourself, and open the pull requests you want under your own name |
| **Robot** | A GitHub App | About one hour | Approve and merge after automatic tests pass |

You stay on your personal login. The robot stays on the GitHub App. Mix them and you get a boring failure: the robot opened the pull request, so GitHub will not let that same robot approve it. The same name cannot approve its own work.

**Example: the robot that cannot approve itself.** You were hitting a rate limit on your personal login. So you let the GitHub App open the pull request, because that felt clever at 11pm. GitHub now thinks the robot wrote the change. At the end of the night the same robot is asked to approve it. GitHub says no. You find out when you wanted to be done. Keep the first click on your name. Wait out the limit if you have to. Do not "fix" a limit by handing the robot the first click. That is not a fix, that is a costume change.

The gate in front of the merge now enforces the same split from the other side. A code pull request needs a read from a login that is not its author, posted against the exact commit at the top of the pull request. A read from the author does not count, including when the author is a bot.

## The paste that keeps working

Picture the last minutes of a session. The robot's short-lived token died. GitHub said no. The agent, a program that writes code for you in a chat, does not ask the broker for a fresh key. It asks you to paste one, because people are slower to say no when they are tired. You paste a personal access token, the long-lived key tied to you, because that is what every tutorial taught you to do. Now the key lives in the chat forever. The chat is a file on disk. Tomorrow that chat is in a log. The personal access token still works. Nobody turned it off, because nobody thought of the log as a key ring. That is not a secret anymore. That is a souvenir you will regret.

People mix two keys. One is yours. The other is a short key for a robot. They are not the same thing, and treating them as the same thing is how a demo becomes an incident report with a polite subject line. **Agents ask a broker for a short-lived token. They do not get a personal access token in chat.**

If a key matters, the agent does not get to see the long one.

## A program hands out the key

I do not let the agent talk its way into a key. The broker is deterministic code with a fixed list of answers, which is less glamorous than a model that "reasons about least privilege," and also less likely to invent a wider key because the paragraph sounded confident:

1. **Request:** what it wants to do, and which repository.
2. **Policy in code:** a small key by default, a classic personal access token when the task needs the user's own view, and org-wide scope only when the request carries a justification.
3. **Three answers, not two.** **GRANT:** a short-lived token on the way out, never written into a log as the secret. **DENY:** a structured no, saying what blocked it and what to try next. **ESCALATE:** the request needs a person, so the broker stops and hands back the exact steps instead of guessing.
4. **Audit line:** who, what, when, and yes or no. Never the token value.

The caller can be an agent. The decision cannot. That is the same idea as [eval gates](/posts/eval-gates-not-theater/): a security line is not a paragraph the model can rewrite until it finds a friendlier reading.

Underneath the broker there are two GitHub Apps, and they answer different jobs. The broker itself calls a helper that signs a short JSON Web Token with the older App's private key from a local `.pem` file, exchanges that for an installation access token scoped to the named repositories, and caches the token until about five minutes before the hour is up, so repeat calls in the same window cost nothing. The landing tool uses the newer bot App, `dave-bender-bot`, backed by Infisical; it caches a write token per scope and reuses it until about ten minutes before the hour is up, and its read tokens are not cached at all. Both caches drop a token when its hour is nearly up, which is the whole point of making the token die on a schedule instead of dying when someone remembers to revoke it.

![Two logins and one broker: agent session, broker, signing keys, short-lived GitHub App token, personal login, and pull request checks](/images/posts/dont-paste-your-github-key-in-chat-broker.png "Two logins, one broker: most pull requests open on my personal login, the App bot clicks after the checks, and the signing key never goes in a chat.")

The landing bot's private key lives in Infisical, in the project my agents can read at runtime, and is written to a 0600 file outside any repository on each of the four Macs that land or review. The older App's key is a local `.pem` file in a config folder outside any repository. Neither is committed and neither is pasted. The same rule covers every secret in this setup: values live in Infisical only, and a missing key is a request by name.

If the agent decides it needs every button, you already lost. If you paste a personal access token into chat every time something says no, you lost the log and the safety.

### What to try before asking a human for a PAT

When GitHub says no, the agent should not open by asking you to paste a new personal access token. That sentence is a smell, not a recovery plan.

1. Is the right name in use? Your personal login opens most pull requests. The robot does the later clicks.
2. For the robot, ask the broker again. An hourly token looks dead when it is only expired, and expired is the least interesting kind of dead.
3. Does the GitHub App even cover this repository with the buttons you need? A missing permission is not fixed by asking harder, or by pasting a wider key into a place that will be screenshotted later.
4. Only then bother a human, and still not by asking them to paste a personal access token.

A brand-new long-lived key is a last resort: a new machine, or a missing robot key. It is not the default, and it is not the first reply to "not allowed."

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

The robot's private key lives **outside any git repo**. Never commit it. That sentence is not a vibe; it is the whole difference between "machine secret" and "pull request with a surprise ending."

When the broker hands out a token, print the length, not the key. Length is useful. The key is how you get a story you did not want to write.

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
- Permission to skip review because "the robot said so"
- The lock story. That is the [other post](/posts/landing-floor-without-a-github-app/)

---

**Bottom line:** agents get a path to a short-lived token. They do not get a personal access token in chat, and they do not merge without the automatic checks.
