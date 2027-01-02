+++
date = "2027-01-01T19:00:00-05:00"
draft = false
title = "Moving all my agent secrets into one store, and the restore gap"
author = "Dave Voyles"
description = "Between December 1 and December 12, 2026, I retired old competing secret stores into three fenced projects, ran a 72-hour soak across four home Macs, and hit a surprise server error. A December 31 audit then caught a stale offline cache and an unproven live restore."
categories = ["Programming", "AI"]
tags = ["AI agents", "security", "ops", "Build-log"]
topics = ["Tech", "AI and Agents"]
stop = "control"
post_kind = "story"
stop_track = "privacy-and-keys"
stop_order = 3
story_type = "deep-dive"
cover_object = "vault-dial"
[cover]
image = "/images/posts/moving-agent-secrets-into-one-store-and-the-restore-gap-drawn.svg"
social = "/images/posts/moving-agent-secrets-into-one-store-and-the-restore-gap-drawn-social.png"
alt = "Vault dial on a pale coral background."
+++

For months, keeping spare keys for my AI assistants felt like hunting through kitchen junk drawers. Some lived in scattered local settings files, and others sat inside four competing projects on my private password server.

Between December 1 and December 12, 2026, I moved every spare key into one locked cabinet and retired the old drawers. Then a December 31 audit reminded me that tidier storage proves little on its own.

**Moving your keys into one cabinet proves nothing until you test whether the backup opens the door.**

In [Give your agent a key without pasting it in chat](/posts/give-your-agent-a-key-without-pasting-it-in-chat/), I covered how a single key enters the vault without touching a conversation log. This build log covers the cabinet behind that slot, how I deleted the old projects safely, and three snags that turned up along the way.

## Four competing drawers became three fenced stores

My setup uses Infisical, a self-hosted secret store, running on one home server. When my assistants need a key, a small helper loads the value into **process memory** (the temporary workspace of one running program) for the life of a single command. Nothing gets written to a project file, and nothing gets pasted into chat.

Over time, old experiments left four overlapping projects side by side: a legacy shared project, old per-agent projects, a newer central agent store, and my admin vault. My own notes even disagreed on which one was current.

The December 1 plan cut the list down to three fenced Infisical projects with clear jobs.

{{< agent-scene name="three-vault-fences" >}}

| Store | Who uses it | What stays inside |
| :--- | :--- | :--- |
| Central agent store | Ordinary AI assistants | Day-to-day tool keys and tokens |
| Isolated reviewer store | The code review bot only | Tokens that approve changes |
| Admin-only vault | Me, never an assistant | Server and setup credentials |
| 1Password (separate app) | Me, no command-line access | Personal logins and backup passphrases |

Separating the **isolated reviewer store** matters most. If a coding assistant could read review tokens, it could sign off on its own pull requests. Keeping personal logins in 1Password with zero command-line access keeps a firm wall around accounts tied to my identity.

## Six steps before deleting the old projects

Deleting a secret store is permanent. Code history cannot bring back a password from a removed project. So before touching the delete button, I turned the cleanup into six steps with proof at every turn.

{{< once title="Six steps before deleting an old project" tint="chain" >}}
1. Names-only inventory. List every folder, environment, import, and hook in the old projects without printing a single value.
2. Encrypted backup export. Write one encrypted copy per old project to a network backup drive, outside the rolling nightly snapshots.
3. In-memory fingerprint check. Decrypt each export in memory and compare cryptographic fingerprints, key by key, against the live server.
4. Byte-exact restore drill. Load an exported project into a scratch project, confirm every key matches byte for byte, then remove the scratch copy.
5. 72-hour reversible soak. Remove every assistant login from the old projects across four home Macs and wait three days for anything to break.
6. Human approval and deletion. After a clean soak, recheck every precondition and approve deleting the old projects.
{{< /once >}}

That soak across **four home Macs** was my favorite safety valve. Removing memberships cuts off the old drawers without destroying them. If a forgotten script had still reached for an old project, a quick restore step would have put its access back in seconds.

Nothing broke in those 72 hours. Every assistant login already pointed solely at the central agent store. Once the verified export was under 24 hours old and its decryption passphrase sat inside 1Password outside the home server, I approved deletion on December 11, 2026. On December 12, the legacy code paths came out so future assistants only hear one answer.

## Three snags that broke the clean story

A cleanup log that only lists wins hides what actually teaches you something. Three real snags turned up between December 1 and December 31.

The first snag hit during the cleanup script test. A delete request sent with no JSON body (the tiny structured note many web tools expect) came back with a server error instead of removing the project. Sending an empty structured body fixed it, a good reminder that even a simple cleanup tool can stall on an interface quirk on deletion day.

The second snag waited for a read-only audit on December 31, 2026. When the home server goes offline, each assistant keeps a **7-day offline cache**, a locked local copy meant to carry work through a short outage. That audit found one assistant's copy had quietly aged to **7.9 days**. If the server had gone down that morning, fallback would have failed at once instead of buying a week of breathing room.

The third snag is the largest. Nightly database dumps go to the network backup drive for seven days, and on December 24 I ran a partial rehearsal inside a throwaway container. Yet those nightly dumps intentionally omit the master encryption keys, and nobody has rehearsed restoring the full live vault from scratch.

{{< agent-scene name="cache-clock-and-restore-gap" >}}

| Snag | When caught | Actual risk |
| :--- | :--- | :--- |
| Delete request missing a JSON body | December 1, 2026 | Server returned `500` during cleanup |
| Offline cache aged past its limit | December 31, 2026 | 7.9 days old vs a 7-day limit; fails at once in an outage |
| Unproven full live restore | December 31, 2026 | Dumps keep 7 days, omit master keys, partial drill only |

## What is still unfixed

I want to be candid about what remains open. Putting agent secrets in one cabinet made daily work tidier, yet three real gaps sit on my list:

1. One home server runs the live vault. When that computer sleeps or loses power, every assistant falls back to its local offline cache.
2. The full live restore is still unfinished. Until I confirm the master encryption keys sit outside that home server and walk through a complete live restore, the backup copy is still a theory.
3. No folder fences inside the central agent store. On the free tier I use, sibling folders cannot stop one assistant from reading another assistant's keys inside that shared project, and writer logins can edit across folders too. I accepted that trade-off to keep operations simple, while isolating the reviewer store and admin vault at the project boundary.

Consolidating scattered keys into one store feels finished when the old drawers disappear. In practice, that is only halfway. The real test is knowing your offline fallback clock has not expired, and proving your backup copy actually opens a fresh door.
