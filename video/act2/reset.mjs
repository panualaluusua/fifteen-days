// Development only: resets the demo case (letter page 3538946) before re-takes of 2.3–2.5.
import { open, WORKBENCH, waitWb, wb, waitIdle, sleep } from "./site.mjs";
const { browser, page } = await open();
await page.goto(WORKBENCH); await waitWb(page); await page.waitForTimeout(1500);
let f = wb(page);
await f.locator("input").first().fill("3538946");
await f.getByRole("button", { name: "Open", exact: true }).click();
await f.getByRole("button", { name: /Gather evidence/ }).waitFor({ timeout: 30000 });
await f.locator("summary", { hasText: "Audit trail" }).click(); await sleep(600);
await f.getByRole("button", { name: "Reset this case (development only)" }).click();
await sleep(1500); await waitIdle(f); await sleep(1500);
const t = await f.evaluate(() => document.body.innerText);
console.log(t.match(/\d Evidence[^\n]*|\d Draft[^\n]*|\d Tasks[^\n]*/g));
await browser.close().catch(() => {});
