import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
import { complete } from "../../src/domain/rules";

test.use({ timezoneId: "Europe/Copenhagen" });

test("an open journey refreshes at local midnight without changing saved progress", async ({ page }) => {
  const beforeMidnight = new Date("2026-09-16T21:59:50Z");
  await page.clock.install({ time: beforeMidnight });
  let state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "puppy";
  state = complete(state, "name", () => beforeMidnight);
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/journey");
  await expect(page.getByText("Dagens aktiviteter 1/3", { exact: true })).toBeVisible();
  const saved = await page.evaluate(() => localStorage.getItem("asta.local.v1"));
  await page.clock.fastForward(11_000);
  await expect(page.getByText("Dagens aktiviteter 0/3", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("asta.local.v1"))).toBe(saved);
});

test("same-day difficult feedback expires on an open home at local midnight", async ({ page }) => {
  const beforeMidnight = new Date("2026-09-16T21:59:50Z");
  await page.clock.install({ time: beforeMidnight });
  let state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "puppy";
  state = complete(state, "name", () => beforeMidnight);
  state.progress.ratings.name = "Svært";
  state.progress.latestFeedback = { contentId: "name", rating: "Svært", localDate: "2026-09-16" };
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Genbesøg øvelsen", exact: true })).toBeVisible();
  await page.clock.fastForward(11_000);
  await expect(page.getByRole("button", { name: "Genbesøg øvelsen", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Åbn næste lektion", exact: true })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!).progress.ratings.name)).toBe("Svært");
});
