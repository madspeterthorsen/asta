import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
import { localDate } from "../../src/domain/rules";

test("difficult feedback offers revisiting without blocking the next lesson", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState(); state.onboarding.completed = true;
  state.progress.selectedCourse = "puppy"; state.progress.current = { id: "name", step: 3 };
  await page.addInitScript(s => { if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s)); }, state);
  await page.goto("/content/name");
  await page.getByRole("button", { name: "Afslut", exact: true }).click();
  await page.getByRole("radio", { name: "Svært", exact: true }).click();
  await page.getByRole("button", { name: "Tilbage til Hjem", exact: true }).click();
  const revisit = page.getByRole("button", { name: "Genbesøg øvelsen", exact: true });
  await expect(revisit).toBeInViewport({ ratio: 1 });
  await expect(page.getByText(/I vurderede øvelsen som svær/)).toBeVisible();
  await page.reload();
  await expect(revisit).toBeVisible();
  await revisit.click();
  await expect(page).toHaveURL(/content\/name/);
  await expect(page.getByRole("button", { name: "Gentag øvelsen", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Tilbage", exact: true }).click();
  await page.getByRole("button", { name: "Se næste lektion", exact: true }).click();
  await expect(page).toHaveURL(/content\/settle/);
  await page.getByRole("button", { name: "Start øvelsen", exact: true }).click();
  await page.getByRole("button", { name: "Pause og tilbage", exact: true }).click();
  await expect(page.getByRole("button", { name: "Genoptag øvelsen", exact: true })).toBeVisible();
  await expect(revisit).toHaveCount(0);
  await page.goto("/content/routine");
  await page.getByRole("button", { name: "Markér som læst", exact: true }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(saved.progress.latestFeedback.rating).toBe("Svært");
  expect(saved.progress.ratings.name).toBe("Svært");
  expect(saved.progress.current).toEqual({ id: "settle", step: 0 });
  await page.goto("/content/settle");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Næste trin", exact: true }).click();
  await page.getByRole("button", { name: "Afslut", exact: true }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!).progress.latestFeedback)).toBeNull();
});

for (const mode of ["old", "undated", "other-course"] as const) {
  test(`home does not redirect the main action for ${mode} feedback`, async ({ page }) => {
    const state = initialState(); state.onboarding.completed = true;
    state.progress.selectedCourse = mode === "other-course" ? "adult" : "puppy";
    state.progress.completed = ["name"]; state.progress.ratings.name = "Svært";
    if (mode !== "undated") state.progress.latestFeedback = {
      contentId: "name", rating: "Svært", localDate: mode === "old" ? "2020-01-01" : localDate(new Date()),
    };
    await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Åbn næste lektion", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Genbesøg øvelsen", exact: true })).toHaveCount(0);
  });
}
