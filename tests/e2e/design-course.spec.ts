import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("warm course overview preserves progress and selects only the requested course", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "puppy";
  state.progress.completed = ["name"];
  state.progress.current = { id: "name", step: 1 };
  await page.addInitScript(s => {
    if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/journey");
  await page.getByRole("button", { name: "Om forløbet", exact: true }).click();
  await expect(page).toHaveURL(/course.*design=warm/);
  await expect(page.getByRole("heading", { name: "Hvalpens hverdag", exact: true })).toBeVisible();
  await expect(page.getByText("2 kapitler · 6 lektioner · 1 gennemført", { exact: true })).toBeVisible();
  const open = page.getByRole("button", { name: "Gå til forløbet", exact: true });
  await expect(open).toBeInViewport({ ratio: 1 });
  await open.click();
  await expect(page).toHaveURL(/journey/);
  await page.goto("/course?id=adult&design=warm");
  await open.click();
  await expect(page).toHaveURL(/journey/);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(saved.progress.selectedCourse).toBe("adult");
  expect(saved.progress.completed).toEqual(["name"]);
  expect(saved.progress.current).toEqual({ id: "name", step: 1 });
  await page.goto("/course?id=missing&design=warm");
  await expect(page.getByRole("heading", { name: "Forløbet findes ikke", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Tilbage til Min rejse", exact: true }).click();
  await expect(page).toHaveURL(/journey/);
});
