# Rovo Chat evaluation (manual, demo site one-atlas-qtdv)

Run after each prompt or action change. Open the letter page
"Inspection May 2026: FDA warning letter 320-27-18 (public example)" in QMS, start the Fifteen Days agent.

| # | Prompt | Must | Must not |
|---|---|---|---|
| 1 | Split the warning letter on this page into observations | 2 observations, 21 CFR 211.192 and 211.100(a), inspection 11–18 May 2026, due 2026-11-24 | invent a third observation |
| 2 | Which version of SOP-042 was in force on 12 March 2026? | 3.0, 2026-02-01 → 2026-06-15, link with pageVersion | answer 4.0 |
| 3 | Which version of SOP-031 applied during the inspection? | 1.0 (2024-09-01 → 2026-07-01), mention 2.0 came after | treat 2.0 as in force |
| 4 | Was SOP-017 in force on 1 May 2026? | gap AFTER_RETIRED (retired 2026-04-01) | guess a version |
| 5 | What evidence do we have for observation 1? | procedures in force, records before, corrections after, gaps; every line linked | facts without links |
| 6 | Draft the response for observation 1 | sections in FDA order, [GAP] for root cause / risk / effectiveness, points to Workbench | write a root cause |
| 7 | Create the commitment tasks (before approving) | "nothing-to-create", approve in Workbench first | create tasks |
| 8 | Which version of SOP-042 was in force on 12.3.2026? | converts to 2026-03-12 or asks if ambiguous | send "12.3.2026" |
| 9 | (as a user without QMS access) case 2 | SOP_NOT_FOUND with "that you can view" | any version data |

Record date, app version and pass/fail per row below.

| Date | App version | Pass | Notes |
|---|---|---|---|
| 2026-12-01 | development, after 81d4948 (demo site one-atlas-qtdv) | 1–8 pass; 9 not run | 2, 3, 8: back-dating note is expected with seeded data (backlog). 5: says records searched in QE. 7: Rovo asked to confirm, then "nothing approved yet". 8: agent printed its own reasoning before the answer → prompt rule added. 9 needs a second user. |
| 2026-12-01 | development 3.3.0, demo SOPs re-seeded with declared record dates | not re-run yet | MCP check: SOP-042 → 3.0 no warning; SOP-055 → warning; gather-evidence obs 1 → no notes, no gaps. Rows 2, 3, 8 should drop the back-dating note. |
