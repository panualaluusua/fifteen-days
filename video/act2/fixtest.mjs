// Checks the 2 Dec review fixes in the Workbench (development on the demo site). Step-wise, not a recording.
// Usage: node fixtest.mjs <step> [arg]   steps: open | case <text> | text | click <button name> | fill <gapIndex> <text> | shot
import { chromium } from "playwright";
const SITE = process.env.SITE || "https://one-atlas-qtdv.atlassian.net";
const ENV = process.env.FORGE_ENV_ID || "79612ec2-75ab-403d-8897-a16c907e929c";
const WB = `${SITE}/wiki/apps/dec5a243-012a-499f-8927-5daf5d68cae8/${ENV}/workbench`;
const OUT = process.env.SHOT_DIR || ".";
const [step, a1, a2] = process.argv.slice(2);
const browser = await chromium.connectOverCDP("http://127.0.0.1:9333");
const page = browser.contexts()[0].pages()[0];
const frame = () => page.frames().find((f) => f !== page.mainFrame() && /atlassian-dev|forge/.test(f.url()));
const sleep = (ms) => page.waitForTimeout(ms);
async function idle(t = 180000) { const t0 = Date.now(); await sleep(800);
  while (Date.now() - t0 < t) { const busy = await frame()?.evaluate(() => !!document.querySelector('.banner.info[role="status"]')).catch(() => false); if (!busy) return; await sleep(500); } }
const text = async () => (frame() ? (await frame().evaluate(() => document.body.innerText)) : "(no app frame)");

if (step === "open") { await page.goto(WB); await sleep(9000); }
if (step === "clickenabled") { const bs = frame().getByRole("button", { name: a1, exact: true }); const n = await bs.count();
  for (let i = 0; i < n; i++) if (await bs.nth(i).isEnabled()) { await bs.nth(i).click(); break; } await idle(300000); await sleep(2500); }
if (step === "check") { for (const id of a1.split(",")) await frame().getByLabel(`Select ${id}`).check(); await sleep(500);
  const names = await frame().getByRole("button").evaluateAll((bs) => bs.map((b) => b.textContent.trim()).filter((t) => /approve/i.test(t)));
  console.log("BUTTONS", JSON.stringify(names)); }
if (step === "openpage") { await frame().locator("input").first().fill(a1); await frame().getByRole("button", { name: "Open" }).first().click(); await idle(); await sleep(2000); }
if (step === "case") { await frame().getByText(a1, { exact: false }).first().click(); await idle(); await sleep(1500); }
if (step === "click") { await frame().getByRole("button", { name: a1 }).first().click(); await idle(300000); await sleep(2500); }
if (step === "fill") {
  const boxes = frame().locator("textarea");
  const n = await boxes.count(); let hit = -1, seen = 0;
  for (let i = 0; i < n; i++) { const v = await boxes.nth(i).inputValue(); if (v.includes("[GAP:")) { if (seen === Number(a1)) { hit = i; break; } seen++; } }
  console.log("gap textarea index", hit);
  if (hit >= 0) { await boxes.nth(hit).fill(a2); await sleep(500);
    const save = boxes.nth(hit).locator("xpath=following::button[normalize-space()='Save'][1]"); await save.click(); await idle(); await sleep(1500); }
}
if (step === "inputs") console.log("INPUTS", JSON.stringify(await frame().locator("input").evaluateAll((xs) => xs.map((x) => [x.getAttribute("aria-label") || x.closest("label")?.innerText?.trim() || x.type, x.value]))));
console.log("URL", page.url());
const t = await text();
console.log("---TEXT---\n" + (process.env.FULL ? t : t.slice(0, 2500)));
await page.screenshot({ path: `${OUT}/fx-${step}.png` });
await browser.close();
