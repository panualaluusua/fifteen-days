# Slice 3 – gatherEvidence

**Goal:** for each observation, list the procedures in force on the inspection date (and later revisions), the
quality records before and after it, each with a link and version, and the evidence that is missing as gaps.

## Acceptance criteria
- [x] SOP versions dated with slice-1 logic at the finding date; revisions after the finding shown separately.
- [x] Jira records ranked by keyword/label relevance; timing before/after finding; open records flagged.
- [x] Required evidence per finding type (rule pack) reported as covered or gap. Retired/not-yet-effective SOPs are
      facts, not gaps; broken metadata and ambiguity are gaps.
- [x] All reads as the user (`api.asUser()`); live check against the dev site (`app/scripts/live-workflow.ts`).
- [ ] Rovo action `gather-evidence` answers on the dev site.
