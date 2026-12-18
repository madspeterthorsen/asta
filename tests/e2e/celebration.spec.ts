import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`celebration stays still with ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    const state = initialState();
    state.onboarding.completed = true;
    state.progress.current = { id: "name", step: 3 };
    await page.addInitScript(
      (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
      state,
    );
    await page.goto("/content/name");
    await page.getByRole("button", { name: "Afslut", exact: true }).click();
    const heading = page.getByRole("heading", { name: /Godt klaret/ });
    await expect(heading).toBeVisible();
    await expect(page.getByTestId("maltipoo-celebration")).toHaveCount(0);
    const transforms = await heading.evaluate(async el => {
      const samples: string[] = [];
      for (let i = 0; i < 10; i++) {
        samples.push(getComputedStyle(el).transform);
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
      return samples;
    });
    expect(transforms.every(value => /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(value))).toBe(true);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
    expect(saved.progress.completed).toContain("name");
    expect(saved.progress.current).toBeNull();
    await page.screenshot({
      path: `test-results/celebration-${reducedMotion}.png`,
    });
  });
}
