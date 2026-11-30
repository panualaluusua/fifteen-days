# Slice 3 – plan
- `core/evidence.ts` (pure) builds the map; `service/caseService.ts` finds SOPs via CQL
  `type=page AND title ~ "SOP" AND (text ~ ...)` and records via JQL `text ~ ... OR labels in (...)`.
- Event date for records: "Event date: YYYY-MM-DD" in the description, else created date (Jira cannot back-date).
- Relevance: keyword hit or >= 3 shared terms; "strong" = keyword + wanted label (only strong open records become
  "close" commitments).
- Demo data: `scripts/seed-sops.ts` (SOP-031/045/050/022 added) and `scripts/seed-quality-records.ts` (QE records + letter page).
