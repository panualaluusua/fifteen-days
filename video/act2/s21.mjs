// Scene 2.1 – split the letter in Rovo. Output: act2/2.1.mp4 + 2.1.marks.json
import fs from "node:fs";
import { open, record, overlay, polish, clickL, marker, rovoClose, rovoPickAgent, rovoAsk, scrollPanel, sidebarCollapsed, LETTER, sleep } from "./site.mjs";

const { browser, page } = await open();
await page.goto(LETTER); await page.waitForTimeout(5000);
await rovoClose(page); await sidebarCollapsed(page); await polish(page); await overlay(page);
const m = marker();
await record(page, "2.1", async () => {
  m.mark("start"); await sleep(1500);
  await clickL(page, page.getByRole("button", { name: "Ask Rovo" }));
  await sleep(2200);
  await rovoPickAgent(page);
  m.mark("agent");
  await rovoAsk(page, "Split the warning letter on this page into observations. We received it today.", { onSent: () => m.mark("sent") });
  m.mark("answer");
  await sleep(1500);
  await scrollPanel(page, -2000, { step: 400, pause: 30 }); // to the top of the answer
  await sleep(1200);
  await scrollPanel(page, 700, { step: 25, pause: 70 });
  await sleep(2500);
  m.mark("end");
});
fs.writeFileSync("2.1.marks.json", JSON.stringify(m.marks, null, 1));
await browser.close().catch(() => {});
