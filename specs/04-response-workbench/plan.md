# Slice 4 – plan
- `core/draft.ts` builds sections from evidence using section rules in the rule pack (`citeProceduresInForce`,
  `citeProcedureRevisions`, `evidenceTiming`, `humanInput`, `listCommitments`) so core stays regulator-neutral.
- `core/case.ts` holds state transitions and audit; resolver functions in `src/index.ts`.
- UI in `app/static/workbench` (Vite). `npm run preview:mock` serves it with `dev/mockBridge.ts` and
  `dev/case.json` (captured by `scripts/live-workflow.ts`, gitignored).
- Links open via `router.open` (sandboxed iframe).
