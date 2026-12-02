// Scene 2.7 – "Set up sample data": choose a space and a project, review what would be created. Nothing is confirmed
// (the demo site already holds the sample set; a second copy would make SOP ids ambiguous).
import fs from "node:fs";
import { open, record, overlay, polish, clickL, marker, sidebarCollapsed, WORKBENCH, wb, scrollTo, wheel, waitIdle, sleep, lib } from "./site.mjs";
const { browser, page } = await open();
await page.goto(WORKBENCH); await page.waitForTimeout(7000);
await sidebarCollapsed(page); await polish(page); await overlay(page);
const f = wb(page);
const m = marker();
await record(page, "2.7", async () => {
  m.mark("start"); await sleep(1200);
  await clickL(page, f.getByRole("button", { name: "Set up sample data" })); await sleep(2500);
  const sels = f.locator("select");
  await clickL(page, sels.nth(0), 600); await sels.nth(0).selectOption("2392072"); await page.keyboard.press("Escape").catch(() => {}); await sleep(700);
  await clickL(page, sels.nth(1), 500); await sels.nth(1).selectOption("INV"); await page.keyboard.press("Escape").catch(() => {}); await sleep(700);
  await clickL(page, f.getByRole("button", { name: "Review" })); m.mark("review"); await waitIdle(f); await sleep(1500);
  await wheel(page, 700, { speed: 7, pause: 16 }); m.mark("list"); await sleep(1500);
  const confirm = f.getByRole("button", { name: /^(Create|Load|Confirm)/ }).first();
  if (await confirm.count()) { await scrollTo(page, confirm, 520); const b = await confirm.boundingBox(); await lib.moveTo(page, { x: b.x + b.width / 2, y: b.y + b.height / 2 }, 800); }
  m.mark("confirm-shown"); await sleep(3000); m.mark("end");
});
fs.writeFileSync("2.7.marks.json", JSON.stringify(m.marks, null, 1));
// leave the form without creating anything
const cancel = f.getByRole("button", { name: "Cancel" }); if (await cancel.count()) await cancel.first().click();
await browser.close().catch(() => {});
