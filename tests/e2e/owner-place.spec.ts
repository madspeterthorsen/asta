import { test, expect } from "@playwright/test";
import { resolve, sep } from "node:path";
import { localDate } from "../../src/domain/rules";
// Can run against Expo or an offline Expo web export without a development server.
test.beforeEach(async ({ page }) => {
  const folder = process.env.ASTA_WEB_EXPORT;
  if (!folder) return;
  const root = resolve(folder);
  await page.route("http://localhost:8081/**", async (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    const target = resolve(root, "." + (path === "/" ? "/index.html" : path));
    if (!target.startsWith(root + sep)) return route.abort();
    await route.fulfill({ path: target }).catch(() => route.abort());
  });
});
test("Træning og genoptagelse virker uden valg af sted", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Kom i gang").click();
  await page.getByLabel("Hvalpens navn").fill("Luna");
  await button("Hun").click();
  await button("Vælg race eller blanding").click();
  await button("Puddelblanding").click();
  await button("Vælg alder").click();
  const dob = new Date();
  dob.setDate(dob.getDate() - 70);
  await button(localDate(dob)).click();
  await button("Vælg hjemkomst").click();
  await button(localDate(new Date())).click();
  await expect(button("Vælg fokus")).toHaveCount(0);
  await button("Gå til forsiden").click();
  await page
    .getByRole("button", { name: /^Gå pænt i snor, Start øvelse/ })
    .click();
  for (const name of ["Hjemme", "Have", "By", "På tur", "Flere steder"]) {
    await expect(button(name)).toHaveCount(0);
  }
  await expect(page.locator("video.movie")).toBeVisible();
  await button("Stop her").click();
  await button("Fortsæt senere").click();
  await expect(button("Fortsæt · Gå pænt i snor")).toBeVisible();
  await page.reload();
  await button("Fortsæt · Gå pænt i snor").click();
  await button("Fortsæt forsøget").click();
  await button("Stop her").click();
  await expect(button("Flere steder")).toHaveCount(0);
  await button("Gem som afbrudt forsøg").click();
  await expect(
    page.getByRole("button", { name: /Dagens plan, 0 af 2/ }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
