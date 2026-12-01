# Demo video script – Fifteen Days

Target: **4:30** (the rules say judges need not watch beyond 5:00). English. Public on YouTube. No third-party
music or trademarks without permission. Plan: on-screen captions, no voice-over (decided in discovery);
an English voice-over is an option if Panu wants it, using the caption text as the voice script.

## What the judges score, and where the video answers it

All five criteria are weighted equally (official rules, §6).

| Criterion | The rule's question (short) | Where the video answers it |
|---|---|---|
| Presentation | Problem, who, why; end to end; easy to follow | Scenes 1–2 (problem, who), one continuous case through scenes 3–8 |
| Potential impact | Credible, specific case for a real audience | Scene 1: real public FDA letter, real 15-day rule; scene 2: the team already lives in Confluence + Jira |
| Innovation | Novel, different from existing concepts | Scene 4: "which version was in force **then**", not today's page; scene 6: gaps instead of invented text |
| Technological implementation | Genuine, non-trivial, not one hardcoded path | Scenes 3–8: Rovo agent + 5 actions, Custom UI, KVS audit, Jira writes, `rovo:mcp` from an external client |
| Design | Complete, coherent product | Scenes 5–7: one Workbench flow from letter to Jira tasks, with approval gates |

## The story in one line

*An FDA warning letter gives a pharma quality team 15 business days. Fifteen Days spends them on the answer, not the
search: it finds the procedure that was in force on the inspection date, the records behind each finding, and drafts
a cited response a person approves.*

## Scenes

Times are cumulative. "Caption" is the on-screen text (keep each under ~12 words, 3–4 s per caption).

### 1. Hook (0:00–0:25)
- **Shot:** the public warning letter page in Confluence, slow scroll to "within fifteen (15) business days of
  receipt"; zoom on that sentence.
- **Captions:** "An FDA warning letter just arrived." · "You have 15 business days to answer." ·
  "With evidence. For every finding."
- **Note:** say on screen once that the letter is a public FDA document (US government work), all other data synthetic.

### 2. The problem and who has it (0:25–0:45)
- **Shot:** Confluence space with the SOP pages (page tree), then the Jira QE board with deviations/OOS/CAPA.
- **Captions:** "Pharma QA teams keep SOPs in Confluence and deviations, OOS and CAPA in Jira." ·
  "The hard part: which SOP version was in force on the inspection date?" · "Today: days of digging, and the risk of
  citing the wrong version."

### 3. Split the letter with Rovo (0:45–1:20)
- **Shot:** on the letter page, open Rovo, pick the **Fifteen Days** agent, type *"Split the warning letter on this
  page into observations. We received it today."*
- **Show:** 2 observations with 21 CFR 211.192 / 211.100(a), inspection 11–18 May 2026, due date counted from today.
- **Captions:** "A Rovo agent reads the letter, not a template." · "Observations, regulations, due date: from receipt."

### 4. The innovation: the version that applied *then* (1:20–2:00)
- **Shot:** ask *"Which version of SOP-042 was in force on 12 March 2026?"* → **3.0** (not today's 4.0), valid
  2026-02-01 → 2026-06-15. Click the link: Confluence opens **that page version** (page history shows v4 of the page).
- Then *"Was SOP-017 in force on 1 May 2026?"* → gap: retired 2026-04-01.
- **Captions:** "Not today's SOP. The one in force on the day." · "Linked to the exact page version." ·
  "When there is no answer, it says so. It never guesses."

### 5. Workbench: evidence map (2:00–2:40)
- **Shot:** Confluence > Apps > 483 Response Workbench. Countdown in the corner ("15 business days left").
  Received-on date already set. Click **Gather evidence** (records from Jira project QE).
- **Show:** observation 1 table: SOPs in force on 2026-05-11, records before the finding (QE-1 OOS, QE-4 invalidated
  OOS), corrections after (SOP-031 v2.0, CAPA-15), each with a link.
- **Captions:** "Every row is a link to the source." · "Before the inspection vs. what was fixed after: kept apart."

### 6. Draft with gaps, and the approval gate (2:40–3:30)
- **Shot:** **Build draft**. Scroll the FDA-structured sections: cited facts + `[GAP: root cause …]`.
- Click **Approve** on observation 1 → refused: "open gaps". Type a short root cause in the editor, approve again →
  approved, with who/when.
- **Captions:** "A draft in FDA's recommended structure." · "Root cause and risk are left to people." ·
  "Nothing is approved while a gap is open."

### 7. Commitments become Jira tasks (3:30–4:00)
- **Shot:** commitments table (due dates derived from the response date). Select two, **Approve**, then
  **Create Jira tasks** → confirm → keys appear (QE-15, QE-16). Open one in Jira.
- **Captions:** "Commitments become tracked work." · "Only after a person approves them."

### 8. Same tools, any agent: MCP (4:00–4:15)
- **Shot:** terminal with Claude Code connected to `https://mcp.atlassian.com/forge/<app id>`; ask the same SOP
  question; the `sop-version-at` tool returns 3.0 with the link.
- **Captions:** "The same tools, exposed through the Atlassian MCP server." · "Your permissions. Your data. On Atlassian."

### 9. Trust and close (4:15–4:30)
- **Shot:** Workbench audit trail (who/when/which source versions); then the title card.
- **Captions:** "No invented evidence. Your own permissions. A person approves every write. Full audit trail." ·
  "Runs on Atlassian. Rule packs for other regulators next." · Title: **Fifteen Days** – "Spend the fifteen days on
  the answer, not the search."

## How to film

- **Site:** the demo site `one-atlas-qtdv` (Rovo is available there). Light theme, browser zoom 125 %, window
  1920×1080, Confluence sidebar collapsed in Workbench scenes. Hide bookmarks bar and notifications.
- **Tool:** OBS (or Windows Snipping Tool video) per scene; edit in Clipchamp/DaVinci Resolve; captions as text
  overlays. Export 1080p.
- **Order:** film scenes in story order on one fresh case so the countdown, evidence and keys stay consistent.
- **Speed:** Rovo answers take 10–20 s; cut the waiting, keep the first and last frame of the answer.
- **Typing:** paste prompts instead of typing live; keep the prompts readable for 2 s before sending.

## Before filming (checklist)

- [ ] Fresh case: Workbench > Re-read letter (allowed only while no Jira tasks were created) or use a copy of the
      letter page. Set **Received on** to the filming day.
- [ ] Decide what to do about the "recorded after its effective date" note on every seeded SOP (backlog: seeded
      versions carry today's save time). Either fix it in the seed/demo data or keep it and say in a caption that
      it is a real audit check.
- [ ] Run the evaluation set (`evals/rovo-chat.md`) the same day; re-check prompt 8.
- [ ] Claude Code connected to the MCP server (`/mcp`, OAuth consent done) for scene 8.
- [ ] Jira QE board filtered to the demo records; no other projects visible.
- [ ] Nothing personal on screen (email in the avatar menu, other tabs, notifications).
