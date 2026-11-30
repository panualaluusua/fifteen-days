# Fifteen Days – rules for Claude Code

Forge app for Atlassian Codegeist 2026 (deadline 22 Dec 2026 22:00 Helsinki). A Rovo agent helps a pharma
quality team answer an FDA Form 483 or warning letter within 15 business days: it splits the findings,
finds the SOP version that was in force on the finding date, gathers evidence from Confluence and Jira,
drafts the response with citations, and creates Jira tasks for commitments after a person approves.

Background: `discovery/ideakortti-fda-483.md`. Architecture: `arkkitehtuuri/` (start from
`kuvat/atlassian-overview.svg` and `kuvat/data-model.svg`). Slice specs: `specs/`.

## Constitution (never break these)

1. **No invented evidence.** Every claim in a draft cites a source (page or issue URL plus version). If evidence
   is missing, the output says so as a gap. Never fill a gap with plausible text.
2. **User's permissions only.** Every Confluence and Jira call uses `api.asUser()`. Never `asApp()` for reading
   customer content. MCP calls follow the same rule.
3. **A person approves every write.** Nothing is written to Jira or Confluence until the user has approved it
   in the UI or in chat. Rovo actions that write use `actionVerb: CREATE`/`UPDATE` so Rovo asks for confirmation.
4. **No patient or personal health data.** Demo data is synthetic. Do not log page bodies; log ids, versions
   and decisions only.
5. **Audit trail.** Every draft, approval and created task is recorded in Forge Storage with who, when, and
   which source versions were used.
6. **Runs on Atlassian.** All code runs in Forge. No external servers, no external LLM APIs. Use Rovo for the
   agent; Forge LLM only if a slice spec says so.
7. **Rule pack is swappable.** FDA-specific things (response structure, 15 business days, finding types) live in
   `src/rulepacks/fda/`. Core code must not import FDA names directly.

## How we work

- **Spec-driven, thin vertical slices.** Each slice has `specs/NN-name/spec.md` (what and why, acceptance
  criteria, test cases), `plan.md` (how), `tasks.md` (checklist). Read all three before coding. Do not start
  a slice until the previous one demos end to end.
- **Tests first.** Write the slice's test cases as tests before the implementation. Pure logic (date rules,
  ranking, parsing) lives in plain TypeScript modules with no Forge imports, so it runs under `vitest`
  without a site.
- **Agent quality = evaluation set.** Prompt and action changes are checked against `evals/` before merging.
- **Keep scope.** If something is not in the current slice spec, write it to `specs/backlog.md`, do not build it.
- **Status of Preview features** (`rovo:mcp`, Teamwork Graph API) must be checked against developer.atlassian.com
  when a slice depends on them; record the date checked in the slice plan.

## Stack and commands

- Forge CLI, TypeScript, Node 22 runtime. UI: Custom UI (React) in `static/workbench/`.
- `forge lint` and `npx vitest run` before every deploy. `forge deploy -e development`, `forge tunnel` for debugging.
- Dev site: Panu's Atlassian developer site (Confluence + Jira). Never deploy to production environment
  before 18 Dec without asking.

## Language

Code, specs, UI text and commit messages in English. Panu writes in Finnish; answer him in Finnish.
