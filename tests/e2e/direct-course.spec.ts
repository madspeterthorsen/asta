import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
test("direct course link opens chapters without an unhandled back action", async ({
  page,
}) => {
  const state = initialState();
  state.onboarding.completed = true;
  state.membership = { kind: "development_demo" };
  await page.addInitScript(
    (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
    state,
  );
  const navigationErrors: string[] = [];
  page.on("console", (msg) => {
    if (/not handled by any navigator/i.test(msg.text()))
      navigationErrors.push(msg.text());
  });
  await page.goto("/course?id=adult");
  await page
    .getByRole("button", { name: "Gå til forløbet", exact: true })
    .click();
  await expect(page).toHaveURL(/journey/);
  await expect(
    page.getByRole("button", {
      name: "Skift forløb: Hverdagen med en voksen hund",
      exact: true,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("asta.local.v1")!).progress
          .selectedCourse,
    ),
  ).toBe("adult");
  expect(navigationErrors).toEqual([]);
});
