import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("selected course is visible when opening the journey", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "adult";
  await page.addInitScript(
    (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
    state,
  );
  await page.goto("/journey");
  const selected = page.getByRole("button", {
    name: "Hverdagen med en voksen hund",
    exact: true,
  });
  const picker = page.getByRole("button", { name: /^Skift forløb:/ });
  await expect(picker).toContainText("Hverdagen med en voksen hund");
  await expect(picker).toBeInViewport({ ratio: 1 });
  await picker.click();
  await expect(selected).toBeInViewport({ ratio: 0.99 });
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  const puppy = page.getByRole("button", {
    name: "Hvalpens hverdag",
    exact: true,
  });
  await puppy.click();
  await expect(picker).toHaveAttribute("aria-expanded", "false");
  await picker.click();
  await expect(selected).toHaveAttribute("aria-pressed", "false");
  await expect(puppy).toHaveAttribute("aria-pressed", "true");
  await expect(puppy).toBeInViewport({ ratio: 0.99 });
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("asta.local.v1")!).progress
          .selectedCourse,
    ),
  ).toBe("puppy");
});
