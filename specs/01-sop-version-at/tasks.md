# Slice 1 – tasks

## Setup (Panu, ~1 h)
- [ ] Follow `setup-windows.md` (Devpost registration, dev site with Jira + Confluence, Rovo on, Node, Forge CLI, forge login)

## Build (Claude Code)
- [ ] `forge create` (TypeScript), add vitest — code + vitest done in `app/`; registration blocked: no Developer Space (Panu: `npx forge register` in app/)
- [x] Fixtures `test/fixtures/sop-*.json` from test-cases.md
- [x] Tests for cases 1–13, 15, 16 in `core/sopVersion.test.ts` (red)
- [x] `core/pageProperties.ts` + tests with a real storage-format sample
- [x] `core/sopVersion.ts` until tests are green
- [ ] Rovo agent + `sop-version-at` action reading fixtures; deploy, ask case 1 in Rovo Chat
- [x] `confluence/sopSource.ts` with asUser; swap fixtures for live reads (live data verified with `scripts/live-check.ts`, asUser pending deploy)
- [x] Script `scripts/seed-sops.ts` that creates the demo SOP pages and their versions on the dev site
- [x] `audit/log.ts`
- [ ] `rovo:mcp` module; admin enables external access; call from an MCP client
- [ ] Case 14 by hand with a second user without space access
- [ ] Teamwork Graph 2 h timebox (read page owner); write result in plan.md
- [ ] Fill spike notes in plan.md; record demo clip of cases 1, 4, 10

## Done when
All acceptance criteria in spec.md are checked.
