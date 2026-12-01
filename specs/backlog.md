# Slices and backlog

| # | Slice | Rovo / Forge pieces | Planned |
|---|---|---|---|
| 1 | sopVersionAt + rovo:mcp (spike) | rovo:agent, action, rovo:mcp, Confluence API | 1–3 Dec |
| 2 | splitObservations + evaluation set of public FDA warning letters | action, agent prompt | 4–6 Dec |
| 3 | gatherEvidence: SOPs, deviations, CAPAs, citations, gaps | action, Confluence + Jira API | 8–11 Dec |
| 4 | 483 Response Workbench (four parts per finding, approve) | Custom UI, Forge Storage | 11–14 Dec |
| 5 | createCommitments after approval | action (CREATE), Jira API | 15–16 Dec |
| 6 | Demo data, polish, video, submission | | 17–21 Dec |

Scope is locked on 7 Dec. Anything new goes below, not into a slice.

## Backlog (not now)
- Teamwork Graph connector (if spike says go)
- Marketplace listing (revisit Jan 2027; multi-product app can only be listed as paid)
- Other rule packs: Fimea, EU MDR, ISO 27001
- Seeded record times are real save times (30 Nov 2026), not the dates in test-cases.md, so on the live site
  every SOP version looks back-dated (`EFFECTIVE_BEFORE_RECORDED`) and case 7 cannot be shown live. Intended
  record date is in each version message ("recorded YYYY-MM-DD"). Decide in slice 1: read the record date
  from the version message for demo pages, or accept the warning on live data.

## Added 30 Nov 2026 (overnight build, Claude Code)
- **Duplicate seed records QE-15..QE-21** on the old developer site panu-codegeist (seed idempotency bug, fixed).
  The demo site has none. Delete only with Panu's OK (permanent delete).
- ~~Marketplace bonus vs. app compatibility~~ **Decided 1 Dec 2026 (Panu):** no Marketplace listing for the
  hackathon. Keep the app Confluence + Jira. Revisit listing (paid, or Confluence-only split) in January 2027 if needed.
- **Countdown for the demo:** the public letter is dated 2 Nov 2026, so on demo day it shows "late". Options: a
  "received on" date field in the Workbench, or demo with a synthetic Form 483 dated close to the recording.
- ~~Rovo agents on the dev site~~ **Resolved 1 Dec 2026:** panu-codegeist has no Rovo agents on its plan, so the
  demo runs on a Forge demo site (`forge site provision`: one-atlas-qtdv, Rovo enterprise, expires 1 Mar 2027).
  Open there: create the QMS space in the UI (API returns 403), seed SOPs + letter, run `evals/rovo-chat.md`.
- **Teamwork Graph** (bonus): not started; see slice 1 plan for the timebox.
- **`app.rovo` metadata** required for `rovo:mcp` apps from 5 Jan 2027; add before submission.
- **Evidence precision:** observation 1 lists six SOPs (CAPA, process validation as well as OOS). Fine for a demo;
  later rank SOPs by keyword hits and show the top three.
- **Effectiveness checks / root cause** are always human gaps; a later version could read them from linked CAPA fields.
