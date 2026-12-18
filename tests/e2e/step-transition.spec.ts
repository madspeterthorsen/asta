import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
import { items } from "../../src/content";

test("next exercise step is visible after advancing on a compact screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.membership = { kind: "development_demo" };
  state.progress.current = { id: "name", step: 0 };
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/content/name");
  const next = page.getByRole("button", { name: "Næste trin", exact: true });
  await expect(next).toBeInViewport({ ratio: 1 });
  const before = await next.boundingBox();
  await page.getByRole("button", { name: "Pause og tilbage", exact: true }).scrollIntoViewIfNeeded();
  await expect(next).toBeInViewport({ ratio: 1 });
  const after = await next.boundingBox();
  expect(Math.abs(before!.y - after!.y)).toBeLessThan(1);
  await next.click();
  await expect(page.getByText(items.name.steps[1], { exact: true })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Pause og tilbage", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(saved.progress.current).toEqual({ id: "name", step: 1 });
});
