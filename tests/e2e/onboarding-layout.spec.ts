import { test, expect } from "@playwright/test";
test("compact onboarding keeps action visible while long answers scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Kom i gang", exact: true }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Hvor gammel er din hund?" }),
  ).toBeVisible();
  const button = page.getByRole("button", { name: "Fortsæt", exact: true });
  const before = await button.boundingBox();
  expect(before!.y + before!.height).toBeLessThanOrEqual(568);
  await page
    .getByLabel("Eller estimeret alder i måneder (valgfrit)")
    .scrollIntoViewIfNeeded();
  const after = await button.boundingBox();
  expect(Math.abs(after!.y - before!.y)).toBeLessThan(1);
  await page.screenshot({ path: "test-results/onboarding-footer-320.png" });
  await page
    .getByLabel("Eller estimeret alder i måneder (valgfrit)")
    .fill("999");
  await button.click();
  await expect(page.getByRole("alert")).toContainText("mellem 0 og 360");
  await expect(
    page.getByRole("heading", { name: "Hvor gammel er din hund?" }),
  ).toBeVisible();
});

test("onboarding radio choices keep keyboard selection and persisted answers", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Kom i gang", exact: true }).click();
  const yes = page.getByRole("radio", { name: "Ja, vi er flere", exact: true });
  const no = page.getByRole("radio", { name: "Nej, det er mig", exact: true });
  await no.focus();
  await no.press("ArrowUp");
  await expect(yes).toBeFocused();
  await expect(yes).toBeChecked();
  await expect(no).not.toBeChecked();
  await page.reload();
  await expect(yes).toBeChecked();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("textbox", { name: "Hundens navn", exact: true }).pressSequentially("Mille", { delay: 20 });
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Tilbage", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Hundens navn", exact: true })).toHaveValue("Mille");
});
