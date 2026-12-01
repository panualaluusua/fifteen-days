# Where we are and what is next

Updated 1 Dec 2026. Read this first when you continue the project in a new session.

## State

- Slices 1–6 built, 119 unit tests green, deployed to the Forge `development` environment (app version 3.x after the
  scope change; both sites upgraded with `forge install --upgrade`).
- Installed on the demo site `one-atlas-qtdv.atlassian.net` (Rovo, expires 1 Mar 2027) and the old developer site
  `panu-codegeist.atlassian.net`. Demo data seeded on both (demo site: space key `PROJEKTINH`, Jira project `QE`,
  letter page 3538946).
- Rovo chat evaluation rows 1–8 pass on the demo site (`evals/rovo-chat.md`). Row 9 (second user) dropped: no second
  user available.
- External MCP tools enabled on the demo site; OAuth done 1 Dec. Claude Code as MCP client: `sop-version-at`
  (SOP-042, 2026-03-12) → 3.0 valid 2026-02-01..2026-06-15, page 3637256 v4 (before re-seed; now 3637303); `split-observations` (page 3538946) →
  2 observations, due 2026-12-22.
- Slice 6 "Set up sample data" tested live on the developer site (empty space `SAMPLE`, project `SQ`): 25 steps
  created, case opened with records from SQ, second run creates nothing. A transient Confluence 409 between page
  updates is now retried in the service.
- Decisions: no Marketplace listing; countdown uses a "received on" date; `app.rovo` metadata added.

## Next, in order

1. **Sample data on the demo site?** Do not load it into a second space on the demo site: SOP search is site-wide,
   so duplicates make every SOP ambiguous. For the video, film the button on a fresh site or show the review step only.
2. ~~MCP client test~~ and ~~sample data button~~ done 1 Dec 2026.
3. ~~Back-dating notes on seeded SOPs~~ decided and done 1 Dec 2026: demo pages declare their record date; demo site
   SOPs re-seeded (old pages in the Confluence trash). Only SOP-055 warns. Rovo chat eval re-run 1 Dec on 3.5.0:
   rows 1–8 pass; `recordedAtSource` now reaches the agent only together with a back-dating warning. The demo-site
   case draft was rebuilt by eval row 6 (new SOP page ids). Developer-site test data (SAMPLE, SQ) confirmed deleted.
4. ~~Real Jira write test (slice 5)~~ done 1 Dec 2026 on the demo site: commitments 1.1–1.4 approved in the Workbench,
   created as QE-15..QE-18 (Tehtävä, labels `commitment`, `fifteen-days`, due dates, link to the letter). Commitments
   2.1–2.4 are left PROPOSED on purpose, so the video can show approve + create live.
5. **Production deploy + sharing** (Panu's OK given 1 Dec): production 2.0.0 deployed 1 Dec. Repository public at
   github.com/panualaluusua/fifteen-days (commit emails rewritten to the GitHub noreply address before the first push).
   Sharing: "Sharing with anyone", support = GitHub issues, privacy policy = `docs/privacy-policy.md`, personal data
   declaration "No" (Panu's decision). **Still open:** test the installation link on a site without the app (later),
   and redeploy production after every change that should reach judges.
6. **Video** (`docs/demo-script.md`) and **Devpost submission** (`docs/submission-checklist.md`) by
   **22 Dec 22:00 Helsinki**. Choose one bonus: Best Agents or Best app with Atlassian MCP.

## Optional

- Delete duplicates QE-15..QE-21 on the old developer site (permanent; needs Panu's OK).
- Teamwork Graph bonus: not started, not planned.
