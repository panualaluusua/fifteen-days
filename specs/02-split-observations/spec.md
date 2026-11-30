# Slice 2 – splitObservations + evaluation set

**Goal:** turn a warning letter or Form 483 on a Confluence page into numbered observations with citations,
finding type, requested actions, inspection dates and the response due date. Deterministic rule-pack parser,
no LLM, so it cannot invent an observation.

## Acceptance criteria
- [x] Evaluation set of 3 public FDA drug CGMP warning letters (Nov 2026) in `evals/`; all fields match (`fda.test.ts`).
- [x] Form 483 "OBSERVATION n" format parsed (synthetic fixture); unclassifiable wording returns a warning.
- [x] Unknown input returns no observations and a warning, never invented ones.
- [x] Response due = 15 business days excluding the start day, weekends and US federal holidays (2025–2027).
- [x] FDA names only in `src/rulepacks/fda/`; core depends on `core/rulepack.ts` (constitution 7).
- [ ] Rovo action `split-observations` answers on the dev site (needs registered app).

## Out of scope
OCR of PDF letters (paste text into Confluence), other regulators.
