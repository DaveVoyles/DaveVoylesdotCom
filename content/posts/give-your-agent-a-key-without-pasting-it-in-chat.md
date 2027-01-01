+++
date = "2027-01-09T08:00:00-05:00"
draft = true
title = "Give your agent a key without pasting it in chat"
author = "Dave Voyles"
description = "When a connector has no consent screen, pasting an API key into chat leaves it inside every transcript. A hidden terminal prompt, multi-line paste rejection, and names-only verification keep the secret out of the conversation while naming the gap this setup cannot close."
categories = ["Programming", "AI"]
tags = ["AI agents", "security", "agent tooling", "Pattern"]
topics = ["Tech", "AI and Agents"]
stop = "equip"
post_kind = "story"
cover_object = "key"
stop_track = "tool-safety"
stop_order = 1
story_type = "pattern"
[cover]
image = "/images/posts/give-your-agent-a-key-without-pasting-it-in-chat-drawn.svg"
social = "/images/posts/give-your-agent-a-key-without-pasting-it-in-chat-drawn-social.png"
alt = "Key on a pale violet background."
+++

When a connector offers a sign-in screen, you pick permissions and the service hands back a narrow pass you can cancel later. In [Equip Your Agent](/posts/equip-your-agent/), that is the path I recommended first. Some older connectors still skip the consent screen and ask for an API key, a long string that unlocks an account.

The tempting shortcut is pasting that key into chat when the agent asks for it. Press Enter once and the value sits inside the chat transcript and exported logs. You cannot shrink it back into a smaller box. After a key hits a chat window, the only real fix is to cancel it and create a new one.

Think of a locked drop box at a counter. When you return a borrowed key, you don't hold it up toward the camera while the clerk writes down the number. You slide it through the narrow slot. The box hides it from view and prints back a short stub saying the slot is filled.

**Never let a secret value pass through a place the agent reads.**

## Three steps from request to verified

My setup keeps keys inside a **secret vault**, a separate store for passwords and tokens outside my notes and code. Every agent gets its own narrow folder inside one central vault, so a blog helper never sees keys belonging to another job.

When a task needs a key only I hold, the agent calls a small helper called `vault-paste`. Rather than asking me to reply with the value in chat, it tells me in one line which machine opened the window and the uppercase name it wants, such as `OPENROUTER_API_KEY`.

{{< once title="The three-step key handoff" across="true" >}}
- Agent asks by name {agent}\
  Opens a visible terminal window and waits up to 45 minutes. It does not ask for the value in chat.
- You paste into the hidden slot {human}\
  The window shows one prompt, hides every character, and prints back "saved", "replaced", or "failed".
- Agent checks the name {verified}\
  Runs a names-only check that reports "present" or "missing" without reading the value.
{{< /once >}}

That split keeps secrets out of chat transcripts. While the prompt waits, nothing echoes as you paste and hit Enter. After you submit, the value flows directly into the vault writer as private input, skipping command arguments and shell history.

| Where you put the key | Who can read the raw value | After a mistake |
| :--- | :--- | :--- |
| Chat or email | Anyone reading transcripts or backups | Cancel and rotate the key |
| Project config file | Every tool reading that folder | Easy to commit by accident |
| Hidden prompt into a vault | Only you while pasting, then the vault | Bad input gets discarded unsaved |

For the engineers reading along, this is the whole sequence in 3 steps. Everyone else can skip the box.

```bash
# 1. Agent opens a visible hidden prompt (default 45 min wait)
vault-paste --wait OPENROUTER_API_KEY

# 2. You paste once into the hidden window and press Enter

# 3. Agent confirms the key exists by name only
vault-paste --check OPENROUTER_API_KEY
```

## Why a multi-line paste shuts the window

The drop-box slot expects 1 single-line value at a time. Certificates and login key files span several lines. Pasting one into a single-line prompt can go sideways if the terminal feeds extra lines into the next prompt as commands.

To stop that, the helper enforces **multi-line paste rejection**. When more than 1 line arrives, it reports "more than one line pasted", saves nothing for that key or any later key in the batch, clears leftover input from the window, and exits.

One real caveat: the helper watches for extra lines arriving within 0.5 seconds. On a slow remote connection, a multi-line paste can split apart slowly enough to dodge that check. For multi-line files like certificates, I skip the prompt, load the value from a private file only my user account can read, and delete that file right away.

Hitting Enter on an empty line counts as a failure too ("nothing pasted"). Nothing gets saved, and you just re-run the prompt for that name.

## Where it runs and what comes back

Not every computer gets vault write access. Keeping the writer on 1 home machine limits where credentials sit.

| Machine or case | What happens | Why |
| :--- | :--- | :--- |
| Main home machine | Writes straight to the local vault writer | Keeps writer credentials in one spot |
| Personal laptop | Relays input over an encrypted link to the home machine | Avoids copying writer credentials to the laptop |
| Work machine | Refused outright | Personal vaults stay off work hardware |
| Existing key | Prints "replaced" on update | Makes overwrites visible right away |
| 45-minute timeout | Stops waiting and returns exit code 75 | Keeps jobs from hanging forever |

When the handoff ends, the window prints only status words such as "saved" or "replaced", then tells you the window is safe to close. While waiting, the agent stays forbidden from inspecting live process details or environments.

## The gap a hidden prompt cannot close

I'd rather flag the sharp edge now than pretend a script fixes every threat.

The helper hardens itself: it calls vault tools by fixed paths and ignores override flags. That protects the tool itself when you run it.

It cannot stop an agent with shell access from drawing a fake window. Any agent allowed to run commands can print a matching message and grab whatever you type. A **lookalike prompt** breaks the drop box if you paste on autopilot.

That is why the habit matters as much as the helper: paste only into a window an agent told you to expect, on the machine it named, for the exact key names you agreed to supply. If an unexpected prompt opens up, close it first and ask why it appeared.

## Questions before you hand over the next key

Any team can apply this pattern without copying my script. Walk through 5 checks before handing a key to a tool that lacks a consent screen:

1. Does the connector offer a scoped sign-in screen instead of a raw key?
2. If a raw key is required, does it stay out of chat and project folders?
3. Does the prompt hide what you paste and cancel multi-line pastes cleanly?
4. Can the agent verify the key by name only, without printing the value?
5. Do you know which window and key names to expect before pasting?

A key pasted into chat lingers in every transcript long after the task wraps up. Slide it through a hidden slot, take back a names-only receipt, and reserve your paste for the exact window you expected.
