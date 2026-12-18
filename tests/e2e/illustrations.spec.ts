import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
test("brand and contextual illustration assets load in the main app", async ({
  page,
}) => {
  const s = initialState();
  s.dog.name = "Luna";
  s.onboarding.completed = true;
  s.membership = { kind: "development_demo" };
  s.progress.selectedCourse = "puppy";
  await page.addInitScript(
    (state) => localStorage.setItem("asta.local.v1", JSON.stringify(state)),
    s,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  const failures: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().includes("/assets/"))
      failures.push(r.url());
  });
  for (const route of ["/", "/content/name?design=warm"]) {
    await page.goto(route);
    await expect
      .poll(() =>
        page
          .locator("img")
          .evaluateAll(
            (images) =>
              images.length > 0 &&
              images.every(
                (i) =>
                  (i as HTMLImageElement).complete &&
                  (i as HTMLImageElement).naturalWidth > 0,
              ),
          ),
      )
      .toBe(true);
  }
  await page.goto("/content/name?design=warm");
  const dog = page.getByRole("img", { name: "En stående maltipoo retter opmærksomheden mod sin ejer.", exact: true });
  await dog.scrollIntoViewIfNeeded();
  await expect(dog).toBeVisible();
  await page.screenshot({ path: "test-results/illustration-name.png" });
  expect(failures).toEqual([]);
});
