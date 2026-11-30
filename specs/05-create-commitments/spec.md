# Slice 5 – createCommitments after approval

**Goal:** turn approved commitments into Jira tasks with due date, labels and a link to the letter, as the user.

## Acceptance criteria
- [x] Only commitments with status `approved` are written; proposed ones are reported as skipped.
- [x] Idempotent: each created key is saved immediately, a retry never duplicates.
- [x] Issue type found by untranslated name (site language independent).
- [x] Workbench asks for confirmation (project and count) before writing; Rovo action uses `actionVerb: CREATE`.
- [ ] Created on the dev site after registration.
