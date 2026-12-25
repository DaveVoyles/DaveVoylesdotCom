# Words removed by plan 0009

Words of Dave's that the plan removed because they were not true of what the page shows. Nothing was reworded. Kept here so they can be put back, or replaced, in one pass.

## Removed captions

Of the rows below, those removed with the drawn covers (card D11) each pointed at something in the old picture that the new drawing does not show.

| Post | Caption | Why |
|---|---|---|
| `content/posts/give-your-agent-a-map.md` | "One map, three layers. The sheet closest to the work is the one that counts." | The cover it described was replaced by the drawn folded map (card D22, approved by Dave). |
| `content/posts/we-re-back.md` | "Yes, this is a real 1993 movie. No, I'm not sorry." | The cover is now a welcome mat, not the movie poster. |
| `content/posts/help-that-nearly-spent-money.md` | "All it did was ask how the thing worked. The coins were a surprise." | The cover is now a coffee cup; there are no coins, and the post says no money was spent. |
| `content/posts/human-approval-merge-button.md` | "Awaiting human review: code review passed, security scan cleared, and the merge button is still a human decision." | It read out the old picture's review screen; the cover is now a push button. |
| `content/posts/merging-one-change-closed-the-next.md` | "In our run, the earlier change merged and its branch was removed, and then the waiting change closed. GitHub documents that this situation should be handled automatically, so this shows what we saw, not a general rule." | "This shows" pointed at the old time chart; the cover is now falling dominoes. |
| `content/posts/i-gave-my-agents-a-phone-system.md` | "The rebuild desk. Everything the bus needed from that machine fit in a set of notes and one careful afternoon." | The picture above it is a generated photo, and the caption presented it as the real desk (card D27). The second sentence can go back as prose. |

## Removed pictures

Taken out with its caption above (card D27). The file stays in `static/images/posts/`. The post line, as it was:

```markdown
![A desk at dusk: a compact server beside a monitor of code, an open notebook, and a mug of coffee, from the day the bus endpoint got rebuilt from notes](/images/posts/i-gave-my-agents-a-phone-system-rebuild.webp)
```

## Removed picture description

Card D31. This was never shown on the page: it was the alt text of the second picture inside an italic caption in `one-sleep-per-test`. The figure that replaced that picture carries the picture's own title, "Two runs, with and without the cleanup". Its two lanes stack on a phone, so the description would be false as a title.

| Post | Alt text | Why |
|---|---|---|
| `content/posts/one-sleep-per-test.md` | "Both lanes side by side" | Not words the picture carried, and the lanes are not side by side on a phone. |

Card D26, `content/posts/what-i-will-not-automate.md`. Five pictures were replaced by the two figures in the rebuilt guide, so their descriptions went with them. The four captions that showed under four of them are now lines inside the figure "Where the agent stops", with a full stop added. The files stay in `static/images/posts/`.

| Alt text | Caption |
|---|---|
| "Work path from start to finish. A person stands at the start and at the finish. Plans, code, and tests sit in the middle, where speed is fine." | none |
| "Agent drafting an accomplishment list on one side; two people reviewing a final performance narrative behind a relationship-and-fairness gate on the other" | "Agents draft; humans own the relationship and the fairness" |
| "Robot arm rewriting a project page from “we built this” to “we extend and operate,” blocked by a claim-invention gate tied to verified figures" | "Upstream authors keep credit. Operate and extend, don’t invent" |
| "Night field after a game, two adult silhouettes at the edge of the lights. Tools do not own this conversation." | "I will not automate a Thursday-night conversation after a loss" |
| "Two chairs across a closed folder; a third stool empty in the dark" | "A model cannot sit in that room" |

## Removed sentences

| Post | Sentence | Why |
|---|---|---|
| `content/posts/agent-production-system.md` | "Series prev/next at the bottom of each part is generated from front matter once siblings are live." | The series previous and next links were removed (card D9); each part now links to its stop on the Stories page. |
| `content/posts/agent-production-system.md` | "Parts ship on their scheduled `date` (auto-publish: `draft = false` + daily rebuild). Operator schedule (slugs + dates): [`docs/series/agent-production-system.md`](https://github.com/DaveVoyles/DaveVoylesdotCom/blob/main/docs/series/agent-production-system.md)." | Two internal notes under the series table, removed on Dave's word, 2026-12-25. |
| `content/posts/eval-gates-not-theater.md` | "This is **part 1** of the [Agent production system](/posts/agent-production-system/) series." | The opening sentence, removed on Dave's word, 2026-12-25. |
| `content/posts/human-approval-merge-button.md` | "This is **part 2** of the [Agent production system](/posts/agent-production-system/) series. Previous: [Eval gates are not optional theater](/posts/eval-gates-not-theater/)." | The series part and previous lines, removed on Dave's word, 2026-12-25. |
| `content/posts/where-my-agents-live.md` | "This is part 3 of the [series on how I run that system](/posts/agent-production-system/). The part before it is [why a person still has the last say](/posts/human-approval-merge-button/)." | The series part and previous lines, removed on Dave's word, 2026-12-25. |
| `content/posts/what-xbox-taught-me-about-ai-agents.md` | "This is part 4 of the [Agent production system](/posts/agent-production-system/) series. The previous part is [where the helpers live](/posts/where-my-agents-live/)." | The series part and previous lines, removed on Dave's word, 2026-12-25. |
| `content/posts/claim-safety-evidence-before-metrics.md` | "This is **part 5** of the [Agent production system](/posts/agent-production-system/) series. Previous: [From Xbox SLAs to agent fleets](/posts/what-xbox-taught-me-about-ai-agents/)." | The series part and previous lines, removed on Dave's word, 2026-12-25. |
| `content/posts/what-i-will-not-automate.md` | "This is **part 6** of the [Agent production system](/posts/agent-production-system/) series. Previous: [Claim safety](/posts/claim-safety-evidence-before-metrics/). Later: [GitHub tokens](/posts/dont-paste-your-github-key-in-chat/) and [the last click](/posts/landing-floor-without-a-github-app/)." | The whole series line, removed on Dave's word, 2026-12-25. |
| `content/posts/human-approval-merge-button.md` | "On the About page: [Human approval](/about/?node=human)." | The opening paragraph once its series sentences were gone, removed on Dave's word, 2026-12-25. |

## Changed link texts

On Dave's word, 2026-12-25, in `content/posts/what-i-will-not-automate.md`. The addresses did not change.

| Was | Now | Address |
|---|---|---|
| "part 2" | "human approval" | `/posts/human-approval-merge-button/` |
| "part 5" | "claim safety" | `/posts/claim-safety-evidence-before-metrics/` |

## Replaced when the map is switched on

Card D16. These stay in the file and show while `params.guideMap` is off. With it on, the words from the brief's approved table replace them. The page's body text is not shown then either; it stays in the file.

| Page | Words | Replaced by |
|---|---|---|
| `content/start-here.md`, title | "Start Here: a map of agents, in plain English" | "The Agent Field Guide" |
| `content/start-here.md`, description | "Every post on this site about AI agents, organised into one numbered map: where to start, what each neighbourhood covers, and what to read next. No programming background needed." | "A plain-English field guide in eight stops, from someone who works with agents every day." |
