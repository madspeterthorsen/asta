import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
import { items } from "../../src/content";

test("warm library keeps search and topic through content navigation and reload", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.dog.estimatedMonths = 36;
  state.preferences.topics = ["Mad"];
  state.progress.current = { id: "name", step: 1 };
  await page.addInitScript(s => {
    if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/");
  await page.getByRole("button", { name: "Find hjælp om Mad", exact: true }).click();
  await expect(page).toHaveURL(/library.*topic=Mad/);
  await expect(page.getByRole("heading", { name: "Forløb", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: items.food.title, exact: true })).toBeInViewport();
  const search = page.getByRole("textbox", { name: "Søg i biblioteket", exact: true });
  await search.pressSequentially("første nat", { delay: 20 });
  await expect(search).toHaveValue("første nat");
  await expect(page.getByText(/Ingen resultater/)).toBeVisible();
  await page.getByRole("button", { name: "Vis alle emner", exact: true }).click();
  await expect(search).toHaveValue("første nat");
  await page.getByRole("button", { name: items.night.title, exact: true }).click();
  await expect(page).toHaveURL(/content\/night.*design=warm/);
  await page.getByRole("button", { name: "Tilbage", exact: true }).click();
  await expect(search).toHaveValue("første nat");
  await page.reload();
  await expect(search).toHaveValue("første nat");
  await page.getByRole("button", { name: "Ryd søgning", exact: true }).click();
  await expect(search).toHaveValue("");
  await expect(page.getByRole("heading", { name: "Forløb", exact: true })).toHaveCount(1);
  await expect(page.getByRole("button", { name: items.routine.title, exact: true })).toBeInViewport();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(saved.progress.current).toEqual({ id: "name", step: 1 });
});
