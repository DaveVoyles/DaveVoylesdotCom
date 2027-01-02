# Claim-safe facts (davevoyles.com)

**Single source of truth for public claims on this site.**  
Agents: if a number, title, or product authorship claim is not on this page (or explicitly approved by Dave in-session), **do not invent it**.

Canonical external evidence (when available on disk):

- `~/REPOS/resume-builder-Dave/docs/candidate-profile.md`
- `~/REPOS/resume-builder-Dave/docs/accuracy-and-claims.md` (or sibling paths Dave uses)

If those files and this page disagree, **stop and ask** — do not silently pick one.

---

## Identity

| Fact | Use this language |
|------|-------------------|
| Role | **Former** Senior Technical Program Manager at Xbox / Microsoft (past tense) |
| Former employer | **Former** Senior Software Engineer at Comcast (2013–2014) — Xbox 360 / Xbox One / SmartGlass; co-inventor on US20160234295A1 |
| Current role | Evangelist at Salesforce helping developers get the most out of AI tooling |
| Location | Philadelphia, PA · Remote-US |
| Positioning | Builder-first TPM; agent production systems with real controls, not demo-only chatbots |

Do **not** write “Senior TPM at Xbox” as a present-tense current employer claim.

---

## Allowed metrics (public)

Use only these (or softer paraphrases that do not inflate them):

| Metric | Canonical form | Context |
|--------|----------------|---------|
| Microsoft tenure | **10+** years | Xbox, CSE, DX/DPE, Reactor |
| Commerce / modernization | **~$50M** annual revenue | Xbox 360 commerce retirement, zero downtime framing |
| Publishing pipeline | **12h → 30m** | Xbox game package publish time. The thirty minutes was reached, not only a target (confirmed by the owner, Dave, 2026-12-25) |
| Homelab | **20+** Docker containers | Agent-operated host; hardened defaults |
| Skills library | more than **100** skills | Dave's skills library holds more than a hundred skills; 105 counted in the library on 2026-12-24 |

Do not invent new dollar amounts, headcount, latency, or “N agents in production” stats.

### Year of Agents 2026 pull (approved 2027-01-01)

Pulled 2027-01-01 via GitHub's REST API only; monthly REST search counts sum exactly to whole-year direct queries. Private repository names stay off public pages (use role descriptors only).

| Metric | Cleared value | Notes |
|---|---|---|
| PRs merged / created / issues closed (2026) | **8,211** merged · **8,803** created · **6,315** closed | Full-year REST queries |
| First half vs second half (2026) | **30** Jan–Jun · **8,181** Jul–Dec (**99.6%**) | Peak month: **November (1,997 merged, 2,078 created)**; December: **1,260 merged, 1,286 created** |
| Monthly merged PRs (2026) | Jan 1, Feb 1, Mar 2, Apr 0, May 22, Jun 4, Jul 1,286, Aug 1,671, Sep 372, Oct 1,595, Nov 1,997, Dec 1,260 | September dip is unexplained |
| Monthly created PRs (2026) | Jan 1, Feb 1, Mar 4, Apr 0, May 31, Jun 5, Jul 1,412, Aug 1,830, Sep 402, Oct 1,753, Nov 2,078, Dec 1,286 | Reconciles to 8,803 |
| Repo coverage | **56 of 126** owned repos (**7,965** merges) · top **15** hold **7,700** (**94%**) | |
| Top repo descriptors (merged PRs) | Agent chat system **2,170** · fleet repo **1,333** · skills library **1,011** · agent harness **820** · Docker on a Mac mini **614** · planning vault **193** (~2%; **8,018** elsewhere) | Most vault edits commit directly to `main` without a PR |
| Creation dates cleared | Vault July 9 · blog repo July 18 · fleet & shared config repos August 24 · skills library August 27 | Do not rank against unlisted repos |
| Merge speed (late-2026 samples) | Agent chat system **~9 min** (`n=233`) · fleet repo **~17 min** (`n=280`) · skills library **~43 min** (`n=292`) | Within 1 hr: **65–82% band** in each of the three repos (never split); within 1 day: **97–100% band** |
| Diff size (newest ~45–50 merged PRs/repo) | Share changing **500+ lines**: blog repo **46%**, fleet repo **38%**, agent chat system **29%**, skills library **16%** | Separate sample from merge speed |
| Authorship | **93%** (**7,670**) carry Dave's login (sessions run as him; never claim he wrote 93%); in a **572-PR** fleet + skills sample, three explicit bot logins authored **26%**, **11%**, **1%** (agent floor within that sample) | |
| Vault December cross-check | **18** merged PRs | Confirmed by both REST search and pulls endpoint |
| Macroscope contrast (external, Dec 30, 2026) | Median wait for first human approval rose **107%** to **~4.4 hours** | Overlapping but distinct clock from open-to-merged |

---

## Skills / tech — in vs out

**Lead with:** AI agents & orchestration, evals, human approval, MCP, multi-LLM routing.

**OK to claim familiarity / ops:** Azure, Docker, GitHub, agent-governed CI, WebGL / data viz (as Web support), Xbox platform experience (past).

**Do not list as confidence claims / logo soup:** Terraform, Kubernetes / K8s (even if a mock resume once showed them).

---

## Agent platforms — authorship

| Language | Allowed? |
|----------|----------|
| “Extended and operates OpenClaw / Hermes / firstmate” | Yes |
| “Integrated and operates …” | Yes |
| “I built / created / authored OpenClaw (or Hermes / firstmate)” | **No** |
| Invented fork names, user counts, or “my framework” for upstream tools | **No** |

---

## Public links

Public davevoyles.com posts must not link to private GitHub, especially
`DaveVoyles/Chat-Agents` blob, ADR or doc URLs. Use public site paths only
(`/posts/...`, `/about/?node=...`). Describe ADRs and repo files in prose.
Do not mention plan IDs that only exist in the private repo unless Dave
asks.

---

## About constellation node ids

Deep links: `/about/?node=<id>` and `/about/?cluster=<cluster>`.

| id | Label (approx) | cluster |
|----|----------------|---------|
| `orchestrator` | Orchestrator | agents |
| `planner` | Planner | agents |
| `coder` | Coder | agents |
| `search` | Search | agents |
| `router` | Router | agents |
| `skills` | Skills | agents |
| `eval` | Eval gates | agents |
| `mcp` | MCP | agents |
| `docker` | Docker host | production |
| `azure` | Azure / ADO | production |
| `dashboard` | Dashboards | production |
| `human` | Human approval | program |

Clusters: `agents` · `web` · `program` · `production`.  
Do not invent node ids; if the map needs a new node, update `content/about.md` constellation data and this table together.

---

## Topics vocabulary (posts)

Only these `topics` values (multi-ok):

1. `Gaming`
2. `Tech`
3. `AI and Agents`
4. `Public Speaking and Presentations`
5. `Career and Students`
6. `Journalism and Marketing and PR`

---

## Series schedule (Agent production system)

See [`docs/series/agent-production-system.md`](series/agent-production-system.md).  
Publish model: `draft = false` + future `date` + daily Hugo rebuild ([`docs/series/README.md`](series/README.md)).
