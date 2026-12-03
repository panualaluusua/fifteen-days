// Scene 2.5 – approve two commitments of observation 2, create Jira tasks, open one in Jira.
import fs from "node:fs";
import { open, record, overlay, polish, clickL, marker, sidebarCollapsed, WORKBENCH, waitWb, wb, scrollTo, waitIdle, sleep, lib } from "./site.mjs";

const { browser, page } = await open();
await page.goto(WORKBENCH); await waitWb(page); await page.waitForTimeout(1500);
await sidebarCollapsed(page); await polish(page); await overlay(page);
const f = wb(page);
await f.getByRole("button", { name: "320-27-18", exact: true }).click();
await f.getByRole("heading", { name: "Commitments" }).waitFor({ timeout: 30000 }); await sleep(1500);
const row = (id) => f.locator(`xpath=//tr[td[normalize-space()='${id}']]`);
const m = marker();
await record(page, "2.5", async () => {
  await scrollTo(page, f.getByRole("heading", { name: "Commitments" }), 60, { speed: 400, pause: 10 }); // jump, trimmed in edit
  m.mark("start"); await sleep(1500);
  await scrollTo(page, row("2.1"), 200); await sleep(800);
  m.mark("select");
  await clickL(page, row("2.1").locator("input[type=checkbox]"));
  await sleep(400);
  await clickL(page, row("2.2").locator("input[type=checkbox]"), 400);
  await sleep(700);
  await clickL(page, f.getByRole("button", { name: /Approve selected/ }));
  m.mark("approve"); await waitIdle(f); await sleep(1200);
  const create = f.getByRole("button", { name: /Create \d+ Jira task/ });
  await scrollTo(page, create, 420);
  await clickL(page, create); await sleep(1200);
  m.mark("confirm");
  await clickL(page, f.getByRole("button", { name: "Create tasks", exact: true }));
  m.mark("create"); await waitIdle(f); await sleep(800);
  await scrollTo(page, row("2.1"), 200); m.mark("keys"); await sleep(3000);
  const key = row("2.1").locator("a").filter({ hasText: /^QE-\d+$/ }).first();
  const href = await key.getAttribute("href");
  const kb = await key.boundingBox();
  await lib.moveTo(page, { x: kb.x + kb.width / 2, y: kb.y + kb.height / 2 }, 700);
  await page.evaluate(([x, y]) => { const r = document.createElement("div"); r.className = "vx-ripple"; r.style.left = x + "px"; r.style.top = y + "px"; document.body.appendChild(r); }, [kb.x + kb.width / 2, kb.y + kb.height / 2]);
  await sleep(400); m.mark("open-jira");
  await page.goto(href); await page.waitForTimeout(6000); await polish(page);
  m.mark("jira"); await sleep(6000);
  m.mark("end");
  fs.writeFileSync("2.5.key.txt", href);
});
fs.writeFileSync("2.5.marks.json", JSON.stringify(m.marks, null, 1));
await browser.close().catch(() => {});
