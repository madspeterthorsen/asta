import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("invalid profile edit is announced without overwriting saved data", async ({
  page,
}) => {
  const state = initialState();
  state.onboarding.completed = true;
  state.membership = { kind: "development_demo" };
  state.dog.name = "Luna";
  state.progress.completed = ["name"];
  await page.addInitScript(
    (s) => localStorage.setItem("asta.local.v1", JSON.stringify(s)),
    state,
  );
  await page.goto("/profile");
  await page.getByRole("button", { name: "Rediger alder", exact: true }).click();
  const birth = page.getByRole("textbox", {
    name: "Fødselsdato, hvis du kender den (ÅÅÅÅ-MM-DD)",
  });
  await birth.fill("2026-02-30");
  await page.getByRole("button", { name: "Gem profil", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("gyldig fødselsdato");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("asta.local.v1")!).dog.birthDate,
    ),
  ).toBe("");
  await birth.fill("2024-02-29");
  await page.getByRole("button", { name: "Rediger køn og baggrund", exact: true }).click();
  await page
    .getByRole("radiogroup", { name: "Hundens køn", exact: true })
    .getByRole("radio", { name: "Han", exact: true })
    .click();
  await page
    .getByRole("radiogroup", { name: "Hundens baggrund", exact: true })
    .getByRole("radio", { name: "Ukendt", exact: true })
    .click();
  await page.getByRole("button", { name: "Gem profil", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByText(/Profilen er gemt/)).toBeVisible();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("asta.local.v1")!),
  );
  expect(saved.dog.birthDate).toBe("2024-02-29");
  expect(saved.dog.sex).toBe("male");
  expect(saved.progress.completed).toEqual(["name"]);
});

test("compact profile keeps saving accessible and reset requires its explicit confirmation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.dog.name = "Luna";
  state.progress.completed = ["name"];
  await page.addInitScript((s) => {
    if (!localStorage.getItem("asta.local.v1"))
      localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/profile");
  const save = page.getByRole("button", { name: "Gem profil", exact: true });
  await expect(save).toBeInViewport({ ratio: 1 });
  await page
    .getByRole("textbox", { name: "Hundens navn", exact: true })
    .fill("Mille");
  await save.click();
  await expect(page.getByText(/Profilen er gemt/)).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Hundens navn", exact: true }),
  ).toHaveValue("Mille");
  await page
    .getByRole("button", { name: "Nulstil demoen", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Behold mine data", exact: true })
    .click();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("asta.local.v1")!),
  );
  expect(saved.dog.name).toBe("Mille");
  expect(saved.progress.completed).toEqual(["name"]);
  await expect(save).toBeInViewport({ ratio: 1 });
  await page
    .getByRole("button", { name: "Nulstil demoen", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Ja, slet lokale demodata", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Kom i gang", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Kom i gang", exact: true }),
  ).toBeVisible();
});

test("folding profile sections preserves edits and saving reveals an invalid hidden age", async ({ page }) => {
  const state = initialState(); state.onboarding.completed = true;
  await page.addInitScript(s => {
    if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/profile");
  const age = page.getByRole("button", { name: "Rediger alder", exact: true });
  await expect(age).toHaveAttribute("aria-expanded", "false");
  await age.click();
  const birth = page.getByRole("textbox", { name: "Fødselsdato, hvis du kender den (ÅÅÅÅ-MM-DD)", exact: true });
  await birth.fill("2026-02-30");
  await age.click();
  await page.getByRole("button", { name: "Gem profil", exact: true }).click();
  await expect(age).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("alert")).toContainText("gyldig fødselsdato");
  await expect(birth).toHaveValue("2026-02-30");
  await birth.fill("2024-02-29");
  await age.click();
  const household = page.getByRole("button", { name: "Rediger husstand", exact: true });
  await household.click();
  await page.getByRole("checkbox", { name: "Katte", exact: true }).click();
  await household.click();
  await expect(household).toContainText("Katte");
  await page.getByRole("button", { name: "Gem profil", exact: true }).click();
  await page.reload();
  await expect(age).toContainText("2024-02-29");
  await expect(household).toContainText("Katte");
});
