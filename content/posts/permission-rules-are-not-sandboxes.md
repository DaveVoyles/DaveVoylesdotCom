+++
date = "2027-01-01T13:00:00-05:00"
draft = false
title = "Permission rules are not sandboxes"
author = "Dave Voyles"
description = "Deny and ask rules match the words an assistant writes, not the walls around its desk. Here is why a fake secret file proved only a floor, how my own GitHub login answered for automated assistants twice, and the identity check that stopped it."
categories = ["Programming", "AI"]
tags = ["AI agents", "security", "ops", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "control"
stop_track = "privacy-and-keys"
stop_order = 1
post_kind = "story"
story_type = "pattern"
cover_object = "glass-box"
[cover]
image = "/images/posts/permission-rules-are-not-sandboxes-drawn.svg"
social = "/images/posts/permission-rules-are-not-sandboxes-drawn-social.png"
alt = "Glass box on a pale coral background."
+++

A permission rule is a sticky note on an open desk. A sandbox is a sealed room with one slot cut into the glass. People treat the sticky note like the glass wall, and the gap between the two is where surprises slip out.

I learned that difference in two places that sit side by side in my own setup. First, when I tested whether a safety hook would stop an assistant from reading a fake secret file. Second, when two of my automated assistants posted online under my own GitHub login, even though they were supposed to act as bots.

Both lessons sit under the human limits I wrote about in [what I will not automate](/posts/what-i-will-not-automate/) and the scoped keys in [equip your agent](/posts/equip-your-agent/). A rule written down in chat or in a config file only describes intent. What keeps an accident from spreading is what the machine physically refuses to hand over.

## Rules read words, rooms block access

When people compare AI assistants, the labels blur together fast. Here is the easiest way to picture what separates a chat rule from a real wall.

In Claude Cowork, a local session runs inside a sealed virtual machine on your device. Only the folder you pick and the tool's own settings folder are passed through the slot, while account credentials stay inside the device keychain. In Claude Code, the default setup is the opposite: it works right at your real desk. Shell commands can edit any file you can edit and reach any website you can reach. Optional bash sandboxing limits writes to your launch folder and a temporary folder, yet commands can still read most files, including many credentials. Built-in read, edit, and write tools, local connectors, and command hooks all run outside that bash sandbox. Even computer use has no wall between the assistant and what is on your screen. Anthropic recommends running a container or virtual machine if you want to contain the tool itself.

Now put `ask` and `deny` rules next to that picture. Those rules match the command string an assistant writes before it runs. They do not lock the underlying program. If a rule blocks one way of spelling a command, another spelling or another tool may still walk right past it.

| Layer | Everyday picture | What it actually stops | What still slips through |
| :--- | :--- | :--- | :--- |
| `ask` and `deny` rules | Sticky note at the front desk | Matching command strings before execution | Alternate spellings, helper tools, and paths outside the pattern |
| Optional bash sandbox | Low tray on your desk | Shell writes outside the launch and temp folders | Broad file reads, built-in edit tools, local connectors, and hooks |
| Sealed virtual machine (Cowork local) | Locked glass room with one pass-through slot | Files and credentials outside the chosen folder | Whatever you mount inside the room or allow through a connector |

A **sandbox** is an actual boundary enforced by the operating system or a virtual machine. A permission rule is a filter on text. Both are useful, as long as you never mistake the second one for the first.

## A fake secret file only proved the floor

In October 2026, I tested a remote guard setup with a tiny drill called a **canary**. A canary is a harmless fake file shaped like a real secret so you can watch whether a guard trips without risking a real password.

My test wrote a dummy environment file containing one fake marker into an isolated working folder, then asked the session to read that file back with its standard file-read tool. Three signals had to show up for the drill to pass.

| Signal checked | What happened |
| :--- | :--- |
| Session transcript | Recorded a pre-tool block naming the credential-shaped file |
| Local block log | Gained one new refusal entry with the timestamp and guard name |
| Read output | Never showed the fake marker as successful file output |

All three passed. The write succeeded, the read was refused, and the assistant did not try to route around the block.

{{< agent-scene name="sticky-note-vs-glass-room" >}}

Then came the caveat that mattered most: this pass proves the hook floor is live, not containment. The drill checked one guard on one file-read path. It did not test shell print commands, search tools, other guards, or creative routes around the hook. Calling that pass "secure" would have been wishful thinking. Calling it a live floor was accurate.

## When my own login answered for an assistant

Two weeks later, the exact same lesson showed up in production, not with a blocked file read, but with an identity that sat silently in the environment. I extended and operate Hermes alongside my other coding tools, and those tools are supposed to act through short-lived bot accounts, never as me. A merge or review comment carrying my personal name looks like a decision I personally read and approved.

Twice in two days, that promise broke anyway.

On November 29, 2026, two pull requests were merged under my own name, and a Hermes approval comment went out as me. The bot token helper had returned an empty value, treated that blank string as success, and let the tool fall back to my ambient personal GitHub login sitting on the machine.

On November 30, 2026, one day after the first fix, another worker comment landed under my own account. A separate stored vault token signed in as me, and the GitHub command-line tool checked that token before anything else. Worse, because the posting tool printed nothing on success, one agent ran it twice and left two identical block reviews on a pull request, which GitHub does not let anyone delete.

| Incident | Why my name appeared | What fixed it |
| :--- | :--- | :--- |
| November 29 | A blank bot token counted as success and fell back to the ambient personal login | Exit with an error on empty tokens, drop ambient logins before callers run, and refuse to merge if the active identity is mine |
| November 30 | A vault token signed in as me and took priority in the GitHub CLI; silent success caused a double post | Stop handing agents the personal token, verify the author returned by GitHub matches the bot (pulling back mismatches), and print the link, ID, and commit on success |

{{< agent-scene name="bot-badge-fail-closed" >}}

Notice what both fixes have in common. Neither relies on asking the assistant to be careful. Both **fail closed**: if the right badge is missing, or if the identity check comes back with my name instead of the bot's, the script stops instead of guessing.

For engineers reading along, this is the shape of the identity check that replaced the silent fallback. Everyone else can skip the box.

```bash
token="$(mint_bot_token)"
[ -n "$token" ] || { echo "refusing: empty bot token" >&2; exit 1; }
whoami="$(GH_TOKEN="$token" gh api user --jq .login)"
[ "$whoami" = "$BOT_LOGIN" ] || { echo "refusing: wrong identity ($whoami)" >&2; exit 1; }
```

Four lines. No fallback to whatever login happens to sit in the shell, and no trusting that a command worked without asking the server who spoke.

## Build the door before you paint the sign

Permission rules are still worth keeping. They catch obvious mistakes early and make an assistant stop and check in before running risky text. Just put them in their real job title: a helpful floor, never the locked room.

{{< once title="Four checks that replace wishful thinking" >}}
- Put sensitive work inside a real boundary (a container, virtual machine, or scoped folder), not behind string rules alone.
- Strip ambient personal logins from automated shells so a missing bot token stops the job instead of borrowing your name.
- Check "who am I?" against the server before merging or posting, and reject any result that is not the bot.
- Test one guard on purpose with a fake canary, then write down what the test did not cover.
{{< /once >}}

If your setup only checks what the assistant asks to type, and never checks what keys sit on its desk, one quiet fallback is enough to turn a bot into you. Close the fallback, check the badge, and treat every sticky note as a reminder, not a wall.
