# Fifteen Days

A Forge app for Atlassian Codegeist 2026 (category: Apps for Specialized Industries; deadline 22 Dec 2026
22:00 Helsinki, Devpost).

When an FDA inspection ends in a **Form 483** or a **warning letter**, a pharmaceutical quality team has
**15 business days** to answer with evidence. Fifteen Days is a Rovo agent and a Confluence page that:

1. **split** the letter into numbered observations with their 21 CFR citations, finding types, requested actions
   and the response due date;
2. **find the SOP version that was in force** on the inspection date (not today's version) and the corrections
   made after it;
3. **gather evidence** from the team's own Confluence and Jira (deviations, OOS, CAPA, validation, training), each
   item with a link, and list what is missing as gaps;
4. **draft the response** in FDA's recommended structure, where every statement cites its source and text only a
   person can write (root cause, risk assessment, effectiveness check) is left as `[GAP: ...]`;
5. **create Jira tasks** for the commitments, only after a person has approved them.

Nothing is invented, everything runs with the user's own permissions, a person approves every write, and all code
runs on Atlassian (no external servers or LLM APIs). See the constitution in [`CLAUDE.md`](CLAUDE.md).

## Status (1 Dec 2026)

| Slice | What | State |
|---|---|---|
| 1 | `sop-version-at` action + `rovo:mcp` | built, deployed; Rovo chat eval passes; MCP tools tested from an external client |
| 2 | `split-observations` + eval set of 3 public FDA warning letters | built, eval green |
| 3 | `gather-evidence` (SOP versions, records, gaps) | built, verified on the live site |
| 4 | 483 Response Workbench (Custom UI, approvals, audit trail) | built, verified in Forge |
| 5 | `create-commitments` (Jira, after approval) | built, tested live on the demo site |
| 6 | "Set up sample data" for judges on an empty site | built, tested live |

Demo video: rough cut (4:21) built from `video/` (see `video/README.md`, script `docs/demo-script.md`).

119 unit tests pass. The app is deployed to the Forge `development` and `production` environments. Development is
installed on two sites:

| Site | Use |
|---|---|
| `one-atlas-qtdv.atlassian.net` | **Demo site** (Forge demo site with Rovo; expires 1 Mar 2027). Seeded: Jira project QE, Confluence space key `PROJEKTINH` (named "QMS - Quality Management System (demo)"). Rovo chat eval 1–8 pass. |
| `panu-codegeist.atlassian.net` | Original developer site, fully seeded, but **no Rovo agents** on its plan. Workbench works there. |

Privacy: [`docs/privacy-policy.md`](docs/privacy-policy.md). Support and questions: GitHub issues of this repository.

Open decisions and known issues: [`specs/backlog.md`](specs/backlog.md).

## Repository

| Path | What |
|---|---|
| [`app/`](app/) | The Forge app: manifest, Rovo agent prompt, actions, Workbench UI, tests. Runbook in [`app/README.md`](app/README.md). |
| [`specs/`](specs/) | One folder per slice (`spec.md`, `plan.md`, `tasks.md`) and the backlog |
| [`evals/`](evals/) | Evaluation sets: public FDA letters with expected splits, Rovo chat prompts |
| [`scripts/`](scripts/) | Seed scripts for the synthetic demo data (SOP pages, Jira records, the public letter) |
| [`arkkitehtuuri/`](arkkitehtuuri/) | Architecture diagrams (start with `kuvat/atlassian-overview.svg`) |
| [`discovery/`](discovery/) | Idea selection and the background card for this idea (Finnish) |
| [`docs/`](docs/) | Demo video script and the Codegeist submission checklist |
| [`skills/fifteen-days/`](skills/fifteen-days/SKILL.md) | Open-source skill for third-party agents that use the Fifteen Days MCP tools |
| [`CLAUDE.md`](CLAUDE.md), [`AGENTS.md`](AGENTS.md) | Rules for coding agents working in this repo |

## Quick start

```powershell
cp .env.example .env              # fill in FORGE_EMAIL and FORGE_API_TOKEN (Atlassian API token)
. .\load-env.ps1                   # loads .env into this PowerShell session
cd app; npm install; npm test      # unit tests
```

Deploy, install, seed and the end-to-end checks are in [`app/README.md`](app/README.md).

## Data

All quality records and SOPs are **synthetic**. The warning letters are public documents from fda.gov (US
government works). No patient or personal health data is used or logged.
