// Screenshot of the recording browser (for checking state). Usage: node shot.mjs out.png [url]
import { open } from "./site.mjs";
const { browser, page } = await open();
if (process.argv[3]) { await page.goto(process.argv[3]); await page.waitForTimeout(4000); }
await page.screenshot({ path: process.argv[2] });
console.log(page.url().slice(0, 100));
await browser.close().catch(() => {});
