import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
import { items } from "../../src/content";

test("warm wellbeing opens its content and keeps reading status without losing a paused exercise", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.current = { id: "name", step: 1 };
  await page.addInitScript(s => {
    if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/");
  await page.getByRole("tab", { name: "Trivsel", exact: true }).click();
  await expect(page).toHaveURL(/wellbeing/);
  await expect(page.getByRole("tab", { name: "Trivsel", exact: true })).toHaveAttribute("aria-selected", "true");
  const food = page.getByRole("button", { name: items.food.title, exact: true });
  await expect(food).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: items.pause.title, exact: true })).toBeInViewport({ ratio: 1 });
  await food.click();
  await expect(page).toHaveURL(/content\/food.*design=warm/);
  await page.getByRole("button", { name: "Markér som læst", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Læst og gemt", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Tilbage", exact: true }).click();
  await expect(food).toContainText("Læst");
  await page.reload();
  await expect(food).toContainText("Læst");
  for (const id of ["pause", "routine", "settle"]) {
    await page.getByRole("button", { name: items[id].title, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`content/${id}.*design=warm`));
    await expect(page.getByRole("heading", { name: items[id].title, exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Tilbage", exact: true }).click();
  }
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(saved.progress.current).toEqual({ id: "name", step: 1 });
  expect(saved.progress.completed).toContain("food");
});
