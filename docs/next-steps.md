# Where we are and what is next

Updated 1 Dec 2026. Read this first when you continue the project in a new session.

## State

- Slices 1–5 built, 88 unit tests green, deployed to the Forge `development` environment.
- Installed on the demo site `one-atlas-qtdv.atlassian.net` (Rovo, expires 1 Mar 2027) and the old developer site
  `panu-codegeist.atlassian.net`. Demo data seeded on both (demo site: space key `PROJEKTINH`, Jira project `QE`,
  letter page 3538946).
- Rovo chat evaluation rows 1–8 pass on the demo site (`evals/rovo-chat.md`). Row 9 (second user) dropped: no second
  user available.
- External MCP tools enabled on the demo site (Connected apps > Fifteen Days > Tools). Server `fifteen-days` is in
  `.mcp.json`; OAuth not done yet.
- Decisions: no Marketplace listing; countdown uses a "received on" date; `app.rovo` metadata added.

## Next, in order

1. **MCP client test.** Panu runs `/mcp` in Claude Code, picks `fifteen-days`, approves OAuth for the demo site.
   Then call `sop-version-at` (SOP-042, 2026-03-12 → 3.0) and `split-observations` (page 3538946).
2. **Sample data for judges** (waiting for Panu's go): "Load sample data" in the Workbench, after confirmation,
   creates the demo SOPs, QE records and letter in a space/project the judge picks. Needs write scopes. See
   `docs/submission-checklist.md` → "Open risk".
3. **Seeded "recorded after effective date" notes:** every seeded SOP shows the back-dating warning. Decide before
   filming (`specs/backlog.md`).
4. **Real Jira write test (slice 5):** approve commitments in the Workbench on the demo site, create tasks, check QE.
5. **Production deploy + sharing** (Panu's OK required; target ~15 Dec): `npx forge deploy -e production`,
   Developer console > Distribution > Sharing, Confluence + Jira, test the installation link.
6. **Video** (`docs/demo-script.md`) and **Devpost submission** (`docs/submission-checklist.md`) by
   **22 Dec 22:00 Helsinki**. Choose one bonus: Best Agents or Best app with Atlassian MCP.

## Optional

- Delete duplicates QE-15..QE-21 on the old developer site (permanent; needs Panu's OK).
- Teamwork Graph bonus: not started, not planned.
