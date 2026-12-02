// Runs one ad-hoc action in the recording browser, then lists matching controls. Usage: node step.mjs "<js body using page>" "regex"
import { open, sleep } from "./site.mjs";
const { browser, page } = await open();
const fn = new Function("page", "sleep", `return (async () => { ${process.argv[2]} })()`);
await fn(page, sleep);
await page.waitForTimeout(1500);
const items = await page.evaluate((re) => {
  const r = new RegExp(re, "i"), out = [];
  for (const el of document.querySelectorAll("button,a,input,textarea,[role=button],[contenteditable=true],[role=option],[role=menuitem],[role=textbox]")) {
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
    const label = (el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.getAttribute("data-testid") || el.innerText || "").trim().slice(0, 70);
    if (r.test(label + " " + (el.getAttribute("data-testid") || ""))) out.push(`${el.tagName} [${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}x${Math.round(b.height)}] tid=${el.getAttribute("data-testid") || ""} role=${el.getAttribute("role")||""} :: ${label.replace(/\s+/g, " ")}`);
  }
  return out;
}, process.argv[3] || ".");
console.log(items.join("\n"));
if (process.argv[4]) await page.screenshot({ path: process.argv[4] });
await browser.close().catch(() => {});
