// Lists visible buttons/inputs matching a regex (for writing scene scripts). Usage: node probe.mjs "regex" [url]
import { open } from "./site.mjs";
const { browser, page } = await open();
if (process.argv[3]) { await page.goto(process.argv[3]); await page.waitForTimeout(5000); }
const re = process.argv[2] || ".";
const items = await page.evaluate((re) => {
  const r = new RegExp(re, "i"), out = [];
  for (const el of document.querySelectorAll("button,a,input,textarea,[role=button],[contenteditable=true],[role=option],[role=menuitem]")) {
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
    const label = (el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.getAttribute("data-testid") || el.innerText || "").trim().slice(0, 70);
    if (r.test(label)) out.push(`${el.tagName} [${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}x${Math.round(b.height)}] tid=${el.getAttribute("data-testid") || ""} :: ${label.replace(/\s+/g, " ")}`);
  }
  return out;
}, re);
console.log(items.join("\n"));
await browser.close().catch(() => {});
