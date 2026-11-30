# Slice 2 – plan
- `core/rulepack.ts` contract; `rulepacks/fda/index.ts` parser + classifier (21 CFR 211 section map, wording fallback),
  holidays, evidence profiles, response structure (FDA draft guidance 6 Mar 2026).
- `rulepacks/index.ts` registry is the only file naming FDA.
- Letter text comes from the page storage format via `core/text.ts` (`storageToText`).
- Deadline start: warning letter = letter date (proxy for receipt); Form 483 = last inspection day.
- Decision (Claude, 30 Nov): no LLM for splitting. FDA letters are numbered with citations; a parser is exact and
  testable. Rovo still explains the result in chat.
