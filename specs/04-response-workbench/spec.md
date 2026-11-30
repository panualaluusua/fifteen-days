# Slice 4 – 483 Response Workbench

**Goal:** one page where the QA lead sees the countdown, the observations, the evidence and gaps, edits a draft
built in the FDA structure, and approves each part. Approval records who, when and the source versions.

## Acceptance criteria
- [x] Draft follows the rule-pack structure (cover, summary; per observation: investigation, root cause, risk,
      corrections, CAPA plan, effectiveness). Every stated fact cites a source; the rest is `[GAP: ...]`.
- [x] A part cannot be approved while `[GAP:` markers remain; editing withdraws approval.
- [x] Audit trail in the case (Forge Storage): case opened, evidence (ids@version#confluenceVersion), draft, edits,
      approvals with sources, commitments.
- [x] Custom UI (React) as `confluence:globalPage`; previewed locally with a mock bridge on live-captured data.
- [ ] Works on the dev site after registration.
