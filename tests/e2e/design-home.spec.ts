import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("home study preserves profile choices, paused progress and family dismissal", async ({ page }) => {
  const state = initialState();
  state.onboarding.completed = true;
  state.dog.name = "Luna";
  state.dog.estimatedMonths = 4;
  state.preferences.topics = ["Mad"];
  state.progress.selectedCourse = "puppy";
  state.progress.current = { id: "name", step: 1 };
  await page.addInitScript(s => {
    if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Genoptag øvelsen", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Se udvikling for Luna", exact: true }).click();
  await page.getByRole("button", { name: "Se fasen Unghund", exact: true }).click();
  await expect(page.getByText("Nysgerrighed, kontakt og plads til pauser.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Luk familiekort", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Luk familiekort", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Find hjælp om Mad", exact: true }).click();
  await expect(page).toHaveURL(/library.*topic=Mad/);
  await page.goto("/");
  await page.getByRole("button", { name: "Åbn forløbet Ny hvalp — fra ind ad døren", exact: true }).click();
  await expect(page).toHaveURL(/journey/);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(saved.progress.selectedCourse).toBe("arrival");
  expect(saved.progress.current).toEqual({ id: "name", step: 1 });
  expect(saved.dog.estimatedMonths).toBe(4);
  expect(saved.preferences.familyDismissed).toBe(true);
});

test("home opens help search and returns without losing the paused exercise", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.current = { id: "name", step: 1 };
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/");
  await page.getByRole("button", { name: "Søg efter hjælp", exact: true }).click();
  await expect(page).toHaveURL(/coach/);
  await page.getByRole("textbox", { name: "Søg efter et emne", exact: true }).fill("ro");
  await expect(page.getByText("Her søger du i Astas artikler og øvelser. Du skriver ikke med en træner eller en AI.", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Hjem", exact: true }).click();
  await expect(page.getByRole("button", { name: "Genoptag øvelsen", exact: true })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!).progress.current)).toEqual({ id: "name", step: 1 });
});
