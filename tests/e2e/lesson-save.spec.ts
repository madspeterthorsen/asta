import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("failed step save keeps the current instruction and allows a retry", async ({ page }) => {
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.current = { id: "name", step: 0 };
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/content/name");
  await expect(page.getByText("Trin 1 af 4", { exact: true })).toBeVisible();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      Storage.prototype.setItem = original;
      throw new DOMException("Test storage full", "QuotaExceededError");
    };
  });
  const next = page.getByRole("button", { name: "Næste trin", exact: true });
  await next.click();
  await expect(page.getByText(/Ændringen blev ikke gemt/)).toBeVisible();
  await expect(page.getByText("Trin 1 af 4", { exact: true })).toBeVisible();
  await expect(next).toBeEnabled();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!).progress.current.step)).toBe(0);
  await next.click();
  await expect(page.getByText("Trin 2 af 4", { exact: true })).toBeVisible();
  await expect(page.getByText(/Ændringen blev ikke gemt/)).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!).progress.current.step)).toBe(1);
});

test("an unknown direct content link offers recovery to the library", async ({ page }) => {
  const state = initialState(); state.onboarding.completed = true;
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/content/does-not-exist");
  await expect(page.getByRole("heading", { name: "Indholdet findes ikke", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Åbn biblioteket", exact: true }).click();
  await expect(page).toHaveURL(/library/);
  await expect(page.getByRole("textbox", { name: "Søg i biblioteket", exact: true })).toBeVisible();
});
