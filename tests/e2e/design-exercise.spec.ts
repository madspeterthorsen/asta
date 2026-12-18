import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
import { items } from "../../src/content";

test("warm exercise keeps progress through pause, reload and completion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.dog.name = "Luna";
  state.dog.estimatedMonths = 4;
  state.progress.selectedCourse = "puppy";
  await page.addInitScript(s => {
    if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/");
  await page.getByRole("button", { name: "Åbn næste lektion", exact: true }).click();
  await expect(page).toHaveURL(/design=warm/);
  const start = page.getByRole("button", { name: "Start øvelsen", exact: true });
  await expect(start).toBeInViewport({ ratio: 1 });
  await expect(page.getByText(items.name.equipment, { exact: true })).toBeInViewport({ ratio: 1 });
  await start.click();
  await expect(page.getByText(items.name.steps[0], { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Næste trin", exact: true }).click();
  await expect(page.getByText(items.name.steps[1], { exact: true })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Pause og tilbage", exact: true }).click();
  await page.getByRole("button", { name: "Genoptag øvelsen", exact: true }).click();
  await page.reload();
  await expect(page.getByText(items.name.steps[1], { exact: true })).toBeVisible();
  for (let n = 1; n < items.name.steps.length - 1; n++) {
    const advance = page.getByRole("button", { name: "Næste trin", exact: true });
    await expect(advance).toBeInViewport({ ratio: 1 });
    await advance.click();
    await expect(page.getByText(items.name.steps[n + 1], { exact: true })).toBeVisible();
  }
  await page.getByRole("button", { name: "Afslut", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Godt klaret/ })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(saved.progress.completed).toContain("name");
  expect(saved.progress.current).toBeNull();
  await page.getByRole("radio", { name: "Svært", exact: true }).click();
  await expect(page.getByRole("radio", { name: "Svært", exact: true })).toBeChecked();
  await expect(page.getByRole("button", { name: "Næste lektion", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Tilbage til Hjem", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  const rated = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(rated.progress.ratings.name).toBe("Svært");
});
