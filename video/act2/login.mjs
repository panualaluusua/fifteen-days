// One-time sign-in for the recording profile. A person signs in in the window that opens; the script waits until the
// letter page has loaded, then closes. Usage: node login.mjs
import { open, LETTER } from "./site.mjs";
const { ctx, page } = await open();
await page.goto(LETTER);
const until = Date.now() + 15 * 60_000;
while (Date.now() < until) {
  if (/\/wiki\/spaces\/PROJEKTINH/.test(page.url()) && (await page.getByText("WARNING LETTER").count().catch(() => 0)) > 0) break;
  await page.waitForTimeout(2000);
}
console.log("signed in:", /PROJEKTINH/.test(page.url()));
await page.waitForTimeout(3000);
await ctx.close();
