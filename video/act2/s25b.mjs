// Scene 2.5 tail – the created Jira task, without onboarding pop-ups.
import fs from "node:fs";
import { open, record, overlay, polish, marker, sleep, wheel } from "./site.mjs";
const href = fs.readFileSync("2.5.key.txt", "utf8").trim();
const { browser, page } = await open();
await page.goto(href); await page.waitForTimeout(7000);
for (const name of ["Done", "Dismiss Quickstart", "Dismiss", "Got it"]) {
  const b = page.getByRole("button", { name, exact: true }); if (await b.first().isVisible().catch(() => false)) { await b.first().click(); await sleep(800); }
}
await page.addStyleTag({ content: `[data-testid="notification-indicator-badge"],[data-testid*="badge"][data-testid*="notification"]{visibility:hidden!important}` });
const cs = page.getByRole("button", { name: "Collapse sidebar" }); if (await cs.isVisible().catch(() => false)) { await cs.click(); await sleep(800); }
const dq = page.getByRole("button", { name: /Dismiss Quickstart|Close Quickstart/ }); if (await dq.first().isVisible().catch(() => false)) { await dq.first().click(); await sleep(800); }
await page.reload(); await page.waitForTimeout(6000);
await polish(page); await overlay(page);
const m = marker();
await record(page, "2.5b", async () => { m.mark("start"); await sleep(3500); await wheel(page, 120, { x: 900, y: 450, speed: 5, pause: 18 }); await sleep(3500); m.mark("end"); });
await browser.close().catch(() => {});
