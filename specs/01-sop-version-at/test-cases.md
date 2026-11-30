# Slice 1 – test cases and demo data

Synthetic data only. The same data is used for unit tests (as JSON fixtures) and is created on the dev site as
Confluence pages (see `tasks.md`).

## Demo SOPs

### SOP-042 Deviation handling (main demo)

| Confluence version | Saved (record time) | Version | Effective Date | Status | Note |
|---|---|---|---|---|---|
| 1 | 2025-03-10 | 1.0 | 2025-04-01 | Effective | first release |
| 2 | 2025-03-12 | 1.0 | 2025-04-01 | Effective | typo fix, same version |
| 3 | 2025-09-20 | 2.0 | 2025-10-01 | Effective | |
| 4 | 2026-01-28 | 3.0 | 2026-02-01 | Effective | |
| 5 | 2026-06-10 | 4.0 | 2026-06-15 | Effective | added 24 h escalation (the "fix" after the finding) |

### SOP-017 Line clearance (retired)

| Confluence version | Saved | Version | Effective Date | Status | Retired Date |
|---|---|---|---|---|---|
| 1 | 2024-05-02 | 1.0 | 2024-05-15 | Effective | |
| 2 | 2026-04-01 | 1.0 | 2024-05-15 | Retired | 2026-04-01 |

### SOP-055 Cleaning validation (back-dated)

| Confluence version | Saved | Version | Effective Date |
|---|---|---|---|
| 1 | 2025-11-20 | 1.0 | 2025-11-01 |

### SOP-060 Training matrix (broken metadata)

| Confluence version | Saved | Version | Effective Date |
|---|---|---|---|
| 1 | 2025-06-01 | 1.0 | *(empty)* |

### SOP-070 duplicated

Two different pages both have `SOP ID = SOP-070`.

## Cases

| # | sopId | date | Expected status | Expected version / reason | Why |
|---|---|---|---|---|---|
| 1 | SOP-042 | 2026-03-12 | found | 3.0, valid 2026-02-01 → 2026-06-15, Confluence v4 | main demo: finding date |
| 2 | SOP-042 | 2026-02-01 | found | 3.0 | start date is inclusive |
| 3 | SOP-042 | 2026-01-31 | found | 2.0 | day before |
| 4 | SOP-042 | 2026-06-15 | found | 4.0 | end date is exclusive |
| 5 | SOP-042 | 2025-04-02 | found | 1.0, Confluence v2 | typo fix wins over v1 |
| 6 | SOP-042 | 2025-03-31 | gap | BEFORE_FIRST_EFFECTIVE | before first release |
| 7 | SOP-042 | 2026-06-12 | found | 3.0 | v4.0 was already saved (10 Jun) but not yet effective: save date never decides validity |
| 8 | SOP-017 | 2025-01-10 | found | 1.0, validTo 2026-04-01 | retired SOP, date while valid |
| 9 | SOP-017 | 2026-05-01 | gap | AFTER_RETIRED | |
| 10 | SOP-055 | 2025-11-05 | found | 1.0 + warning EFFECTIVE_BEFORE_RECORDED | back-dated: effective before it was written; auditors ask about this |
| 11 | SOP-060 | 2025-07-01 | gap | MISSING_EFFECTIVE_DATE | metadata broken: show, don't guess |
| 12 | SOP-070 | 2026-01-01 | gap | AMBIGUOUS | two pages, same id |
| 13 | SOP-999 | 2026-01-01 | gap | SOP_NOT_FOUND | |
| 14 | SOP-042 | 2026-03-12, as user without page access | gap | NO_PERMISSION | asUser check (dev site only, not unit) |
| 15 | sop-042 / " SOP-042 " | 2026-03-12 | found | 3.0 | id is trimmed, case-insensitive |
| 16 | SOP-042 | "12.3.2026" / "March 12, 2026" | error | INVALID_DATE | only ISO YYYY-MM-DD accepted; agent converts |

Cases 1, 4 and 10 are the ones shown in the demo video: "the SOP was changed after the inspection, and the
answer still cites the version that was in force on the finding date."
