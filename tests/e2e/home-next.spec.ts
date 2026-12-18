import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("home opens the next lesson and resumes the saved exercise step", async ({
  page,
}) => {
  const state = initialState();
  state.dog.name = "Luna";
  state.onboarding.completed = true;
  state.membership = { kind: "development_demo" };
  state.progress.selectedCourse = "puppy";
  await page.addInitScript(
    (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
    state,
  );
  await page.goto("/");
  const next = page.getByRole("button", {
    name: "Åbn næste lektion",
    exact: true,
  });
  await expect(next).toBeInViewport();
  await next.click();
  await expect(
    page.getByRole("button", { name: "Start øvelsen", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Start øvelsen", exact: true })
    .click();
  await page.getByRole("button", { name: "Næste trin", exact: true }).click();
  await page
    .getByRole("button", { name: "Pause og tilbage", exact: true })
    .click();
  const resume = page.getByRole("button", {
    name: "Genoptag øvelsen",
    exact: true,
  });
  await expect(resume).toBeInViewport();
  await resume.click();
  await expect(page.getByText(/^Trin 2 af 4$/)).toBeVisible();
});
