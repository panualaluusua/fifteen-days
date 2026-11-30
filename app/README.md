# Fifteen Days – Forge app

Rovo agent + 483 Response Workbench. See `../CLAUDE.md` for the rules and `../specs/` for slices.

## Layout
| Path | What |
|---|---|
| `src/core/` | Pure logic, no Forge imports (vitest): SOP version at date, page properties, rule-pack contract, evidence map, draft, case rules, text, business days |
| `src/rulepacks/fda/` | Everything FDA: parser, 21 CFR classification, holidays, evidence profiles, response structure |
| `src/confluence/`, `src/platform/` | asUser Confluence/Jira clients, KVS store |
| `src/service/` | Workflow (open, gather, draft, approve, create) with injected transports |
| `src/index.ts` | Rovo action handlers + Workbench resolver |
| `static/workbench/` | Custom UI (React + Vite) |
| `scripts/` | `live-check.ts` (slice 1 cases vs. dev site), `live-workflow.ts` (slices 2–4 vs. dev site) |

## Commands
```powershell
npm test                      # vitest (76 tests)
npx tsc --noEmit              # types
cd static/workbench; npm run build          # UI bundle -> build/
cd static/workbench; npm run preview:mock   # UI preview on http://localhost:5199 (needs dev/case.json from live-workflow)
npx tsx scripts/live-check.ts # slice-1 cases against the dev site (API token from ../.env)
npx tsx scripts/live-workflow.ts            # split + evidence + draft against the dev site (no writes)
```

## First deploy (once the app is registered)
```powershell
npx forge register            # in this folder; creates the Developer Space if needed (interactive, billing consent)
cd static/workbench; npm run build; cd ../..
npx forge lint
npx forge deploy -e development
npx forge install -e development --site panu-codegeist.atlassian.net --product confluence
npx forge install -e development --site panu-codegeist.atlassian.net --product jira   # optional product, same installation
```
Then: Confluence > Apps > 483 Response Workbench; Rovo Chat > Fifteen Days. External MCP: admin.atlassian.com >
Apps > Sites > site > Connected apps > Fifteen Days > enable tools; endpoint `https://mcp.atlassian.com/forge/<app uuid>`.
