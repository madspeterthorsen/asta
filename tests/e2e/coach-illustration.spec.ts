import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("coach keeps compact search and results usable without the removed decorative dog", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const state = initialState();
  state.onboarding.completed = true;
  await page.addInitScript(
    (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
    state,
  );
  await page.goto("/coach");
  // Decorative dog animation was intentionally removed in the redesign.
  await expect(page.getByTestId("maltipoo-calm")).toHaveCount(0);
  const search = page.getByRole("textbox", {
    name: "Søg efter et emne",
    exact: true,
  });
  await expect(search).toBeInViewport({ ratio: 1 });
  await search.fill("madskålen");
  await expect(
    page.getByRole("button", { name: "Ro omkring madskålen", exact: true }),
  ).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: "test-results/coach-vector.png" });
});
