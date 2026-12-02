// Sets the Atlassian account language (for filming in English; set back afterwards). Usage: node setlang.mjs "English (US)" out.png
import { open } from "./site.mjs";
const { browser, page } = await open();
await page.goto("https://id.atlassian.com/manage-profile/account-preferences");
await page.waitForTimeout(3000);
const box = page.locator("input[id*='language'], [id*='language'] input").first();
await box.click({ force: true });
await page.keyboard.type(process.argv[2], { delay: 40 });
await page.waitForTimeout(1200);
await page.keyboard.press("Enter");
await page.waitForTimeout(3500);
await page.screenshot({ path: process.argv[3] });
await browser.close().catch(() => {});
