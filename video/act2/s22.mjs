// Scene 2.2 – the procedure version in force on a date, then a gap; open the cited page version.
import fs from "node:fs";
import { open, record, overlay, polish, clickL, marker, rovoClose, rovoPickAgent, rovoAsk, scrollPanel, sidebarCollapsed, LETTER, sleep, lib } from "./site.mjs";

const { browser, page } = await open();
await page.goto(LETTER); await page.waitForTimeout(5000);
await rovoClose(page); await sidebarCollapsed(page); await polish(page); await overlay(page);
await page.getByRole("button", { name: "Ask Rovo" }).click(); await sleep(2000);
await rovoPickAgent(page); await sleep(800);
const m = marker();
await record(page, "2.2", async () => {
  m.mark("start"); await sleep(1000);
  await rovoAsk(page, "Which version of SOP-042 was in force on 12 March 2026?", { onSent: () => m.mark("sent1") });
  m.mark("answer1"); await sleep(4500);
  const href = await page.locator('a[href*="pageVersion="]').last().getAttribute("href");
  await rovoAsk(page, "Was SOP-017 in force on 1 May 2026?", { onSent: () => m.mark("sent2") });
  m.mark("answer2"); await sleep(4500);
  await scrollPanel(page, -260, { step: 20, pause: 60 }); // back to the SOP-042 link
  await sleep(800);
  const link = page.locator(`a[href="${href}"]`).last();
  await lib.moveTo(page, await link.boundingBox().then((b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })), 700);
  await page.evaluate(() => { const c = document.getElementById("vx-cursor"); const r = document.createElement("div"); r.className = "vx-ripple";
    const t = c.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/); r.style.left = (+t[1] + 4) + "px"; r.style.top = (+t[2] + 2) + "px"; document.body.appendChild(r); });
  await sleep(400);
  m.mark("open-version");
  await page.goto(href.startsWith("http") ? href : "https://one-atlas-qtdv.atlassian.net" + href);
  await page.waitForTimeout(4500); await polish(page);
  m.mark("version-page"); await sleep(5000);
  m.mark("end");
});
fs.writeFileSync("2.2.marks.json", JSON.stringify(m.marks, null, 1));
await browser.close().catch(() => {});
