import { test, expect } from "@playwright/test";

test("enabling motion does not hide content that is already on screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const content = page.getByTestId("page-content");
  await expect(content).toBeVisible();
  await content.evaluate(el => {
    const samples: number[] = [];
    (window as any).__opacitySamples = samples;
    const until = performance.now() + 1200;
    const sample = () => {
      samples.push(Number(getComputedStyle(el).opacity));
      if (performance.now() < until) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(1300);
  const samples: number[] = await page.evaluate(() => (window as any).__opacitySamples);
  expect(samples.length).toBeGreaterThan(10);
  expect(Math.min(...samples)).toBe(1);
  await expect(page.getByRole("button", { name: "Kom i gang", exact: true })).toBeVisible();
});
