import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("difficult exercise feedback is saved and articles do not ask for difficulty", async ({
  page,
}) => {
  const state = initialState();
  state.dog.name = "Luna";
  state.onboarding.completed = true;
  state.membership = { kind: "development_demo" };
  state.progress.selectedCourse = "puppy";
  state.progress.current = { id: "name", step: 3 };
  await page.addInitScript(
    (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
    state,
  );
  await page.goto("/content/name");
  await page.getByRole("button", { name: "Afslut", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: /Godt klaret/  }),
  ).toBeInViewport();
  const group = page.getByRole("radiogroup", {
    name: "Hvordan føltes øvelsen?",
  });
  const easy = group.getByRole("radio", { name: "Let", exact: true });
  await easy.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    group.getByRole("radio", { name: "Passende", exact: true }),
  ).toBeChecked();
  await page.keyboard.press("End");
  await expect(
    group.getByRole("radio", { name: "Svært", exact: true }),
  ).toBeFocused();
  await expect(group.getByRole("radio", { checked: true })).toHaveCount(1);
  await expect(page.getByText(/Tag en pause/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Næste lektion", exact: true }),
  ).toHaveCount(0);
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("asta.local.v1")!),
  );
  expect(saved.progress.ratings.name).toBe("Svært");
  expect(saved.progress.completed).toContain("name");
  await page
    .getByRole("button", { name: "Tilbage til Hjem", exact: true })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/content/food");
  await page
    .getByRole("button", { name: "Markér som læst", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Læst og gemt" }),
  ).toBeVisible();
  await expect(
    page.getByRole("radio", { name: "Svært", exact: true }),
  ).toHaveCount(0);
});
