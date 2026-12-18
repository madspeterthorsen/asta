import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("journey opens the first unfinished lesson directly on a compact screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "puppy";
  state.progress.completed = ["name"];
  await page.addInitScript(
    (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
    state,
  );
  await page.goto("/journey");
  const next = page.getByRole("button", { name: /^Næste lektion:/ });
  await expect(next).toBeInViewport({ ratio: 1 });
  await next.click();
  await expect(page).toHaveURL(/content\/settle\?design=warm/);
  await expect(
    page.getByRole("button", { name: "Start øvelsen", exact: true }),
  ).toBeVisible();
});

test("a completed course has no unfinished-lesson shortcut", async ({
  page,
}) => {
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "adult";
  state.progress.completed = ["routine", "adult-mat", "alone"];
  await page.addInitScript(
    (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
    state,
  );
  await page.goto("/journey");
  await expect(page.getByText(/100% gennemført/)).toBeVisible();
  await expect(
    page.getByText(
      "Forløbet er gennemført. I kan genbesøge alle lektioner nedenfor.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Næste lektion:/ }),
  ).toHaveCount(0);
});
