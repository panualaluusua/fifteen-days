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
- ~~Countdown for the demo~~ **Decided 1 Dec 2026:** "received on" date (FDA: 15 business days of receipt);
  Form 483 keeps the inspection-end rule.
- **Judges test on an empty site:** see `docs/submission-checklist.md` (sample data button recommended).
- ~~Rovo agents on the dev site~~ **Resolved 1 Dec 2026:** panu-codegeist has no Rovo agents on its plan, so the
  demo runs on a Forge demo site (`forge site provision`: one-atlas-qtdv, Rovo enterprise, expires 1 Mar 2027).
  Seeded (space key PROJEKTINH) and Rovo chat eval 1–8 passed on 1 Dec.
- **Teamwork Graph** (bonus): not started; see slice 1 plan for the timebox.
- ~~`app.rovo` metadata~~ added 1 Dec 2026.
- **Evidence precision:** observation 1 lists six SOPs (CAPA, process validation as well as OOS). Fine for a demo;
  later rank SOPs by keyword hits and show the top three.
- **Effectiveness checks / root cause** are always human gaps; a later version could read them from linked CAPA fields.

## Added 1 Dec 2026 (slice 6)
- **SOP search is site-wide.** Two copies of the sample set on one site make every SOP ambiguous (developer site now
  has QMS + SAMPLE). Option: limit SOP search to the letter's space or a configured QMS space.
- **Developer site test data:** space `SAMPLE` and project `SQ` on panu-codegeist were created to test slice 6.
  Delete only with Panu's OK (permanent).
- **Sample SOPs are recorded "now"**, so all show `EFFECTIVE_BEFORE_RECORDED` (same item as above; decide before filming).
