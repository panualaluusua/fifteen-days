// Scene 2.3 – Workbench: open the case, gather evidence, read observation 1's evidence.
import fs from "node:fs";
import { open, record, overlay, polish, clickL, marker, sidebarCollapsed, WORKBENCH, waitWb, wb, scrollTo, wheel, waitIdle, sleep, lib } from "./site.mjs";

const { browser, page } = await open();
await page.goto(WORKBENCH); await waitWb(page); await page.waitForTimeout(1500);
await sidebarCollapsed(page); await polish(page); await overlay(page);
let f = wb(page);
const m = marker();
await record(page, "2.3", async () => {
  m.mark("start"); await sleep(1500);
  await clickL(page, f.getByRole("button", { name: "320-27-18", exact: true }));
  await f.getByRole("button", { name: /Gather evidence/ }).waitFor({ timeout: 30000 });
  m.mark("case"); await sleep(1200);
  const clock = f.getByText("business days left");
  await lib.moveTo(page, await clock.boundingBox().then((b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })), 800);
  await sleep(2200);
  await clickL(page, f.getByRole("button", { name: /Gather evidence/ }));
  m.mark("gather"); await waitIdle(f); m.mark("gathered");
  await sleep(800);
  await scrollTo(page, f.getByRole("heading", { name: /^Observation 1/ }).first(), 70);
  m.mark("obs1"); await sleep(2500);
  await wheel(page, 520, { speed: 6, pause: 16 });
  m.mark("evidence"); await sleep(3000);
  await wheel(page, 260, { speed: 6, pause: 16 });
  await sleep(2500);
  m.mark("end");
});
fs.writeFileSync("2.3.marks.json", JSON.stringify(m.marks, null, 1));
await browser.close().catch(() => {});
