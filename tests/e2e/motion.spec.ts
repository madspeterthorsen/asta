import { test, expect } from "@playwright/test";
for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`press feedback stays still with ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const button = page.getByRole("button", {
      name: "Kom i gang",
      exact: true,
    });
    await expect(button).toBeVisible();
    // Wait for entry choreography to settle before measuring press feedback.
    await expect
      .poll(async () => button.evaluate((el) => getComputedStyle(el).transform))
      .toMatch(/matrix\(1, 0, 0, 1, 0, 0\)|none/);
    const box = await button.boundingBox();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    expect(
      await button.evaluate((el) => getComputedStyle(el).transform),
    ).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    await expect.poll(async () =>
      Number(await button.evaluate((el) => getComputedStyle(el).opacity)),
    ).toBeLessThan(1);
    await page.screenshot({
      path: `test-results/welcome-${reducedMotion}.png`,
    });
    await page.mouse.up();
    await expect(
      page.getByRole("heading", { name: "Skal andre være med til at træne?" }),
    ).toBeVisible();
  });
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`maltipoo illustration stays still with ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const dog = page.getByRole("img", { name: "En maltipoo retter opmærksomheden mod sin ejer.", exact: true });
    await expect(dog).toBeVisible();
    await expect
      .poll(() =>
        dog
          .evaluate(
            (el) => {
              const image = el instanceof HTMLImageElement ? el : el.querySelector("img");
              return !!image && image.complete && image.naturalWidth > 0;
            },
          ),
      )
      .toBe(true);
    const still = /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/;
    // Decorative artwork stays still under either system preference.
    for (let i = 0; i < 5; i++) {
      await page.waitForTimeout(200);
      expect(
        await dog.evaluate((el) => getComputedStyle(el).transform),
      ).toMatch(still);
    }
  });
}
