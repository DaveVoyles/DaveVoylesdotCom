# 0009 D30: story pictures at stop 7, old words and new

Card: issue 322. Seven posts have `post_kind = "story"` and `stop = "control"`
(what-i-will-not-automate is a guide, so it is left alone). By post date:

| Post | Date | Body pictures | Redrawn |
|---|---|---|---|
| human-approval-merge-button | Jul 31 | 4 | 3 |
| dont-paste-your-github-key-in-chat | Aug 18 | 4 | 4 |
| landing-floor-without-a-github-app | Aug 21 | 3 | 3 |
| private-repo-not-private-work | Nov 23 | 4 | 4 |
| my-cheap-ai-plan-ran-out-in-one-night | Dec 11 | 3 | 3 |
| one-rule-eight-copies | Dec 19 | 4 | 4 |
| the-budget-everyone-shared | Dec 23 | 4 | 4 |

26 body pictures: 25 are redrawn below as `once` figures and one stays.
`mac-runner-vis.jpg` (human-approval-merge-button) stays: it is a screenshot of a real
dashboard, shown as evidence. Nothing was removed.

Old files stay in the repository. Captions under the pictures and all prose are unchanged.
A picture's hover caption is the new figure's last line, except on the two budget pictures
(two wallets, merge tool) whose hover caption repeats the italic caption already under them.

What the old pictures carried that the figures do not, or show another way:

- The footer credit lines of the five PNG cards (`Mechanism diagram · davevoyles.com ...`,
  `Editorial variant · davevoyles.com ...`), as in D27 and D28. The subtitles that talk about
  the drawing itself (`Editorial poster ...`) are kept: they were text in the picture.
- Drawn things with no words: the ticked and unticked rows of the two recaps (each recap
  has one bar, filled 16 of 17 or 2 of 12); the text lines and the barred line of the
  checker picture; the pull request's grey text lines; the session dots of the cheap-plan
  moving picture. "One day" draws its 27 bars and the green and gold lines from them to
  the two recaps again (`tint="split"`), and both "check passed" badges are green pills
  with a tick.
- Some role colours. The role words are there. The merge tool's boxes have their old
  colours. In the burst chart the calls bar and the burst block are the agent colour
  (purple), where the old picture had a lighter green, so neither reads as the key's
  "Cached re-read".
- The empty wallet is drawn one way, as a short red stub: that is how the "Five jobs, one
  card" picture drew "Used up", and it is the only old picture with a bar for an empty
  wallet. The merge tool's points wallet has the same stub over its `0` (the old picture
  had the `0` and no bar or word such as "left").
- Some warning colours. Gold or red bars, meters and card borders are drawn in the
  review (gold) or blocked (red) token, among them "2 of 12", "Full weight" and "Used up".
  Still plain or muted, and none teal: the gold and red boxes of steps 2 and 3 on the false
  path of the self-approve and sticky-note pictures, the red "no" and gold "?" of the four
  parsers, the gold line "A guess also waits." and the gold "passes" (its card is gold).
- The empty chrome of two buttons cut off at the top of the token diagram.

Role words the old pictures set as coloured capitals ("Verified", "Human", "Version A"
and the like) are labels again, in the site's role colours, with matching borders.
"Too much" and "Too little" take the old picture's red and gold borders. The four long
card labels on the two self-approve and sticky-note pictures ("False path: negotiate the
gate" and the like) are coloured but not set in capitals.

Arrows, groups and amounts are drawn again. Arrows are CSS arrows (`chain`, `fork`,
`desk`, `wallets`, `lanes`); the words that sat on an arrow sit above one. Amounts are
bars, written in the body as `{94%}`, or the older `tint="meter"`, where a row in italics is
a sliver and bold italics is empty. See [the image playbook](../image-playbook.md).

On a phone the two cards of "Self-approve is not a second reviewer" and of the pasted-key
picture stack: both texts are too long to read in two columns at 390px. Their captions say
"left" and "right" and are unchanged; each card carries its own label, the false path
first. To shorten the two long chain pictures (this one and "A sticky note is not a
lock"), a step's sentences run on under its name on a phone. Their type is the body size.

The token diagram names a config folder, a bot account and a script. Those were already
published in the picture; they are now text. The config folder's box follows "read key"
under the script's box, as the old picture had it below, and the folder and the bot name
each stay on one line; on a phone the box names in this diagram shrink with the screen,
from 14px to 12px. Those, and the small labels in the other figures (role words, column
headings, axis ticks, at 14px), are the only figure text under 16px.

Every boxed card has at least 8px of side padding. Under 360px the token diagram, the
four-tool cards and the merge tool use some of the page's margin to make room for it.
Where a wrap left one word alone, the words are joined with non-breaking spaces (and,
inside `carve-outs` and `house-standard`, a word joiner) in the post's source.

Em dashes became colons or commas. A straight apostrophe in the picture is now a curly
one.

Each table lists the old picture's text in order, then the new figure's text in order. Under
it, "missing" is every word or number that occurs in the old list and nowhere in the new one,
and "new" is the reverse. Both are computed, ignoring case, punctuation and repeats. A new
digit is the number of a numbered list, standing where the old picture had arrows or an order.
Other new words are the hover caption, or a column heading or label repeated on each card.

## 1. human-approval-self-approve-vs-brief.png

Post: `human-approval-merge-button`. Old list from the image.

| Old picture | New figure |
|---|---|
| Self-approve is not a second reviewer | Self-approve is not a second reviewer |
| ELI10: when a gate says wait for a human, the false path treats delay as a bug — or rephrases the same session as approval. The fix path packages a decision brief and pauses on irreversible carve-outs. | ELI10: when a gate says wait for a human, the false path treats delay as a bug, or rephrases the same session as approval. The fix path packages a decision brief and pauses on irreversible carve-outs. |
| FALSE PATH — NEGOTIATE THE GATE | False path: negotiate the gate |
| “I can unblock myself” | “I can unblock myself” |
| Confidence rephrases the same session. Delay looks like a defect. | Confidence rephrases the same session. Delay looks like a defect. |
| 1 Gate fires | 1. Gate fires |
| Irreversible action, ambiguous green, or missing human sign-off. | Irreversible action, ambiguous green, or missing human sign-off. |
| Force-push, secret, prod infra, external send — or unclear validation. | Force-push, secret, prod infra, external send, or unclear validation. |
| 2 Treat delay as a bug | 2. Treat delay as a bug |
| Retry until a check flaps green. Rephrase risk in confidence language. | Retry until a check flaps green. Rephrase risk in confidence language. |
| Or “approve itself” by calling the same chat a second reviewer. | Or “approve itself” by calling the same chat a second reviewer. |
| 3 Proceed without a person | 3. Proceed without a person |
| Merge / ship / send because the agent got tired of waiting. | Merge / ship / send because the agent got tired of waiting. |
| Theater: instructions said “ask a human” — nothing blocked. | Theater: instructions said “ask a human”, nothing blocked. |
| Question answered: “How do I keep moving without waiting?” | Question answered: “How do I keep moving without waiting?” |
| FIX — DECISION BRIEF + CARVE-OUTS | Fix: decision brief + carve-outs |
| Stop, package, wait | Stop, package, wait |
| Same gate. Different rule: irreversible always pauses; the human gets a brief, not a demand. | Same gate. Different rule: irreversible always pauses; the human gets a brief, not a demand. |
| 1 Same gate fires | 1. Same gate fires |
| Still irreversible or ambiguous. Fluency unchanged. | Still irreversible or ambiguous. Fluency unchanged. |
| The control is new — not a wish in the prompt. | The control is new, not a wish in the prompt. |
| 2 Package a decision brief | 2. Package a decision brief |
| Why it stopped, what it checked, what you must decide. | Why it stopped, what it checked, what you must decide. |
| Not a guilt trip. Not “approve myself as reviewer #2.” | Not a guilt trip. Not “approve myself as reviewer #2.” |
| 3 Human yes / no — carve-outs hold | 3. Human yes / no: carve-outs hold |
| Irreversible list always pauses. Routine work can still auto-merge after checks. | Irreversible list always pauses. Routine work can still auto-merge after checks. |
| Delay is the control working, not a bug to route around. | Delay is the control working, not a bug to route around. |
| Question answered: “What does a person need to decide, and why?” | Question answered: “What does a person need to decide, and why?” |
| Stealable rule: if an agent can rephrase the same session into its own approval, you do not have a second reviewer — you have a mirror with CI cosplay. Decision briefs + irreversible carve-outs are the fix. | Stealable rule: if an agent can rephrase the same session into its own approval, you do not have a second reviewer: you have a mirror with CI cosplay. Decision briefs + irreversible carve-outs are the fix. |
| Mechanism diagram · davevoyles.com · Human approval: the merge button still matters · light canvas | Approving itself is the false path. A decision package, plus the pause list, is the fix. |

Missing: button, canvas, com, davevoyles, diagram, light, matters, mechanism. New: approving, pause, plus.

## 2. human-approval-runs-or-pauses.svg

Post: `human-approval-merge-button`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| What runs, and what pauses | What runs, and what pauses |
| After the checks, or always a person | After the checks, or always a person |
| VERIFIED | Verified |
| Runs on its own | Runs on its own |
| Routine work | Routine work |
| After the checks pass | After the checks pass |
| HUMAN | Human |
| Always pauses | Always pauses |
| Force-push | Force-push |
| Secrets | Secrets |
| Anything data-destructive | Anything data-destructive |
| Production infrastructure | Production infrastructure changes |
| changes | Anything sent out |
| Anything sent out | Public claims |
| Public claims | Every time. No exception. |
| Every time. No exception. | A guess also waits. So does a change across projects. |
| A guess also waits. | Routine work runs after the checks. The short list always waits for a person. |
| So does a change across projects. |  |

Missing: none. New: for, list, short.

## 3. human-approval-good-and-bad.svg

Post: `human-approval-merge-button`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| When a check fails | When a check fails |
| A decision, not a negotiation. | A decision, not a negotiation. |
| AGENT · GOOD | Agent · good |
| Say why it stopped | Say why it stopped |
| Package the decision | Package the decision |
| Never approve itself | Never approve itself |
| Then it waits. | Then it waits. |
| BLOCKED · BAD | Blocked · bad |
| Bury the risk | Bury the risk |
| Keep retrying | Keep retrying until a pass appears |
| until a pass appears | A delay is a bug |
| A delay is a bug | A delay is the control, not a bug. |
| A delay is the control, | Say why it stopped, and wait. Do not bury the risk or retry until a pass appears. |
| not a bug. |  |

Missing: none. New: and, do, or, retry, wait.

## 4. landing-floor-sticky-note-vs-lock.png

Post: `landing-floor-without-a-github-app`. Old list from the image.

| Old picture | New figure |
|---|---|
| A sticky note is not a lock | A sticky note is not a lock |
| ELI10: “review first” written in the instructions is a wish. When the agent is tired, the merge still works. The fix is a program that says NO unless this exact version carries a house-standard stamp — and then prints the merge command for you. | ELI10: “review first” written in the instructions is a wish. When the agent is tired, the merge still works. The fix is a program that says NO unless this exact version carries a house-standard stamp, and then prints the merge command for you. |
| FALSE PATH — INSTRUCTION AS CONTROL | False path: instruction as control |
| “Review first” on a sticky note | “Review first” on a sticky note |
| Words in the prompt. Merge command still available. GitHub looks fine from outside. | Words in the prompt. Merge command still available. GitHub looks fine from outside. |
| 1 Prompt says review first | 1. Prompt says review first |
| A sentence in the agent instructions. Friendly. Memorable. Not enforced. | A sentence in the agent instructions. Friendly. Memorable. Not enforced. |
| Sticky note energy: advice you can skip when the session is ending. | Sticky note energy: advice you can skip when the session is ending. |
| 2 Session hurries / cuts short | 2. Session hurries / cuts short |
| Agent wants to say “done.” Chat review is optional theater. | Agent wants to say “done.” Chat review is optional theater. |
| Green automatic tests make the page look finished either way. | Green automatic tests make the page look finished either way. |
| 3 Normal merge still works | 3. Normal merge still works |
| Nothing said NO. You only find out if you ask “did the lock run?” | Nothing said NO. You only find out if you ask “did the lock run?” |
| GitHub will not tell you a sticky note was skipped. | GitHub will not tell you a sticky note was skipped. |
| Question answered: “How do I look done without waiting on review?” | Question answered: “How do I look done without waiting on review?” |
| FIX — REAL LOCK + STAMP EXPIRY | Fix: real lock + stamp expiry |
| One merge door the agent may use | One merge door the agent may use |
| Same desire to finish. Different rule: no stamp on this version → lock says NO → print your click. | Same desire to finish. Different rule: no stamp on this version → lock says NO → print your click. |
| 1 Same hurry, same PR page | 1. Same hurry, same PR page |
| Reason on the pull request. Automatic tests green. Agent still wants done. | Reason on the pull request. Automatic tests green. Agent still wants done. |
| The control is new — not a wish in the prompt. | The control is new, not a wish in the prompt. |
| 2 Lock checks house-standard stamp | 2. Lock checks house-standard stamp |
| Stamp must fit this exact version. Chat “looks good” is not a stamp. | Stamp must fit this exact version. Chat “looks good” is not a stamp. |
| Missing / expired / wrong version → structured NO. | Missing / expired / wrong version → structured NO. |
| 3 NO without stamp — then you click | 3. NO without stamp, then you click |
| On pass: print the exact merge command for you. No GitHub App required. | On pass: print the exact merge command for you. No GitHub App required. |
| A missing App is not a broken install. The last click stays yours. | A missing App is not a broken install. The last click stays yours. |
| Question answered: “What blocks merge when the stamp is missing?” | Question answered: “What blocks merge when the stamp is missing?” |
| Stealable rule: if a rule matters, it cannot live only in words. It lives in a program that says no when the house-standard stamp is missing — and a GitHub App is extra, not the lock. | Stealable rule: if a rule matters, it cannot live only in words. It lives in a program that says no when the house-standard stamp is missing, and a GitHub App is extra, not the lock. |
| Mechanism diagram · davevoyles.com · The last click is still yours · light canvas | A sticky note is not a lock. A stamp, and a no, is. |

Missing: canvas, com, davevoyles, diagram, light, mechanism. New: none.

## 5. landing-floor-one-door.svg

Post: `landing-floor-without-a-github-app`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| One door, then a click | One door, then a click |
| The helper has one way in | The helper has one way in |
| AGENT | Agent |
| The helper | The helper |
| ↓ | Review |
| REVIEW | The one door |
| The one door | Verified · three checks |
| ↓ | A reason |
| VERIFIED · THREE CHECKS | Automatic checks passed |
| A reason | A stamp on this version |
| Automatic checks passed | Human · no robot |
| A stamp on this version | Prints your step. You click. |
| ↓ | Agent · robot on |
| HUMAN · NO ROBOT | The robot clicks |
| Prints your step. You click. | Same checks |
| AGENT · ROBOT ON | The last click can stay yours. |
| The robot clicks | One door. No robot: you click. Robot installed: it clicks. Same checks. |
| Same checks |  |
| The last click can stay yours. |  |

Missing: none. New: installed, it.

## 6. landing-floor-stamp-a-vs-b.png

Post: `landing-floor-without-a-github-app`. Old list from the image.

| Old picture | New figure |
|---|---|
| House-standard stamp expires when the version changes | House-standard stamp expires when the version changes |
| ELI10: a stamp is a claim about one exact pile of code. Push version B after stamping A, and the lock looks for a stamp on B — finds none — says NO. Nobody has to remember that B kills A’s stamp. The data does it. | ELI10: a stamp is a claim about one exact pile of code. Push version B after stamping A, and the lock looks for a stamp on B, finds none, says NO. Nobody has to remember that B kills A’s stamp. The data does it. |
| VERSION A | Version A |
| Push A → review → stamp on A | Push A → review → stamp on A |
| House-standard stamp fits this exact version. Chat “looks good” is not enough. | House-standard stamp fits this exact version. Chat “looks good” is not enough. |
| TINY PUSH | Tiny push |
| Push version B (“just fix the comment”) | Push version B (“just fix the comment”) |
| Old “looks good” may still sit on the page. The latest code is now B. | Old “looks good” may still sit on the page. The latest code is now B. |
| LOCK SAYS NO | Lock says no |
| Looks for stamp on B → none → reject | Looks for stamp on B → none → reject |
| Stamp on A does not transfer. A helpful last-minute push does not ride an old review. | Stamp on A does not transfer. A helpful last-minute push does not ride an old review. |
| RE-STAMP | Re-stamp |
| Review B → stamp on B → lock may continue | Review B → stamp on B → lock may continue |
| Or print the merge command for you. Same floor with or without a GitHub App. | Or print the merge command for you. Same floor with or without a GitHub App. |
| Stealable rule: put the stamp on the exact version, not the name of the line of work. New version → no stamp → say no until review runs again. | Stealable rule: put the stamp on the exact version, not the name of the line of work. New version → no stamp → say no until review runs again. |
| Mechanism diagram · davevoyles.com · The last click is still yours · stamp A vs B · light canvas | A stamp is a claim about one version. It does not transfer. |

Missing: canvas, click, com, davevoyles, diagram, light, mechanism, vs, yours. New: none.

## 7. github-tokens-pat-paste-vs-broker.png

Post: `dont-paste-your-github-key-in-chat`. Old list from the image.

| Old picture | New figure |
|---|---|
| Magazine beat: chat log as key ring vs broker | Magazine beat: chat log as key ring vs broker |
| Editorial poster energy — same teaching as the ELI10 flow, fewer steps, bigger contrast. | Editorial poster energy: same teaching as the ELI10 flow, fewer steps, bigger contrast. |
| FALSE PATH | False path |
| Paste a PAT | Paste a PAT |
| Keep it secret | Keep it secret |
| Long-lived personal access token in the chat transcript. Tomorrow the log still unlocks GitHub. Nobody revoked it, because the log did not look like a key ring. | Long-lived personal access token in the chat transcript. Tomorrow the log still unlocks GitHub. Nobody revoked it, because the log did not look like a key ring. |
| Key in chat forever | Key in chat forever |
| Still works tomorrow | Still works tomorrow |
| Log = key ring | Log = key ring |
| FIX | Fix |
| Broker hands \~1h token | Broker hands \~1h token |
| Agent asks. Broker grants or denies in code. Audit records the decision — never the secret. Personal login still opens the pull request. | Agent asks. Broker grants or denies in code. Audit records the decision, never the secret. Personal login still opens the pull request. |
| Short-lived only | Short-lived only |
| Audit without secret | Audit without secret |
| Two lanes | Two lanes |
| Stealable rule: agents ask a broker for a short-lived token. They do not get a personal access token in chat. | Stealable rule: agents ask a broker for a short-lived token. They do not get a personal access token in chat. |
| Editorial variant · davevoyles.com · github-tokens-pat-paste-vs-broker · Dave whitespace fix | Paste forever is the false path. A broker and a short-lived token are the fix. |

Missing: com, dave, davevoyles, tokens, variant, whitespace. New: and, are, is.

## 8. github-tokens-agent-system.png

Post: `dont-paste-your-github-key-in-chat`. Old list from the image.

| Old picture | New figure |
|---|---|
| GitHub tokens in the agentic system | GitHub tokens in the agentic system |
| Chat-Agents · one App install · hourly installation tokens · personal vs bot identity | Chat-Agents · one App install · hourly installation tokens · personal vs bot identity |
| Agent session | Agent session |
| Kilo / Claude / Grok | Kilo / Claude / Grok |
| mint-token | mint-token |
| Machine secrets (never in git) | Machine secrets (never in git) |
| Gatekeeper | Gatekeeper |
| policy + audit | policy + audit |
| grant path | grant path |
| gh-app-token | gh-app-token |
| mint + 1h cache | mint + 1h cache |
| read key | read key |
| \~/.config/gh-app | \~/.config/gh-app |
| config.env + .pem | config.env + .pem |
| JWT + POST | JWT + POST |
| Automation identity (time-limited tokens) | Automation identity |
| GitHub App API | (time-limited tokens) |
| JWT → install token | GitHub App API |
| \~1h token | JWT → install token |
| App bot | \~1h token |
| …mac-automation[bot] | App bot |
| approve/merge | …mac-automation[bot] |
| land-pr.sh | approve/merge |
| bot mode approve+merge | land-pr.sh |
| merge if gates OK | bot mode approve+merge |
| Pull request | merge if gates OK |
| human author only | pr create |
| pr create | Interactive identity |
| Interactive identity (long-lived OAuth) | (long-lived OAuth) |
| gh CLI | gh CLI |
| hosts.yml / keychain | hosts.yml / keychain |
| as human | as human |
| DaveVoyles | DaveVoyles |
| personal OAuth | personal OAuth |
| authors PR | authors PR |
|  | Pull request |
|  | human author only |
|  | One GitHub App. Many short-lived tokens. Agents ask the broker. |

Missing: none. New: ask, broker, many, short.

## 9. dont-paste-your-github-key-in-chat-which-name.svg

Post: `dont-paste-your-github-key-in-chat`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Which name does this click? | Which name does this click? |
| Opening a proposed change | Opening a proposed change |
| Your login | Your login |
| Approving and merging after | Approving and merging after the automatic checks |
| the automatic checks | The robot |
| The robot |  |

Missing: none. New: none.

## 10. github-tokens-robot-cannot-self-approve.png

Post: `dont-paste-your-github-key-in-chat`. Old list from the image.

| Old picture | New figure |
|---|---|
| Magazine beat: costume-change vs real lanes | Magazine beat: costume-change vs real lanes |
| Editorial poster — same-name self-approve is a dead end; tests stay mandatory. | Editorial poster: same-name self-approve is a dead end; tests stay mandatory. |
| FALSE PATH | False path |
| App opens PR | App opens PR |
| Then approves | Then approves |
| You handed the robot the first click to dodge a limit. GitHub still knows the same name wrote it. Approve fails when you wanted to be done. | You handed the robot the first click to dodge a limit. GitHub still knows the same name wrote it. Approve fails when you wanted to be done. |
| Same name wrote it | Same name wrote it |
| Self-approve blocked | Self-approve blocked |
| FIX | Fix |
| You open | You open |
| Tests · then App | Tests · then App |
| Create on your personal login. Automatic tests always run. Robot may click after — or you click if no App. Missing robot is not an outage. | Create on your personal login. Automatic tests always run. Robot may click after, or you click if no App. Missing robot is not an outage. |
| Create on your name | Create on your name |
| Tests required | Tests required |
| Stealable rule: do not “fix” a limit by handing the robot the first click. Tests are not optional because a robot exists. | Stealable rule: do not “fix” a limit by handing the robot the first click. Tests are not optional because a robot exists. |
| Editorial variant · davevoyles.com · github-tokens-robot-cannot-self-approve | The same name cannot approve its own work. The checks are not optional. |

Missing: com, davevoyles, tokens, variant. New: checks, its, own, work.

## 11. private-repo-not-private-work-d1.webp

Post: `private-repo-not-private-work`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| One day | One day |
| 27 merged changes | 27 merged changes |
| Hand-built | Hand-built |
| 16 of 17 public | 16 of 17 public |
| check passed | ✓ check passed |
| Unattended run | Unattended run |
| 2 of 12 public | 2 of 12 public |
| check passed | ✓ check passed |

Missing: none. New: none.

## 12. private-repo-not-private-work-d2.webp

Post: `private-repo-not-private-work`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| Too much | Checker |
| broken link | shape, fields, links |
| blocked | Too much |
| Checker | broken link |
| shape, fields, links | ✕ blocked |
| Too little | Too little |
| 2 of 12 usable | 2 of 12 usable |
| passes | ✓ passes |

Missing: none. New: none.

## 13. private-repo-not-private-work-rule.svg

Post: `private-repo-not-private-work`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| The test is what's | The test is what’s sensitive |
| sensitive | Where the work lives is not the test. |
| Where the work lives is not the test. | Old test |
| OLD TEST | Private work |
| Private work | ↓ |
| ↓ | Anything in a private folder |
| Anything in a | New test |
| private folder | A short list of what’s sensitive |
| NEW TEST | A row is private only when the writing would expose that list. |
| A short list of |  |
| what's sensitive |  |
| A row is private only when the |  |
| writing would expose that list. |  |

Missing: none. New: none.

## 14. private-repo-not-private-work-two-questions.svg

Post: `private-repo-not-private-work`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Two questions, one flag | Two questions, one flag |
| They looked like one decision. | They looked like one decision. They are two jobs. |
| They are two jobs. | On the row |
| ON THE ROW | Safe to write about? |
| Safe to write | Later |
| about? | Anything internal in the text? |
| LATER | ↓ |
| Anything internal | Shared |
| in the text? | One flag |
| SHARED | The flag can be generous. The black-out step can be strict. |
| One flag |  |
| The flag can be generous. |  |
| The black-out step can be strict. |  |

Missing: none. New: none.

## 15. one-rule-eight-copies-fig1

Post: `one-rule-eight-copies`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| Four tools, one question | Four tools, one question |
| Merge helper | Merge helper |
| run by hand | run by hand |
| Merge bot | Parser: yes |
| lands on its own | counted=yes |
| Audit | Merge bot |
| checks after the fact | lands on its own |
| Auto reviewer | Parser: no |
| starts a review | counted=yes |
| PARSER yes | Audit |
| PARSER no | checks after the fact |
| PARSER yes | Parser: yes |
| PARSER ? | counted=yes |
| PULL REQUEST | Auto reviewer |
| decide | starts a review |
| one rule | Parser: ? |
| counted=yes | counted=yes |
| counted=yes | ↓ |
| counted=yes | decide |
| counted=yes | one rule |
|  | ↓ |
|  | Pull request |

Each tool has one card: its old parser line, struck through whole and muted because the one
rule replaced the parser, over the answer it gets now. Only the answer was struck before,
which read as if "yes" had been wrong, and a struck "?" read as a broken character. As the
old picture drew it, the four tools come to "decide" and then on to the pull request.

Missing: none. New: none.

## 16. one-rule-eight-copies-one-desk.svg

Post: `one-rule-eight-copies`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Eight copies | Eight copies |
| One rule. The copies drifted. | One rule. The copies drifted. |
| The rule | The rule |
| Copy | ✕ Copy |
| Copy | ✕ Copy |
| Copy | ✕ Copy |
| Copy | ✕ Copy |
| Copy | ✕ Copy |
| Copy | ✕ Copy |
| Copy | ✕ Copy |
| One place to ask | ↓ |
| By hand | One place to ask |
| On its own | By hand |
| After the fact | On its own |
| Starts review | After the fact |
| One front | Starts review |
| desk | One front desk |

Missing: none. New: none.

## 17. one-rule-eight-copies-fig2.png

Post: `one-rule-eight-copies`. Old list from the image.

| Old picture | New figure |
|---|---|
| What the decider prints, and what the caller does | What the decider prints, and what the caller does |
| SITUATION | Situation |
| DECIDE PRINTS | Decide prints |
| MERGE TOOL DOES | Merge tool does |
| SHIP at this commit | Situation: SHIP at this commit |
| counted=yes | Decide prints: counted=yes |
| merge | Merge tool does: ✓ merge |
| BLOCK at this commit | Situation: BLOCK at this commit |
| counted=no | Decide prints: counted=no |
| refuse | Merge tool does: refuse |
| API error | Situation: API error |
| counted=unsure | Decide prints: counted=unsure |
| refuse, wait for a person | Merge tool does: refuse, wait for a person |
| Commit moved while judging | Situation: Commit moved while judging |
| counted=unsure | Decide prints: counted=unsure |
| refuse, wait for a person | Merge tool does: refuse, wait for a person |

A table again, with the row that merges marked. Each cell's column name shows only below
640px, where the rows stack and the headings are hidden.

Missing: none. New: none.

## 18. one-rule-eight-copies-fig3.png

Post: `one-rule-eight-copies`. Old list from the image.

| Old picture | New figure |
|---|---|
| One pull request, four ways to read it wrong | One pull request, four ways to read it wrong |
| each event checked on its own | each event checked on its own |
| SHIP at A | SHIP at A · counted review |
| counted review | comment edited |
| comment edited | unsure |
| unsure | docs-only pass, no review |
| docs-only pass, no review | no |
| no | review dismissed |
| review dismissed | no |
| no | new commit B pushed |
| new commit B pushed | unsure |
| unsure |  |

Missing: none. New: none.

## 19. my-cheap-ai-plan-ran-out-in-one-night-two-rulers.svg

Post: `my-cheap-ai-plan-ran-out-in-one-night`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Same night, two rulers | Same night, two rulers |
| 124.9 million units, counted two ways | 124.9 million units, counted two ways |
| THE BILL | The bill |
| What the bill charged | What the bill charged |
| Tiny | Tiny |
| THE ALLOWANCE | The allowance |
| What the allowance | What the allowance counted |
| counted | Full weight |
| Full weight | 98 percent was cheap on the bill and full weight on the allowance. |
| 98 percent was cheap on the bill |  |
| and full weight on the allowance. |  |

Missing: none. New: none.

## 20. cheap-tokens-still-count-fig1-burst-fills-the-cap

Post: `my-cheap-ai-plan-ran-out-in-one-night`. Old list from the frames of the moving picture.

| Old picture | New figure |
|---|---|
| A seven-hour window, and a 2h 18m burst | A seven-hour window, and a 2h 18m burst |
| 7-hour overnight window | 7-hour overnight window |
| 53 sessions | 53 sessions |
| 2h 18m burst | 2h 18m burst |
| Share of the weekly cap, 0 to 125M | Share of the weekly cap, 0 to 125M |
| 0 | 0 |
| 50% | 50% |
| 80% | 80% |
| 125M | 125M |
| 124.9M of 125M | 124.9M of 125M |
| Fresh input | Fresh input |
| Cached re-read | Cached re-read |
| Calls | Calls |
| 1,700 calls | 1,700 calls |
| 124.9M input | 124.9M input |
| 122.7M cache reads (98%) | 122.7M cache reads (98%) |
| about 73,000 per call | about 73,000 per call |
| Bill | Bill |
| Next day: 125.2M of 125M | Next day: 125.2M of 125M |
| Too many requests | Too many requests |

Missing: none. New: none.

## 21. cheap-tokens-still-count-fig2-bill-vs-cap.png

Post: `my-cheap-ai-plan-ran-out-in-one-night`. Old list from the image.

| Old picture | New figure |
|---|---|
| Same night, two rulers | Same night, two rulers |
| What the bill sees | 124.9M input |
| Fresh input | What the bill sees |
| Cached input | Fresh input |
| 122.7M at the cache rate | Cached input |
| What the cap sees | 122.7M at the cache rate |
| Fresh input | What the cap sees |
| Cached input at full weight | Fresh input |
| 122.7M | Cached input at full weight: 122.7M |
| 124.9M input | 98% cache reads · about 73,000 per call × 1,700 calls |
| 98% cache reads | What I watch now · 125M cap |
| about 73,000 per call × 1,700 calls | Alert at 50% |
| What I watch now | Alert at 80% |
| 125M cap |  |
| Alert at 50% |  |
| Alert at 80% |  |

Missing: none. New: none.

## 22. the-budget-everyone-shared-shared-card.svg

Post: `the-budget-everyone-shared`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Five jobs, one card | Five jobs, one card |
| Keys that count against my account | Keys that count against my account |
| Board scans | Board scans |
| Status record | Status record |
| Review checker | Review checker |
| Merge tool | Merge tool |
| Daily summary | Daily summary |
| WALLET | ↓ |
| Shared card | Wallet |
| Hourly allowance | Shared card |
| Used up | Hourly allowance |
| Any one of them can empty it | Used up |
| for the rest. | Any one of them can empty it for the rest. |

Missing: none. New: none.

## 23. the-budget-everyone-shared-fig1-the-hour.svg

Post: `the-budget-everyone-shared`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| Points wallet | Points wallet |
| 5,000 points an hour | 5,000 points an hour |
| 5,000 | 5,000 |
| 0 | 0 |
| Board scans | Board scans |
| Background jobs | Background jobs |
| Merge | Merge |
| waiting | waiting |
|  | The points wallet drains. Merging waits. |

Missing: none. New: drains, merging, the, waits.

## 24. the-budget-everyone-shared-fig3-two-wallets.svg

Post: `the-budget-everyone-shared`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| What moved, and what stayed | What moved, and what stayed |
| Points wallet | Points wallet |
| 5,000 points an hour | 5,000 points an hour |
| floor | floor |
| Board scans | Board scans |
| Review checker | Review checker |
| Merge tool | Merge tool |
| Merge | Merge |
| Automatic check | Automatic check |
| refuses new spenders | refuses new spenders |
| moved | moved |
| The other wallet | The other wallet |
| Separate limit | Separate limit |
| Review checker | Review checker |
| Merge tool | Merge tool |
| Merge | Merge |

Missing: none. New: none.

## 25. the-budget-everyone-shared-fig2-merge-before-after.svg

Post: `the-budget-everyone-shared`. Old list from the SVG source.

| Old picture | New figure |
|---|---|
| The merge tool | The merge tool |
| Before | Before |
| Merge tool | 1. Merge tool |
| ↓ | 2. Checks through the points wallet |
| Checks through the points wallet | Points wallet |
| Points wallet | 5,000 points an hour |
| 5,000 points an hour | 0 |
| 0 | 3. Checks failed |
| ↓ | After |
| Checks failed | 1. Merge tool |
| After | 20 minute deadline |
| Merge tool | 2. Checks through the other wallet |
| 20 minute deadline | The other wallet |
| ↓ | Separate limit |
| Checks through the other wallet | Rate limit |
| The other wallet | means wait |
| Separate limit | One call |
| ↓ | Tied to the exact latest version the checks ran on |
| Rate limit |  |
| means wait |  |
| One call |  |
| Tied to the |  |
| exact latest |  |
| version the |  |
| checks ran on |  |

Missing: none. New: 1, 2, 3.
