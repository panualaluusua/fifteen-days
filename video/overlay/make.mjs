// Renders overlay.html to strip-day1.png … strip-day3.png (transparent PNGs) for the Act 2 edit. Usage: node make.mjs
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const { serve, launch } = await import(pathToFileURL(path.resolve(here, "../lib.mjs")).href);
const srv = await serve(here, 8769);
const { browser, page } = await launch();
for (const day of [1, 2, 3]) {
  await page.goto(`http://127.0.0.1:8769/overlay.html?day=${day}`);
  await page.locator("body").screenshot({ path: path.join(here, `strip-day${day}.png`), omitBackground: true });
}
await browser.close(); srv.close();
console.log("wrote strip-day1..3.png");
