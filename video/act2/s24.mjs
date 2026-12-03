// Scene 2.4 – rebuild the draft, show [GAP]s, approval refused, Maya writes the gaps, approval recorded.
import fs from "node:fs";
import { open, record, overlay, polish, clickL, marker, sidebarCollapsed, WORKBENCH, waitWb, wb, scrollTo, wheel, waitIdle, sleep, lib } from "./site.mjs";

const GAPS = [
  ["State the root cause", "QC analysts invalidated OOS results without a documented lab root cause; SOP-031 v1.0 did not extend investigations to manufacturing."],
  ["Assess the impact", "Risk review of in-date lots linked to QE-1, QE-2 and QE-4 is under way; results and any market action decision by 2026-12-15."],
  ["Define how and when effectiveness", "Monthly review of all OOS investigations for 12 months: every invalidation must cite a documented lab root cause."],
];
const { browser, page } = await open();
await page.goto(WORKBENCH); await waitWb(page); await page.waitForTimeout(1500);
await sidebarCollapsed(page); await polish(page); await overlay(page);
let f = wb(page);
await f.getByRole("button", { name: "320-27-18", exact: true }).click();
await f.getByRole("button", { name: /Rebuild draft|Build draft/ }).waitFor({ timeout: 30000 }); await sleep(1500);
const obs1 = () => f.getByRole("heading", { name: /^Observation 1/ }).first();
const m = marker();
await record(page, "2.4", async () => {
  m.mark("start"); await sleep(1200);
  await clickL(page, f.getByRole("button", { name: /Rebuild draft|Build draft/ }));
  m.mark("build"); await waitIdle(f); m.mark("built"); await sleep(600);
  await scrollTo(page, obs1(), 70); await sleep(600);
  const draftHead = f.locator("xpath=//h3[normalize-space()='Draft' or normalize-space()='Draft ']").first();
  if (await draftHead.count()) await scrollTo(page, draftHead, 70);
  m.mark("draft"); await sleep(2500);
  // show the gaps
  const rc = f.locator("textarea").filter({ hasText: GAPS[0][0] }).first();
  await scrollTo(page, rc, 260); m.mark("gap"); await sleep(3000);
  // approval refused: scroll to Approve, hover it
  const approve = obs1().locator("xpath=following::button[normalize-space()='Approve'][1]");
  await scrollTo(page, approve, 520);
  const ab = await approve.boundingBox(); await lib.moveTo(page, { x: ab.x + ab.width / 2, y: ab.y + ab.height / 2 }, 700);
  m.mark("refused"); await sleep(3500);
  // Maya writes the three gaps
  for (const [i, [needle, text]] of GAPS.entries()) {
    const idx = await f.locator("textarea").evaluateAll((els, n) => els.findIndex((e) => e.value.includes(n)), needle);
    const ta = f.locator("textarea").nth(idx);
    await scrollTo(page, ta, 300);
    await clickL(page, ta, 600);
    await page.keyboard.press("Control+A");
    m.mark("type" + i);
    await page.keyboard.type(text, { delay: 16 });
    const save = ta.locator("xpath=following::button[normalize-space()='Save'][1]");
    await clickL(page, save, 500); await waitIdle(f); await sleep(700);
  }
  await scrollTo(page, approve, 520); await sleep(500);
  await clickL(page, approve); m.mark("approve"); await waitIdle(f); await sleep(700);
  const ok = obs1().locator("xpath=following::*[contains(normalize-space(),'Approved by')][1]");
  await scrollTo(page, ok, 480).catch(() => {});
  m.mark("approved"); await sleep(4000);
  m.mark("end");
});
fs.writeFileSync("2.4.marks.json", JSON.stringify(m.marks, null, 1));
await browser.close().catch(() => {});
